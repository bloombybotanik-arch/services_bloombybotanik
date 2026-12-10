import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { getPrerenderRoutes } from '../src/seo/canonicalRoutes';
import { ALLOWED_SCHEMA_TYPES } from '../src/seo/schemaBuilders';

const FORBIDDEN_TYPES_RE = /"@type"\s*:\s*"(FAQPage|HowTo|HowToStep|HowToSupply|Recipe|Review|AggregateRating|DefinedTerm|ScholarlyArticle|CollectionPage|ItemList|VideoObject|SiteNavigationElement)"/;

function countH1Tags(htmlFragment: string): number {
  const matches = htmlFragment.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi);
  return matches ? matches.length : 0;
}

function validateJsonLdHead(fullHtml: string, routePath: string) {
  const scripts = [...fullHtml.matchAll(/<script\b([^>]*)type=["']application\/ld\+json["']([^>]*)>([\s\S]*?)<\/script>/gi)];
  const seenScriptIds = new Set<string>();
  const seenAtIds = new Set<string>();
  let productCount = 0;

  for (const m of scripts) {
    const attrs = `${m[1] || ''} ${m[2] || ''}`;
    const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
    if (idMatch) {
      const domId = idMatch[1];
      if (seenScriptIds.has(domId)) {
        throw new Error(`[prerender] Duplicate JSON-LD <script id="${domId}"> found on ${routePath}`);
      }
      seenScriptIds.add(domId);
    }

    const raw = (m[3] || '').trim();
    if (!raw) continue;
    if (FORBIDDEN_TYPES_RE.test(raw)) {
      throw new Error(`[prerender] Forbidden Schema.org @type found on ${routePath}: ${raw.slice(0, 200)}`);
    }
    const parsed = JSON.parse(raw);
    const nodes = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
    for (const node of nodes) {
      if (node?.['@type'] && !ALLOWED_SCHEMA_TYPES.has(node['@type'])) {
        throw new Error(`[prerender] Disallowed Schema.org @type "${node['@type']}" on ${routePath}`);
      }
      if (node?.['@type'] === 'Product') {
        productCount++;
      }
      if (typeof node?.['@id'] === 'string' && node['@id'].trim()) {
        const atId = node['@id'].trim();
        if (seenAtIds.has(atId)) {
          throw new Error(`[prerender] Duplicate Schema.org @id "${atId}" found on ${routePath}`);
        }
        seenAtIds.add(atId);
      }
    }
  }

  if (productCount > 1) {
    throw new Error(`[prerender] Multiple Product schemas (${productCount}) found on ${routePath}`);
  }
}

async function runPrerender() {
  const distDir = path.resolve(process.cwd(), 'dist');
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error(`dist/index.html not found at ${templatePath}. Run "vite build" first.`);
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf-8');
  fs.writeFileSync(path.join(distDir, 'shell.html'), templateHtml, 'utf-8');
  const routes = getPrerenderRoutes();

  const vite = await createViteServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    logLevel: 'error',
  });

  const h1Warnings: Array<{ route: string; h1Count: number }> = [];

  try {
    const entryMod = await vite.ssrLoadModule('/src/entry-server.tsx');
    // Pages chargées en différé côté navigateur : on les charge toutes avant le rendu synchrone.
    if (typeof entryMod.preloadAllPages === 'function') await entryMod.preloadAllPages();
    const renderRouteHtml: (reqPath: string) => { appHtml: string; seo: any } = entryMod.renderRouteHtml;
    const injectSsrResultIntoHtml: (t: string, a: string, s: any) => string =
      entryMod.injectSsrResultIntoHtml;

    for (const routePath of routes) {
      const { appHtml, seo } = renderRouteHtml(routePath);
      if (seo.statusCode !== 200) {
        throw new Error(`[prerender] Canonical route "${routePath}" resolved to status ${seo.statusCode}`);
      }
      if (!seo.title || seo.title.trim().length === 0) {
        throw new Error(`[prerender] Missing <title> on "${routePath}"`);
      }

      const expectedCanonical = `https://bloombybotanik.com${routePath}`;
      if (seo.canonicalUrl !== expectedCanonical) {
        throw new Error(
          `[prerender] Canonical mismatch on "${routePath}": got "${seo.canonicalUrl}", expected "${expectedCanonical}"`
        );
      }

      const h1Count = countH1Tags(appHtml);
      if (h1Count !== 1) {
        h1Warnings.push({ route: routePath, h1Count });
      }

      const fullHtml = injectSsrResultIntoHtml(templateHtml, appHtml, seo);
      validateJsonLdHead(fullHtml, routePath);

      const outFile =
        routePath === '/'
          ? path.join(distDir, 'index.html')
          : path.join(distDir, routePath.replace(/^\/|\/$/g, ''), 'index.html');

      fs.mkdirSync(path.dirname(outFile), { recursive: true });
      fs.writeFileSync(outFile, fullHtml, 'utf-8');
    }

    // Pre-render dedicated 404.html (HTTP 404 + noindex, nofollow)
    const { appHtml: notFoundHtml, seo: notFoundSeo } = renderRouteHtml('/__not_found__/');
    const final404Html = injectSsrResultIntoHtml(templateHtml, notFoundHtml, notFoundSeo);
    fs.writeFileSync(path.join(distDir, '404.html'), final404Html, 'utf-8');

    console.log(`[prerender] Pre-rendered ${routes.length} canonical routes + dist/404.html.`);
    if (h1Warnings.length > 0) {
      console.error('[prerender] Routes with h1Count !== 1:', h1Warnings);
      throw new Error(`${h1Warnings.length} route(s) do not have exactly one <h1>.`);
    }
    console.log('[prerender] Verified: all routes have 1 <h1>, self-canonical, allowed JSON-LD only.');
  } finally {
    await vite.close();
  }
}

runPrerender().catch((err) => {
  console.error('[prerender] Fatal error:', err);
  process.exit(1);
});
