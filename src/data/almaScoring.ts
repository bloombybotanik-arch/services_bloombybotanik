import type { Language } from '../translations';

export type AlmaAxisId = 'digestion' | 'nuit' | 'articulaire' | 'hiver' | 'vitalite';

export interface AlmaAxisResult {
  id: AlmaAxisId;
  ratio: number; // 0..1
}

export interface AlmaAssessment {
  version: 2;
  axes: AlmaAxisResult[]; // axes retenus, du plus marqué au moins marqué (2 maximum)
  balanced: boolean; // aucun axe ne ressort
  healthNote: boolean; // réponses qui justifient un avis professionnel
}

type Answers = Record<number, string>;

// Pondérations par question (id de almaQuestions.ts) et valeur de réponse.
const WEIGHTS: Record<AlmaAxisId, Record<number, Record<string, number>>> = {
  digestion: {
    2: { often: 2, sometimes: 1 },
    13: { cravings: 1, snacking: 0.5 },
  },
  nuit: {
    3: { yes: 2, rarely: 0.5 },
    5: { overwhelmed: 2, coping: 1 },
    9: { stress: 1 },
    11: { foggy: 1, sometimes: 0.5 },
  },
  articulaire: {
    6: { chronic: 2, transient: 1 },
    14: { stiff: 2, limited: 1 },
  },
  hiver: {
    4: { weak: 2, normal: 0.5 },
    9: { short: 1.5 },
  },
  vitalite: {
    1: { low: 2, unstable: 1.5, medium: 0.5 },
    8: { sensitive: 1, mild: 0.5 },
    10: { yes: 0.5 },
    12: { marked: 1, mild: 0.5 },
    15: { fragile: 1.5, dull: 0.5 },
  },
};

export const AXIS_ORDER: AlmaAxisId[] = ['digestion', 'nuit', 'articulaire', 'hiver', 'vitalite'];
export const AXIS_THRESHOLD = 0.4;

const maxOf = (axis: AlmaAxisId) =>
  Object.values(WEIGHTS[axis]).reduce((sum, byValue) => sum + Math.max(...Object.values(byValue)), 0);

export function scoreAssessment(answers: Answers): AlmaAssessment {
  const all: AlmaAxisResult[] = AXIS_ORDER.map((id) => {
    let total = 0;
    for (const [qid, byValue] of Object.entries(WEIGHTS[id])) {
      total += byValue[answers[Number(qid)]] ?? 0;
    }
    return { id, ratio: total / maxOf(id) };
  });
  const axes = all
    .filter((a) => a.ratio >= AXIS_THRESHOLD)
    .sort((a, b) => b.ratio - a.ratio || AXIS_ORDER.indexOf(a.id) - AXIS_ORDER.indexOf(b.id))
    .slice(0, 2);
  const healthNote = answers[9] === 'short' || answers[1] === 'low' || answers[6] === 'chronic';
  return { version: 2, axes, balanced: axes.length === 0, healthNote };
}

// Produit de la boutique associé à chaque axe (identifiants de productDetailsData.ts).
export const AXIS_PRODUCT: Record<AlmaAxisId, string> = {
  digestion: 'kit-digestion',
  nuit: 'kit-nuit',
  articulaire: 'kit-articulaire',
  hiver: 'kit-bouclier-hiver',
  vitalite: 'kit-starter',
};

interface ResultTexts {
  badge: string;
  title: string;
  intro: string;
  axisLabel: string;
  axes: Record<AlmaAxisId, { label: string; desc: string }>;
  balancedTitle: string;
  balancedDesc: string;
  healthNote: string;
  productsTitle: string;
  seeProduct: string;
  labName: string;
  labDesc: string;
  labCta: string;
  precaution: string;
  protocolsCta: string;
  redo: string;
  freeChatOff: string;
  faq: string;
  contact: string;
  guided: string;
}

