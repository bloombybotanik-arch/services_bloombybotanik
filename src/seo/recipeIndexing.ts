import { CANONICAL_RECIPES } from '../data/canonicalRecipesRegistry';
import { HERBIER_RECIPES } from '../data/herbierRecipesRegistry';

type RecipeIndexingRecord = {
  canonicalUrl?: string;
  title?: string;
  subtitle?: string;
  summary?: string;
  description?: string;
  metaDescription?: string;
  traditionalWisdom?: string;
  heritage?: {
    quote?: string;
    description?: string;
  };
  instructions?: string[];
};

const PATHOLOGY_TERMS =
  /patholog|dermatos|eczema|psoriasis|acne|diabet|maladie|cancer|tumeur|sibo|arthr|polyarthr|auto.?immune|neurogenese|depress|insomn|anxiet|migraine|asthme|infection|epilep|alzheimer|parkinson|ulcere/i;
const HEALTH_CLAIM_TERMS =
  /efficace|modulateur|immunit|neurogenese|traiter|soigner|guerir|depuratif|anti.?inflamm|antibacterien|antiviral|hypoglycemiant|reparat|regenerateur/i;

function isSensitiveRecipe(record: RecipeIndexingRecord): boolean {
  const path = record.canonicalUrl || '';
  if (!path.startsWith('/recettes/phytotherapie/')) return false;

  const visibleCopy = [
    record.title,
    record.subtitle,
    record.summary,
    record.description,
    record.metaDescription,
    record.traditionalWisdom,
    record.heritage?.quote,
    record.heritage?.description,
    ...(record.instructions || []),
  ]
    .filter(Boolean)
    .join(' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  return PATHOLOGY_TERMS.test(visibleCopy);
}

export function isSensitivePhytotherapyPath(path: string): boolean {
  const normalizedPath = path.endsWith('/') ? path : `${path}/`;
  return [...HERBIER_RECIPES, ...CANONICAL_RECIPES].some(
    (recipe) => recipe.canonicalUrl === normalizedPath && isSensitiveRecipe(recipe)
  );
}

export function isSensitivePhytotherapyRecipe(record: RecipeIndexingRecord): boolean {
  return isSensitiveRecipe(record);
}

export function getPublicRecipeSubtitle(subtitle?: string): string {
  if (!subtitle) return '';
  const normalizedSubtitle = subtitle
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return HEALTH_CLAIM_TERMS.test(normalizedSubtitle)
    ? 'Fiche pédagogique de préparation botanique, avec des repères sur les ingrédients et les précautions.'
    : subtitle;
}

// ---------------------------------------------------------------------------
// Variantes quasi identiques : on n'indexe qu'une fiche par plante.
// Les autres restent accessibles (liens internes), mais en noindex,follow et
// hors plan du site, pour ne pas diluer l'indexation avec des doublons.
// ---------------------------------------------------------------------------

// Ordre de préférence de la fiche conservée pour une même plante (gastronomie).
const GASTRONOMY_VARIANT_PREFERENCE = ['huile', 'miel', 'vinaigre', 'beurre-ghee', 'sucre'];

// Fiches « produit » déclinant la fiche principale « artichaut » (formats et dosages).
const PHYTO_NOINDEX_VARIANT_SLUGS = new Set([
  'artichaut-classique-750-ml',
  'artichaut-intense-750-ml',
  'artichaut-citron-750-ml',
  'artichaut-base-quotidienne-24-h',
]);

let cachedVariantPaths: Set<string> | null = null;

function buildLowValueVariantPaths(): Set<string> {
  const result = new Set<string>();
  const groups = new Map<string, Array<{ rank: number; url: string }>>();

  for (const recipe of HERBIER_RECIPES as Array<{ canonicalUrl: string; slug: string }>) {
    const url = recipe.canonicalUrl.endsWith('/') ? recipe.canonicalUrl : `${recipe.canonicalUrl}/`;

    if (url.startsWith('/recettes/phytotherapie/') && PHYTO_NOINDEX_VARIANT_SLUGS.has(recipe.slug)) {
      result.add(url);
      continue;
    }

    if (!url.startsWith('/recettes/gastronomie/')) continue;
    const suffix = GASTRONOMY_VARIANT_PREFERENCE.find((sfx) => recipe.slug.endsWith(`-${sfx}`));
    if (!suffix) continue;
    const base = recipe.slug.slice(0, -(suffix.length + 1));
    const list = groups.get(base) || [];
    list.push({ rank: GASTRONOMY_VARIANT_PREFERENCE.indexOf(suffix), url });
    groups.set(base, list);
  }

  for (const list of groups.values()) {
    list.sort((a, b) => a.rank - b.rank);
    for (const variant of list.slice(1)) result.add(variant.url);
  }
  return result;
}

export function isLowValueRecipeVariantPath(path: string): boolean {
  const normalizedPath = path.endsWith('/') ? path : `${path}/`;
  if (!cachedVariantPaths) cachedVariantPaths = buildLowValueVariantPaths();
  return cachedVariantPaths.has(normalizedPath);
}

// Fiche à ne pas indexer ni lister dans le plan du site (sensible ou variante redondante).
export function isNoindexRecipePath(path: string): boolean {
  return isSensitivePhytotherapyPath(path) || isLowValueRecipeVariantPath(path);
}

export function isNoindexRecipeRecord(record: RecipeIndexingRecord): boolean {
  return isSensitiveRecipe(record) || (!!record.canonicalUrl && isLowValueRecipeVariantPath(record.canonicalUrl));
}
