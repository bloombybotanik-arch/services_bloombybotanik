import { useEffect } from 'react';
import { registerSsrSeo } from '../seo/ssrSeoContext';
import {
  buildOrganizationSchema,
  buildWebSiteSchema,
  filterAllowedSchemas,
} from '../seo/schemaBuilders';

export interface SeoHeadProps {
  title: string;
  description: string;
  canonical?: string;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
  lang?: 'fr' | 'en' | 'de';
  noindex?: boolean;
  nofollow?: boolean;
  schemas?: Record<string, any>[];
}

const DEFAULT_ORIGIN = 'https://bloombybotanik.com';
const DEFAULT_OG_IMAGE = `${DEFAULT_ORIGIN}/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg`;

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  let meta = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attrName, attrValue);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

function upsertLinkTag(rel: string, attrs: Record<string, string>) {
  const selectorParts = Object.entries(attrs)
    .filter(([key]) => key !== 'href')
    .map(([key, val]) => `[${key}="${val}"]`)
    .join('');
  const selector = `link[rel="${rel}"]${selectorParts}`;
  let link = document.head.querySelector(selector);
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    Object.entries(attrs).forEach(([key, val]) => {
      if (key !== 'href') link!.setAttribute(key, val);
    });
    document.head.appendChild(link);
  }
  if (attrs.href) {
    link.setAttribute('href', attrs.href);
  }
  return link;
}

