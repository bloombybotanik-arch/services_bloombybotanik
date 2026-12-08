import { getBloomLabSoloPrice } from '../config/christmasOffer';
import { blogPosts } from '../data/blogPosts';
import {
  CANONICAL_RECIPES,
  getRecipeByPath,
  RECIPES_BY_CATEGORY,
} from '../data/canonicalRecipesRegistry';
import {
  getHerbierRecipeByPath,
  getHerbierRecipesByCategory,
} from '../data/herbierRecipesRegistry';
import { getProductSheets } from '../data/productDetailsData';
import { plantsDatabase } from '../data/therapeuticData';
import { unifiedBotanicalDatabase } from '../data/unifiedBotanicalData';
import { getRouteMeta, ROUTES_META, RouteMeta, SITE_ORIGIN } from './routesMeta';
import { getPublicRecipeSubtitle, isSensitivePhytotherapyPath } from './recipeIndexing';
import {
  BLOOM_DOMAIN,
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildProductSchema,
  buildWebSiteSchema,
  filterAllowedSchemas,
} from './schemaBuilders';
import { CollectedSsrSeo } from './ssrSeoContext';

export interface ResolvedServerSeo {
  normalizedPath: string;
  canonicalPath: string;
  canonicalUrl: string;
  title: string;
  description: string;
  h1: string;
  ogType: 'website' | 'product' | 'article';
  image1200: string;
  image1080: string;
  alt: string;
  robots: string;
  xRobotsTag: string;
  statusCode: number;
  isNotFound: boolean;
  isNoindex: boolean;
  rootSchemaGraph: Record<string, any>;
  pageSchemas: Record<string, any>[];
  lang: 'fr' | 'en' | 'de';
}

const PRIVATE_NOINDEX_PREFIXES = [
  '/admin/',
  '/panier/',
  '/checkout/',
  '/commande/',
  '/compte/',
  '/activation/',
  '/en-attente/',
  '/newsletter/',
  '/merci/',
  '/en/merci/',
  '/de/merci/',
];

export function isPathologyNoindexPath(normalizedPath: string): boolean {
  const clean = normalizedPath.toLowerCase();
  return (
    clean === '/academie/protocoles/psoriasis/' ||
    clean === '/academie/protocoles/sibo/' ||
    clean === '/academie/protocoles/decalcification-pineale/' ||
    clean === '/phytotherapie-reset/protocole-psoriasis/' ||
    clean === '/phytotherapie-reset/protocole-sibo/' ||
    clean.includes('psoriasis')
  );
}

export function isEnLocalePath(normalizedPath: string): boolean {
  return normalizedPath === '/en/' || normalizedPath.startsWith('/en/');
}

function getValidProductIds(): Set<string> {
  const productSheets = getProductSheets('fr');
  return new Set<string>([
    ...Object.keys(productSheets),
    'duo-argiles',
    'kit-hiver',
    'coffret-decouverte-bloomlab',
    'kits-botaniques-reassort',
    'complexe-mineral-trio-action',
    'algue-sea-moss',
    'chondrus',
  ]);
}

function getValidHerbierSlugs(): Set<string> {
  return new Set<string>([
    'chaga_vitality',
    'urtica_dioica',
    'melissa_officinalis',
    'curcuma_longa_poivre',
    'zingiber_officinale',
    'rosmarinus_officinalis',
    'lavandula_angustifolia',
    'artichaut',
    ...(plantsDatabase || []).map((p: any) => p.plant_id).filter(Boolean),
    ...(unifiedBotanicalDatabase || [])
      .flatMap((u: any) => [u.id, u.slug || ''].filter(Boolean)),
  ]);
}