export const ALMA_RESULT_TEXTS: Record<Language, ResultTexts> = {
  fr: {
    badge: 'Orientation ALMA',
    title: 'Vos pistes d’exploration',
    intro:
      'D’après vos réponses, voici les axes du terrain à explorer en priorité. C’est une grille de lecture du modèle Bloom, pas un diagnostic.',
    axisLabel: 'Axe',
    axes: {
      digestion: { label: 'Confort digestif', desc: 'Vos réponses mettent l’accent sur la digestion et le confort après les repas.' },
      nuit: { label: 'Sommeil et équilibre nerveux', desc: 'Vos réponses mettent l’accent sur la qualité des nuits, le stress et la clarté mentale.' },
      articulaire: { label: 'Souplesse et confort articulaire', desc: 'Vos réponses mettent l’accent sur les raideurs et les inconforts articulaires.' },
      hiver: { label: 'Saison froide et confort respiratoire', desc: 'Vos réponses mettent l’accent sur la résistance aux petits virus et le confort respiratoire.' },
      vitalite: { label: 'Vitalité et structure', desc: 'Vos réponses mettent l’accent sur l’énergie, la peau, les cheveux et les ongles.' },
    },
    balancedTitle: 'Votre profil semble équilibré',
    balancedDesc: 'Vos réponses ne font ressortir aucun axe prioritaire. Vous pouvez explorer les recettes gratuites et préparer vous-même vos extractions avec BloomLab.',
    healthNote:
      'Certaines de vos réponses (fatigue marquée, douleurs chroniques ou oppression respiratoire) méritent d’être discutées avec un professionnel de santé. Les produits Bloom ne sont pas des médicaments.',
    productsTitle: 'Pour aller plus loin',
    seeProduct: 'Voir le produit',
    labName: 'BloomLab, l’atelier de précision botanique',
    labDesc: 'Préparez vous-même vos infusions, huiles et macérats à la maison, avec une température et un temps maîtrisés.',
    labCta: 'Découvrir BloomLab',
    precaution: 'Chaque produit indique ses précautions d’emploi et ses contre-indications (grossesse, traitement en cours). Ces informations ne remplacent pas un avis médical.',
    protocolsCta: 'Explorer les protocoles Bloom',
    redo: 'Refaire le bilan',
    freeChatOff: 'Les questions libres ne sont pas disponibles pour le moment. Voici ce que je peux vous proposer :',
    faq: 'Consulter la FAQ',
    contact: 'Écrire à l’équipe',
    guided: 'Faire le bilan guidé',
  },
  en: {
    badge: 'ALMA guidance',
    title: 'Your areas to explore',
    intro:
      'Based on your answers, these are the areas of your terrain to explore first. This is a reading grid from the Bloom model, not a diagnosis.',
    axisLabel: 'Area',
    axes: {
      digestion: { label: 'Digestive comfort', desc: 'Your answers point to digestion and comfort after meals.' },
      nuit: { label: 'Sleep and nervous balance', desc: 'Your answers point to sleep quality, stress and mental clarity.' },
      articulaire: { label: 'Joint flexibility and comfort', desc: 'Your answers point to stiffness and joint discomfort.' },
      hiver: { label: 'Cold season and breathing comfort', desc: 'Your answers point to frequent winter bugs and breathing comfort.' },
      vitalite: { label: 'Vitality and structure', desc: 'Your answers point to energy, skin, hair and nails.' },
    },
    balancedTitle: 'Your profile looks balanced',
    balancedDesc: 'Your answers show no priority area. You can explore the free recipes and prepare your own extractions with BloomLab.',
    healthNote:
      'Some of your answers (marked fatigue, chronic pain or breathing tightness) deserve a discussion with a healthcare professional. Bloom products are not medicines.',
    productsTitle: 'Going further',
    seeProduct: 'See the product',
    labName: 'BloomLab, the botanical precision workshop',
    labDesc: 'Prepare your own infusions, oils and macerates at home, with controlled temperature and time.',
    labCta: 'Discover BloomLab',
    precaution: 'Each product lists its precautions and contraindications (pregnancy, ongoing treatment). This information does not replace medical advice.',
    protocolsCta: 'Explore Bloom protocols',
    redo: 'Redo the assessment',
    freeChatOff: 'Free-text questions are not available at the moment. Here is what I can offer:',
    faq: 'Read the FAQ',
    contact: 'Write to the team',
    guided: 'Start the guided assessment',
  },
  de: {
    badge: 'ALMA-Orientierung',
    title: 'Ihre Bereiche zum Erkunden',
    intro:
      'Anhand Ihrer Antworten sind dies die Bereiche Ihres Terrains, die Sie zuerst erkunden können. Das ist ein Leseraster des Bloom-Modells, keine Diagnose.',
    axisLabel: 'Bereich',
    axes: {
      digestion: { label: 'Verdauungskomfort', desc: 'Ihre Antworten betonen die Verdauung und das Wohlbefinden nach den Mahlzeiten.' },
      nuit: { label: 'Schlaf und nervliches Gleichgewicht', desc: 'Ihre Antworten betonen Schlafqualität, Stress und geistige Klarheit.' },
      articulaire: { label: 'Gelenkbeweglichkeit und -komfort', desc: 'Ihre Antworten betonen Steifheit und Gelenkbeschwerden.' },
      hiver: { label: 'Kalte Jahreszeit und Atemkomfort', desc: 'Ihre Antworten betonen häufige Infekte und den Atemkomfort.' },
      vitalite: { label: 'Vitalität und Struktur', desc: 'Ihre Antworten betonen Energie, Haut, Haare und Nägel.' },
    },
    balancedTitle: 'Ihr Profil wirkt ausgeglichen',
    balancedDesc: 'Ihre Antworten zeigen keinen vorrangigen Bereich. Sie können die kostenlosen Rezepte erkunden und mit BloomLab eigene Extrakte zubereiten.',
    healthNote:
      'Einige Ihrer Antworten (ausgeprägte Müdigkeit, chronische Schmerzen oder Atemenge) sollten Sie mit einer Fachperson besprechen. Bloom-Produkte sind keine Arzneimittel.',
    productsTitle: 'Weiter erkunden',
    seeProduct: 'Produkt ansehen',
    labName: 'BloomLab, die Werkstatt für botanische Präzision',
    labDesc: 'Bereiten Sie Aufgüsse, Öle und Mazerate zu Hause selbst zu, mit kontrollierter Temperatur und Zeit.',
    labCta: 'BloomLab entdecken',
    precaution: 'Jedes Produkt nennt seine Anwendungshinweise und Gegenanzeigen (Schwangerschaft, laufende Behandlung). Diese Angaben ersetzen keine ärztliche Beratung.',
    protocolsCta: 'Bloom-Protokolle erkunden',
    redo: 'Test wiederholen',
    freeChatOff: 'Freie Fragen sind im Moment nicht verfügbar. Das kann ich Ihnen anbieten:',
    faq: 'FAQ lesen',
    contact: 'Dem Team schreiben',
    guided: 'Geführten Test starten',
  },
};
