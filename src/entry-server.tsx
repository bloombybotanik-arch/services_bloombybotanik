import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
export { preloadAllPages } from './utils/lazyPage';
import ErrorBoundary from './components/ErrorBoundary';
import { SITE_ORIGIN } from './seo/routesMeta';
import { ResolvedServerSeo, resolveServerSeo } from './seo/serverSeoResolver';
import { beginSsrSeoCollection, consumeSsrSeo } from './seo/ssrSeoContext';

export interface SsrRenderResult {
  appHtml: string;
  seo: ResolvedServerSeo;
}

function escapeAttr(val: string): string {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeText(val: string): string {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function renderRouteHtml(reqPath: string): SsrRenderResult {
  const parsedUrl = new URL(reqPath || '/', SITE_ORIGIN);
  const initialPath = parsedUrl.pathname || '/';
  const initialSearch = parsedUrl.search || '';

  beginSsrSeoCollection();
  let appHtml = '';
  try {
    appHtml = renderToString(
      <ErrorBoundary>
        <App initialPath={initialPath} initialSearch={initialSearch} />
      </ErrorBoundary>
    );
  } finally {
    const collected = consumeSsrSeo();
    const seo = resolveServerSeo(reqPath, collected);
    return { appHtml, seo };
  }
}

export function injectSsrResultIntoHtml(
  templateHtml: string,
  appHtml: string,
  seo: ResolvedServerSeo
): string {
  const full1200 = seo.image1200.startsWith('http')
    ? seo.image1200
    : `${SITE_ORIGIN}${seo.image1200}`;
  const full1080 = seo.image1080.startsWith('http')
    ? seo.image1080
    : `${SITE_ORIGIN}${seo.image1080}`;

  let updated = templateHtml;

  updated = updated.replace(/<html\s+lang=["'][^"']*["']/i, `<html lang="${seo.lang}"`);
  updated = updated.replace(/<title>.*?<\/title>/is, `<title>${escapeText(seo.title)}</title>`);
  updated = updated.replace(
    /<meta\s+name=["']description["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta name="description" content="${escapeAttr(seo.description)}" />`
  );

  updated = updated.replace(
    /<meta\s+property=["']og:title["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta property="og:title" content="${escapeAttr(seo.title)}" />`
  );
  updated = updated.replace(
    /<meta\s+property=["']og:description["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta property="og:description" content="${escapeAttr(seo.description)}" />`
  );
  updated = updated.replace(
    /<meta\s+property=["']og:url["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta property="og:url" content="${escapeAttr(seo.canonicalUrl)}" />`
  );
  updated = updated.replace(
    /<meta\s+property=["']og:type["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta property="og:type" content="${seo.ogType}" />`
  );

  const ogBlockRegex = /<!-- Primary OG Image[\s\S]*?<!-- Twitter Card -->/i;
  if (ogBlockRegex.test(updated)) {
    updated = updated.replace(
      ogBlockRegex,
      `<!-- Primary OG Image (1200x630) -->\n    <meta property="og:image" content="${escapeAttr(full1200)}" />\n    <meta property="og:image:secure_url" content="${escapeAttr(full1200)}" />\n    <meta property="og:image:type" content="image/jpeg" />\n    <meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />\n    <meta property="og:image:alt" content="${escapeAttr(seo.alt)}" />\n    <!-- Secondary OG Image (1080x1080 Square Fallback) -->\n    <meta property="og:image" content="${escapeAttr(full1080)}" />\n    <meta property="og:image:secure_url" content="${escapeAttr(full1080)}" />\n    <meta property="og:image:type" content="image/jpeg" />\n    <meta property="og:image:width" content="1080" />\n    <meta property="og:image:height" content="1080" />\n    <meta property="og:image:alt" content="${escapeAttr(seo.alt)}" />\n\n    <!-- Twitter Card -->`
    );
  }

  updated = updated.replace(
    /<meta\s+name=["']twitter:title["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeAttr(seo.title)}" />`
  );
  updated = updated.replace(
    /<meta\s+name=["']twitter:description["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeAttr(seo.description)}" />`
  );
  updated = updated.replace(
    /<meta\s+name=["']twitter:image["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeAttr(full1200)}" />`
  );
  updated = updated.replace(
    /<meta\s+name=["']twitter:image:alt["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
    `<meta name="twitter:image:alt" content="${escapeAttr(seo.alt)}" />`
  );

  if (/<meta\s+name=["']robots["'][^>]*>/i.test(updated)) {
    updated = updated.replace(
      /<meta\s+name=["']robots["'][^>]*>/i,
      `<meta name="robots" content="${seo.robots}" />`
    );
  } else {
    updated = updated.replace('</head>', `  <meta name="robots" content="${seo.robots}" />\n  </head>`);
  }

  if (/<link\s+rel=["']canonical["']\s+href=["'].*?["']\s*\/?>/i.test(updated)) {
    updated = updated.replace(
      /<link\s+rel=["']canonical["']\s+href=["'].*?["']\s*\/?>/i,
      `<link rel="canonical" href="${escapeAttr(seo.canonicalUrl)}" />`
    );
  } else {
    updated = updated.replace(
      '</head>',
      `  <link rel="canonical" href="${escapeAttr(seo.canonicalUrl)}" />\n  </head>`
    );
  }

  updated = updated.replace(
    /<link\s+rel=["']alternate["']\s+hreflang=["'].*?["']\s+href=["'].*?["']\s*\/?>\s*/gi,
    ''
  );
  if (!seo.isNotFound) {
    const hreflangTags = `<link rel="alternate" hreflang="fr" href="${escapeAttr(seo.canonicalUrl)}" />\n    <link rel="alternate" hreflang="x-default" href="${escapeAttr(seo.canonicalUrl)}" />`;
    updated = updated.replace('</head>', `    ${hreflangTags}\n  </head>`);
  }

  // Replace root JSON-LD graph cleanly & strip any stale injected schemas
  updated = updated.replace(/<script\b[^>]*id=["']bloom-ssr-schema["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  updated = updated.replace(/<script\b[^>]*id=["']seo-head-jsonld-\d+["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  updated = updated.replace(/<script\b[^>]*data-seo-head-jsonld=["']true["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  updated = updated.replace(
    /<script\b[^>]*id=["']bloom-root-schema["'][^>]*>[\s\S]*?<\/script>/i,
    `<script type="application/ld+json" id="bloom-root-schema">${JSON.stringify(seo.rootSchemaGraph)}</script>`
  );

  if (seo.pageSchemas.length > 0 && !seo.isNotFound) {
    const schemaScripts = seo.pageSchemas
      .map(
        (schema, idx) =>
          `<script type="application/ld+json" id="seo-head-jsonld-${idx}" data-seo-head-jsonld="true">${JSON.stringify(schema)}</script>`
      )
      .join('\n    ');
    updated = updated.replace('</head>', `    ${schemaScripts}\n  </head>`);
  }

  updated = updated.replace(/<div id=["']root["']>[\s\S]*?<\/div>/i, () => `<div id="root">${appHtml}</div>`);

  return updated;
}
