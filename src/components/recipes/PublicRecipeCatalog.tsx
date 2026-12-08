import React, { useEffect, useMemo } from 'react';
import { ArrowLeft, AlertTriangle, CheckCircle2, Clock, FlaskConical, Leaf, ShieldCheck } from 'lucide-react';
import RecipesContent from '../../RecipesContent';
import CosmeticsContent from '../../CosmeticsContent';
import { Language, translations } from '../../translations';
import {
  CanonicalRecipe,
  CANONICAL_RECIPES,
  CATEGORY_METADATA,
  getRecipeByPath,
  RECIPES_BY_CATEGORY,
} from '../../data/canonicalRecipesRegistry';
import {
  HerbierRecipe,
  getHerbierRecipeByPath,
  getHerbierRecipesByCategory,
} from '../../data/herbierRecipesRegistry';
import { trackRecipeView } from '../../utils/analytics';
import { updateDocumentSEO } from '../../utils/seoManager';
import { getPublicRecipeSubtitle } from '../../seo/recipeIndexing';

interface PublicRecipeCatalogProps {
  initialPath?: string;
  initialSearch?: string;
  initialPlantId?: string;
  onNavigate?: (targetPath: string) => void;
  onAppNavigate?: (view: any, param?: string) => void;
  lang: Language;
}

const LEGAL_DISCLAIMER =
  "Les contenus Bloom sont éducatifs. Ils ne remplacent pas un avis médical, dermatologique, pharmaceutique ou nutritionnel. En cas de grossesse, allaitement, allergie, traitement, maladie chronique ou symptôme persistant, demandez conseil à un professionnel de santé.";

function normalizePathWithSlash(raw: string): string {
  const pathOnly = (raw || '/recettes/').split('?')[0].split('#')[0] || '/recettes/';
  if (pathOnly === '/') return '/';
  return pathOnly.endsWith('/') ? pathOnly : `${pathOnly}/`;
}

function parsePageParam(cleanPath: string, search: string): number {
  const pageMatch = cleanPath.match(/\/page\/(\d+)\/$/);
  if (pageMatch) {
    return parseInt(pageMatch[1], 10);
  }
  const params = new URLSearchParams(search || '');
  const qPage = params.get('page');
  if (qPage && /^\d+$/.test(qPage)) {
    return parseInt(qPage, 10);
  }
  return 1;
}

function RecipeNotFoundView({ onGoTo }: { onGoTo: (path: string) => void }) {
  useEffect(() => {
    updateDocumentSEO(
      {
        title: 'Recette introuvable — Erreur 404 | Bloom by BotaniK',
        description: 'Cette fiche recette ou page du catalogue botanique est introuvable.',
        canonical: 'https://bloombybotanik.com/recettes/',
      },
      'fr'
    );
    const metaRobots = document.querySelector('meta[name="robots"]');
    if (metaRobots) metaRobots.setAttribute('content', 'noindex, nofollow');
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-6 py-20 text-center text-[#0F261E] space-y-6">
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
        <AlertTriangle className="w-4 h-4" /> Erreur 404
      </div>
      <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#0F261E]">
        Recette introuvable — Erreur 404
      </h1>
      <p className="text-base sm:text-lg text-[#0F261E]/75 leading-relaxed">
        Cette fiche botanique n&apos;existe pas, a été déplacée ou la page demandée dépasse le nombre de résultats disponibles.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
        <a
          href="/recettes/"
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
              e.preventDefault();
              onGoTo('/recettes/');
            }
          }}
          className="px-6 py-3 rounded-xl bg-[#0F261E] text-white font-bold text-sm hover:opacity-90 transition-opacity"
        >
          Retour au catalogue des recettes
        </a>
        <a
          href="/bloomlab/"
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
              e.preventDefault();
              onGoTo('/bloomlab/');
            }
          }}
          className="px-6 py-3 rounded-xl border border-[#0F261E]/20 bg-white text-[#0F261E] font-bold text-sm hover:border-[#0F261E] transition-colors"
        >
          Découvrir BloomLab®
        </a>
      </div>
    </div>
  );
}