function buildBreadcrumbItems(normalizedPath: string, canonical: string, title: string) {
  const cleanLabel = title.split('|')[0].split('—')[0].trim();
  const rootItem = { name: 'Accueil', item: '/' };

  if (
    normalizedPath === '/bloomlab/' ||
    normalizedPath === '/produit/bloomlab/' ||
    normalizedPath === '/boutique/bloomlab/'
  ) {
    return [
      rootItem,
      { name: 'Boutique', item: '/boutique/' },
      { name: 'BloomLab®', item: canonical },
    ];
  }

  if (normalizedPath.startsWith('/boutique/') && normalizedPath !== '/boutique/') {
    return [
      rootItem,
      { name: 'Boutique', item: '/boutique/' },
      { name: cleanLabel || title, item: canonical },
    ];
  }

  if (normalizedPath.startsWith('/recettes/')) {
    if (normalizedPath === '/recettes/') {
      return [rootItem, { name: 'Recettes Botaniques', item: canonical }];
    }
    return [
      rootItem,
      { name: 'Recettes Botaniques', item: '/recettes/' },
      { name: cleanLabel || title, item: canonical },
    ];
  }

  if (normalizedPath.startsWith('/academie/') && normalizedPath !== '/academie/') {
    const academieItem = { name: 'Académie', item: '/academie/' };
    if (
      normalizedPath.startsWith('/academie/comprendre-le-corps/') &&
      normalizedPath !== '/academie/comprendre-le-corps/'
    ) {
      return [
        rootItem,
        academieItem,
        { name: 'Comprendre le Corps', item: '/academie/comprendre-le-corps/' },
        { name: cleanLabel || title, item: canonical },
      ];
    }
    if (
      normalizedPath.startsWith('/academie/protocoles/') &&
      normalizedPath !== '/academie/protocoles/'
    ) {
      return [
        rootItem,
        academieItem,
        { name: 'Protocoles', item: '/academie/protocoles/' },
        { name: cleanLabel || title, item: canonical },
      ];
    }
    if (
      normalizedPath.startsWith('/academie/nutrition-et-micronutrition/') &&
      normalizedPath !== '/academie/nutrition-et-micronutrition/'
    ) {
      return [
        rootItem,
        academieItem,
        { name: 'Nutrition & Micronutrition', item: '/academie/nutrition-et-micronutrition/' },
        { name: cleanLabel || title, item: canonical },
      ];
    }
    if (
      normalizedPath.startsWith('/academie/reset-homeostasique/') &&
      normalizedPath !== '/academie/reset-homeostasique/'
    ) {
      return [
        rootItem,
        academieItem,
        { name: 'Reset Homéostasique', item: '/academie/reset-homeostasique/' },
        { name: cleanLabel || title, item: canonical },
      ];
    }
    return [rootItem, academieItem, { name: cleanLabel || title, item: canonical }];
  }

  if (normalizedPath.startsWith('/articles/') && normalizedPath !== '/articles/') {
    return [
      rootItem,
      { name: 'Articles & Savoirs', item: '/articles/' },
      { name: cleanLabel || title, item: canonical },
    ];
  }

  return [rootItem, { name: cleanLabel || title, item: canonical }];
}

function resolveCanonicalPath(
  normalizedPath: string,
  matchedPostSlug: string | null = null,
  localePrefix: string | null = null
): string {
  if (localePrefix) return normalizedPath;
  if (matchedPostSlug) return `/articles/${matchedPostSlug}/`;
  if (isPathologyNoindexPath(normalizedPath)) return normalizedPath;

  const routeMeta = getRouteMeta(normalizedPath);
  if (routeMeta?.canonical) return routeMeta.canonical;

  if (normalizedPath.startsWith('/academie/herbier/') && normalizedPath !== '/academie/herbier/') {
    return '/academie/herbier/';
  }

  if (
    normalizedPath === '/bloomlab/' ||
    normalizedPath === '/boutique/bloomlab/' ||
    normalizedPath === '/produit/bloomlab/' ||
    normalizedPath === '/machine/' ||
    normalizedPath === '/bloomlab-extracteur-botanique-et-infuseur-dhuile-intelligent-6-en-1/'
  ) {
    return '/bloomlab/';
  }

  if (
    normalizedPath === '/academie/comprendre-le-corps/7-terrains/' ||
    normalizedPath === '/comprendre-le-corps/7-terrains/' ||
    normalizedPath === '/terrains/'
  ) {
    return '/academie/comprendre-le-corps/7-terrains/';
  }

  if (
    normalizedPath === '/academie/reset-homeostasique/' ||
    normalizedPath === '/academie/comprendre-le-corps/reset-homeostasique/' ||
    normalizedPath === '/comprendre-le-corps/reset-homeostasique/' ||
    normalizedPath === '/reset-homeostasique/' ||
    normalizedPath === '/phytotherapie-reset/' ||
    normalizedPath === '/phytotherapie/'
  ) {
    return '/academie/reset-homeostasique/';
  }

  if (
    normalizedPath === '/academie/protocoles/' ||
    normalizedPath === '/protocoles/' ||
    normalizedPath.startsWith('/protocoles/') ||
    normalizedPath.startsWith('/protocoles-systemiques/') ||
    normalizedPath.startsWith('/phytotherapie-reset/') ||
    normalizedPath === '/votre-pratique/' ||
    normalizedPath === '/parcours/'
  ) {
    return '/academie/protocoles/';
  }

  return normalizedPath;
}

