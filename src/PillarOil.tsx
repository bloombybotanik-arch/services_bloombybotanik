import React from 'react';
import {
  ArrowRight,
  ShieldAlert,
  Droplet,
  Leaf,
  CheckCircle2,
  BookOpen,
  Info,
  Thermometer,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Language } from './translations';
import { OptimizedImage } from './components/OptimizedImage';
import heroOilImg from './assets/images/1.png';
import {
  EvidenceStatus,
  OIL_CATALOGUE_CARDS,
  OIL_DECISION_RULES,
  OIL_GLOBAL_CAUTIONS,
  OIL_READING_GUIDE,
  OIL_SUMMARY_TABLE,
} from './data/oilsExtensionData';

interface PillarOilProps {
  lang: Language;
  onNavigate: (view: any, param?: string) => void;
}

const HERO_IMAGE = heroOilImg;

const PLANT_OIL_ROWS = [
  {
    plant: 'Calendula (capitules secs)',
    oil: 'Jojoba, amande douce ou olive',
    target: 'Peaux réactives, sèches ou exposées au froid',
    compounds: 'Caroténoïdes, esters de faradiol, triterpènes lipophiles',
  },
  {
    plant: 'Millepertuis (sommités fleuries)',
    oil: 'Olive vierge ou tournesol',
    target: 'Soin corporel apaisant localisé (application vespérale)',
    compounds: 'Hypéricine, hyperforine, flavonoïdes liposolubles',
  },
  {
    plant: 'Arnica montana (fleurs sèches)',
    oil: 'Olive, sésame ou macadamia',
    target: 'Massage musculaire et zones sollicitées (usage externe strict)',
    compounds: 'Lactones sesquiterpéniques, flavonoïdes apolaires',
  },
  {
    plant: 'Lavande fine / Camomille romaine',
    oil: 'Jojoba, macadamia ou amande douce',
    target: 'Confort cutané, rituel du soir, peaux délicates',
    compounds: 'Esters terpéniques, bisabolol, fractions aromatiques douces',
  },
  {
    plant: 'Romarin / Sauge officinale / Ortie (secs)',
    oil: 'Olive, sésame ou jojoba',
    target: 'Soin du cuir chevelu, friction tonique corporelle',
    compounds: 'Acide carnosique, phytostérols, composés résineux',
  },
];

const USAGE_SEPARATION_ROWS = [
  {
    criterion: 'Plantes autorisées',
    cutaneous: 'Plantes de soin externe (ex. arnica, millepertuis topique, calendula) sur peau intacte.',
    culinary: 'Uniquement plantes alimentaires identifiées et séchées (romarin, thym, origan, basilic).',
    rule: 'Ne jamais ingérer un macérât formulé avec de l’arnica ou une plante à usage externe exclusif.',
  },
  {
    criterion: 'Solvant gras',
    cutaneous: 'Huiles cosmétiques ou alimentaires (ex. jojoba, macadamia, amande douce, karité).',
    culinary: 'Huiles alimentaires vierges de première pression (olive, sésame, tournesol) ou ghee alimentaire.',
    rule: 'Le jojoba est une cire liquide cosmétique impropre à l’alimentation.',
  },
  {
    criterion: 'Conditionnement & hygiène',
    cutaneous: 'Flacon ambré dédié, vitamine E cosmétique, mention claire « USAGE EXTERNE ».',
    culinary: 'Flacon alimentaire propre, stockage au frais, consommation rapide sans eau libre.',
    rule: 'Séparer les flacons, entonnoirs et étiquettes dès la phase de préparation.',
  },
];

function statusLabelText(status: EvidenceStatus): string {
  if (status === 'mesure') return 'Mesuré';
  if (status === 'pratique') return 'Pratique';
  return 'Estimation';
}

function statusTagClass(status: EvidenceStatus): string {
  if (status === 'mesure') {
    return 'bg-[#1E2E25]/8 text-[#1E2E25] border border-[#1E2E25]/20';
  }
  if (status === 'pratique') {
    return 'bg-[#F3EDE2] text-[#0F261E] border border-[#C8AB8A]/50';
  }
  return 'bg-amber-50 text-amber-900 border border-amber-300/70';
}