function CanonicalRecipeDetailView({
  recipe,
  onGoTo,
}: {
  recipe: CanonicalRecipe;
  onGoTo: (path: string) => void;
}) {
  useEffect(() => {
    trackRecipeView({ id: recipe.id, name: recipe.title, category: recipe.category });
  }, [recipe.id, recipe.title, recipe.category]);

  const related = useMemo(
    () => (RECIPES_BY_CATEGORY[recipe.category] || []).filter((r) => r.id !== recipe.id).slice(0, 3),
    [recipe.id, recipe.category]
  );

  const dots = '●'.repeat(recipe.difficultyLevel) + '○'.repeat(5 - recipe.difficultyLevel);

  const handleLinkClick = (path: string) => (e: React.MouseEvent) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      onGoTo(path);
    }
  };

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-16 text-[#0F261E]">
      <nav aria-label="Fil d'Ariane" className="mb-8 text-xs sm:text-sm text-[#0F261E]/60">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <a href="/" onClick={handleLinkClick('/')} className="hover:text-[#0F261E] underline">
              Accueil
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <a href="/recettes/" onClick={handleLinkClick('/recettes/')} className="hover:text-[#0F261E] underline">
              Recettes botaniques
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <a
              href={`/recettes/${recipe.categorySlug}/`}
              onClick={handleLinkClick(`/recettes/${recipe.categorySlug}/`)}
              className="hover:text-[#0F261E] underline"
            >
              {recipe.categoryLabel}
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-[#0F261E] font-medium" aria-current="page">
            {recipe.title}
          </li>
        </ol>
      </nav>

      <header className="mb-10">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <a
            href={`/recettes/${recipe.categorySlug}/`}
            onClick={handleLinkClick(`/recettes/${recipe.categorySlug}/`)}
            className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-[#EAE5D9] text-[#0F261E] hover:bg-[#ded7c8] transition-colors"
          >
            {recipe.categoryLabel}
          </a>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-900 border border-emerald-300">
            <span className="font-mono">{dots}</span>
            <span>
              {recipe.difficultyLabel} (Score {recipe.difficultyFinalScore}/100)
            </span>
          </span>
          {recipe.category === 'cosmetique' && (
            <span className="inline-block px-3 py-1 text-xs font-bold rounded-full bg-rose-50 text-rose-800 border border-rose-200">
              Usage externe
            </span>
          )}
          {recipe.category === 'parcours-guide' && (
            <span className="inline-block px-3 py-1 text-xs font-bold rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Atelier éducatif non médical
            </span>
          )}
        </div>

        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#0F261E] tracking-tight mb-4">
          {recipe.title}
        </h1>
        <p className="text-lg sm:text-xl text-[#0F261E]/80 leading-relaxed font-light max-w-3xl mb-6">
          {recipe.summary}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-[#FAF7F2] border border-[#EAE5D9]">
          <div>
            <span className="block text-xs uppercase tracking-wider text-[#0F261E]/50 font-bold">Temps actif</span>
            <span className="text-lg font-bold text-[#0F261E]">{recipe.activeTimeMinutes} min</span>
          </div>
          <div>
            <span className="block text-xs uppercase tracking-wider text-[#0F261E]/50 font-bold">Cycle BloomLab®</span>
            <span className="text-lg font-bold text-[#0F261E]">{recipe.machineTimeMinutes} min</span>
          </div>
          <div>
            <span className="block text-xs uppercase tracking-wider text-[#0F261E]/50 font-bold">Durée totale</span>
            <span className="text-lg font-bold text-[#0F261E]">{recipe.totalTimeMinutes} min</span>
          </div>
          <div>
            <span className="block text-xs uppercase tracking-wider text-[#0F261E]/50 font-bold">Température</span>
            <span className="text-lg font-bold text-[#0F261E]">{recipe.temperatures}</span>
          </div>
        </div>
      </header>

      <div className="mb-12 rounded-3xl overflow-hidden border border-[#EAE5D9] shadow-sm max-h-[460px] bg-[#FAF7F2]">
        <img
          src={recipe.image}
          alt={recipe.imageAlt}
          width={1200}
          height={630}
          loading="eager"
          decoding="async"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/images/illustrations/planche-botanique-default.jpg';
          }}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="grid md:grid-cols-3 gap-10 mb-12">
        <aside className="md:col-span-1 space-y-8">
          <section className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#EAE5D9]">
            <h2 className="text-xl font-serif font-bold text-[#0F261E] mb-4">
              Ingrédients ({recipe.ingredientCount})
            </h2>
            <ul className="space-y-2.5 text-sm text-[#0F261E]/80">
              {recipe.ingredients.map((ing, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-emerald-700 font-bold">•</span>
                  <span>{ing}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-6 rounded-2xl bg-white border border-[#EAE5D9]">
            <h3 className="text-lg font-serif font-bold text-[#0F261E] mb-3">Matériel requis</h3>
            <ul className="space-y-2 text-sm text-[#0F261E]/80">
              {recipe.materialsNeeded.map((m, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#c9a84c] shrink-0 mt-0.5" />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-6 rounded-2xl bg-amber-50/50 border border-amber-200">
            <h3 className="text-lg font-serif font-bold text-amber-950 mb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-800 shrink-0" />
              Précautions d&apos;emploi et contre-indications
            </h3>
            <p className="text-sm text-amber-900/80 mb-3">
              <strong>Conservation :</strong> {recipe.conservationRequirement}
            </p>
            {recipe.allergensOrPrecautions.length > 0 && (
              <ul className="space-y-1.5 text-xs text-amber-950 mb-3">
                {recipe.allergensOrPrecautions.map((p, i) => (
                  <li key={i}>⚠️ {p}</li>
                ))}
              </ul>
            )}
            {recipe.contraindications && recipe.contraindications.length > 0 && (
              <div className="mt-2 pt-2 border-t border-amber-200/70">
                <strong className="block text-xs text-red-900 mb-1">Contre-indications :</strong>
                <ul className="space-y-1 text-xs text-red-900/90">
                  {recipe.contraindications.map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </div>
            )}
            {recipe.category === 'cosmetique' && (
              <p className="mt-3 text-xs text-rose-900 font-semibold">
                Test de tolérance cutanée recommandé : appliquer une goutte au creux du coude 48h avant utilisation.
              </p>
            )}
          </section>
        </aside>

        <section className="md:col-span-2 space-y-6">
          <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#EAE5D9] shadow-xs">
            <h2 className="text-2xl font-serif font-bold text-[#0F261E] mb-6">
              Protocole d&apos;extraction pas à pas
            </h2>
            <ol className="space-y-5">
              {recipe.instructions.map((step, idx) => (
                <li key={idx} className="flex items-start gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[#EAE5D9] text-[#0F261E] font-bold text-sm flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div className="flex-1 pt-1 text-sm sm:text-base text-[#0F261E]/85 leading-relaxed">
                    {step}
                  </div>
                </li>
              ))}
            </ol>

            {recipe.dosageOrUsage && (
              <div className="mt-8 pt-6 border-t border-[#EAE5D9]">
                <h3 className="text-lg font-bold text-[#0F261E] mb-2">Conseils d&apos;utilisation &amp; dosage</h3>
                <p className="text-sm text-[#0F261E]/80">{recipe.dosageOrUsage}</p>
              </div>
            )}

            {recipe.bloomNote && (
              <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950">
                <strong>Note de l&apos;herboriste Bloom :</strong> {recipe.bloomNote}
              </div>
            )}

            <div className="mt-6 p-4 rounded-xl bg-[#FAF7F2] border border-[#EAE5D9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs sm:text-sm text-[#0F261E]/85">
                Réalisez cette préparation avec la précision thermique de l&apos;extracteur BloomLab®.
              </span>
              <a
                href="/bloomlab/"
                onClick={handleLinkClick('/bloomlab/')}
                className="text-xs sm:text-sm font-bold text-emerald-800 hover:underline shrink-0"
              >
                Découvrir BloomLab® →
              </a>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#EAE5D9] text-xs text-[#0F261E]/60 leading-relaxed">
            <p>
              <strong>Avertissement :</strong> {LEGAL_DISCLAIMER}
            </p>
          </div>
        </section>
      </div>

      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#EAE5D9]">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-serif font-bold text-[#0F261E]">
              Autres recettes de la catégorie {recipe.categoryLabel}
            </h2>
            <a
              href={`/recettes/${recipe.categorySlug}/`}
              onClick={handleLinkClick(`/recettes/${recipe.categorySlug}/`)}
              className="text-sm font-bold text-emerald-800 hover:underline"
            >
              Voir toute la catégorie →
            </a>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {related.map((r) => (
              <article
                key={r.id}
                className="rounded-2xl border border-[#EAE5D9] bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow"
              >
                <a href={r.canonicalUrl} onClick={handleLinkClick(r.canonicalUrl)} className="block group">
                  <div className="aspect-[16/10] overflow-hidden bg-[#FAF7F2]">
                    <img
                      src={r.image}
                      alt={r.imageAlt}
                      width={400}
                      height={250}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs text-[#0F261E]/60 mb-2">
                      <span>{r.difficultyLabel}</span>
                      <span>{r.totalTimeMinutes} min</span>
                    </div>
                    <h3 className="font-serif font-bold text-base text-[#0F261E] group-hover:text-emerald-800 transition-colors line-clamp-2">
                      {r.title}
                    </h3>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function HerbierRecipeDetailView({
  recipe,
  onGoTo,
}: {
  recipe: HerbierRecipe;
  onGoTo: (path: string) => void;
}) {
  useEffect(() => {
    trackRecipeView({ id: recipe.id, name: recipe.title, category: recipe.category });
  }, [recipe.id, recipe.title, recipe.category]);

  const related = useMemo(
    () => getHerbierRecipesByCategory(recipe.category).filter((r) => r.id !== recipe.id).slice(0, 3),
    [recipe.id, recipe.category]
  );

  const dots = '●'.repeat(recipe.difficultyLevel) + '○'.repeat(5 - recipe.difficultyLevel);

  const handleLinkClick = (path: string) => (e: React.MouseEvent) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      onGoTo(path);
    }
  };

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-16 text-[#0F261E]">
      <nav aria-label="Fil d'Ariane" className="mb-8 text-xs sm:text-sm text-[#0F261E]/60">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <a href="/" onClick={handleLinkClick('/')} className="hover:text-[#0F261E] underline">
              Accueil
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <a href="/recettes/" onClick={handleLinkClick('/recettes/')} className="hover:text-[#0F261E] underline">
              Recettes botaniques
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <a
              href={`/recettes/${recipe.categorySlug}/`}
              onClick={handleLinkClick(`/recettes/${recipe.categorySlug}/`)}
              className="hover:text-[#0F261E] underline"
            >
              {recipe.categoryLabel}
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-[#0F261E] font-medium" aria-current="page">
            {recipe.title}
          </li>
        </ol>
      </nav>

      <header className="mb-10">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <a
            href={`/recettes/${recipe.categorySlug}/`}
            onClick={handleLinkClick(`/recettes/${recipe.categorySlug}/`)}
            className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-[#EAE5D9] text-[#0F261E]"
          >
            {recipe.categoryLabel}
          </a>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-900 border border-emerald-300">
            <span className="font-mono text-emerald-700">{dots}</span>
            <span>{recipe.difficultyLabel}</span>
          </span>
          {recipe.terrains.map((t) => (
            <span key={t} className="px-2.5 py-1 text-xs font-bold rounded-full bg-[#0F261E]/5 text-[#0F261E]">
              {t === 'Thérapeutique' ? 'Usage Traditionnel & Botanique' : `Terrain ${t}`}
            </span>
          ))}
        </div>

        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#0F261E] tracking-tight mb-4">
          {recipe.title}
        </h1>
        <p className="text-lg sm:text-xl text-[#0F261E]/80 leading-relaxed font-light max-w-3xl mb-6">
          {getPublicRecipeSubtitle(recipe.subtitle)}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-[#FAF7F2] border border-[#EAE5D9]">
          <div>
            <span className="block text-xs uppercase tracking-wider text-[#0F261E]/50 font-bold">Préparation</span>
            <span className="text-lg font-bold text-[#0F261E]">{recipe.prepTimeMinutes} min</span>
          </div>
          <div>
            <span className="block text-xs uppercase tracking-wider text-[#0F261E]/50 font-bold">Cycle BloomLab®</span>
            <span className="text-lg font-bold text-[#0F261E]">{recipe.machineTimeMinutes} min</span>
          </div>
          <div>
            <span className="block text-xs uppercase tracking-wider text-[#0F261E]/50 font-bold">Températures A / B</span>
            <span className="text-lg font-bold text-[#0F261E]">
              {recipe.tempSachetA} / {recipe.tempSachetB}
            </span>
          </div>
          <div>
            <span className="block text-xs uppercase tracking-wider text-[#0F261E]/50 font-bold">Rendement</span>
            <span className="text-lg font-bold text-[#0F261E]">{recipe.yieldMl} ml</span>
          </div>
        </div>
      </header>

      <figure className="mb-10 rounded-3xl overflow-hidden border border-[#EAE5D9] bg-[#FAF7F2] shadow-sm">
        <img
          src={recipe.image}
          alt={recipe.imageAlt}
          width={1200}
          height={630}
          loading="eager"
          decoding="async"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/images/illustrations/planche-botanique-default.jpg';
          }}
          className="w-full h-72 sm:h-96 object-cover"
        />
      </figure>

      {recipe.heritage && (
        <section className="mb-10 p-6 sm:p-8 rounded-3xl bg-[#F4EFE6] border border-[#D8CDBA]">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-md bg-[#0F261E] text-white">
              Mémoire du vivant
            </span>
            <span className="text-xs font-mono text-[#0F261E]/70">{recipe.heritage.register}</span>
          </div>
          <blockquote className="text-base sm:text-lg italic font-serif text-[#0F261E] mb-2 border-l-4 border-[#0F261E] pl-4">
            {recipe.heritage.quote}
          </blockquote>
          <p className="text-sm text-[#0F261E]/80 leading-relaxed">{recipe.heritage.description}</p>
        </section>
      )}

      <section className="mb-10 p-6 sm:p-8 rounded-3xl bg-white border border-[#EAE5D9] shadow-xs">
        <h2 className="text-2xl font-serif font-bold text-[#0F261E] mb-6 flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-emerald-700" />
          Ingrédients &amp; Séquençage Biphasé
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#EAE5D9]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                Sachet A — Phase Hydrosoluble
              </span>
              <span className="text-xs font-mono font-bold text-[#0F261E]">{recipe.tempSachetA}</span>
            </div>
            <p className="text-xs text-[#0F261E]/70 mb-2">
              <strong>Solvant :</strong> {recipe.sachetA.solvent} ({recipe.sachetA.duration})
            </p>
            <ul className="text-sm text-[#0F261E] space-y-1 list-disc list-inside">
              {recipe.sachetA.composition.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
          {recipe.sachetB && (
            <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#EAE5D9]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                  Sachet B — Phase Complémentaire
                </span>
                <span className="text-xs font-mono font-bold text-[#0F261E]">{recipe.tempSachetB}</span>
              </div>
              <p className="text-xs text-[#0F261E]/70 mb-2">
                <strong>Solvant :</strong> {recipe.sachetB.solvent} ({recipe.sachetB.duration})
              </p>
              <ul className="text-sm text-[#0F261E] space-y-1 list-disc list-inside">
                {recipe.sachetB.composition.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#0F261E]/60 mb-2">Liste complète des ingrédients</h3>
        <ul className="grid sm:grid-cols-2 gap-2 text-sm text-[#0F261E]/85">
          {recipe.ingredients.map((ing, i) => (
            <li key={i} className="flex items-center gap-2">
              <Leaf className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>{ing}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-10 p-6 sm:p-8 rounded-3xl bg-white border border-[#EAE5D9] shadow-xs">
        <h2 className="text-2xl font-serif font-bold text-[#0F261E] mb-6 flex items-center gap-2">
          <Clock className="w-5 h-5 text-emerald-700" />
          Protocole Opératoire BloomLab®
        </h2>
        {recipe.instructions.length > 0 ? (
          <ol className="space-y-4">
            {recipe.instructions.map((step, idx) => (
              <li key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-[#FAF7F2] border border-[#EAE5D9]/60">
                <span className="flex-shrink-0 w-7 h-7 rounded-full bg-[#0F261E] text-white flex items-center justify-center font-bold text-xs">
                  {idx + 1}
                </span>
                <span className="text-sm sm:text-base text-[#0F261E] leading-relaxed pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-[#0F261E]/70 italic">
            Fiche technique en cours de validation éditoriale. Consultez l&apos;extraction standard sur la fiche plante principale.
          </p>
        )}
        <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
          <strong>Conservation :</strong> {recipe.shelfLife}
        </div>
        <div className="mt-4 p-4 rounded-xl bg-[#FAF7F2] border border-[#EAE5D9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs sm:text-sm text-[#0F261E]/85">
            Conduire ce protocole à température régulée avec l&apos;extracteur BloomLab®.
          </span>
          <a
            href="/bloomlab/"
            onClick={handleLinkClick('/bloomlab/')}
            className="text-xs sm:text-sm font-bold text-emerald-800 hover:underline shrink-0"
          >
            Découvrir BloomLab® →
          </a>
        </div>
      </section>

      <section className="mb-10 p-6 sm:p-8 rounded-3xl bg-amber-50/60 border border-amber-200/80">
        <h2 className="text-xl font-serif font-bold text-amber-950 mb-4 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-amber-800 shrink-0" />
          Précautions d&apos;emploi et contre-indications
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-amber-900 mb-4">
          <div>
            <strong className="block mb-1 text-amber-950">Précautions générales :</strong>
            <ul className="list-disc list-inside space-y-1">
              {recipe.precautions.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
          <div>
            <strong className="block mb-1 text-amber-950">Contre-indications majeures :</strong>
            <ul className="list-disc list-inside space-y-1">
              {recipe.contraindications.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white/80 border border-amber-300 text-xs text-amber-950 leading-relaxed">
          <strong>Avertissement :</strong> {recipe.safetyWarning || LEGAL_DISCLAIMER}
        </div>
      </section>

      {related.length > 0 && (
        <aside className="pt-8 border-t border-[#EAE5D9]">
          <h3 className="text-xl font-serif font-bold text-[#0F261E] mb-6">
            Autres formulations en {recipe.categoryLabel}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((r) => (
              <a
                key={r.id}
                href={r.canonicalUrl}
                onClick={handleLinkClick(r.canonicalUrl)}
                className="group block p-4 rounded-2xl bg-white border border-[#EAE5D9] hover:shadow-md transition-all"
              >
                <img
                  src={r.image}
                  alt={r.title}
                  width={400}
                  height={250}
                  className="w-full h-36 object-cover rounded-xl mb-3"
                  loading="lazy"
                  decoding="async"
                />
                <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block mb-1">
                  Terrain {r.terrains[0]}
                </span>
                <h4 className="font-bold text-sm text-[#0F261E] group-hover:text-emerald-800 transition-colors line-clamp-1">
                  {r.title}
                </h4>
                <p className="text-xs text-[#0F261E]/70 line-clamp-2 mt-1">{r.subtitle}</p>
              </a>
            ))}
          </div>
        </aside>
      )}
    </article>
  );
}

function HerbierCategoryCatalogView({
  categorySlug,
  pageNumber,
  onGoTo,
}: {
  categorySlug: 'phytotherapie' | 'gastronomie';
  pageNumber: number;
  onGoTo: (path: string) => void;
}) {
  const recipes = useMemo(() => getHerbierRecipesByCategory(categorySlug), [categorySlug]);
  const pageSize = 18;
  const totalPages = Math.max(1, Math.ceil(recipes.length / pageSize));
  if (pageNumber < 1 || pageNumber > totalPages) {
    return <RecipeNotFoundView onGoTo={onGoTo} />;
  }

  const pagedRecipes = recipes.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);
  const categoryLabel =
    categorySlug === 'phytotherapie' ? 'Recettes de Phytothérapie' : 'Recettes de Gastronomie Botanique';

  const handleLinkClick = (path: string) => (e: React.MouseEvent) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      onGoTo(path);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 text-[#0F261E]">
      <nav aria-label="Fil d'Ariane" className="mb-8 text-xs sm:text-sm text-[#0F261E]/60">
        <ol className="flex items-center gap-2">
          <li>
            <a href="/" onClick={handleLinkClick('/')} className="underline">
              Accueil
            </a>
          </li>
          <li>/</li>
          <li>
            <a href="/recettes/" onClick={handleLinkClick('/recettes/')} className="underline">
              Recettes
            </a>
          </li>
          <li>/</li>
          <li className="font-medium text-[#0F261E]" aria-current="page">
            {categoryLabel}
          </li>
        </ol>
      </nav>

      <header className="mb-10">
        <a
          href="/recettes/"
          onClick={handleLinkClick('/recettes/')}
          className="inline-flex items-center gap-2 text-sm text-[#0F261E]/60 hover:text-[#0F261E] mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Toutes les recettes
        </a>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold mb-3">{categoryLabel}</h1>
        <p className="text-base text-[#0F261E]/80 leading-relaxed font-light max-w-3xl">
          Découvrez notre collection de {recipes.length} formulations en {categoryLabel.toLowerCase()} : protocoles biphasés, paramètres BloomLab® et précautions documentées.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {pagedRecipes.map((r) => (
          <article
            key={r.id}
            className="p-5 rounded-2xl bg-white border border-[#EAE5D9] hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <a href={r.canonicalUrl} onClick={handleLinkClick(r.canonicalUrl)} className="block">
                <img
                  src={r.image}
                  alt={r.title}
                  width={400}
                  height={250}
                  className="w-full h-44 object-cover rounded-xl mb-4"
                  loading="lazy"
                  decoding="async"
                />
              </a>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-900">
                  Terrain {r.terrains[0]}
                </span>
                <span className="text-[10px] font-mono text-[#0F261E]/60">{r.difficultyLabel}</span>
              </div>
              <h2 className="font-bold text-lg text-[#0F261E] mb-2 leading-snug">
                <a
                  href={r.canonicalUrl}
                  onClick={handleLinkClick(r.canonicalUrl)}
                  className="hover:text-emerald-800 transition-colors"
                >
                  {r.title}
                </a>
              </h2>
              <p className="text-xs text-[#0F261E]/70 line-clamp-3 mb-4">{r.subtitle}</p>
            </div>
            <div className="pt-4 border-t border-[#EAE5D9]/60 flex items-center justify-between text-xs">
              <span className="font-mono text-[#0F261E]/60">{r.totalTimeMinutes} min</span>
              <a
                href={r.canonicalUrl}
                onClick={handleLinkClick(r.canonicalUrl)}
                className="font-bold text-[#0F261E] hover:text-emerald-800 flex items-center gap-1"
              >
                <span>Voir le protocole →</span>
              </a>
            </div>
          </article>
        ))}
      </div>

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex flex-wrap justify-center items-center gap-2 pt-6 border-t border-[#EAE5D9]">
          {Array.from({ length: totalPages }).map((_, i) => {
            const p = i + 1;
            const pageUrl = p === 1 ? `/recettes/${categorySlug}/` : `/recettes/${categorySlug}/page/${p}/`;
            const isCurrent = p === pageNumber;
            return (
              <a
                key={p}
                href={pageUrl}
                onClick={handleLinkClick(pageUrl)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${
                  isCurrent ? 'bg-[#0F261E] text-white' : 'bg-[#FAF7F2] text-[#0F261E] hover:bg-[#EAE5D9]'
                }`}
              >
                {p}
              </a>
            );
          })}
        </nav>
      )}
    </div>
  );
}

export default function PublicRecipeCatalog({
  initialPath,
  initialSearch,
  initialPlantId,
  onNavigate,
  onAppNavigate,
  lang,
}: PublicRecipeCatalogProps) {
  const t = translations[lang] || translations.fr;
  const rawPath = initialPath || (typeof window !== 'undefined' ? window.location.pathname : '/recettes/');
  const rawSearch = initialSearch ?? (typeof window !== 'undefined' ? window.location.search : '');
  const cleanPath = normalizePathWithSlash(rawPath);
  const pageNumber = parsePageParam(cleanPath, rawSearch);

  const navigateToPath = (targetPath: string) => {
    if (typeof window !== 'undefined') {
      const currentFull = `${window.location.pathname}${window.location.search}`;
      if (currentFull !== targetPath) {
        window.history.pushState({ recipePath: targetPath }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    onNavigate?.(targetPath);
  };

  // 1. Check category or paginated category route first
  const catMatch = cleanPath.match(
    /^\/recettes\/(phytotherapie|gastronomie|culinaires|cosmetiques|parcours-botaniques)\/(?:page\/(\d+)\/)?$/
  );

  if (catMatch) {
    const catSlug = catMatch[1] as 'phytotherapie' | 'gastronomie' | 'culinaires' | 'cosmetiques' | 'parcours-botaniques';
    if (catSlug === 'phytotherapie' || catSlug === 'gastronomie') {
      return <HerbierCategoryCatalogView categorySlug={catSlug} pageNumber={pageNumber} onGoTo={navigateToPath} />;
    }

    const catMeta = CATEGORY_METADATA[catSlug];
    const pageSize = catMeta?.pageSize || 24;
    const totalInCategory = (RECIPES_BY_CATEGORY[catMeta.id] || []).length;
    const totalPages = Math.max(1, Math.ceil(totalInCategory / pageSize));
    if (pageNumber < 1 || pageNumber > totalPages) {
      return <RecipeNotFoundView onGoTo={navigateToPath} />;
    }

    if (catSlug === 'cosmetiques') {
      return (
        <CosmeticsContent
          unlockAll={false}
          lang={lang}
          initialPlantId={initialPlantId}
          onNavigate={(view, param) => {
            if (view === 'recette-detail' && param) {
              navigateToPath(param);
            } else if (onAppNavigate) {
              onAppNavigate(view, param);
            } else {
              const fallbackPath =
                view === 'huile-infusee'
                  ? '/huile-infusee/'
                  : '/cosmetiques-naturels-diy/';
              navigateToPath(fallbackPath);
            }
          }}
        />
      );
    }

    const initialCatKey =
      catSlug === 'culinaires' ? 'culinaire' : 'parcours-guide';

    return (
      <RecipesContent
        onBack={() => navigateToPath('/recettes/')}
        lang={lang}
        t={t}
        initialCategory={initialCatKey}
        initialPage={pageNumber}
        pageSize={pageSize}
        onSelectRecipeUrl={(canonicalUrl) => navigateToPath(canonicalUrl)}
        onCategoryChangeUrl={(catId) => {
          if (catId === 'cosmetique' && onAppNavigate) {
            onAppNavigate('cosmetiques');
            return;
          }
          const nextPath =
            catId === 'culinaire'
              ? '/recettes/culinaires/'
              : catId === 'cosmetique'
                ? '/cosmetiques-naturels-diy/'
                : catId === 'parcours-guide'
                  ? '/recettes/parcours-botaniques/'
                  : '/recettes/';
          navigateToPath(nextPath);
        }}
        onPageChangeUrl={(nextPage) => {
          const nextPath = nextPage <= 1 ? `/recettes/${catSlug}/` : `/recettes/${catSlug}/page/${nextPage}/`;
          navigateToPath(nextPath);
        }}
      />
    );
  }

  // 2. Hub /recettes/
  if (cleanPath === '/recettes/' || cleanPath === '/recettes-gratuites/') {
    const totalPages = Math.max(1, Math.ceil(CANONICAL_RECIPES.length / 24));
    if (pageNumber < 1 || pageNumber > totalPages) {
      return <RecipeNotFoundView onGoTo={navigateToPath} />;
    }
    return (
      <RecipesContent
        onBack={() => navigateToPath('/')}
        lang={lang}
        t={t}
        initialCategory="All"
        initialPage={pageNumber}
        pageSize={24}
        onSelectRecipeUrl={(canonicalUrl) => navigateToPath(canonicalUrl)}
        onCategoryChangeUrl={(catId) => {
          if (catId === 'cosmetique' && onAppNavigate) {
            onAppNavigate('cosmetiques');
            return;
          }
          const nextPath =
            catId === 'culinaire'
              ? '/recettes/culinaires/'
              : catId === 'cosmetique'
                ? '/cosmetiques-naturels-diy/'
                : catId === 'parcours-guide'
                  ? '/recettes/parcours-botaniques/'
                  : '/recettes/';
          navigateToPath(nextPath);
        }}
        onPageChangeUrl={(nextPage) => {
          navigateToPath(nextPage <= 1 ? '/recettes/' : `/recettes/?page=${nextPage}`);
        }}
      />
    );
  }

  // 3. Individual recipe lookup (Herbier or Canonical)
  const herbierRecipe = getHerbierRecipeByPath(cleanPath);
  if (herbierRecipe) {
    return <HerbierRecipeDetailView recipe={herbierRecipe} onGoTo={navigateToPath} />;
  }

  const canonicalRecipe = getRecipeByPath(cleanPath);
  if (canonicalRecipe) {
    return <CanonicalRecipeDetailView recipe={canonicalRecipe} onGoTo={navigateToPath} />;
  }

  // 4. Anything else under /recettes/* is a real 404
  return <RecipeNotFoundView onGoTo={navigateToPath} />;
}
