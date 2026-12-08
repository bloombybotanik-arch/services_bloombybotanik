import fs from 'node:fs';
import path from 'node:path';
import { ROUTES_META } from './routesMeta';
import { blogPosts } from '../data/blogPosts';
import {
  CANONICAL_RECIPES,
  RECIPES_BY_CATEGORY,
} from '../data/canonicalRecipesRegistry';
import {
  HERBIER_RECIPES,
  getHerbierRecipesByCategory,
} from '../data/herbierRecipesRegistry';
import { getProductSheets } from '../data/productDetailsData';
import { isSensitivePhytotherapyRecipe } from './recipeIndexing';

export interface SitemapImageEntry {
  url: string;
  title?: string;
}

export interface CanonicalRouteEntry {
  path: string;
  lastmod: string;
  sitemapGroup: 'fr' | 'recettes';
  images?: SitemapImageEntry[];
}

const DOMAIN = 'https://bloombybotanik.com';

// Routes existant dans routesMeta.ts mais ne résolvant pas à une page active (404/403)
const EXCLUDED_DEAD_ROUTES = new Set<string>([
  '/blog/',
  '/blog/science-extraction-botanique-biodisponibilite/',
  '/blog/phytotherapie-axe-intestin-cerveau-microbiote/',
  '/blog/protocoles-sommeil-reparateur-extraction-douce/',
  '/blog/guide-solvants-naturels-huile-eau-alcool-vinaigre/',
  '/recettes/cosmetiques/',
]);

const STATIC_ROUTE_SOURCE_MAP: Record<string, string[]> = {
  '/': ['src/IndexBisContent.tsx', 'src/data/homeCoffretContent.ts'],
  '/bloomlab/': ['src/MachineLanding.tsx', 'src/translations.ts'],
  '/boutique/': ['src/StoreContent.tsx', 'src/data/productDetailsData.ts'],
  '/boutique/kits/': ['src/StoreContent.tsx', 'src/data/productDetailsData.ts'],
  '/extraction-botanique/': ['src/PillarExtraction.tsx'],
  '/guide-solvants/': ['src/SolventsGuide.tsx'],
  '/infusion-botanique-maison-comment-ca-marche/': ['src/PillarInfusion.tsx'],
  '/totum-vegetal/': ['src/SEOArticlesContent.tsx'],
  '/plantes-adaptogenes/': ['src/PillarAdaptogens.tsx'],
  '/huile-infusee/': ['src/PillarOil.tsx'],
  '/teinture-mere/': ['src/SEOArticlesContent.tsx'],
  '/cosmetiques-naturels-diy/': ['src/CosmeticsContent.tsx'],
  '/gastronomie-botanique/': ['src/CulinarySection.tsx'],
  '/remedes-naturels/': ['src/PillarPagesContent.tsx'],
  '/academie/': ['src/BloomAcademiePage.tsx'],
  '/academie/herbier/': ['src/HerbariumContent.tsx'],
  '/academie/bibliotheque/': ['src/LibraryLanding.tsx'],
  '/academie/reset-homeostasique/': ['src/PhytotherapyResetPage.tsx'],
  '/academie/protocoles/': ['src/ProtocolesSystemiquesContent.tsx'],
  '/academie/comprendre-le-modele-bloom/': ['src/CommentLireModeleBloomContent.tsx'],
  '/academie/pouvoir-cyclique-femme/': ['src/WomenAcademy.tsx'],
  '/academie/comprendre-le-corps/4-architectures/': ['src/Les4ArchitecturesContent.tsx'],
  '/academie/comprendre-le-corps/7-terrains/': ['src/TerrainPillar.tsx'],
  '/academie/comprendre-le-corps/9-axes-historiques/': ['src/NeufAxesHistoriquesContent.tsx'],
  '/academie/comprendre-le-corps/charge-allostatique/': ['src/ChargeAllostatiqueContent.tsx'],
  '/academie/comprendre-le-corps/metabolisme-glucidique-insuline/': ['src/MetabolismeInsulineContent.tsx'],
  '/academie/choc-de-paradigme/': ['src/academie/Module0ChocParadigmeContent.tsx'],
  '/academie/axes/a1-emonctoires/': ['src/academie/AxeA1EmonctoiresContent.tsx'],
  '/academie/protocoles/clarte-mentale/': ['src/ProtocoleMyelineContent.tsx'],
  '/academie/nutrition-et-micronutrition/': ['src/pages/MicronutritionHub.tsx'],
  '/academie/nutrition-et-micronutrition/guide-achat/': ['src/pages/MicronutritionGuideAchat.tsx'],
  '/academie/nutrition-et-micronutrition/precautions-et-interactions/': ['src/pages/MicronutritionPrecautions.tsx'],
  '/la-marque/': ['src/ManifesteContent.tsx'],
  '/manifeste/': ['src/ManifesteContent.tsx'],
  '/comment-ca-marche/': ['src/PillarExtraction.tsx'],
  '/articles/': ['src/ArticlesContent.tsx', 'src/data/blogPosts.ts'],
  '/lexique/': ['src/LexiqueContent.tsx'],
  '/questions-frequentes/': ['src/FaqContent.tsx'],
  '/blog/vieillissement-myeline-fgf17-clarte-mentale/': ['src/BlogVieillissementMyelineContent.tsx'],
  '/maceration-plantes/': ['src/PillarOil.tsx'],
  '/hormese/': ['src/PillarInfusion.tsx'],
  '/phytotherapie-moderne-scientifique/': ['src/PillarPagesContent.tsx'],
  '/mentions-legales/': ['src/LegalPages.tsx'],
  '/conditions-generales-de-vente/': ['src/LegalPages.tsx'],
  '/termes-et-conditions/': ['src/LegalPages.tsx'],
  '/politique-de-confidentialite/': ['src/LegalPages.tsx'],
  '/retour-et-remboursement/': ['src/LegalPages.tsx'],
  '/droit-de-retractation/': ['src/LegalPages.tsx'],
  '/contact/': ['src/ContactContent.tsx'],
};