export default function PillarOil({ lang, onNavigate }: PillarOilProps) {
  const goTo = (e: React.MouseEvent<HTMLAnchorElement>, view: string, param?: string) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      onNavigate(view, param);
    }
  };

  const scrollToOilCard = (id: string) => {
    const el = document.getElementById(`huile-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex-1 bg-[#FAF7F2] text-[#1E2E25]">
      {/* Hero éditorial sur fond vert forêt */}
      <header className="bg-[#1E2E25] border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14 md:pb-20">
          <nav aria-label="Fil d'Ariane" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-xs !text-white/75">
              <li>
                <a
                  href="/"
                  onClick={(e) => goTo(e, 'indexbis')}
                  className="hover:!text-white underline-offset-4 hover:underline transition-colors"
                >
                  Accueil
                </a>
              </li>
              <li aria-hidden="true" className="!text-white/40">/</li>
              <li>
                <a
                  href="/cosmetiques-naturels-diy/"
                  onClick={(e) => goTo(e, 'cosmetiques')}
                  className="hover:!text-white underline-offset-4 hover:underline transition-colors"
                >
                  Cosmétique maison
                </a>
              </li>
              <li aria-hidden="true" className="!text-white/40">/</li>
              <li aria-current="page" className="font-semibold !text-white">
                L’huile infusée
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-[11px] font-mono uppercase tracking-[0.22em] !text-[#C8AB8A] font-semibold">
                {lang === 'en' ? 'Lipid Solvent Guide' : lang === 'de' ? 'Leitfaden Ölmazeration' : 'Guide des solvants gras'}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold tracking-tight leading-[1.12] !text-white">
                L’huile infusée : le solvant qui porte la plante
              </h1>
              <p className="text-base sm:text-lg leading-relaxed !text-white/85 max-w-2xl">
                Une huile n’est pas un simple support. C’est le choix qui décide de ce que la plante cède, de ce que la peau reçoit et du temps que le soin se conserve.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href="/cosmetiques-naturels-diy/"
                  onClick={(e) => goTo(e, 'cosmetiques')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#E8772E] hover:bg-[#EE8A48] !text-[#1E2E25] font-bold text-sm transition-colors shadow-sm"
                >
                  <span>Voir les recettes de macérâts</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="/guide-solvants/"
                  onClick={(e) => goTo(e, 'guide-solvants')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 !text-white text-sm font-semibold transition-colors"
                >
                  <span>Teintures &amp; solvants</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#15211A] shadow-xl">
                <OptimizedImage
                  src={HERO_IMAGE}
                  alt="Huile végétale versée dans la cuve en inox de la BloomLab pour la préparation de macérâts huileux"
                  width={900}
                  height={900}
                  priority={true}
                  className="w-full aspect-square sm:aspect-[5/4] lg:aspect-square object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Corps éditorial */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-16">
        {/* 01 — Le solvant fait la formule */}
        <section id="solvant-formule" className="space-y-6">
          <div className="flex items-baseline gap-4 border-b border-[#E7DFD3] pb-4">
            <span className="font-mono text-sm font-bold text-[#C8AB8A] tabular-nums">01</span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E2E25]">
              Le solvant fait la formule
            </h2>
          </div>

          <div className="space-y-4 text-[#1E2E25]/85 leading-relaxed text-base sm:text-[17px]">
            <p>
              Dans un macérât huileux, la matière grasse n’est jamais passive. Sa composition en acides gras, sa viscosité et sa richesse naturelle en antioxydants orientent à la fois la solubilité des composés lipophiles (caroténoïdes, phytostérols, cires, résines douces, terpènes) et la façon dont le soin s’étale sur l’épiderme.
            </p>
            <p>
              Une huile mal adaptée à la plante ou au contexte d’utilisation peut limiter le transfert aromatique, alourdir inutilement une formule visage ou s’oxyder prématurément avant la fin du flacon.
            </p>
          </div>

          <div className="rounded-2xl border border-[#C8AB8A]/40 bg-[#F3EDE2] p-6">
            <p className="text-xs font-mono uppercase tracking-widest text-[#0F261E]/70 font-bold mb-2">
              Principe de formulation
            </p>
            <p className="text-sm sm:text-base font-medium text-[#1E2E25] leading-relaxed">
              Le choix de l’huile décide autant de la tolérance cutanée, du toucher final et de la durée de conservation que la plante sèche mise à macérer.
            </p>
          </div>
        </section>

        {/* 02 — Trois questions avant de choisir une huile */}
        <section id="trois-questions" className="space-y-6">
          <div className="flex items-baseline gap-4 border-b border-[#E7DFD3] pb-4">
            <span className="font-mono text-sm font-bold text-[#C8AB8A] tabular-nums">02</span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E2E25]">
              Trois questions avant de choisir une huile
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-2xl border border-[#E7DFD3] p-6 space-y-2.5">
              <span className="font-mono text-xs font-bold text-[#E8772E] tabular-nums">Question 1</span>
              <h3 className="font-bold text-lg text-[#1E2E25]">Quelle plante et quelles fractions ?</h3>
              <p className="text-sm text-[#1E2E25]/80 leading-relaxed">
                Des capitules résineux ou riches en caroténoïdes (calendula, millepertuis) demandent une huile suffisamment stable pour soutenir la chauffe douce et capturer les pigments liposolubles.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E7DFD3] p-6 space-y-2.5">
              <span className="font-mono text-xs font-bold text-[#E8772E] tabular-nums">Question 2</span>
              <h3 className="font-bold text-lg text-[#1E2E25]">Quel usage et quel toucher ?</h3>
              <p className="text-sm text-[#1E2E25]/80 leading-relaxed">
                Un sérum visage privilégie un toucher sec et fluide (jojoba), tandis qu’une huile de massage corporelle accepte une glisse plus enveloppante (olive, sésame, amande douce, macadamia).
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E7DFD3] p-6 space-y-2.5">
              <span className="font-mono text-xs font-bold text-[#E8772E] tabular-nums">Question 3</span>
              <h3 className="font-bold text-lg text-[#1E2E25]">Quelle tenue dans le temps ?</h3>
              <p className="text-sm text-[#1E2E25]/80 leading-relaxed">
                Plus une huile contient d’acides gras polyinsaturés fragiles, plus elle craint la chaleur prolongée et la lumière. On réserve les huiles les plus fragiles à l’ajout à froid en finition.
              </p>
            </div>
          </div>
        </section>

        {/* 03 — Le catalogue des huiles et corps gras (tableau comparatif + fiches détaillées) */}
        <section id="catalogue-huiles" className="space-y-10 scroll-mt-24">
          <div className="space-y-3 border-b border-[#E7DFD3] pb-5">
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-sm font-bold text-[#C8AB8A] tabular-nums">03</span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E2E25]">
                Le catalogue des huiles et corps gras
              </h2>
            </div>
            <p className="text-base sm:text-[17px] text-[#1E2E25]/85 leading-relaxed">
              Chaque huile apporte sa texture, sa stabilité et son histoire. Du jojoba à la nigelle, du sésame ayurvédique au ghee, voici tout ce dont vous disposez pour composer vos macérâts, et comment les chauffer sans les abîmer.
            </p>
          </div>

          {/* Guide de lecture (échelle de stabilité, légende des statuts, note thermique) */}
          <div className="bg-white rounded-2xl border border-[#E7DFD3] p-6 space-y-5 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-2.5">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#0F261E]/70 font-bold">
                  Échelle de stabilité à l’oxydation
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#1E2E25]">
                  {OIL_READING_GUIDE.stability_scale.map((lvl, idx) => (
                    <React.Fragment key={lvl}>
                      <span className="px-2.5 py-1 rounded-md bg-[#FAF7F2] border border-[#E7DFD3]">
                        {lvl}
                      </span>
                      {idx < OIL_READING_GUIDE.stability_scale.length - 1 && (
                        <span aria-hidden="true" className="text-[#C8AB8A]">→</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#0F261E]/70 font-bold">
                  Légende des statuts de données
                </p>
                <ul className="space-y-1.5 text-xs text-[#1E2E25]/85">
                  {(Object.entries(OIL_READING_GUIDE.status_legend) as [EvidenceStatus, string][]).map(
                    ([key, label]) => (
                      <li key={key} className="flex items-start gap-2">
                        <span className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold uppercase shrink-0 ${statusTagClass(key)}`}>
                          {statusLabelText(key)}
                        </span>
                        <span>{label}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EAE5D9] flex items-start gap-3 text-xs sm:text-sm text-[#1E2E25]/80 leading-relaxed">
              <Info className="w-4 h-4 text-[#E8772E] shrink-0 mt-0.5" />
              <p>{OIL_READING_GUIDE.temperature_note}</p>
            </div>
          </div>

          {/* Tableau comparatif rapide */}
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-[#1E2E25]">
              {OIL_SUMMARY_TABLE.caption}
            </h3>
            <div className="bg-white rounded-2xl border border-[#E7DFD3] overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left border-collapse tabular-nums">
                  <thead>
                    <tr className="bg-[#1E2E25]">
                      {OIL_SUMMARY_TABLE.columns.map((col) => (
                        <th
                          key={col}
                          className="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider !text-white"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE5D9] text-sm">
                    {OIL_SUMMARY_TABLE.rows.map((row) => (
                      <tr
                        key={row.id}
                        className="align-top hover:bg-[#FAF7F2]/80 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-semibold text-[#1E2E25]">
                          <button
                            type="button"
                            onClick={() => scrollToOilCard(row.id)}
                            className="text-left hover:text-[#E8772E] underline underline-offset-4 decoration-[#C8AB8A]/60 cursor-pointer transition-colors"
                          >
                            {row.oil}
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-[#1E2E25]/80">{row.family}</td>
                        <td className="py-3.5 px-4 text-[#1E2E25]/80">{row.texture}</td>
                        <td className="py-3.5 px-4 font-medium text-[#0F261E]">{row.stability}</td>
                        <td className="py-3.5 px-4 text-[#1E2E25]/80">{row.typicalUse}</td>
                        <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#1E2E25]">
                          {row.heatingRange}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 11 Fiches détaillées */}
          <div className="space-y-5">
            <h3 className="text-lg font-bold text-[#1E2E25]">
              Fiches détaillées des 11 huiles et corps gras
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {OIL_CATALOGUE_CARDS.map((card) => (
                <article
                  key={card.id}
                  id={`huile-${card.id}`}
                  className="bg-white rounded-2xl border border-[#E7DFD3] p-6 flex flex-col justify-between space-y-5 shadow-xs scroll-mt-24"
                >
                  <div className="space-y-4">
                    {/* En-tête fiche */}
                    <div className="flex items-start justify-between gap-3 border-b border-[#EAE5D9] pb-4">
                      <div>
                        <p className="text-[11px] font-mono uppercase tracking-wider text-[#0F261E]/65 font-semibold">
                          {card.family}
                        </p>
                        <h4 className="text-xl font-serif font-bold text-[#1E2E25] mt-0.5">
                          {card.name}
                        </h4>
                        <p className="text-xs italic text-[#0F261E]/70">{card.latin}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-md font-mono text-[10px] font-bold uppercase shrink-0 ${statusTagClass(card.stability.status)}`}>
                        Stabilité : {card.stability.level} ({statusLabelText(card.stability.status)})
                      </span>
                    </div>

                    {/* Tradition & Texture */}
                    <div className="space-y-1.5 text-xs sm:text-sm text-[#1E2E25]/85 leading-relaxed">
                      <p>
                        <strong className="text-[#1E2E25]">Tradition :</strong> {card.tradition}
                      </p>
                      <p>
                        <strong className="text-[#1E2E25]">Texture :</strong> {card.texture}
                      </p>
                      <p className="text-xs text-[#0F261E]/80">{card.stability.note}</p>
                    </div>

                    {/* Repères BloomLab */}
                    <div className="rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] p-4 space-y-2 text-xs">
                      <p className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#0F261E]/75">
                        Repères de préparation BloomLab ({card.bloomlab_params.cycle_status})
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 tabular-nums">
                        <div className="flex items-center gap-2 text-[#1E2E25]">
                          <Thermometer className="w-3.5 h-3.5 text-[#E8772E] shrink-0" />
                          <span>
                            <strong>Température :</strong> {card.bloomlab_params.temperature_c}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[#1E2E25]">
                          <Clock className="w-3.5 h-3.5 text-[#0F261E] shrink-0" />
                          <span>
                            <strong>Cycle :</strong> {card.bloomlab_params.cycle_min}
                          </span>
                        </div>
                      </div>
                      <p className="text-[#1E2E25]/80 pt-1">
                        <strong>Associations adaptées :</strong> {card.bloomlab_params.best_with.join(' • ')}
                      </p>
                    </div>

                    {/* Atouts & Précautions */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1.5">
                        <p className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#0F261E]">
                          Points forts
                        </p>
                        <ul className="space-y-1 text-[#1E2E25]/85">
                          {card.strengths.map((s, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <Sparkles className="w-3 h-3 text-[#C8AB8A] shrink-0 mt-0.5" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-1.5">
                        <p className="font-mono text-[10px] uppercase tracking-wider font-bold text-amber-900">
                          Vigilance
                        </p>
                        <ul className="space-y-1 text-[#1E2E25]/85">
                          {card.cautions.map((c, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <ShieldAlert className="w-3 h-3 text-[#E8772E] shrink-0 mt-0.5" />
                              <span>{c}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Conservation */}
                  <div className="pt-3 border-t border-[#EAE5D9] text-xs text-[#0F261E]">
                    <strong className="text-[#1E2E25]">Conservation :</strong> {card.storage}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Règles de décision rapides & Précautions globales */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl border border-[#C8AB8A]/45 bg-[#F3EDE2] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Droplet className="w-4 h-4 text-[#E8772E]" />
                <h3 className="text-base font-bold text-[#1E2E25]">
                  Règles de décision rapides
                </h3>
              </div>
              <dl className="space-y-3 text-sm">
                {OIL_DECISION_RULES.map((rule) => (
                  <div key={rule.if} className="bg-white/75 rounded-xl border border-[#E7DFD3] px-4 py-3">
                    <dt className="font-semibold text-[#1E2E25]">{rule.if}</dt>
                    <dd className="text-[#0F261E] mt-0.5">→ {rule.then}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-amber-300/80 bg-amber-50/75 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-800" />
                <h3 className="text-base font-bold text-[#1E2E25]">
                  Précautions transversales
                </h3>
              </div>
              <ul className="space-y-2.5 text-sm text-[#1E2E25]/85">
                {OIL_GLOBAL_CAUTIONS.map((caution) => (
                  <li key={caution} className="flex items-start gap-2">
                    <span className="text-amber-800 font-bold">•</span>
                    <span>{caution}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 04 — Choisir la plante selon l'huile et l'objectif */}
        <section id="choisir-plante" className="space-y-6">
          <div className="flex items-baseline gap-4 border-b border-[#E7DFD3] pb-4">
            <span className="font-mono text-sm font-bold text-[#C8AB8A] tabular-nums">04</span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E2E25]">
              Choisir la plante selon l’huile et l’objectif
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-[#E7DFD3] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#1E2E25]">
                    <th className="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider !text-white">Plante (partie sèche)</th>
                    <th className="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider !text-white">Huile(s) adaptée(s)</th>
                    <th className="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider !text-white">Objectif de soin</th>
                    <th className="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider !text-white">Fractions ciblées</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE5D9] text-sm">
                  {PLANT_OIL_ROWS.map((row) => (
                    <tr key={row.plant} className="align-top hover:bg-[#FAF7F2]/70 transition-colors">
                      <td className="py-4 px-4 font-semibold text-[#1E2E25]">{row.plant}</td>
                      <td className="py-4 px-4 text-[#0F261E] font-medium">{row.oil}</td>
                      <td className="py-4 px-4 text-[#1E2E25]/80">{row.target}</td>
                      <td className="py-4 px-4 text-[#1E2E25]/75">{row.compounds}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-[#1E2E25]/85">
            <li className="bg-white rounded-xl border border-[#E7DFD3] p-5 flex gap-3">
              <Leaf className="w-4 h-4 text-[#0F261E] shrink-0 mt-1" />
              <span>
                <strong className="text-[#1E2E25]">Granulométrie adaptée :</strong> privilégiez les fleurs entières ou les feuilles grossièrement mondées plutôt que les poudres fines, afin de faciliter une filtration nette sans trouble résiduel.
              </span>
            </li>
            <li className="bg-white rounded-xl border border-[#E7DFD3] p-5 flex gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#0F261E] shrink-0 mt-1" />
              <span>
                <strong className="text-[#1E2E25]">Immersion complète :</strong> respectez un ratio courant de 10 à 20 g de plante sèche pour 100 ml d’huile afin que toute la matière végétale reste immergée durant l’extraction.
              </span>
            </li>
          </ul>

          <div className="rounded-2xl border border-[#E7DFD3] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#1E2E25]/85">
              Chaque fiche recette de la catégorie soins détaille l’huile porteuse, le grammage exact et les paramètres de température adaptés.
            </p>
            <a
              href="/cosmetiques-naturels-diy/"
              onClick={(e) => goTo(e, 'cosmetiques')}
              className="inline-flex items-center gap-2 font-bold text-sm text-[#1E2E25] hover:text-[#E8772E] underline underline-offset-4 shrink-0 transition-colors"
            >
              <span>Voir les recettes cosmétiques</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* 05 — Risques, précautions et règles de sécurité */}
        <section id="risques" className="space-y-6">
          <div className="flex items-baseline gap-4 border-b border-[#E7DFD3] pb-4">
            <span className="font-mono text-sm font-bold text-[#C8AB8A] tabular-nums">05</span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E2E25]">
              Risques, précautions et règles de sécurité
            </h2>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-amber-300/80 bg-amber-50/70 p-6 flex gap-4">
              <ShieldAlert className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h3 className="font-bold text-base text-[#1E2E25]">
                  Plantes fraîches, humidité résiduelle et risque microbiologique
                </h3>
                <p className="text-sm text-[#1E2E25]/85 leading-relaxed">
                  Ne faites jamais macérer de plantes fraîches riches en eau dans de l’huile ni dans du ghee pour une conservation à température ambiante : l’humidité piégée en milieu anaérobie favorise les moisissures et le développement bactérien (dont le risque de <em>Clostridium botulinum</em> sur préparations non acidifiées). Utilisez exclusivement des plantes soigneusement séchées et une cuve parfaitement sèche.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-300/80 bg-amber-50/70 p-6 flex gap-4">
              <ShieldAlert className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h3 className="font-bold text-base text-[#1E2E25]">
                  Millepertuis et plantes photosensibilisantes
                </h3>
                <p className="text-sm text-[#1E2E25]/85 leading-relaxed">
                  Le macérât huileux de millepertuis (<em>Hypericum perforatum</em>) et certaines substances contenant des furocoumarines augmentent la réactivité cutanée aux rayons UV. Réservez ces huiles à une application le soir et évitez toute exposition au soleil ou aux UV pendant au moins 24 heures après application.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E7DFD3] bg-white p-6 flex gap-4">
              <ShieldAlert className="w-5 h-5 text-[#E8772E] shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h3 className="font-bold text-base text-[#1E2E25]">
                  Test cutané 24 h et contre-indications topiques
                </h3>
                <p className="text-sm text-[#1E2E25]/85 leading-relaxed">
                  Réalisez systématiquement un test d’application dans le pli du coude 24 heures avant le premier usage étendu. N’appliquez jamais un macérât (en particulier d’arnica) sur une plaie ouverte, une peau lésée ou les muqueuses. Demandez l’avis d’un professionnel de santé en cas de grossesse, d’allaitement, d’allergie connue (fruits à coque, sésame, produits laitiers, Astéracées) ou chez le jeune enfant.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 06 — Usage cutané ou culinaire : ne pas tout mélanger */}
        <section id="soin-assiette" className="space-y-6">
          <div className="flex items-baseline gap-4 border-b border-[#E7DFD3] pb-4">
            <span className="font-mono text-sm font-bold text-[#C8AB8A] tabular-nums">06</span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E2E25]">
              Usage cutané ou culinaire : ne pas tout mélanger
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-[#E7DFD3] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#1E2E25]">
                    <th className="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider !text-white">Critère</th>
                    <th className="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider !text-white">Usage cutané (soin)</th>
                    <th className="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider !text-white">Usage culinaire (assiette)</th>
                    <th className="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider !text-white">Règle de séparation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE5D9] text-sm">
                  {USAGE_SEPARATION_ROWS.map((row) => (
                    <tr key={row.criterion} className="align-top hover:bg-[#FAF7F2]/70 transition-colors">
                      <td className="py-4 px-4 font-semibold text-[#1E2E25]">{row.criterion}</td>
                      <td className="py-4 px-4 text-[#1E2E25]/80">{row.cutaneous}</td>
                      <td className="py-4 px-4 text-[#1E2E25]/80">{row.culinary}</td>
                      <td className="py-4 px-4 text-[#0F261E] font-medium">{row.rule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 07 — Conservation des macérâts huileux */}
        <section id="conservation" className="space-y-6">
          <div className="flex items-baseline gap-4 border-b border-[#E7DFD3] pb-4">
            <span className="font-mono text-sm font-bold text-[#C8AB8A] tabular-nums">07</span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E2E25]">
              Conservation des macérâts huileux
            </h2>
          </div>

          <ol className="space-y-4">
            <li className="bg-white rounded-2xl border border-[#E7DFD3] p-6 flex gap-4">
              <span className="font-mono text-sm font-bold text-[#E8772E] tabular-nums shrink-0">01</span>
              <div className="space-y-1">
                <h3 className="font-bold text-base text-[#1E2E25]">Filtration fine et flacon en verre ambré</h3>
                <p className="text-sm text-[#1E2E25]/80 leading-relaxed">
                  Filtrez soigneusement pour ne laisser aucune particule végétale en suspension, puis conditionnez dans un flacon en verre ambré ou opaque rempli au plus près du col pour limiter le contact avec l’oxygène.
                </p>
              </div>
            </li>
            <li className="bg-white rounded-2xl border border-[#E7DFD3] p-6 flex gap-4">
              <span className="font-mono text-sm font-bold text-[#E8772E] tabular-nums shrink-0">02</span>
              <div className="space-y-1">
                <h3 className="font-bold text-base text-[#1E2E25]">Étiquetage et stockage à l’abri de la lumière</h3>
                <p className="text-sm text-[#1E2E25]/80 leading-relaxed">
                  Indiquez systématiquement la plante, l’huile porteuse, la date de préparation et la destination (« Usage externe » ou « Culinaire »). Conservez au frais (&lt; 20 °C), loin des sources de chaleur.
                </p>
              </div>
            </li>
            <li className="bg-white rounded-2xl border border-[#E7DFD3] p-6 flex gap-4">
              <span className="font-mono text-sm font-bold text-[#E8772E] tabular-nums shrink-0">03</span>
              <div className="space-y-1">
                <h3 className="font-bold text-base text-[#1E2E25]">Durée indicative et contrôle olfactif</h3>
                <p className="text-sm text-[#1E2E25]/80 leading-relaxed">
                  Adaptez la durée selon la stabilité du corps gras (quelques semaines pour les huiles fragiles comme la rose musquée ou le tournesol, 3 à 6 mois pour les bases stables comme l’olive ou le jojoba). Écartez immédiatement toute préparation rance ou trouble.
                </p>
              </div>
            </li>
          </ol>
        </section>

        {/* Liens internes du cocon */}
        <section aria-label="Ressources associées" className="space-y-5">
          <h2 className="text-xl font-serif font-bold text-[#1E2E25]">
            Prolonger la lecture
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/cosmetiques-naturels-diy/"
              onClick={(e) => goTo(e, 'cosmetiques')}
              className="group bg-white rounded-2xl border border-[#E7DFD3] hover:border-[#0F261E]/40 p-5 flex items-center justify-between gap-3 transition-colors"
            >
              <div>
                <span className="block text-[11px] font-mono uppercase tracking-wider text-[#C8AB8A] font-bold">
                  Formulaire
                </span>
                <span className="font-bold text-[#1E2E25] group-hover:text-[#E8772E] transition-colors">
                  Cosmétique maison
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#0F261E] shrink-0" />
            </a>

            <a
              href="/guide-solvants/"
              onClick={(e) => goTo(e, 'guide-solvants')}
              className="group bg-white rounded-2xl border border-[#E7DFD3] hover:border-[#0F261E]/40 p-5 flex items-center justify-between gap-3 transition-colors"
            >
              <div>
                <span className="block text-[11px] font-mono uppercase tracking-wider text-[#C8AB8A] font-bold">
                  Extraction
                </span>
                <span className="font-bold text-[#1E2E25] group-hover:text-[#E8772E] transition-colors">
                  Teintures &amp; solvants
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#0F261E] shrink-0" />
            </a>

            <a
              href="/academie/reset-homeostasique/"
              onClick={(e) => goTo(e, 'reset-homeostasique')}
              className="group bg-white rounded-2xl border border-[#E7DFD3] hover:border-[#0F261E]/40 p-5 flex items-center justify-between gap-3 transition-colors"
            >
              <div>
                <span className="block text-[11px] font-mono uppercase tracking-wider text-[#C8AB8A] font-bold">
                  Méthode
                </span>
                <span className="font-bold text-[#1E2E25] group-hover:text-[#E8772E] transition-colors">
                  Reset Homéostasique (soins &amp; huiles)
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#0F261E] shrink-0" />
            </a>
          </div>
        </section>

        {/* CTA final */}
        <section className="rounded-3xl bg-[#1E2E25] p-8 sm:p-12 text-center space-y-5">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold !text-white">
            Passer de la théorie aux formulations de soins
          </h2>
          <p className="text-sm sm:text-base !text-white/80 max-w-2xl mx-auto leading-relaxed">
            Explorez les 24 fiches de soins cosmétiques de l’Herbier et nos ateliers pratiques avec ratios plante/huile, durées de cycle et précautions détaillées.
          </p>
          <div>
            <a
              href="/cosmetiques-naturels-diy/"
              onClick={(e) => goTo(e, 'cosmetiques')}
              className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl bg-[#E8772E] hover:bg-[#EE8A48] !text-[#1E2E25] font-bold text-sm transition-colors"
            >
              <span>Voir les recettes de macérâts</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* Disclaimer & Sources */}
        <footer className="border-t border-[#E7DFD3] pt-8 space-y-4 text-xs text-[#1E2E25]/70 leading-relaxed">
          <p>
            Vocation éducative : les contenus Bloom by BotaniK sont strictement éducatifs et techniques. Ils ne constituent pas un avis médical, dermatologique, pharmaceutique ou nutritionnel et ne se substituent à aucun traitement. En cas de grossesse, allaitement, allergie, affection chronique ou traitement médical, demandez conseil à un professionnel de santé.
          </p>
          <p className="flex items-start gap-2 text-[#1E2E25]/60">
            <BookOpen className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              Repères documentaires : monographies européennes sur les plantes médicinales (EMA HMPC — <em>Calendula officinalis</em>, <em>Hypericum perforatum</em>, <em>Arnica montana</em>), bonnes pratiques d’hygiène sur les macérâts huileux domestiques (absence d’eau libre) et données publiées de stabilité oxydative des huiles végétales.
            </span>
          </p>
        </footer>
      </main>
    </div>
  );
}