function buildNotFoundResolution(normalizedPath: string): ResolvedServerSeo {
  const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;
  const title = 'Page introuvable — Erreur 404 | Bloom by BotaniK';
  const description = 'La page demandée est introuvable ou a été déplacée.';
  return {
    normalizedPath,
    canonicalPath: normalizedPath,
    canonicalUrl,
    title,
    description,
    h1: 'Page introuvable',
    ogType: 'website',
    image1200: '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg',
    image1080: '/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg',
    alt: 'Bloom by BotaniK — Page introuvable',
    robots: 'noindex, nofollow',
    xRobotsTag: 'noindex, nofollow',
    statusCode: 404,
    isNotFound: true,
    isNoindex: true,
    rootSchemaGraph: {
      '@context': 'https://schema.org',
      '@graph': [buildOrganizationSchema(), buildWebSiteSchema()],
    },
    pageSchemas: [],
    lang: 'fr',
  };
}

export function resolveServerSeo(
  reqPath: string,
  collectedSeo?: CollectedSsrSeo | null
): ResolvedServerSeo {
  const parsedUrl = new URL(reqPath || '/', SITE_ORIGIN);
  const pathOnly = parsedUrl.pathname || '/';
  const clean = pathOnly.replace(/\/$/, '') + '/';
  const normalized = clean === '//' ? '/' : clean;
  const queryPageRaw = parsedUrl.searchParams.get('page');
  const queryPageNum = queryPageRaw && /^\d+$/.test(queryPageRaw) ? parseInt(queryPageRaw, 10) : null;

  if (normalized === '/__not_found__/') {
    return buildNotFoundResolution('/404/');
  }

  // 1. Catalogue et fiches /recettes/*
  if (
    (pathOnly === '/recettes' || pathOnly.startsWith('/recettes/')) &&
    normalized !== '/recettes/culinaires/soupe-beaute-tremella/'
  ) {
    const cleanRecipePath = normalized;
    const isRecipeNoindex = isPathologyNoindexPath(cleanRecipePath);
    const isSensitiveRecipe = isSensitivePhytotherapyPath(cleanRecipePath);

    const herbierRecipe = getHerbierRecipeByPath(cleanRecipePath);
    if (herbierRecipe) {
      const isIncomplete = !herbierRecipe.ingredients?.length || !herbierRecipe.instructions?.length;
      const isStrict = isRecipeNoindex || isSensitiveRecipe || isIncomplete;
      const recipeRobots = isRecipeNoindex || isSensitiveRecipe
        ? 'noindex, follow'
        : isIncomplete
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1';
      const canonicalUrl = `${BLOOM_DOMAIN}${herbierRecipe.canonicalUrl}`;
      const title = `${herbierRecipe.title} — Recette ${herbierRecipe.categoryLabel} | Bloom`;
      const herbierMeta = herbierRecipe as any;
      const description = getPublicRecipeSubtitle(herbierMeta.metaDescription || herbierRecipe.subtitle || title).slice(0, 158);
      const image1200 = herbierRecipe.image || '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg';

      const articleSchema = buildArticleSchema({
        headline: herbierRecipe.title,
        description,
        url: canonicalUrl,
        images: [image1200],
        datePublished: herbierRecipe.datePublished,
        dateModified: herbierRecipe.dateModified,
        articleSection: `Herbier Botanique · ${herbierRecipe.categoryLabel}`,
        keywords: Array.isArray(herbierMeta.keywords)
          ? herbierMeta.keywords.join(', ')
          : herbierRecipe.terrains?.filter((terrain) => terrain !== 'Thérapeutique').join(', '),
      });
      const breadcrumb = buildBreadcrumbSchema(
        buildBreadcrumbItems(cleanRecipePath, canonicalUrl, herbierRecipe.title)
      );

      return {
        normalizedPath: cleanRecipePath,
        canonicalPath: herbierRecipe.canonicalUrl,
        canonicalUrl,
        title,
        description,
        h1: herbierRecipe.title,
        ogType: 'article',
        image1200,
        image1080: image1200,
        alt: herbierRecipe.imageAlt || herbierRecipe.title,
        robots: recipeRobots,
        xRobotsTag: recipeRobots,
        statusCode: 200,
        isNotFound: false,
        isNoindex: isStrict,
        rootSchemaGraph: {
          '@context': 'https://schema.org',
          '@graph': [
            buildOrganizationSchema(),
            buildWebSiteSchema(),
            { '@type': 'BreadcrumbList', itemListElement: breadcrumb.itemListElement },
          ],
        },
        pageSchemas: isStrict ? [] : [articleSchema],
        lang: 'fr',
      };
    }

    const canonicalRecipe = getRecipeByPath(cleanRecipePath);
    if (canonicalRecipe) {
      const isIncomplete = !canonicalRecipe.ingredients?.length || !canonicalRecipe.instructions?.length;
      const isStrict = isRecipeNoindex || isSensitiveRecipe || isIncomplete;
      const recipeRobots = isRecipeNoindex || isSensitiveRecipe
        ? 'noindex, follow'
        : isIncomplete
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1';
      const canonicalUrl = `${BLOOM_DOMAIN}${canonicalRecipe.canonicalUrl}`;
      const title = `${canonicalRecipe.title} — Recette ${canonicalRecipe.categoryLabel} | Bloom`;
      const canonicalMeta = canonicalRecipe as any;
      const description = getPublicRecipeSubtitle(canonicalMeta.metaDescription || canonicalRecipe.summary || title).slice(0, 158);
      const image1200 = canonicalRecipe.image || '/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg';

      const articleSchema = buildArticleSchema({
        headline: canonicalRecipe.title,
        description,
        url: canonicalUrl,
        images: [image1200],
        datePublished: canonicalRecipe.datePublished,
        dateModified: canonicalRecipe.dateModified,
        articleSection: `Atelier Botanique · ${canonicalRecipe.categoryLabel}`,
        keywords: Array.isArray(canonicalMeta.keywords) ? canonicalMeta.keywords.join(', ') : canonicalRecipe.categoryLabel,
      });
      const breadcrumb = buildBreadcrumbSchema(
        buildBreadcrumbItems(cleanRecipePath, canonicalUrl, canonicalRecipe.title)
      );

      return {
        normalizedPath: cleanRecipePath,
        canonicalPath: canonicalRecipe.canonicalUrl,
        canonicalUrl,
        title,
        description,
        h1: canonicalRecipe.title,
        ogType: 'article',
        image1200,
        image1080: image1200,
        alt: canonicalRecipe.imageAlt || canonicalRecipe.title,
        robots: recipeRobots,
        xRobotsTag: recipeRobots,
        statusCode: 200,
        isNotFound: false,
        isNoindex: isStrict,
        rootSchemaGraph: {
          '@context': 'https://schema.org',
          '@graph': [
            buildOrganizationSchema(),
            buildWebSiteSchema(),
            { '@type': 'BreadcrumbList', itemListElement: breadcrumb.itemListElement },
          ],
        },
        pageSchemas: isStrict ? [] : [articleSchema],
        lang: 'fr',
      };
    }

    if (cleanRecipePath === '/recettes/') {
      const pageNum = queryPageNum ?? 1;
      const totalHubPages = Math.max(1, Math.ceil(CANONICAL_RECIPES.length / 24));
      if (pageNum < 1 || pageNum > totalHubPages) {
        return buildNotFoundResolution(cleanRecipePath);
      }
      const canonicalPath = pageNum > 1 ? `/recettes/?page=${pageNum}` : '/recettes/';
      const canonicalUrl = `${BLOOM_DOMAIN}${canonicalPath}`;
      const baseMeta = getRouteMeta('/recettes/');
      const title =
        pageNum > 1
          ? `Catalogue des Recettes Botaniques (Page ${pageNum}) | Bloom by BotaniK`
          : baseMeta?.title || 'Catalogue des Recettes Botaniques | Bloom by BotaniK';
      const description =
        baseMeta?.description ||
        'Découvrez toutes nos préparations botaniques maison sur mesure avec BloomLab®.';
      const breadcrumb = buildBreadcrumbSchema(
        buildBreadcrumbItems('/recettes/', canonicalUrl, 'Recettes Botaniques')
      );
      return {
        normalizedPath: cleanRecipePath,
        canonicalPath,
        canonicalUrl,
        title,
        description,
        h1: baseMeta?.h1 || 'Catalogue des Recettes Botaniques Bloom',
        ogType: 'website',
        image1200: baseMeta?.image1200 || '/images/og/recettes-maison-herboristerie-1200x630.jpg',
        image1080: baseMeta?.image1080 || '/images/og/recettes-maison-herboristerie-1080x1080.jpg',
        alt: baseMeta?.alt || 'Catalogue des Recettes Botaniques Bloom',
        robots: 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1',
        xRobotsTag: 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1',
        statusCode: 200,
        isNotFound: false,
        isNoindex: false,
        rootSchemaGraph: {
          '@context': 'https://schema.org',
          '@graph': [
            buildOrganizationSchema(),
            buildWebSiteSchema(),
            { '@type': 'BreadcrumbList', itemListElement: breadcrumb.itemListElement },
          ],
        },
        pageSchemas: [],
        lang: 'fr',
      };
    }

    if (
      cleanRecipePath === '/recettes/cosmetiques/' ||
      /^\/recettes\/cosmetiques\/page\/\d+\/$/.test(cleanRecipePath)
    ) {
      const canonicalUrl = `${BLOOM_DOMAIN}/cosmetiques-naturels-diy/`;
      const breadcrumb = buildBreadcrumbSchema([
        { name: 'Accueil', item: '/' },
        { name: 'Cosmétique Botanique Maison', item: canonicalUrl },
      ]);
      return {
        normalizedPath: cleanRecipePath,
        canonicalPath: '/cosmetiques-naturels-diy/',
        canonicalUrl,
        title: 'Cosmétique Botanique Maison : Macérâts, Sérums & Baumes | Bloom',
        description: 'Sérums, huiles et soins capillaires préparés avec votre BloomLab®.',
        h1: 'Cosmétique Botanique Maison',
        ogType: 'website',
        image1200: '/images/og/cosmetiques-naturels-diy-1200x630.jpg',
        image1080: '/images/og/cosmetiques-naturels-diy-1080x1080.jpg',
        alt: 'Cosmétique Botanique Maison Bloom',
        robots: 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1',
        xRobotsTag: 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1',
        statusCode: 200,
        isNotFound: false,
        isNoindex: false,
        rootSchemaGraph: {
          '@context': 'https://schema.org',
          '@graph': [
            buildOrganizationSchema(),
            buildWebSiteSchema(),
            { '@type': 'BreadcrumbList', itemListElement: breadcrumb.itemListElement },
          ],
        },
        pageSchemas: [],
        lang: 'fr',
      };
    }

    const catMatch = cleanRecipePath.match(
      /^\/recettes\/(phytotherapie|gastronomie|culinaires|parcours-botaniques)\/(?:page\/(\d+)\/)?$/
    );
    if (catMatch) {
      const category = catMatch[1] as
        | 'phytotherapie'
        | 'gastronomie'
        | 'culinaires'
        | 'parcours-botaniques';
      const pageNum = catMatch[2] ? parseInt(catMatch[2], 10) : queryPageNum ?? 1;
      const itemsCount =
        category === 'phytotherapie' || category === 'gastronomie'
          ? getHerbierRecipesByCategory(category).length
          : (RECIPES_BY_CATEGORY[category === 'culinaires' ? 'culinaire' : 'parcours-guide'] || [])
              .length;
      const pageSize = category === 'phytotherapie' || category === 'gastronomie' ? 18 : 24;
      const totalPages = Math.max(1, Math.ceil(itemsCount / pageSize));
      if (pageNum < 1 || pageNum > totalPages) {
        return buildNotFoundResolution(cleanRecipePath);
      }

      const categoryLabels: Record<string, string> = {
        phytotherapie: 'Recettes de Phytothérapie',
        gastronomie: 'Recettes de Gastronomie Botanique',
        culinaires: 'Recettes Culinaires Botaniques',
        'parcours-botaniques': 'Parcours & Élixirs Botaniques',
      };
      const catLabel = categoryLabels[category];
      const canonicalPath =
        pageNum > 1
          ? catMatch[2]
            ? cleanRecipePath
            : `/recettes/${category}/?page=${pageNum}`
          : `/recettes/${category}/`;
      const canonicalUrl = `${BLOOM_DOMAIN}${canonicalPath}`;
      const title = `${catLabel}${pageNum > 1 ? ` (Page ${pageNum})` : ''} | Bloom by BotaniK`;
      const description = `Découvrez nos ${itemsCount} protocoles et créations maison en ${catLabel.toLowerCase()} avec la méthode BloomLab®.`;
      const breadcrumb = buildBreadcrumbSchema(
        buildBreadcrumbItems(cleanRecipePath, canonicalUrl, catLabel)
      );

      return {
        normalizedPath: cleanRecipePath,
        canonicalPath,
        canonicalUrl,
        title,
        description,
        h1: catLabel,
        ogType: 'website',
        image1200: '/images/og/recettes-maison-herboristerie-1200x630.jpg',
        image1080: '/images/og/recettes-maison-herboristerie-1080x1080.jpg',
        alt: `${catLabel} — Bloom by BotaniK`,
        robots: 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1',
        xRobotsTag: 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1',
        statusCode: 200,
        isNotFound: false,
        isNoindex: false,
        rootSchemaGraph: {
          '@context': 'https://schema.org',
          '@graph': [
            buildOrganizationSchema(),
            buildWebSiteSchema(),
            { '@type': 'BreadcrumbList', itemListElement: breadcrumb.itemListElement },
          ],
        },
        pageSchemas: [],
        lang: 'fr',
      };
    }

    return buildNotFoundResolution(cleanRecipePath);
  }

  // 2. Routes éditoriales, boutique, articles, blog, herbiers
  const localeMatch = normalized.match(/^\/(en|de)(\/.*)?$/);
  const localePrefix = localeMatch ? localeMatch[1] : null;
  const baseNormalized = localeMatch ? localeMatch[2] || '/' : normalized;
  const lang: 'fr' | 'en' | 'de' =
    localePrefix === 'en' ? 'en' : localePrefix === 'de' ? 'de' : 'fr';

  let route: RouteMeta | undefined =
    getRouteMeta(normalized) || ROUTES_META[normalized] || ROUTES_META[pathOnly];
  if (!route && localePrefix) {
    const baseRoute = getRouteMeta(baseNormalized) || ROUTES_META[baseNormalized];
    if (baseRoute) {
      route = {
        ...baseRoute,
        path: normalized,
        canonical: normalized,
        title:
          baseNormalized === '/bloomlab/' && localePrefix === 'en'
            ? 'BloomLab® — Precision Botanical Extractor & 100 Recipes | Bloom by BotaniK'
            : `${baseRoute.title} (${localePrefix.toUpperCase()})`,
      };
    }
  }

  let matchedPostSlug: string | null = null;
  let matchedPostData: any = null;

  if (!route && (baseNormalized.startsWith('/articles/') || baseNormalized.startsWith('/blog/'))) {
    const slug = baseNormalized.replace(/^\/(?:articles|blog)\//, '').replace(/\/$/, '');
    const matchedPost = blogPosts.find((p: any) => p.slug === slug);
    if (matchedPost) {
      matchedPostSlug = matchedPost.slug;
      matchedPostData = matchedPost;
      const postTitle =
        matchedPost.metaTitle?.fr || `${matchedPost.title?.fr || 'Article Botanique'} | Bloom by BotaniK`;
      const postDesc = (matchedPost.metaDescription?.fr || matchedPost.excerpt?.fr || postTitle).slice(
        0,
        158
      );
      const postImg = matchedPost.image?.startsWith('http')
        ? matchedPost.image.replace('https://bloombybotanik.com', '')
        : matchedPost.image?.startsWith('/')
        ? matchedPost.image
        : '/images/og/articles-savoirs-herboristerie-botanique-1200x630.jpg';
      const postImgSq = matchedPost.imageSquare?.startsWith('http')
        ? matchedPost.imageSquare.replace('https://bloombybotanik.com', '')
        : matchedPost.imageSquare?.startsWith('/')
        ? matchedPost.imageSquare
        : postImg;
      const postAlt = matchedPost.imageAlt || matchedPost.title?.fr || 'Article Botanique Bloom';
      route = {
        path: normalized,
        canonical: `/articles/${matchedPost.slug}/`,
        title: postTitle,
        h1: matchedPost.title?.fr || postTitle,
        description: postDesc,
        image1200: postImg,
        image1080: postImgSq,
        alt: postAlt,
        type: 'article',
        datePublished: matchedPost.date
          ? `${matchedPost.date}T08:00:00+01:00`
          : '2026-10-01T08:00:00+01:00',
        dateModified: matchedPost.date
          ? `${matchedPost.date}T08:00:00+01:00`
          : '2026-11-18T10:00:00+01:00',
        images: [{ url: postImg, alt: postAlt }],
      };
    }
  }

  let matchedProductId: string | null = null;
  let matchedProductSheet: any = null;
  if (
    !route &&
    (baseNormalized.startsWith('/boutique/') || baseNormalized.startsWith('/produit/')) &&
    baseNormalized !== '/boutique/'
  ) {
    const prodId = baseNormalized.replace(/^\/(?:boutique|produit)\//, '').replace(/\/$/, '');
    const validProductIds = getValidProductIds();
    if (validProductIds.has(prodId)) {
      const productSheets = getProductSheets('fr');
      const sheetKey =
        prodId === 'duo-argiles'
          ? 'kit-reset'
          : prodId === 'kit-hiver'
          ? 'kit-bouclier-hiver'
          : prodId;
      const sheet = productSheets[sheetKey] || productSheets[prodId];
      if (sheet) {
        matchedProductId = prodId;
        matchedProductSheet = sheet;
        route = {
          path: normalized,
          canonical: `/boutique/${prodId}/`,
          title: `${sheet.name} | Bloom by BotaniK`,
          h1: sheet.name,
          description: (sheet.tagline || sheet.description || sheet.name).slice(0, 158),
          image1200: '/images/og/bloomlab-extracteur-botanique-1200x630.jpg',
          image1080: '/images/og/bloomlab-extracteur-botanique-1080x1080.jpg',
          alt: sheet.name,
          type: 'product',
          price: String(sheet.price || ''),
          sku: prodId,
          images: [
            {
              url: sheet.image || '/images/og/bloomlab-extracteur-botanique-1200x630.jpg',
              alt: sheet.name,
            },
          ],
        };
      }
    }
  }

  if (!route && baseNormalized.startsWith('/academie/herbier/') && baseNormalized !== '/academie/herbier/') {
    const herbierSlug = baseNormalized.replace(/^\/academie\/herbier\//, '').replace(/\/$/, '');
    const validHerbierSlugs = getValidHerbierSlugs();
    if (validHerbierSlugs.has(herbierSlug)) {
      const readable = herbierSlug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      route = {
        path: normalized,
        canonical: '/academie/herbier/',
        title: `${readable} — Herbier Botanique | Bloom by BotaniK`,
        h1: readable,
        description: `${readable} — Fiche monographique de l'herbier botanique Bloom by BotaniK.`,
        image1200: '/images/og/bloomlab-extracteur-botanique-1200x630.jpg',
        image1080: '/images/og/bloomlab-extracteur-botanique-1080x1080.jpg',
        alt: `${readable} — Bloom by BotaniK`,
        type: 'article',
        images: [
          { url: '/images/og/bloomlab-extracteur-botanique-1200x630.jpg', alt: readable },
        ],
      };
    }
  }

  if (!route) {
    return buildNotFoundResolution(normalized);
  }

  const canonicalPath = resolveCanonicalPath(normalized, matchedPostSlug, localePrefix);
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;

  const isPrivateNoindex = PRIVATE_NOINDEX_PREFIXES.some((prefix) =>
    normalized.startsWith(prefix)
  );
  const isPathologyNoindex = isPathologyNoindexPath(normalized) || Boolean(route.noindex);
  const isEnRoute = isEnLocalePath(normalized);
  const isNoindex = isPrivateNoindex || isPathologyNoindex || Boolean(collectedSeo?.noindex);

  const robots = isNoindex
    ? 'noindex, nofollow'
    : isEnRoute
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1';

  const finalTitle = collectedSeo?.title || route.title;
  const finalDesc = collectedSeo?.description || route.description;
  const finalOgType: 'website' | 'product' | 'article' =
    collectedSeo?.ogType ||
    (canonicalPath === '/bloomlab/' || route.type === 'product'
      ? 'product'
      : route.type === 'article'
      ? 'article'
      : 'website');

  const breadcrumb = buildBreadcrumbSchema(
    buildBreadcrumbItems(normalized, canonicalUrl, finalTitle)
  );

  const rootNodes: Record<string, any>[] = [
    buildOrganizationSchema(),
    buildWebSiteSchema(),
  ];
  if (canonicalPath !== '/') {
    rootNodes.push({ '@type': 'BreadcrumbList', itemListElement: breadcrumb.itemListElement });
  }

  let pageSchemas: Record<string, any>[] = [];
  if (collectedSeo?.schemas && collectedSeo.schemas.length > 0) {
    pageSchemas = filterAllowedSchemas(collectedSeo.schemas).filter(
      (s) => s['@type'] !== 'Organization' && s['@type'] !== 'WebSite' && s['@type'] !== 'BreadcrumbList'
    );
  } else if (canonicalPath === '/') {
    pageSchemas = [
      buildProductSchema({
        id: `${SITE_ORIGIN}/#product`,
        productId: 'coffret-decouverte-bloomlab',
        name: 'Coffret Découverte BloomLab®',
        description:
          'Extracteur botanique thermique à infusion contrôlée BloomLab® (cuve 100 % Inox 304 sans revêtement PTFE/PFAS, 0 à 121 °C, minuterie jusqu’à 12 h) avec 2 kits botaniques (2 × 50 g), accessoire de filtration fine et guide illustré 1er Cycle en 2 h.',
        images: [
          '/img/produit/bloomlab-face-1200x1200.jpg',
          '/images/2.png',
          '/images/3.png',
          '/images/4.png',
        ],
        sku: 'BLOOMLAB-COFFRET',
        mpn: 'BLOOMLAB-COFFRET',
        url: '/',
        price: 269,
        sellerName: 'SAS GLOBSELL',
      }),
    ];
  } else if (canonicalPath === '/bloomlab/') {
    pageSchemas = [
      buildProductSchema({
        id: `${SITE_ORIGIN}/bloomlab/#product`,
        productId: 'bloomlab',
        name: 'BloomLab® — Extracteur Botanique de Précision',
        description: finalDesc,
        images: [
          '/images/1.png',
          '/images/2.png',
          '/images/8.png',
          '/img/produit/bloomlab-face-1200x1200.jpg',
        ],
        sku: 'BLOOMLAB-V2',
        mpn: 'BLOOMLAB-V2',
        url: '/bloomlab/',
        price: getBloomLabSoloPrice(),
        sellerName: 'Bloom by BotaniK',
      }),
    ];
  } else if (matchedProductId && matchedProductSheet) {
    pageSchemas = [
      buildProductSchema({
        id: `${SITE_ORIGIN}/boutique/${matchedProductId}/#product`,
        productId: matchedProductId,
        name: matchedProductSheet.name,
        description: matchedProductSheet.description || finalDesc,
        images: Array.isArray(matchedProductSheet.images) && matchedProductSheet.images.length > 0
          ? matchedProductSheet.images
          : [route.image1080, route.image1200],
        sku: matchedProductId,
        mpn: `BLOOM-${matchedProductId.toUpperCase()}`,
        url: `/boutique/${matchedProductId}/`,
        price: Number(matchedProductSheet.price || 0),
        sellerName: 'Bloom by BotaniK',
      }),
    ];
  } else if (route.type === 'article' || normalized === '/recettes/culinaires/soupe-beaute-tremella/') {
    pageSchemas = [
      buildArticleSchema({
        headline: route.h1 || finalTitle,
        description: finalDesc,
        url: canonicalUrl,
        images: [route.image1200, route.image1080],
        datePublished: route.datePublished || '2026-09-01T08:00:00+02:00',
        dateModified: route.dateModified || '2026-11-18T10:00:00+01:00',
        articleSection: matchedPostData?.category || 'Botanique & Extraction',
        isPaywalled: Boolean(route.isPaywalled),
      }),
    ];
  }

  // Deduplicate pageSchemas by @id (preserving first occurrence)
  const seenSchemaIds = new Set<string>();
  const dedupedPageSchemas = filterAllowedSchemas(pageSchemas).filter((schema) => {
    const schemaId = typeof schema?.['@id'] === 'string' ? schema['@id'] : null;
    if (schemaId) {
      if (seenSchemaIds.has(schemaId)) return false;
      seenSchemaIds.add(schemaId);
    }
    return true;
  });

  return {
    normalizedPath: normalized,
    canonicalPath,
    canonicalUrl,
    title: finalTitle,
    description: finalDesc,
    h1: route.h1 || finalTitle,
    ogType: finalOgType,
    image1200: route.image1200,
    image1080: route.image1080,
    alt: route.alt,
    robots,
    xRobotsTag: robots,
    statusCode: 200,
    isNotFound: false,
    isNoindex,
    rootSchemaGraph: {
      '@context': 'https://schema.org',
      '@graph': rootNodes,
    },
    pageSchemas: dedupedPageSchemas,
    lang,
  };
}
