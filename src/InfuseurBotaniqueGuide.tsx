import React from 'react';
import { SeoHead } from './components/SeoHead';
import { Language } from './translations';

interface InfuseurBotaniqueGuideProps {
  lang: Language;
}

const InfuseurBotaniqueGuide: React.FC<InfuseurBotaniqueGuideProps> = ({ lang }) => {
  const isFrench = lang === 'fr';
  const title = 'Infuseur Botanique : Guide de l’Infusion et de la Macération Maison | Bloom by BotaniK';
  const description =
    'Découvrez les différences entre un infuseur botanique et une théière, les repères de préparation d’une infusion ou d’une huile végétale, et les précautions utiles pour une macération maison.';

  return (
    <>
      <SeoHead
        title={title}
        description={description}
        canonical="/infuseur-botanique/"
        ogType="article"
        lang={lang}
      />
      <article className="mx-auto max-w-5xl px-5 py-12 text-[#0F261E] sm:px-8 sm:py-16">
        <header className="mb-12">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#8B6F47]">
            {isFrench ? 'Guide pratique' : 'Practical guide'}
          </p>
          <h1 className="mb-5 text-4xl font-bold leading-tight sm:text-5xl">
            Guide de l’infuseur botanique : infusion, huile végétale et macération maison
          </h1>
          <p className="max-w-3xl text-lg leading-relaxed text-[#0F261E]/75">
            Un infuseur botanique permet de préparer des infusions et certaines préparations
            végétales à la maison. Le choix du récipient, du solvant, de la température et de la
            durée dépend de la plante et de la préparation souhaitée.
          </p>
        </header>

        <nav aria-label="Sommaire du guide" className="mb-12 rounded-2xl border border-[#EAE5D9] bg-[#FAF7F2] p-6">
          <h2 className="mb-3 font-bold">Dans ce guide</h2>
          <ul className="list-inside list-disc space-y-2 text-sm">
            <li><a className="underline" href="#infuseur-botanique">À quoi sert un infuseur botanique ?</a></li>
            <li><a className="underline" href="#huile-vegetale">Infuseur et huile végétale</a></li>
            <li><a className="underline" href="#maceration-maison">Repères pour une macération maison</a></li>
            <li><a className="underline" href="#precautions">Précautions de préparation</a></li>
          </ul>
        </nav>

        <div className="space-y-10">
          <section id="infuseur-botanique" className="scroll-mt-24">
            <h2 className="mb-3 text-2xl font-bold">À quoi sert un infuseur botanique ?</h2>
            <p className="leading-relaxed text-[#0F261E]/80">
              À la différence d’une théière classique, un infuseur botanique peut proposer un
              contrôle du temps et de la température, ainsi qu’une circulation douce du mélange.
              Ces paramètres facilitent la répétition d’une recette ; ils ne garantissent pas une
              composition ou un résultat identiques d’une plante à l’autre.
            </p>
          </section>

          <section id="huile-vegetale" className="scroll-mt-24">
            <h2 className="mb-3 text-2xl font-bold">Infuseur botanique et huile végétale</h2>
            <p className="leading-relaxed text-[#0F261E]/80">
              Une huile infusée est une préparation où une matière végétale est mise en contact
              avec une huile porteuse. La plante, son état (sec ou frais), la propreté du matériel
              et la maîtrise de l’humidité sont des paramètres importants. Utilisez uniquement des
              ingrédients et des contenants adaptés à l’usage prévu.
            </p>
          </section>

          <section id="maceration-maison" className="scroll-mt-24">
            <h2 className="mb-3 text-2xl font-bold">Repères pour une macération maison</h2>
            <p className="leading-relaxed text-[#0F261E]/80">
              Le terme « macération maison » recouvre des préparations différentes selon le
              solvant : eau, huile végétale, glycérine ou alcool. Suivez une recette documentée
              pour le solvant, la température, la durée, la filtration et la conservation. Ne
              transposez pas automatiquement les paramètres d’une recette à une autre.
            </p>
          </section>

          <section id="precautions" className="scroll-mt-24 rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <h2 className="mb-3 text-2xl font-bold">Précautions de préparation</h2>
            <p className="leading-relaxed text-[#0F261E]/80">
              Ce contenu est éducatif et ne remplace pas un avis professionnel. Respectez les
              précautions propres aux ingrédients et au solvant, notamment les risques liés à
              l’alcool, à la chaleur et à la contamination. En cas de grossesse, d’allaitement,
              d’usage chez un enfant ou de traitement en cours, demandez conseil à un professionnel
              de santé avant toute utilisation.
            </p>
          </section>
        </div>
      </article>
    </>
  );
};

export default InfuseurBotaniqueGuide;
