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
