import React from 'react';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  Sparkles,
  Cpu,
  Flame,
  Droplets,
  Wind,
  FlaskConical,
  BookOpen,
  ArrowRight,
  Layers,
  HeartPulse,
  CheckCircle2,
  Clock,
  Thermometer,
  Waves,
  Leaf,
  Users,
  Repeat,
  Library,
} from 'lucide-react';
import { Language } from './translations';
import { TooltipLexique } from './components/TooltipLexique';
import { GlossaryProvider } from './context/GlossaryContext';

interface ManifesteContentProps {
  onBack: () => void;
  onNavigate?: (view: any, id?: any) => void;
  lang: Language;
}

const CARD = 'p-8 sm:p-10 bg-white rounded-3xl border border-[#E7DFD3] shadow-xs';

export default function ManifesteContent({ onBack, onNavigate, lang }: ManifesteContentProps) {
  const isFR = lang === 'fr';
  const isDE = lang === 'de';

  // Sélection de la langue : français par défaut, allemand, sinon anglais.
  const tr = <T,>(fr: T, en: T, de: T): T => (isFR ? fr : isDE ? de : en);

  const navigate = (view: string, id?: string) => {
    if (onNavigate) {
      onNavigate(view, id);
    } else {
      onBack();
    }
  };

  // Les infobulles du lexique n'existent qu'en français.
  const Term = ({ id, children }: { id: string; children: React.ReactNode }) =>
    isFR ? <TooltipLexique terme={id}>{children}</TooltipLexique> : <>{children}</>;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: tr(
      'Manifeste Bloom by BotaniK : remettre les plantes au cœur des foyers',
      'Bloom by BotaniK Manifesto: bringing plants back to the heart of the home',
      'Bloom by BotaniK Manifest: die Pflanzen zurück ins Herz des Zuhauses'
    ),
    description: tr(
      'Temps, température, agitation : le protocole de préparation botanique qui exprime et capture les principes actifs des plantes, rendu possible à la maison par BloomLab®.',
      'Time, temperature, agitation: the botanical preparation protocol that brings out and captures the active compounds of plants, now possible at home with BloomLab®.',
      'Zeit, Temperatur, Bewegung: das botanische Zubereitungsprotokoll, das die Wirkstoffe der Pflanzen freisetzt und erfasst, dank BloomLab® jetzt zu Hause möglich.'
    ),
    url: 'https://bloombybotanik.com/la-marque/',
    author: {
      '@type': 'Organization',
      name: 'Bloom by BotaniK',
      url: 'https://bloombybotanik.com',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Bloom by BotaniK',
      logo: {
        '@type': 'ImageObject',
        url: 'https://bloombybotanik.com/assets/img/logo-bloom-square-512.png',
        width: 512,
        height: 512,
      },
    },
  };

  const Heading = ({
    icon,
    kicker,
    children,
  }: {
    icon: React.ReactNode;
    kicker?: string;
    children: React.ReactNode;
  }) => (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 shrink-0 rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] flex items-center justify-center text-[#C8AB8A]">
        {icon}
      </div>
      <div>
        {kicker && (
          <span className="text-xs font-black uppercase tracking-wider text-[#C8AB8A] block">{kicker}</span>
        )}
        <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#0F261E] leading-tight">{children}</h2>
      </div>
    </div>
  );

  // Les trois paramètres du protocole (utilisés dans le hero et dans la section protocole).
  const parameters = [
    {
      icon: <Clock className="w-5 h-5 text-[#C8AB8A]" />,
      label: tr('Le temps', 'Time', 'Die Zeit'),
      value: tr('Réglable jusqu’à 12 h', 'Adjustable up to 12 h', 'Einstellbar bis 12 Std.'),
    },
    {
      icon: <Thermometer className="w-5 h-5 text-amber-600" />,
      label: tr('La température', 'Temperature', 'Die Temperatur'),
      value: tr('De 0 à 121 °C', 'From 0 to 121 °C', 'Von 0 bis 121 °C'),
    },
    {
      icon: <Waves className="w-5 h-5 text-teal-600" />,
      label: tr('L’agitation', 'Agitation', 'Die Bewegung'),
      value: tr('Brassage doux, en milieu clos', 'Gentle stirring, in a closed vessel', 'Sanftes Rühren im geschlossenen Gefäß'),
    },
  ];

  const beliefs = [
    {
      icon: <Leaf className="w-5 h-5" />,
      title: tr('Les plantes ont leur place dans chaque foyer.', 'Plants belong in every home.', 'Pflanzen gehören in jedes Zuhause.'),
      text: tr(
        'Elles ont accompagné l’évolution humaine : alimentation, rituels, savoir-faire transmis. Les réapprendre, c’est reprendre la main sur ce que l’on prépare et sur ce que l’on consomme.',
        'They have accompanied human evolution: food, rituals, inherited know-how. Relearning them means taking back control of what you prepare and what you consume.',
        'Sie haben die menschliche Evolution begleitet: Ernährung, Rituale, überliefertes Können. Sie neu zu lernen heißt, wieder selbst zu bestimmen, was man zubereitet und was man zu sich nimmt.'
      ),
    },
    {
      icon: <Cpu className="w-5 h-5" />,
      title: tr('La précision change ce que la plante donne.', 'Precision changes what the plant gives.', 'Präzision verändert, was die Pflanze hergibt.'),
      text: tr(
        'Temps, température, agitation : trois paramètres difficiles à tenir avec constance à la main, d’une préparation à l’autre. BloomLab® les maîtrise.',
        'Time, temperature, agitation: three parameters that are hard to hold steady by hand from one preparation to the next. BloomLab® controls them.',
        'Zeit, Temperatur, Bewegung: drei Parameter, die sich von Hand von Zubereitung zu Zubereitung kaum konstant halten lassen. BloomLab® steuert sie.'
      ),
    },
    {
      icon: <Repeat className="w-5 h-5" />,
      title: tr('Une recette se teste, se reproduit, s’améliore.', 'A recipe is tested, repeated, improved.', 'Ein Rezept wird getestet, wiederholt, verbessert.'),
      text: tr(
        'Chaque paramètre est réglé et noté : vous comparez, vous ajustez, vous affinez votre recette d’une fois sur l’autre.',
        'Every parameter is set and recorded: you compare, adjust and refine your recipe from one batch to the next.',
        'Jeder Parameter wird eingestellt und festgehalten: Sie vergleichen, passen an und verfeinern Ihr Rezept von Mal zu Mal.'
      ),
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: tr('Le savoir se partage, avec ses limites.', 'Knowledge is shared, with its limits.', 'Wissen wird geteilt, mit seinen Grenzen.'),
      text: tr(
        'Plus de 100 recettes, avec leurs usages, leurs précautions d’emploi et leurs contre-indications. Connaître une plante, c’est aussi savoir quand ne pas l’utiliser.',
        'Over 100 recipes, with their uses, precautions and contraindications. Knowing a plant also means knowing when not to use it.',
        'Über 100 Rezepte, mit Anwendungen, Vorsichtsmaßnahmen und Gegenanzeigen. Eine Pflanze zu kennen heißt auch zu wissen, wann man sie nicht verwendet.'
      ),
    },
  ];

  const oath = [
    tr('Identifier clairement les plantes utilisées et leur provenance.', 'Clearly identify the plants used and where they come from.', 'Die verwendeten Pflanzen und ihre Herkunft klar benennen.'),
    tr('Privilégier un sourcing éthique et certifié biologique.', 'Favour ethical, certified-organic sourcing.', 'Ethische, biologisch zertifizierte Bezugsquellen bevorzugen.'),
    tr('Documenter les méthodes avec précision et transparence.', 'Document methods with precision and transparency.', 'Methoden präzise und transparent dokumentieren.'),
    tr('Utiliser des matériaux inertes (inox 304, absence de solvants pétrochimiques).', 'Use inert materials (304 stainless steel, no petrochemical solvents).', 'Inerte Materialien verwenden (Edelstahl 304, keine petrochemischen Lösungsmittel).'),
    tr('Distinguer les faits, les usages traditionnels et les hypothèses.', 'Distinguish facts, traditional uses and hypotheses.', 'Fakten, traditionelle Anwendungen und Hypothesen voneinander unterscheiden.'),
    tr('Reconnaître avec humilité les limites de ce que nous savons.', 'Humbly acknowledge the limits of what we know.', 'Die Grenzen unseres Wissens demütig anerkennen.'),
  ];

  return (
    <GlossaryProvider pageKey="manifeste">
      <div className="min-h-screen w-full bg-[#FAF7F2] text-[#0F261E]">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />

        <article className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 md:py-20">
          {/* ===================== HEADER : LE MANIFESTE ===================== */}
          <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-12 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#C8AB8A]/10 border border-[#C8AB8A]/20 text-[#C8AB8A] text-xs font-black uppercase tracking-widest mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              {tr('Le Manifeste Bloom by BotaniK', 'The Bloom by BotaniK Manifesto', 'Das Bloom by BotaniK Manifest')}
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-[#0F261E] mb-6 leading-[1.15] tracking-tight max-w-5xl mx-auto">
              {tr(
                'Remettre les plantes au cœur des foyers',
                'Bringing plants back to the heart of the home',
                'Die Pflanzen zurück ins Herz des Zuhauses'
              )}
            </h1>

            <div className="max-w-3xl mx-auto space-y-4 pt-2">
              <p className="text-lg sm:text-xl md:text-2xl text-[#E8772E] font-bold leading-snug">
                {tr(
                  'Temps, température, agitation : le protocole qui libère les principes actifs des plantes, désormais possible chez vous grâce à BloomLab®.',
                  'Time, temperature, agitation: the protocol that releases the active compounds of plants, now possible at home with BloomLab®.',
                  'Zeit, Temperatur, Bewegung: das Protokoll, das die Wirkstoffe der Pflanzen freisetzt, dank BloomLab® jetzt bei Ihnen zu Hause möglich.'
                )}
              </p>
              <p className="text-base sm:text-lg text-slate-700 font-normal leading-relaxed">
                {tr(
                  'Depuis toujours, les êtres humains vivent avec les plantes : ils s’en nourrissent, les infusent, les macèrent, en font des gestes du quotidien. Elles font partie de notre histoire biologique. Bloom by BotaniK les remet au cœur des foyers, pour soutenir cette biologie avec méthode, curiosité et prudence.',
                  'Humans have always lived alongside plants: eating them, infusing them, macerating them, building daily gestures around them. They are part of our biological history. Bloom by BotaniK brings them back to the heart of the home, to support that biology with method, curiosity and care.',
                  'Seit jeher leben Menschen mit Pflanzen: Sie ernähren sich von ihnen, setzen sie auf, lassen sie ziehen und machen daraus alltägliche Handgriffe. Sie sind Teil unserer biologischen Geschichte. Bloom by BotaniK holt sie zurück ins Herz des Zuhauses, um diese Biologie mit Methode, Neugier und Sorgfalt zu unterstützen.'
                )}
              </p>
            </div>

            {/* Les 3 paramètres du protocole */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto">
              {parameters.map((p) => (
                <div key={p.label} className="p-4 rounded-2xl bg-white border border-[#E7DFD3] shadow-xs text-left sm:text-center">
                  <div className="flex sm:flex-col items-center gap-3 sm:gap-1.5">
                    {p.icon}
                    <div>
                      <div className="text-sm font-black text-[#0F261E]">{p.label}</div>
                      <div className="text-xs text-slate-600">{p.value}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => navigate('product-detail', 'bloomlab')}
                className="w-full sm:w-auto px-7 py-3.5 bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] rounded-full font-black text-sm sm:text-base shadow-lg shadow-orange-900/15 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Cpu className="w-4 h-4 text-[#1E2E25]" />
                <span>{tr('Découvrir BloomLab', 'Discover BloomLab', 'BloomLab entdecken')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('herbier')}
                className="w-full sm:w-auto px-7 py-3.5 bg-white hover:bg-[#F3EEE6] text-[#0F261E] border border-[#0F261E]/30 hover:border-[#0F261E] rounded-full font-bold text-sm sm:text-base shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#4A5D4A]" />
                <span>{tr('Explorer l’Herbier et les recettes', 'Explore the Herbarium and recipes', 'Herbarium und Rezepte entdecken')}</span>
              </button>
            </div>
          </motion.header>

          {/* Ce que nous croyons */}
          <section aria-labelledby="croyances" className="mb-12">
            <h2 id="croyances" className="text-center text-xs sm:text-sm font-black uppercase tracking-[0.25em] text-[#C8AB8A] mb-6">
              {tr('Nous croyons que', 'We believe that', 'Wir glauben, dass')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {beliefs.map((b) => (
                <div key={b.title} className="p-6 bg-white rounded-2xl border border-[#E7DFD3] shadow-xs space-y-2">
                  <div className="flex items-center gap-2.5 text-[#C8AB8A]">
                    {b.icon}
                    <h3 className="text-base sm:text-lg font-black text-[#0F261E] leading-snug">{b.title}</h3>
                  </div>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{b.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Deux images réelles produit & préparation indexables */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
            <div className="flex flex-col gap-2">
              <div className="relative w-full aspect-[3/4] max-h-[540px] overflow-hidden rounded-[24px] border border-[#E7DFD3] bg-[#FAF7F2] shadow-sm">
                <img
                  src="/images/BloomLAB_recipe.png"
                  alt={tr(
                    'L’instrument BloomLab® et préparation botanique — Autonomie et précision',
                    'The BloomLab® instrument and botanical preparation',
                    'Das BloomLab®-Instrument und botanische Zubereitung'
                  )}
                  width={942}
                  height={1669}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-[50%_68%]"
                />
              </div>
              <div className="p-3 bg-white rounded-xl border border-[#E7DFD3] flex items-center justify-between text-xs text-[#0F261E]/80 shadow-xs">
                <span className="font-semibold">{tr('BloomLab® — l’instrument', 'BloomLab® — the instrument', 'BloomLab® — das Instrument')}</span>
                <span className="text-[10px] text-[#C8AB8A] font-bold uppercase tracking-wider">{tr('Précision', 'Precision', 'Präzision')}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="relative w-full aspect-[3/4] max-h-[540px] overflow-hidden rounded-[24px] border border-[#E7DFD3] bg-[#FAF7F2] shadow-sm">
                <img
                  src="/images/Vid_2.jpeg"
                  alt={tr(
                    'Atelier & préparation botanique Bloom by BotaniK',
                    'Bloom by BotaniK botanical workshop & preparation',
                    'Botanische Werkstatt & Zubereitung Bloom by BotaniK'
                  )}
                  width={770}
                  height={1363}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-3 bg-white rounded-xl border border-[#E7DFD3] flex items-center justify-between text-xs text-[#0F261E]/80 shadow-xs">
                <span className="font-semibold">{tr('Atelier & préparation botanique', 'Botanical workshop & preparation', 'Botanische Werkstatt & Zubereitung')}</span>
                <span className="text-[10px] text-[#0F261E] font-bold uppercase tracking-wider">{tr('Pratique vivante', 'Living practice', 'Lebendige Praxis')}</span>
              </div>
            </div>
          </div>

          {/* ===================== CORPS ===================== */}
          <div className="space-y-10 text-slate-800 text-base sm:text-lg leading-relaxed font-normal">
            {/* 1. Le constat */}
            <section id="constat" className={`${CARD} space-y-6`}>
              <Heading icon={<Layers className="w-5 h-5" />} kicker={tr('Le constat', 'The starting point', 'Die Ausgangslage')}>
                {tr('Une plante n’est pas une tisane', 'A plant is not a tea bag', 'Eine Pflanze ist kein Teebeutel')}
              </Heading>
              <p>
                {tr(
                  <>
                    Une feuille n&apos;est pas une racine, une fleur n&apos;est pas une graine. Chaque partie d&apos;une plante contient des familles de composés différentes : certaines se dissolvent dans l&apos;eau, d&apos;autres dans les corps gras ou l&apos;alcool. Le romarin en infusion n&apos;apporte pas les mêmes composés que le romarin en huile infusée, et l&apos;ortie en tisane ne se prépare pas comme l&apos;ortie en teinture.
                  </>,
                  <>
                    A leaf is not a root, a flower is not a seed. Each part of a plant holds different families of compounds: some dissolve in water, others in fats or alcohol. Rosemary infused in water does not bring the same compounds as rosemary in infused oil, and nettle tea is not prepared like nettle tincture.
                  </>,
                  <>
                    Ein Blatt ist keine Wurzel, eine Blüte ist kein Samen. Jeder Pflanzenteil enthält andere Stoffgruppen: Manche lösen sich in Wasser, andere in Fetten oder Alkohol. Rosmarin als Aufguss liefert nicht dieselben Stoffe wie Rosmarin in Öl, und Brennnessel als Tee wird nicht wie Brennnesseltinktur zubereitet.
                  </>
                )}
              </p>
              <p>
                {tr(
                  'Les gestes traditionnels (infusion, décoction, macération, bain-marie) sont le fruit de siècles d’observation. Mais d’une préparation à l’autre, trois variables restent difficiles à maîtriser à la main :',
                  'Traditional gestures (infusion, decoction, maceration, water bath) are the fruit of centuries of observation. But from one preparation to the next, three variables remain hard to control by hand:',
                  'Die traditionellen Handgriffe (Aufguss, Absud, Mazeration, Wasserbad) sind das Ergebnis jahrhundertelanger Beobachtung. Doch von Zubereitung zu Zubereitung lassen sich drei Variablen von Hand nur schwer beherrschen:'
                )}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-2">
                  <div className="flex items-center gap-2 font-bold text-[#0F261E]">
                    <Flame className="w-5 h-5 text-amber-600" />
                    <h3 className="text-base font-bold">{tr('La chaleur', 'Heat', 'Die Hitze')}</h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {tr(
                      'Une eau portée à 100 °C peut dégrader des composés sensibles à la chaleur, comme certains composés volatils ou des flavonoïdes fragiles. Une chaleur trop faible, à l’inverse, extrait mal d’autres matières.',
                      'Water at 100 °C can degrade heat-sensitive compounds, such as some volatile compounds or fragile flavonoids. Too little heat, on the other hand, extracts other materials poorly.',
                      'Wasser mit 100 °C kann hitzeempfindliche Stoffe abbauen, etwa manche flüchtige Verbindungen oder empfindliche Flavonoide. Zu wenig Wärme dagegen löst andere Stoffe nur schlecht heraus.'
                    )}
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-2">
                  <div className="flex items-center gap-2 font-bold text-[#0F261E]">
                    <Droplets className="w-5 h-5 text-sky-600" />
                    <h3 className="text-base font-bold">{tr('Le solvant', 'The solvent', 'Das Lösungsmittel')}</h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {tr(
                      <>L&apos;eau seule dissout surtout les composés hydrosolubles. Les composés liposolubles, comme certaines <TooltipLexique terme="resines">résines</TooltipLexique> ou huiles essentielles, demandent un autre solvant.</>,
                      <>Water alone mostly dissolves water-soluble compounds. Fat-soluble compounds, such as some resins or essential oils, need another solvent.</>,
                      <>Wasser allein löst vor allem wasserlösliche Stoffe. Fettlösliche Stoffe, etwa manche Harze oder ätherische Öle, brauchen ein anderes Lösungsmittel.</>
                    )}
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-2">
                  <div className="flex items-center gap-2 font-bold text-[#0F261E]">
                    <Wind className="w-5 h-5 text-teal-600" />
                    <h3 className="text-base font-bold">{tr('L’air', 'Air', 'Die Luft')}</h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {tr(
                      'Une préparation laissée à l’air libre est exposée à l’oxygène et à la lumière, ce qui peut altérer des antioxydants fragiles.',
                      'A preparation left in the open is exposed to oxygen and light, which can alter fragile antioxidants.',
                      'Eine offen stehende Zubereitung ist Sauerstoff und Licht ausgesetzt, was empfindliche Antioxidantien verändern kann.'
                    )}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] text-center font-bold text-[#0F261E]">
                {tr(
                  'Le sujet n’est pas la tradition. C’est la constance d’une préparation à l’autre.',
                  'The issue is not tradition. It is consistency from one preparation to the next.',
                  'Es geht nicht um die Tradition, sondern um die Beständigkeit von einer Zubereitung zur nächsten.'
                )}
              </div>
            </section>

            {/* 2. Le protocole */}
            <section id="protocole" className={`${CARD} space-y-6`}>
              <Heading icon={<FlaskConical className="w-5 h-5" />} kicker={tr('Le protocole', 'The protocol', 'Das Protokoll')}>
                {tr('Temps, température, agitation', 'Time, temperature, agitation', 'Zeit, Temperatur, Bewegung')}
              </Heading>
              <p>
                {tr(
                  'Préparer une plante, c’est appliquer un protocole. Trois paramètres déterminent ce qui passe de la plante à votre préparation :',
                  'Preparing a plant means following a protocol. Three parameters determine what passes from the plant into your preparation:',
                  'Eine Pflanze zuzubereiten heißt, einem Protokoll zu folgen. Drei Parameter bestimmen, was von der Pflanze in Ihre Zubereitung übergeht:'
                )}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    icon: <Clock className="w-5 h-5 text-[#C8AB8A]" />,
                    title: tr('Le temps', 'Time', 'Die Zeit'),
                    text: tr(
                      'Trop court, la matière végétale n’a pas livré ses composés. Trop long, certains s’altèrent. La bonne durée dépend de la plante, de la partie utilisée et du solvant.',
                      'Too short, and the plant material has not released its compounds. Too long, and some degrade. The right duration depends on the plant, the part used and the solvent.',
                      'Zu kurz, und das Pflanzenmaterial hat seine Stoffe nicht abgegeben. Zu lang, und manche verändern sich. Die richtige Dauer hängt von Pflanze, Pflanzenteil und Lösungsmittel ab.'
                    ),
                  },
                  {
                    icon: <Thermometer className="w-5 h-5 text-amber-600" />,
                    title: tr('La température', 'Temperature', 'Die Temperatur'),
                    text: tr(
                      'Chaque famille de composés a sa plage : ce qui s’extrait bien à chaud peut s’abîmer à cette même chaleur. Il faut pouvoir choisir la température, la tenir, puis la retrouver.',
                      'Each family of compounds has its own range: what extracts well when hot can be damaged by that same heat. You need to choose the temperature, hold it, then find it again.',
                      'Jede Stoffgruppe hat ihren eigenen Bereich: Was sich in der Wärme gut löst, kann durch genau diese Wärme leiden. Man muss die Temperatur wählen, halten und wiederfinden können.'
                    ),
                  },
                  {
                    icon: <Waves className="w-5 h-5 text-teal-600" />,
                    title: tr('L’agitation', 'Agitation', 'Die Bewegung'),
                    text: tr(
                      'Elle renouvelle le contact entre la plante et le solvant. Sans brassage régulier, la matière se tasse et l’extraction devient inégale.',
                      'It renews contact between the plant and the solvent. Without regular stirring, the material settles and extraction becomes uneven.',
                      'Sie erneuert den Kontakt zwischen Pflanze und Lösungsmittel. Ohne regelmäßiges Rühren setzt sich das Material ab, und die Extraktion wird ungleichmäßig.'
                    ),
                  },
                ].map((lever) => (
                  <div key={lever.title} className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-2">
                    <div className="flex items-center gap-2 font-bold text-[#0F261E]">
                      {lever.icon}
                      <h3 className="text-base font-bold">{lever.title}</h3>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{lever.text}</p>
                  </div>
                ))}
              </div>

              <p>
                {tr(
                  <>
                    <strong>Deux temps, deux familles de composés.</strong> Les composés qui aiment l&apos;eau et ceux qui aiment les corps gras ou l&apos;alcool ne se prélèvent pas de la même façon. On les extrait donc l&apos;un après l&apos;autre, avec le solvant adapté à chacun : c&apos;est le <Term id="sequencage-ab">séquençage A/B</Term>. L&apos;objectif est de rassembler le spectre le plus complet de la plante, son <Term id="totum">Totum végétal</Term>.
                  </>,
                  <>
                    <strong>Two steps, two families of compounds.</strong> Compounds that favour water and those that favour fats or alcohol are not drawn out the same way. They are extracted one after the other, each with its suitable solvent: this is the <Term id="sequencage-ab">A/B sequencing</Term>. The aim is to bring together the fullest spectrum of the plant, its <Term id="totum">botanical Totum</Term>.
                  </>,
                  <>
                    <strong>Zwei Schritte, zwei Stoffgruppen.</strong> Stoffe, die Wasser mögen, und solche, die Fette oder Alkohol mögen, lassen sich nicht auf dieselbe Weise herauslösen. Man extrahiert sie deshalb nacheinander, jeweils mit dem passenden Lösungsmittel: Das ist die <Term id="sequencage-ab">A/B-Sequenzierung</Term>. Ziel ist, das vollständigste Spektrum der Pflanze zu erfassen, ihr <Term id="totum">pflanzliches Totum</Term>.
                  </>
                )}
              </p>
              <p className="font-semibold text-[#0F261E]">
                {tr(
                  'Réglé, noté, reproductible : c’est ce qui transforme une préparation en protocole.',
                  'Set, recorded, repeatable: that is what turns a preparation into a protocol.',
                  'Eingestellt, festgehalten, wiederholbar: So wird aus einer Zubereitung ein Protokoll.'
                )}
              </p>
              <button
                onClick={() => navigate('infusion-botanique-maison-comment-ca-marche')}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#4A5D4A] hover:text-[#0F261E] hover:underline cursor-pointer"
              >
                <span>{tr('Le détail de la méthode', 'The method in detail', 'Die Methode im Detail')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </section>

            {/* 3. BloomLab */}
            <section id="bloomlab" className={`${CARD} space-y-5`}>
              <Heading icon={<Cpu className="w-5 h-5" />} kicker="BloomLab®">
                {tr('L’instrument qui rend le protocole reproductible', 'The instrument that makes the protocol repeatable', 'Das Instrument, das das Protokoll wiederholbar macht')}
              </Heading>
              <p>
                {tr(
                  'BloomLab® est un extracteur botanique en acier inoxydable 304 qui tient ces trois paramètres pour vous : température réglable de 0 à 121 °C (consigne nominale ±0,5 °C), durée réglable jusqu’à 12 h sur les modes réglables, brassage doux en milieu clos.',
                  'BloomLab® is a 304 stainless-steel botanical extractor that holds these three parameters for you: temperature adjustable from 0 to 121 °C (nominal setpoint ±0.5 °C), duration adjustable up to 12 h on the adjustable modes, gentle stirring in a closed vessel.',
                  'BloomLab® ist ein botanischer Extraktor aus Edelstahl 304, der diese drei Parameter für Sie hält: Temperatur einstellbar von 0 bis 121 °C (Nennwert ±0,5 °C), Dauer bis zu 12 Std. in den einstellbaren Modi, sanftes Rühren im geschlossenen Gefäß.'
                )}
              </p>
              <p>
                {tr(
                  'Ce qu’une main réalise difficilement avec constance, BloomLab® le répète à l’identique. Vous pouvez donc refaire une recette, ne changer qu’un seul paramètre, comparer, puis affiner. L’expérimentation devient possible parce que la répétition devient fiable.',
                  'What a hand struggles to do consistently, BloomLab® repeats identically. You can redo a recipe, change a single parameter, compare, then refine. Experimenting becomes possible because repeating becomes reliable.',
                  'Was eine Hand nur schwer beständig leistet, wiederholt BloomLab® identisch. So können Sie ein Rezept erneut zubereiten, nur einen Parameter ändern, vergleichen und verfeinern. Experimentieren wird möglich, weil Wiederholen verlässlich wird.'
                )}
              </p>
              <p>
                {tr(
                  'BloomLab® n’est pas un appareil de cuisine de plus : c’est un instrument de préparation botanique, qui vous donne la main sur la qualité de ce que vous préparez.',
                  'BloomLab® is not just another kitchen appliance: it is a botanical preparation instrument that puts you in charge of the quality of what you prepare.',
                  'BloomLab® ist kein weiteres Küchengerät, sondern ein Instrument für die botanische Zubereitung, das Ihnen die Kontrolle über die Qualität Ihrer Zubereitung gibt.'
                )}
              </p>
              <button
                onClick={() => navigate('product-detail', 'bloomlab')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#0F261E] hover:bg-[#16382C] text-white rounded-full font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                <span>{tr('Voir la fiche BloomLab', 'See the BloomLab page', 'BloomLab-Seite ansehen')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </section>

            {/* 4. Plante, machine, biologie : un seul fil */}
            <section id="biologie" className={`${CARD} space-y-6`}>
              <Heading icon={<HeartPulse className="w-5 h-5" />} kicker={tr('Un seul fil', 'One thread', 'Ein roter Faden')}>
                {tr('De la plante à votre biologie', 'From the plant to your biology', 'Von der Pflanze zu Ihrer Biologie')}
              </Heading>
              <p>
                {tr(
                  'On présente trop souvent les plantes d’un côté et le corps humain de l’autre, comme deux mondes à raccorder. Ils partagent pourtant une longue histoire commune : nous nous nourrissons de plantes depuis la préhistoire, et nombre de leurs composés interagissent avec les systèmes de régulation de notre organisme.',
                  'Plants are too often presented on one side and the human body on the other, as two worlds to be connected. Yet they share a long common history: we have eaten plants since prehistory, and many of their compounds interact with the regulation systems of our body.',
                  'Allzu oft werden Pflanzen auf der einen und der menschliche Körper auf der anderen Seite dargestellt, als zwei Welten, die man verbinden müsste. Dabei teilen sie eine lange gemeinsame Geschichte: Wir ernähren uns seit der Urgeschichte von Pflanzen, und viele ihrer Stoffe wirken mit den Regulationssystemen unseres Organismus zusammen.'
                )}
              </p>

              {/* La chaîne : plante → préparation → biologie */}
              <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 list-none p-0">
                {[
                  {
                    step: '1',
                    title: tr('La plante', 'The plant', 'Die Pflanze'),
                    text: tr(
                      'Une matrice complexe de composés, dont certains aiment l’eau, d’autres les corps gras ou l’alcool.',
                      'A complex matrix of compounds, some favouring water, others fats or alcohol.',
                      'Eine komplexe Matrix aus Stoffen, manche wasser-, andere fett- oder alkoholliebend.'
                    ),
                  },
                  {
                    step: '2',
                    title: tr('La préparation', 'The preparation', 'Die Zubereitung'),
                    text: tr(
                      'Temps, température et agitation déterminent quels composés passent dans votre préparation, et dans quelle proportion. C’est le rôle de BloomLab®.',
                      'Time, temperature and agitation determine which compounds end up in your preparation, and in what proportion. This is BloomLab®’s role.',
                      'Zeit, Temperatur und Bewegung bestimmen, welche Stoffe in Ihre Zubereitung gelangen und in welchem Verhältnis. Das ist die Aufgabe von BloomLab®.'
                    ),
                  },
                  {
                    step: '3',
                    title: tr('Votre biologie', 'Your biology', 'Ihre Biologie'),
                    text: tr(
                      'Un système vivant qui se régule en permanence (homéostasie). Ce qu’il reçoit dépend de la préparation, mais aussi de la dose, de votre terrain et de votre état de santé.',
                      'A living system that regulates itself constantly (homeostasis). What it receives depends on the preparation, but also on dose, your individual terrain and your health status.',
                      'Ein lebendes System, das sich ständig selbst reguliert (Homöostase). Was es aufnimmt, hängt von der Zubereitung ab, aber auch von Dosis, Ihrem individuellen Terrain und Ihrem Gesundheitszustand.'
                    ),
                  },
                ].map((s, i) => (
                  <li key={s.step} className="relative p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-full bg-[#0F261E] text-white text-sm font-black flex items-center justify-center shrink-0">{s.step}</span>
                      <h3 className="text-base font-black text-[#0F261E]">{s.title}</h3>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{s.text}</p>
                    {i < 2 && (
                      <ArrowRight className="hidden md:block absolute -right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#C8AB8A] bg-white rounded-full z-10" aria-hidden="true" />
                    )}
                  </li>
                ))}
              </ol>

              <p>
                {tr(
                  'Ces trois maillons forment une seule chaîne. Une préparation approximative appauvrit ce que la plante peut offrir ; une préparation précise lui donne simplement de meilleures conditions. Elle ne garantit aucun résultat : chaque organisme répond selon son terrain.',
                  'These three links form a single chain. An approximate preparation reduces what the plant can offer; a precise one simply gives it better conditions. It guarantees no outcome: each organism responds according to its own terrain.',
                  'Diese drei Glieder bilden eine einzige Kette. Eine ungenaue Zubereitung schmälert, was die Pflanze bieten kann; eine präzise gibt ihr schlicht bessere Voraussetzungen. Sie garantiert kein Ergebnis: Jeder Organismus reagiert gemäß seinem Terrain.'
                )}
              </p>

              <div className="p-5 rounded-2xl bg-[#FAF7F2] border-l-4 border-[#C8AB8A] text-[#0F261E] font-medium">
                {tr(
                  '« Le corps ne vous trahit jamais. Il vous informe. »',
                  '“Your body never betrays you. It informs you.”',
                  '„Ihr Körper verrät Sie nie. Er informiert Sie.“'
                )}
              </div>
              <p>
                {tr(
                  <>Nous ne cherchons pas à faire taire un signal, mais à comprendre le <TooltipLexique terme="terrain">terrain</TooltipLexique> qui l&apos;émet. C&apos;est l&apos;objet du Reset homéostasique.</>,
                  <>We do not try to silence a signal, but to understand the terrain that emits it. This is the purpose of the Homeostatic Reset.</>,
                  <>Wir wollen kein Signal zum Schweigen bringen, sondern das Terrain verstehen, das es aussendet. Das ist der Sinn des Homöostase-Resets.</>
                )}
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => navigate('phytotherapie-reset')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0F261E] hover:bg-[#16382C] text-white rounded-full font-bold text-sm shadow-md transition-all cursor-pointer"
                >
                  <HeartPulse className="w-4 h-4 text-[#C8AB8A]" />
                  <span>{tr('Découvrir le Reset homéostasique', 'Discover the Homeostatic Reset', 'Den Homöostase-Reset entdecken')}</span>
                </button>
                <button
                  onClick={() => navigate('charge-allostatique')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-[#FAF7F2] text-[#0F261E] border border-[#E7DFD3] rounded-full font-bold text-sm shadow-xs transition-all cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#C8AB8A]" />
                  <span>{tr('Comprendre la charge allostatique', 'Understand allostatic load', 'Die allostatische Last verstehen')}</span>
                </button>
              </div>
              <p className="text-xs text-slate-500 italic">
                {tr(
                  '* Bloom by BotaniK n’est pas un cabinet médical : nos contenus sont éducatifs, ne posent aucun diagnostic et ne remplacent pas un avis médical.',
                  '* Bloom by BotaniK is not a medical practice: our content is educational, makes no diagnosis and does not replace medical advice.',
                  '* Bloom by BotaniK ist keine Arztpraxis: Unsere Inhalte sind edukativ, stellen keine Diagnose und ersetzen keinen ärztlichen Rat.'
                )}
              </p>
            </section>

            {/* 5. Notre histoire */}
            <section id="histoire" className={`${CARD} space-y-5`}>
              <Heading icon={<Sparkles className="w-5 h-5" />} kicker={tr('Notre histoire', 'Our story', 'Unsere Geschichte')}>
                {tr('De l’instrument aux recettes', 'From the instrument to the recipes', 'Vom Instrument zu den Rezepten')}
              </Heading>
              <ol className="relative border-l-2 border-[#E7DFD3] ml-3 space-y-5 list-none p-0 pl-6">
                {[
                  {
                    date: tr('17 juin 2025', '17 June 2025', '17. Juni 2025'),
                    text: tr('BloomLab® est disponible sur Amazon.fr.', 'BloomLab® becomes available on Amazon.fr.', 'BloomLab® ist auf Amazon.fr erhältlich.'),
                  },
                  {
                    date: tr('Octobre 2025', 'October 2025', 'Oktober 2025'),
                    text: tr(
                      'Premières extractions et premières plantes Bloom : le travail de documentation des recettes commence.',
                      'First extractions and first Bloom plants: the work of documenting recipes begins.',
                      'Erste Extraktionen und erste Bloom-Pflanzen: Die Dokumentation der Rezepte beginnt.'
                    ),
                  },
                  {
                    date: tr('Aujourd’hui', 'Today', 'Heute'),
                    text: tr(
                      'Plus de 100 recettes documentées, avec leurs précautions d’emploi et leurs contre-indications.',
                      'Over 100 documented recipes, with their precautions and contraindications.',
                      'Über 100 dokumentierte Rezepte mit Vorsichtsmaßnahmen und Gegenanzeigen.'
                    ),
                  },
                ].map((e) => (
                  <li key={e.date} className="relative">
                    <span className="absolute -left-[33px] top-1.5 w-3 h-3 rounded-full bg-[#C8AB8A] border-2 border-white" aria-hidden="true" />
                    <div className="text-xs font-black uppercase tracking-wider text-[#C8AB8A]">{e.date}</div>
                    <p className="text-slate-700">{e.text}</p>
                  </li>
                ))}
              </ol>
              <p>
                {tr(
                  'Le fil conducteur n’a pas changé : démocratiser l’instrument et le savoir, pour que chacun puisse préparer les plantes avec précision, et en comprendre les usages comme les limites.',
                  'The common thread has not changed: democratising the instrument and the knowledge, so that everyone can prepare plants with precision and understand both their uses and their limits.',
                  'Der rote Faden ist derselbe geblieben: Instrument und Wissen zu demokratisieren, damit jeder Pflanzen präzise zubereiten und ihre Anwendungen ebenso wie ihre Grenzen verstehen kann.'
                )}
              </p>
            </section>

            {/* 6. Savoir avant de faire */}
            <section id="herbier" className={`${CARD} space-y-5`}>
              <Heading icon={<Library className="w-5 h-5" />} kicker={tr('Le savoir', 'Knowledge', 'Das Wissen')}>
                {tr('Savoir avant de faire : l’Herbier scientifique', 'Know before you make: the Scientific Herbarium', 'Erst wissen, dann zubereiten: das wissenschaftliche Herbarium')}
              </Heading>
              <p>
                {tr(
                  'Avant d’extraire, il faut connaître. L’Herbier Scientifique documente chaque plante : parties utilisées, composés d’intérêt, polarité (hydrosoluble ou liposoluble), synergies, usages traditionnels et, surtout, précautions d’emploi et contre-indications. Plus de 100 recettes en découlent.',
                  'Before extracting, you need to know. The Scientific Herbarium documents each plant: parts used, compounds of interest, polarity (water- or fat-soluble), synergies, traditional uses and, above all, precautions and contraindications. Over 100 recipes follow from it.',
                  'Bevor man extrahiert, muss man wissen. Das wissenschaftliche Herbarium dokumentiert jede Pflanze: verwendete Teile, interessante Inhaltsstoffe, Polarität (wasser- oder fettlöslich), Synergien, traditionelle Anwendungen und vor allem Vorsichtsmaßnahmen und Gegenanzeigen. Über 100 Rezepte ergeben sich daraus.'
                )}
              </p>
              <p>
                {tr(
                  'Certaines plantes, mal préparées ou mal dosées, peuvent présenter des risques. D’autres sont déconseillées dans certaines situations (grossesse, allaitement, traitements en cours). Nous le disons en toutes lettres : démocratiser le savoir, c’est aussi dire quand ne pas utiliser une plante.',
                  'Some plants, poorly prepared or poorly dosed, can carry risks. Others are not advised in certain situations (pregnancy, breastfeeding, ongoing treatments). We say so plainly: democratising knowledge also means saying when not to use a plant.',
                  'Manche Pflanzen können bei falscher Zubereitung oder Dosierung Risiken bergen. Andere sind in bestimmten Situationen nicht ratsam (Schwangerschaft, Stillzeit, laufende Behandlungen). Wir sagen das klar: Wissen zu demokratisieren heißt auch zu sagen, wann man eine Pflanze nicht verwendet.'
                )}
              </p>
              <button
                onClick={() => navigate('herbier')}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#4A5D4A] hover:text-[#0F261E] hover:underline cursor-pointer"
              >
                <span>{tr('Consulter l’Herbier Scientifique', 'Browse the Scientific Herbarium', 'Das wissenschaftliche Herbarium ansehen')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </section>

            {/* 7. Engagements */}
            <section id="engagements" className={`${CARD} space-y-6`}>
              <Heading icon={<ShieldCheck className="w-5 h-5" />} kicker={tr('Nos engagements', 'Our commitments', 'Unsere Verpflichtungen')}>
                {tr('Éthique, transparence et rigueur', 'Ethics, transparency and rigour', 'Ethik, Transparenz und Sorgfalt')}
              </Heading>
              <p>
                {tr(
                  'Bloom by BotaniK n’est pas un cabinet médical. Nous ne délivrons pas de diagnostics et nous ne remplaçons pas la médecine conventionnelle, dont nous reconnaissons l’excellence, notamment pour les situations aiguës et d’urgence.',
                  'Bloom by BotaniK is not a medical practice. We do not provide diagnoses and we do not replace conventional medicine, whose excellence we recognise, notably in acute and emergency situations.',
                  'Bloom by BotaniK ist keine Arztpraxis. Wir stellen keine Diagnosen und ersetzen nicht die konventionelle Medizin, deren Qualität wir anerkennen, besonders bei akuten und Notfallsituationen.'
                )}
              </p>
              <p>
                {tr(
                  'Notre engagement est ailleurs : rendre le geste précis, les méthodes transparentes et le savoir accessible.',
                  'Our commitment lies elsewhere: making the gesture precise, methods transparent and knowledge accessible.',
                  'Unser Engagement liegt woanders: den Handgriff präzise, die Methoden transparent und das Wissen zugänglich zu machen.'
                )}
              </p>
              <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-3">
                <div className="text-xs font-black uppercase tracking-widest text-[#0F261E]">{tr('Notre serment :', 'Our oath:', 'Unser Versprechen:')}</div>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 list-none p-0">
                  {oath.map((o) => (
                    <li key={o} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#A8B8A0] shrink-0 mt-0.5" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p>
                {tr(
                  'Nous mettons entre vos mains la connaissance, un instrument de précision et des plantes clairement identifiées, pour une pratique botanique autonome et éclairée.',
                  'We put knowledge, a precision instrument and clearly identified plants in your hands, for an autonomous and informed botanical practice.',
                  'Wir legen Wissen, ein Präzisionsinstrument und klar benannte Pflanzen in Ihre Hände, für eine selbstbestimmte und informierte botanische Praxis.'
                )}
              </p>
            </section>

            {/* Le Pont final */}
            <section className="p-8 sm:p-12 bg-[#0F261E] text-white rounded-3xl shadow-xl space-y-4 text-center">
              <div className="text-xs font-black uppercase tracking-[0.25em] text-[#C8AB8A]">{tr('Le Pont Final', 'The Final Bridge', 'Die letzte Brücke')}</div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black leading-tight !text-white" style={{ color: '#ffffff' }}>
                {tr(
                  <>Les sagesses anciennes avaient la connaissance.<br className="hidden sm:inline" /> Nous leur apportons l&apos;instrument.</>,
                  <>Ancient wisdom held the knowledge.<br className="hidden sm:inline" /> We bring it the instrument.</>,
                  <>Die alten Weisheiten besaßen das Wissen.<br className="hidden sm:inline" /> Wir bringen ihnen das Instrument.</>
                )}
              </h2>
              <p className="text-white/80 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
                {tr(
                  'Bloom by BotaniK se tient à cette jonction : entre l’intuition ancienne et la rigueur moderne, entre la simplicité du végétal et la complexité du vivant, entre l’autonomie et la précision.',
                  'Bloom by BotaniK stands at this junction: between ancient intuition and modern rigour, between the simplicity of plants and the complexity of living things, between autonomy and precision.',
                  'Bloom by BotaniK steht an dieser Schnittstelle: zwischen alter Intuition und moderner Sorgfalt, zwischen der Einfachheit der Pflanze und der Komplexität des Lebendigen, zwischen Autonomie und Präzision.'
                )}
              </p>
              <p className="text-white/90 font-medium max-w-2xl mx-auto text-sm sm:text-base leading-relaxed pt-2">
                {tr(
                  'Notre mission n’est pas de remplacer la médecine. Elle est de remettre les plantes, et le savoir pour les préparer, entre les mains de chacun.',
                  'Our mission is not to replace medicine. It is to put plants, and the knowledge to prepare them, back into everyone’s hands.',
                  'Unsere Mission ist nicht, die Medizin zu ersetzen. Sie ist, die Pflanzen und das Wissen für ihre Zubereitung wieder in die Hände jedes Einzelnen zu legen.'
                )}
              </p>
            </section>
          </div>

          {/* CTA de fin de manifeste */}
          <section className="mt-14 pt-10 border-t border-[#E7DFD3]">
            <div className="text-center space-y-3 mb-8">
              <div className="text-xs font-black uppercase tracking-[0.25em] text-[#C8AB8A]">{tr('Passer à l’action', 'Take action', 'Jetzt handeln')}</div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0F261E]">
                {tr('Trois façons d’entrer dans la démarche Bloom', 'Three ways to begin your Bloom journey', 'Drei Wege in den Bloom-Ansatz')}
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => navigate('product-detail', 'bloomlab')}
                className="w-full sm:w-auto px-7 py-4 bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] rounded-full font-black text-sm sm:text-base shadow-lg shadow-orange-900/15 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Cpu className="w-4 h-4 text-[#1E2E25]" />
                <span>{tr('Découvrir BloomLab', 'Discover BloomLab', 'BloomLab entdecken')}</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
              <button
                onClick={() => navigate('herbier')}
                className="w-full sm:w-auto px-7 py-4 bg-white hover:bg-[#F3EEE6] active:bg-[#E7DFD3] text-[#0F261E] border border-[#0F261E]/30 hover:border-[#0F261E] rounded-full font-bold text-sm sm:text-base shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#4A5D4A]" />
                <span>{tr('Explorer l’Herbier Scientifique', 'Explore the Scientific Herbarium', 'Wissenschaftliches Herbarium entdecken')}</span>
              </button>
              <button
                onClick={() => navigate('phytotherapie-reset')}
                className="w-full sm:w-auto px-7 py-4 bg-[#0F261E] hover:bg-[#16382C] active:bg-black text-white rounded-full font-bold text-sm sm:text-base shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <HeartPulse className="w-4 h-4 text-[#C8AB8A]" />
                <span>{tr('Commencer mon parcours', 'Begin my journey', 'Meinen Weg beginnen')}</span>
              </button>
            </div>
          </section>
        </article>
      </div>
    </GlossaryProvider>
  );
}
