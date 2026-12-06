import fs from 'node:fs';
import path from 'node:path';
import { CanonicalRouteEntry, getCanonicalRouteEntries } from '../src/seo/canonicalRoutes';

const DOMAIN = 'https://bloombybotanik.com';

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getPriorityAndFreq(entry: CanonicalRouteEntry): { changefreq: string; priority: string } {
  if (entry.path === '/') return { changefreq: 'weekly', priority: '1.0' };
  if (entry.path === '/bloomlab/' || entry.path === '/boutique/' || entry.path === '/recettes/') {
    return { changefreq: 'weekly', priority: '0.9' };
  }
  if (entry.path.startsWith('/boutique/') || entry.path.startsWith('/articles/')) {
    return { changefreq: 'monthly', priority: '0.8' };
  }
  if (entry.path.startsWith('/recettes/')) {
    return { changefreq: 'monthly', priority: '0.7' };
  }
  return { changefreq: 'monthly', priority: '0.6' };
}

function renderUrlSetXml(entries: CanonicalRouteEntry[]): string {
  const hasImages = entries.some((e) => e.images && e.images.length > 0);
  const header = hasImages
    ? `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">`
    : `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

  const body = entries
    .map((entry) => {
      const { changefreq, priority } = getPriorityAndFreq(entry);
      const imageTags = (entry.images || [])
        .map(
          (img) =>
            `    <image:image>\n      <image:loc>${escapeXml(img.url)}</image:loc>${
              img.title ? `\n      <image:title>${escapeXml(img.title)}</image:title>` : ''
            }\n    </image:image>`
        )
        .join('\n');

      return `  <url>
    <loc>${escapeXml(`${DOMAIN}${entry.path}`)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>${imageTags ? `\n${imageTags}` : ''}
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n${header}\n${body}\n</urlset>\n`;
}

function latestIsoDate(entries: CanonicalRouteEntry[]): string {
  const dates = entries.map((e) => e.lastmod).filter(Boolean).sort();
  return dates[dates.length - 1] || new Date().toISOString().slice(0, 10);
}

export function generateAllSitemaps() {
  const publicDir = path.resolve(process.cwd(), 'public');
  const entries = getCanonicalRouteEntries();

  const frEntries = entries.filter((e) => e.sitemapGroup === 'fr');
  const recettesEntries = entries.filter((e) => e.sitemapGroup === 'recettes');

  const frXml = renderUrlSetXml(frEntries);
  const recettesXml = renderUrlSetXml(recettesEntries);

  fs.writeFileSync(path.join(publicDir, 'sitemap-fr.xml'), frXml, 'utf-8');
  fs.writeFileSync(path.join(publicDir, 'sitemap-recettes.xml'), recettesXml, 'utf-8');

  const frLastmod = latestIsoDate(frEntries);
  const recettesLastmod = latestIsoDate(recettesEntries);
  const hasImagesSitemap = fs.existsSync(path.join(publicDir, 'sitemap-images.xml'));
  const imagesLastmod = hasImagesSitemap
    ? new Date(fs.statSync(path.join(publicDir, 'sitemap-images.xml')).mtimeMs)
        .toISOString()
        .slice(0, 10)
    : frLastmod;

  const indexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${DOMAIN}/sitemap-fr.xml</loc>
    <lastmod>${frLastmod}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${DOMAIN}/sitemap-recettes.xml</loc>
    <lastmod>${recettesLastmod}</lastmod>
  </sitemap>${
    hasImagesSitemap
      ? `\n  <sitemap>\n    <loc>${DOMAIN}/sitemap-images.xml</loc>\n    <lastmod>${imagesLastmod}</lastmod>\n  </sitemap>`
      : ''
  }
</sitemapindex>
`;

  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), indexXml, 'utf-8');

  console.log(
    `[generateSitemaps] sitemap-fr.xml (${frEntries.length} URLs, lastmod ${frLastmod}), sitemap-recettes.xml (${recettesEntries.length} URLs, lastmod ${recettesLastmod}), sitemap.xml updated.`
  );
}

const isMain =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith(`generateSitemaps.ts`);
if (isMain) {
  generateAllSitemaps();
}