function normalizeSeoPathname(rawPath: string): string {
  const clean = (rawPath || '/').split('?')[0].split('#')[0];
  if (!clean || clean === '/') return '/';
  const withLeading = clean.startsWith('/') ? clean : `/${clean}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

function resolveSelfCanonical(explicitCanonical?: string): string {
  if (explicitCanonical) {
    try {
      const parsed = new URL(explicitCanonical, DEFAULT_ORIGIN);
      return `${DEFAULT_ORIGIN}${normalizeSeoPathname(parsed.pathname)}`;
    } catch {
      return `${DEFAULT_ORIGIN}${normalizeSeoPathname(explicitCanonical)}`;
    }
  }
  if (typeof window === 'undefined') {
    return `${DEFAULT_ORIGIN}/`;
  }
  return `${DEFAULT_ORIGIN}${normalizeSeoPathname(window.location.pathname || '/')}`;
}

function extractSchemaIds(schemaObj: any): string[] {
  if (!schemaObj || typeof schemaObj !== 'object') return [];
  const ids: string[] = [];
  if (typeof schemaObj['@id'] === 'string' && schemaObj['@id'].trim()) {
    ids.push(schemaObj['@id'].trim());
  }
  if (Array.isArray(schemaObj['@graph'])) {
    for (const node of schemaObj['@graph']) {
      if (node && typeof node === 'object' && typeof node['@id'] === 'string' && node['@id'].trim()) {
        ids.push(node['@id'].trim());
      }
    }
  }
  return ids;
}

function deduplicateSchemasById(schemas: Record<string, any>[]): Record<string, any>[] {
  const seenIds = new Set<string>();
  return schemas.filter((schema) => {
    const ids = extractSchemaIds(schema);
    if (ids.length === 0) return true;
    if (ids.some((id) => seenIds.has(id))) return false;
    ids.forEach((id) => seenIds.add(id));
    return true;
  });
}

function sanitizeRootSchemaElement(
  rootSchemaEl: Element | null,
  targetIds: Set<string>,
  stripBreadcrumbList: boolean
) {
  if (!rootSchemaEl) return;
  const fallbackGraph = {
    '@context': 'https://schema.org',
    '@graph': [buildOrganizationSchema(), buildWebSiteSchema()],
  };
  try {
    const parsed = JSON.parse(rootSchemaEl.textContent || '{}');
    if (Array.isArray(parsed['@graph'])) {
      const filteredGraph = parsed['@graph'].filter((node: any) => {
        if (!node || typeof node !== 'object') return false;
        const type = node['@type'];
        if (type === 'Product' || type === 'FAQPage') return false;
        if (stripBreadcrumbList && type === 'BreadcrumbList') return false;
        if (typeof node['@id'] === 'string' && targetIds.has(node['@id'])) return false;
        return true;
      });
      if (filteredGraph.length !== parsed['@graph'].length) {
        rootSchemaEl.textContent = JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': filteredGraph.length > 0 ? filteredGraph : fallbackGraph['@graph'],
        });
      }
      return;
    }
  } catch {
    // Rebuild clean root graph below if malformed
  }
  rootSchemaEl.textContent = JSON.stringify(fallbackGraph);
}

export function SeoHead({
  title,
  description,
  canonical,
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  lang = 'fr',
  noindex = false,
  nofollow = false,
  schemas = [],
}: SeoHeadProps) {
  const safeSchemas = deduplicateSchemasById(filterAllowedSchemas(schemas));
  const serializedSchemas = JSON.stringify(safeSchemas);

  registerSsrSeo({
    title,
    description,
    canonical,
    ogType,
    ogImage,
    lang,
    noindex,
    nofollow,
    schemas: safeSchemas,
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const resolvedCanonical = resolveSelfCanonical(canonical);
    const rawPathname = typeof window !== 'undefined' ? window.location.pathname : '/';
    const isEnRoute = rawPathname === '/en' || rawPathname.startsWith('/en/');
    const effectiveNoindex = noindex || isEnRoute;
    const robotsContent = effectiveNoindex
      ? `noindex, ${nofollow ? 'nofollow' : 'follow'}`
      : 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1';

    document.documentElement.lang = lang;
    document.title = title;
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:type', ogType);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', resolvedCanonical);
    upsertMetaTag('property', 'og:image', ogImage);
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', ogImage);
    upsertMetaTag('name', 'robots', robotsContent);
    upsertMetaTag('name', 'seo-head-active', 'true');

    const canonicalEl = upsertLinkTag('canonical', { href: resolvedCanonical });
    canonicalEl.setAttribute('data-seo-head', 'true');

    const frPath = normalizeSeoPathname(resolvedCanonical.replace(DEFAULT_ORIGIN, '').replace(/^\/en(?=\/|$)/, '') || '/');
    const frHref = `${DEFAULT_ORIGIN}${frPath}`;

    upsertLinkTag('alternate', { hreflang: 'fr', href: frHref });
    upsertLinkTag('alternate', { hreflang: 'x-default', href: frHref });

    const targetIds = new Set<string>();
    let hasBreadcrumbInSchemas = false;
    safeSchemas.forEach((schemaObj) => {
      extractSchemaIds(schemaObj).forEach((id) => targetIds.add(id));
      if (schemaObj?.['@type'] === 'BreadcrumbList') {
        hasBreadcrumbInSchemas = true;
      }
    });

    document.getElementById('bloom-ssr-schema')?.remove();
    document.getElementById('seo-structured-data')?.remove();
    sanitizeRootSchemaElement(
      document.getElementById('bloom-root-schema'),
      targetIds,
      hasBreadcrumbInSchemas
    );

    const reusableByIndex = new Map<number, HTMLScriptElement>();
    const allJsonLdScripts = Array.from(
      document.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]')
    );

    allJsonLdScripts.forEach((scriptEl) => {
      if (scriptEl.id === 'bloom-root-schema') return;

      const scriptId = scriptEl.id || '';
      const hasSeoHeadId = /^seo-head-jsonld-(\d+)$/.test(scriptId);
      const hasSeoHeadAttr = scriptEl.getAttribute('data-seo-head-jsonld') === 'true';

      let hasMatchingAtId = false;
      if (targetIds.size > 0 && scriptEl.textContent) {
        try {
          const parsed = JSON.parse(scriptEl.textContent);
          hasMatchingAtId = extractSchemaIds(parsed).some((id) => targetIds.has(id));
        } catch {
          // Ignore malformed third-party JSON-LD
        }
      }

      if (!hasSeoHeadId && !hasSeoHeadAttr && !hasMatchingAtId) {
        return;
      }

      const idMatch = scriptId.match(/^seo-head-jsonld-(\d+)$/);
      const idx = idMatch ? Number(idMatch[1]) : -1;
      if (
        safeSchemas.length > 0 &&
        idx >= 0 &&
        idx < safeSchemas.length &&
        scriptEl.parentElement === document.head &&
        !reusableByIndex.has(idx)
      ) {
        reusableByIndex.set(idx, scriptEl);
        return;
      }

      scriptEl.remove();
    });

    const managedScripts: HTMLScriptElement[] = [];
    safeSchemas.forEach((schemaObj, index) => {
      const serialized = JSON.stringify(schemaObj);
      const existingScript = reusableByIndex.get(index);
      if (existingScript) {
        existingScript.type = 'application/ld+json';
        existingScript.id = `seo-head-jsonld-${index}`;
        existingScript.setAttribute('data-seo-head-jsonld', 'true');
        if (existingScript.textContent !== serialized) {
          existingScript.textContent = serialized;
        }
        managedScripts.push(existingScript);
      } else {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.id = `seo-head-jsonld-${index}`;
        script.setAttribute('data-seo-head-jsonld', 'true');
        script.textContent = serialized;
        document.head.appendChild(script);
        managedScripts.push(script);
      }
    });

    return () => {
      const marker = document.head.querySelector('meta[name="seo-head-active"]');
      if (marker) marker.remove();
      managedScripts.forEach((script) => script.remove());
    };
  }, [title, description, canonical, ogType, ogImage, lang, noindex, nofollow, serializedSchemas]);

  return null;
}

export default SeoHead;
