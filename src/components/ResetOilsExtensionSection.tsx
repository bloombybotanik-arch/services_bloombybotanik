import React, { useState } from 'react';
import {
  ArrowRight,
  Clock,
  Droplet,
  Info,
  Leaf,
  ShieldAlert,
  Thermometer,
} from 'lucide-react';
import {
  RESET_OILS_INTEGRATION_RULES,
  RESET_OILS_MODULES,
  RESET_OILS_RECIPES,
} from '../data/oilsExtensionData';
import { Language } from '../translations';

interface ResetOilsExtensionSectionProps {
  onNavigate: (view: any, param?: string) => void;
  lang?: Language;
}

export default function ResetOilsExtensionSection({
  onNavigate,
  lang = 'fr',
}: ResetOilsExtensionSectionProps) {
  const [selectedOilFilter, setSelectedOilFilter] = useState<string>('all');
  const [highlightedRecipeId, setHighlightedRecipeId] = useState<string | null>(null);

  const tr = (fr: string, en: string, de: string) =>
    lang === 'de' ? de : lang === 'fr' ? fr : en;

  const oilOptions = [
    'all',
    ...Array.from(new Set(RESET_OILS_RECIPES.map((r) => r.oil))),
  ];

  const visibleRecipes =
    selectedOilFilter === 'all'
      ? RESET_OILS_RECIPES
      : RESET_OILS_RECIPES.filter((r) => r.oil === selectedOilFilter);

  const scrollToRecipe = (recipeId: string) => {
    setSelectedOilFilter('all');
    setHighlightedRecipeId(recipeId);
    setTimeout(() => {
      const el = document.getElementById(recipeId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  return (
    <section
      id="extension-huiles-soins"
      className="space-y-12 scroll-mt-24 pt-6 border-t border-[#E7DFD3]"
    >
      {/* En-tête de section */}
      <div className="text-center max-w-4xl mx-auto space-y-4">
        <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#C8AB8A] font-bold">
          {tr(
            'Extension Soins Cutanés & Corps Gras · Axe Cutané',
            'Topical Care & Lipid Supports Extension',
            'Erweiterung Hautpflege & Lipidträger'
          )}
        </p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#0F261E] tracking-tight">
          {tr(
            'Huiles infusées, beurres végétaux et corps gras traditionnels du Reset',
            'Infused Oils, Plant Butters & Traditional Lipids in the Reset',
            'Ölmazerate, Pflanzenbutter & traditionelle Fette im Reset'
          )}
        </h2>
        <p className="text-sm sm:text-base text-[#0F261E]/85 leading-relaxed max-w-3xl mx-auto">
          {tr(
            'Préparations topiques à base de plantes séchées uniquement, conçues pour accompagner la routine cutanée et le soir sans jamais se substituer à un avis médical.',
            'Topical preparations made strictly from dried plants, designed for external skin and evening care routines without replacing medical advice.',
            'Rein äußerliche Zubereitungen ausschließlich aus getrockneten Pflanzen für die Haut- und Abendroutine — kein Ersatz für ärztliche Beratung.'
          )}
        </p>
      </div>

      {/* Règles d'intégration et cadre de prudence */}
      <div className="bg-white rounded-2xl border border-[#E7DFD3] p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7DFD3] pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-[#E8772E] shrink-0" />
            <h3 className="text-base sm:text-lg font-bold text-[#0F261E]">
              Cadre d’usage et règles de sécurité des macérâts du Reset
            </h3>
          </div>
          <span className="inline-block px-2.5 py-1 rounded-md bg-[#FAF7F2] border border-[#E7DFD3] font-mono text-[11px] font-bold text-[#0F261E]">
            {RESET_OILS_INTEGRATION_RULES.formLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-[#0F261E]">
          <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-1">
            <strong className="block text-[#0F261E]">
              Exclusions d’usage interne
            </strong>
            <p className="leading-relaxed">
              {RESET_OILS_INTEGRATION_RULES.noMedicinalInternalUse}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-1">
            <strong className="block text-[#0F261E]">
              Plantes séchées uniquement
            </strong>
            <p className="leading-relaxed">
              {RESET_OILS_INTEGRATION_RULES.plants}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-1">
            <strong className="block text-[#0F261E]">
              Plage thermique du protocole
            </strong>
            <p className="leading-relaxed tabular-nums">
              {RESET_OILS_INTEGRATION_RULES.temperaturePolicy}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-1">
            <strong className="block text-[#0F261E]">
              Ratio indicatif plante / huile
            </strong>
            <p className="leading-relaxed tabular-nums">
              {RESET_OILS_INTEGRATION_RULES.ratioPolicy}
            </p>
          </div>
        </div>
      </div>

      {/* Les 2 Modules dédiés : Ghee & Nigelle */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {RESET_OILS_MODULES.map((mod) => (
          <article
            key={mod.id}
            id={mod.id}
            className="bg-[#1E2E25] rounded-2xl border border-white/10 p-6 sm:p-8 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-widest !text-[#C8AB8A] font-bold">
                  {mod.oil}
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-white/10 border border-white/15 font-mono text-[10px] font-bold uppercase !text-white">
                  Usage externe uniquement
                </span>
              </div>

              <h3 className="text-xl font-bold !text-white">{mod.title}</h3>
              <p className="text-xs font-mono !text-[#C8AB8A]">{mod.role}</p>
              <p className="text-sm !text-white/90 leading-relaxed">
                {mod.public_text}
              </p>

              <div className="pt-2 space-y-2">
                <p className="text-[11px] font-mono uppercase tracking-wider !text-[#C8AB8A] font-bold">
                  Précautions spécifiques
                </p>
                <ul className="space-y-1.5 text-xs !text-white/85">
                  {mod.cautions.map((caution, i) => (
                    <li key={i} className="flex items-start gap-2 !text-white/85">
                      <span className="!text-[#E8772E] font-bold">•</span>
                      <span>{caution}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-white/15 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => scrollToRecipe(mod.link_to_recipe)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C8AB8A] hover:bg-[#b89b7b] text-[#0F261E] font-bold text-xs transition-colors cursor-pointer"
              >
                <span>Voir la recette associée</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <a
                href="/huile-infusee/"
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                    e.preventDefault();
                    onNavigate('huile-infusee');
                  }
                }}
                className="text-xs !text-white/80 hover:!text-white underline underline-offset-4 transition-colors"
              >
                Fiche solvant complet
              </a>
            </div>
          </article>
        ))}
      </div>

      {/* Filtre & Grille des 9 recettes */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-[#0F261E]">
              9 formulations cutanées et capillaires du Reset
            </h3>
            <p className="text-xs sm:text-sm text-[#0F261E]/75 mt-1">
              Procédés doux en cuve fermée ou ajouts à froid selon la fragilité du corps gras.
            </p>
          </div>
          <a
            href="/huile-infusee/"
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault();
                onNavigate('huile-infusee');
              }
            }}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#1E2E25] hover:text-[#E8772E] underline underline-offset-4 shrink-0 transition-colors"
          >
            <span>Consulter le catalogue des 11 huiles et corps gras</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Boutons interactifs de filtre par huile */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par corps gras">
          {oilOptions.map((oil) => {
            const isActive = selectedOilFilter === oil;
            return (
              <button
                key={oil}
                type="button"
                onClick={() => setSelectedOilFilter(oil)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1E2E25] !text-white shadow-xs'
                    : 'bg-white text-[#0F261E] border border-[#E7DFD3] hover:border-[#C8AB8A]'
                }`}
              >
                {oil === 'all' ? `Tous (${RESET_OILS_RECIPES.length})` : oil}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleRecipes.map((recipe) => {
            const isHighlighted = highlightedRecipeId === recipe.id;
            return (
              <article
                key={recipe.id}
                id={recipe.id}
                className={`bg-white rounded-2xl border p-6 flex flex-col justify-between space-y-5 transition-all ${
                  isHighlighted
                    ? 'border-[#E8772E] ring-2 ring-[#E8772E]/25 shadow-md'
                    : 'border-[#E7DFD3] shadow-xs'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-[#FAF7F2] border border-[#E7DFD3] font-mono text-[11px] font-bold text-[#0F261E]">
                      {recipe.oil}
                    </span>
                    <span className="text-[11px] font-mono text-[#8A8177]">
                      Usage externe
                    </span>
                  </div>

                  <div>
                    <h4 className="text-lg font-bold text-[#0F261E] leading-snug">
                      {recipe.title}
                    </h4>
                    <p className="text-xs text-[#0F261E]/80 mt-1">
                      {recipe.use_case}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-1.5 text-xs">
                    <div className="flex items-start gap-2">
                      <Leaf className="w-3.5 h-3.5 text-[#0F261E] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#0F261E]">Plante :</strong>{' '}
                        {recipe.plant.name} ({recipe.plant.part})
                      </span>
                    </div>
                    <div className="flex items-start gap-2 tabular-nums">
                      <Thermometer className="w-3.5 h-3.5 text-[#E8772E] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#0F261E]">Température :</strong>{' '}
                        {recipe.params.temperature_c}
                      </span>
                    </div>
                    <div className="flex items-start gap-2 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#0F261E] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#0F261E]">Cycle :</strong>{' '}
                        {recipe.params.cycle_min}
                      </span>
                    </div>
                    <div className="flex items-start gap-2 tabular-nums">
                      <Droplet className="w-3.5 h-3.5 text-[#0F261E] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#0F261E]">Ratio :</strong>{' '}
                        {recipe.params.ratio}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#0F261E]/70 font-bold">
                      Étapes de préparation
                    </p>
                    <ol className="space-y-1 text-xs text-[#0F261E] list-decimal list-inside">
                      {recipe.steps.map((step, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>

                  {recipe.usage && (
                    <p className="text-xs text-[#0F261E] leading-relaxed">
                      <strong className="text-[#0F261E]">Application :</strong>{' '}
                      {recipe.usage}
                    </p>
                  )}

                  <p className="text-xs text-[#0F261E] leading-relaxed">
                    <strong className="text-[#0F261E]">Conservation :</strong>{' '}
                    {recipe.storage}
                  </p>

                  <div className="pt-2 border-t border-[#EAE5D9] space-y-1">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-amber-900 font-bold">
                      Précautions
                    </p>
                    <ul className="space-y-1 text-xs text-[#0F261E]/90">
                      {recipe.precautions.map((prec, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-[#E8772E] font-bold">•</span>
                          <span>{prec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EAE5D9] flex items-start gap-2 text-[11px] text-[#8A8177] leading-relaxed">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#C8AB8A]" />
                  <span>{recipe.traditionNote}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
