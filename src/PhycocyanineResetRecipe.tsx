import React from 'react';
import { Lock } from 'lucide-react';
import { Language } from './translations';
import { View } from './types';

// Version publique : la recette complète (quantités, température, durée) est réservée
// aux acheteurs BloomLab et n'est plus livrée dans le code public du site.
interface PhycocyanineResetRecipeProps {
  lang?: Language;
  onNavigate: (view: View) => void;
}

const COPY = {
  fr: {
    eyebrow: 'Reset Homéostasique · Phases 2 et 3',
    title: 'Recette Phycocyanine : espace acheteurs BloomLab',
    intro: "La phycocyanine est le pigment bleu hydrosoluble de la spiruline. Elle est sensible à la chaleur : c'est pourquoi sa préparation demande une température basse et tenue.",
    locked: "Les quantités, la température et la durée de cette recette font partie du protocole réservé aux acheteurs de la BloomLab.",
    cta: 'Découvrir la BloomLab',
    reset: 'Comprendre le Reset Homéostasique',
  },
  en: {
    eyebrow: 'Homeostatic Reset · Phases 2 and 3',
    title: 'Phycocyanin Recipe: BloomLab Owners Area',
    intro: 'Phycocyanin is the water-soluble blue pigment of spirulina. It is heat-sensitive, which is why it needs a low, steady temperature.',
    locked: 'Quantities, temperature and duration of this recipe are part of the protocol reserved for BloomLab owners.',
    cta: 'Discover BloomLab',
    reset: 'Understand the Homeostatic Reset',
  },
  de: {
    eyebrow: 'Homöostatischer Reset · Phasen 2 und 3',
    title: 'Phycocyanin-Rezept: Bereich für BloomLab-Besitzer',
    intro: 'Phycocyanin ist das wasserlösliche blaue Pigment der Spirulina. Es ist hitzeempfindlich und braucht daher eine niedrige, konstante Temperatur.',
    locked: 'Mengen, Temperatur und Dauer dieses Rezepts gehören zum Protokoll für BloomLab-Besitzer.',
    cta: 'BloomLab entdecken',
    reset: 'Den Homöostatischen Reset verstehen',
  },
};

export default function PhycocyanineResetRecipe({ lang = 'fr', onNavigate }: PhycocyanineResetRecipeProps) {
  const t = COPY[lang] || COPY.fr;
  return (
    <main className="max-w-3xl mx-auto px-5 py-16 text-[#0F261E]">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0F261E]/60 mb-3">{t.eyebrow}</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight mb-6">{t.title}</h1>
      <p className="text-base leading-relaxed mb-8">{t.intro}</p>
      <div className="flex items-start gap-3 p-6 rounded-3xl bg-[#F9F9F7] border border-[#0F261E]/10 mb-10">
        <Lock className="w-5 h-5 mt-1 shrink-0" aria-hidden="true" />
        <p className="text-base leading-relaxed">{t.locked}</p>
      </div>
      <div className="flex flex-wrap gap-4">
        <a href="/bloomlab/" onClick={(e) => { e.preventDefault(); onNavigate('bloomlab' as View); }} className="px-6 py-3 rounded-full bg-[#C8692B] text-white font-bold">{t.cta}</a>
        <a href="/academie/reset-homeostasique/" onClick={(e) => { e.preventDefault(); onNavigate('reset-homeostasique' as View); }} className="px-6 py-3 rounded-full border border-[#0F261E]/20 font-bold">{t.reset}</a>
      </div>
    </main>
  );
}