function getFileIsoDate(relPaths: string[]): string {
  let latestMs = 0;
  for (const rel of relPaths) {
    try {
      const full = path.resolve(process.cwd(), rel);
      if (fs.existsSync(full)) {
        const stat = fs.statSync(full);
        if (stat.mtimeMs > latestMs) {
          latestMs = stat.mtimeMs;
        }
      }
    } catch {
      // Ignore unreadable source files
    }
  }
  const resolved = latestMs > 0 ? new Date(latestMs) : new Date();
  return resolved.toISOString().slice(0, 10);
}

function normalizeIsoDate(raw?: string, fallbackFiles: string[] = ['src/seo/routesMeta.ts']): string {
  if (raw && /^\d{4}-\d{2}-\d{2}/.test(raw)) {
    return raw.slice(0, 10);
  }
  return getFileIsoDate(fallbackFiles);
}

export function getCanonicalRouteEntries(): CanonicalRouteEntry[] {
  const entriesByPath = new Map<string, CanonicalRouteEntry>();
  const productSheets = getProductSheets('fr');

  // 1. Routes éditoriales & boutique issues de ROUTES_META (uniquement 200 indexables auto-canoniques)
  for (const meta of Object.values(ROUTES_META)) {
    const p = meta.path.endsWith('/') ? meta.path : `${meta.path}/`;
    if (EXCLUDED_DEAD_ROUTES.has(p)) continue;
    if (meta.noindex) continue;
    if (meta.canonical && meta.canonical !== p) continue;
    if (p.startsWith('/en/') || p.startsWith('/de/')) continue;
    if (p.includes('psoriasis')) continue;
    if (p.startsWith('/boutique/') && p !== '/boutique/' && p !== '/boutique/kits/') {
      const prodId = p.replace(/^\/boutique\//, '').replace(/\/$/, '');
      const sheetKey = prodId === 'duo-argiles' ? 'kit-reset' : prodId === 'kit-hiver' ? 'kit-bouclier-hiver' : prodId;
      if (!productSheets[sheetKey] && !productSheets[prodId]) continue;
    }

    const isRecipeHub = p === '/recettes/';
    const sourceFiles = STATIC_ROUTE_SOURCE_MAP[p] || (
      p.startsWith('/boutique/')
        ? ['src/ProductDetail.tsx', 'src/data/productDetailsData.ts']
        : ['src/seo/routesMeta.ts']
    );
    const lastmod = normalizeIsoDate((meta as any).dateModified || (meta as any).datePublished, sourceFiles);

    const images: SitemapImageEntry[] = (meta.images && meta.images.length > 0
      ? meta.images
      : [{ url: meta.image1200, alt: meta.alt }]
    ).map((img) => ({
      url: img.url.startsWith('http') ? img.url : `${DOMAIN}${img.url}`,
      title: img.alt,
    }));

    entriesByPath.set(p, {
      path: p,
      lastmod,
      sitemapGroup: isRecipeHub ? 'recettes' : 'fr',
      images: isRecipeHub ? undefined : images,
    });
  }

  // 2. Articles / Savoirs (/articles/<slug>/)
  for (const post of blogPosts) {
    const p = `/articles/${post.slug}/`;
    if (entriesByPath.has(p)) continue;
    entriesByPath.set(p, {
      path: p,
      lastmod: normalizeIsoDate(post.date, ['src/data/blogPosts.ts']),
      sitemapGroup: 'fr',
    });
  }

  // 3. Hub Recettes & Catégories publiques indexables (avec pages paginées réelles bornées)
  const recettesHubPath = '/recettes/';
  if (!entriesByPath.has(recettesHubPath)) {
    entriesByPath.set(recettesHubPath, {
      path: recettesHubPath,
      lastmod: getFileIsoDate(['src/components/recipes/PublicRecipeCatalog.tsx', 'src/data/canonicalRecipesRegistry.ts']),
      sitemapGroup: 'recettes',
    });
  }

  const herbierCategories: Array<'phytotherapie' | 'gastronomie'> = ['phytotherapie', 'gastronomie'];
  for (const cat of herbierCategories) {
    const items = getHerbierRecipesByCategory(cat);
    const totalPages = Math.max(1, Math.ceil(items.length / 18));
    const catLastmod = getFileIsoDate(['src/data/herbierRecipesRegistry.ts']);
    entriesByPath.set(`/recettes/${cat}/`, {
      path: `/recettes/${cat}/`,
      lastmod: catLastmod,
      sitemapGroup: 'recettes',
    });
    for (let page = 2; page <= totalPages; page++) {
      entriesByPath.set(`/recettes/${cat}/page/${page}/`, {
        path: `/recettes/${cat}/page/${page}/`,
        lastmod: catLastmod,
        sitemapGroup: 'recettes',
      });
    }
  }

  const canonicalCategories: Array<'culinaires' | 'parcours-botaniques'> = ['culinaires', 'parcours-botaniques'];
  for (const cat of canonicalCategories) {
    const registryKey = cat === 'culinaires' ? 'culinaire' : 'parcours-guide';
    const items = RECIPES_BY_CATEGORY[registryKey] || [];
    const totalPages = Math.max(1, Math.ceil(items.length / 24));
    const catLastmod = getFileIsoDate(['src/data/canonicalRecipesRegistry.ts']);
    entriesByPath.set(`/recettes/${cat}/`, {
      path: `/recettes/${cat}/`,
      lastmod: catLastmod,
      sitemapGroup: 'recettes',
    });
    for (let page = 2; page <= totalPages; page++) {
      entriesByPath.set(`/recettes/${cat}/page/${page}/`, {
        path: `/recettes/${cat}/page/${page}/`,
        lastmod: catLastmod,
        sitemapGroup: 'recettes',
      });
    }
  }

  // 4. Fiches Recettes Herbier complètes & indexables
  for (const r of HERBIER_RECIPES) {
    if (!r.ingredients?.length || !r.instructions?.length) continue;
    if (r.canonicalUrl.includes('psoriasis')) continue;
    if (isSensitivePhytotherapyRecipe(r)) continue;
    const p = r.canonicalUrl.endsWith('/') ? r.canonicalUrl : `${r.canonicalUrl}/`;
    if (entriesByPath.has(p)) continue;
    entriesByPath.set(p, {
      path: p,
      lastmod: normalizeIsoDate(r.dateModified || r.datePublished, ['src/data/herbierRecipesRegistry.ts']),
      sitemapGroup: 'recettes',
    });
  }

  // 5. Fiches Recettes Canoniques complètes & indexables
  for (const r of CANONICAL_RECIPES) {
    if (!r.ingredients?.length || !r.instructions?.length) continue;
    if (r.canonicalUrl.includes('psoriasis')) continue;
    if (isSensitivePhytotherapyRecipe(r)) continue;
    const p = r.canonicalUrl.endsWith('/') ? r.canonicalUrl : `${r.canonicalUrl}/`;
    if (entriesByPath.has(p)) continue;
    entriesByPath.set(p, {
      path: p,
      lastmod: normalizeIsoDate(r.dateModified || r.datePublished, ['src/data/canonicalRecipesRegistry.ts']),
      sitemapGroup: 'recettes',
    });
  }

  return Array.from(entriesByPath.values());
}

export function getPrerenderRoutes(): string[] {
  const routes = getCanonicalRouteEntries().map((e) => e.path);
  return Array.from(new Set(routes));
}
