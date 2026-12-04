import {
  CHRISTMAS_OFFER,
  getBloomLabSoloInstallment,
  getBloomLabSoloPrice,
  getBloomLabSoloPriceHT,
  isChristmasOfferActive,
} from '../config/christmasOffer';

export interface HomeOfferOption {
  id: 'coffret-decouverte-bloomlab' | 'bloomlab';
  sku: string;
  title: string;
  shortLabel: string;
  badgeText?: string;
  priceTTC: number;
  priceHT: number;
  taux_tva: 20 | 5.5; // À valider par l'expert-comptable
  alma3x: number;
  regularPriceTTC?: number;
  regularPriceHT?: number;
  isChristmasOffer?: boolean;
  description: string;
  image: string;
}

export interface HomePillar {
  index: string;
  title: string;
  summary: string;
}

export interface ComparisonRow {
  criterion: string;
  traditional: string;
  blender: string;
  bloomlab: string;
}

export interface EngineeringBlock {
  metric: string;
  title: string;
  description: string;
  detail: string;
}

export type HomeUniverseId = 'cosmetique' | 'culinaire' | 'rituels';

export interface HomeUniverseTab {
  id: HomeUniverseId;
  label: string;
  kicker: string;
  title: string;
  description: string;
  preparations: string[];
  cautionNotice?: string;
  ctaLabel: string;
  targetView: 'cosmetiques' | 'culinaire' | 'recettes-hub';
  image: string;
  imageAlt: string;
}

export interface CoffretIncludedItem {
  number: string;
  title: string;
  detail: string;
}

export interface RefillProductCard {
  id: string;
  subscriptionId?: string;
  title: string;
  subtitle: string;
  priceTTC: number;
  priceHT: number;
  taux_tva: 20 | 5.5; // À valider par l'expert-comptable
  subscriptionPriceTTC?: number;
  subscriptionPriceHT?: number;
  imageKey: 'trio' | 'mineral' | 'seaMoss';
  imageUrl?: string;
  imageAlt: string;
  targetView?: 'product-detail' | 'boutique-kits';
  targetParam?: string;
  highlights: string[];
}

export interface HomeFaqItem {
  question: string;
  answer: string;
}

export const HOME_SEO_TITLE = "Coffret Découverte BloomLab® | Extraction Botanique Maison";
export const HOME_SEO_DESCRIPTION =
  "Créez vos macérats huileux, soins cosmétiques frais et infusions concentrées en 2 h grâce au contrôle thermique au degré près (0-121 °C). Coffret complet.";

export interface HeroGalleryMediaItem {
  type: 'video' | 'image';
  src: string;
  poster?: string;
  alt: string;
  label: string;
}

export const HERO_GALLERY_MEDIA: HeroGalleryMediaItem[] = [
  {
    type: 'video',
    src: '/videos/Full_BloomLab_Serum.mp4',
    poster: '/img/produit/bloomlab-face-1200x1200.jpg',
    alt: 'Présentation vidéo du Coffret Découverte BloomLab® — Sérum botanique',
    label: 'Vidéo BloomLab®',
  },
  {
    type: 'image',
    src: '/images/1.webp',
    alt: 'Versement d’huile végétale vierge dans la cuve en acier inoxydable 304 BloomLab®',
    label: 'Macération & Huiles',
  },
  {
    type: 'image',
    src: '/images/2.png',
    alt: 'Cuve 100 % acier inoxydable 304 alimentaire sans revêtement PTFE ni PFAS avec plantes aromatiques',
    label: 'Cuve Inox 304',
  },
  {
    type: 'image',
    src: '/images/3.png',
    alt: 'Interface digitale de précision thermique au degré près de 0 à 121 °C et minuterie jusqu’à 12 h',
    label: 'Écran 0–121 °C',
  },
];

export function getHomeOffers(now: Date = new Date()): HomeOfferOption[] {
  const soloOfferActive = isChristmasOfferActive(now);
  const soloPriceTTC = getBloomLabSoloPrice(now);
  const soloPriceHT = getBloomLabSoloPriceHT(now);
  const soloAlma3x = getBloomLabSoloInstallment(now);

  return [
    {
      id: 'coffret-decouverte-bloomlab',
      sku: 'BLOOMLAB-COFFRET',
      title: 'Coffret Découverte BloomLab®',
      shortLabel: 'Coffret complet — Recommandé',
      badgeText: 'Solution clé en main',
      priceTTC: 269.0,
      priceHT: 224.17,
      taux_tva: 20, // À valider par l'expert-comptable (coffret mixte : taux normal par défaut)
      alma3x: 89.67,
      description:
        'Extracteur BloomLab® (Inox 304) + 2 Kits Botaniques (2 × 50 g) + Accessoire de filtration fine + Guide illustré « 1er Cycle en 2 h » + Garantie légale 2 ans.',
      image: '/img/produit/bloomlab-face-1200x1200.jpg',
    },
    {
      id: 'bloomlab',
      sku: 'BLOOMLAB',
      title: 'Extracteur BloomLab® seul',
      shortLabel: 'Appareil seul',
      priceTTC: soloPriceTTC,
      priceHT: soloPriceHT,
      taux_tva: 20, // À valider par l'expert-comptable
      alma3x: soloAlma3x,
      regularPriceTTC: soloOfferActive ? CHRISTMAS_OFFER.regularPrice : undefined,
      regularPriceHT: soloOfferActive
        ? Number((CHRISTMAS_OFFER.regularPrice / 1.2).toFixed(2))
        : undefined,
      isChristmasOffer: soloOfferActive,
      description:
        'Extracteur BloomLab® (cuve 100 % Inox 304 sans PTFE/PFAS) + Accessoire de filtration fine + Guide de démarrage + Garantie légale 2 ans.',
      image: '/img/produit/bloomlab-face-1200x1200.jpg',
    },
  ];
}

export const HOME_OFFERS: HomeOfferOption[] = getHomeOffers();

export const HOME_PILLARS: HomePillar[] = [
  {
    index: '01',
    title: 'Contrôle thermique au degré près (0 à 121 °C)',
    summary:
      'Adaptez la chaleur à la sensibilité de chaque plante grâce à une régulation thermique suivie en continu, sans pics d’ébullition qui dénaturent les arômes.',
  },
  {
    index: '02',
    title: 'Agitation douce sans lames broyeuses',
    summary:
      'Contrairement aux blenders, les feuilles, fleurs et racines sont infusées et brassées délicatement sans jamais être hachées, préservant le spectre végétal (Totum).',
  },
  {
    index: '03',
    title: 'Cuve 100 % Inox 304 alimentaire sans PTFE/PFAS',
    summary:
      'Zéro revêtement antiadhésif chimique ni plastique immergé au contact des préparations chaudes : une inertie totale pour vos huiles, eaux et glycérines.',
  },
  {
    index: '04',
    title: 'Minuterie programmable de 30 min à 12 h',
    summary:
      'Remplacez 4 à 6 semaines de macération solaire aléatoire par un cycle maîtrisé dès 2 heures, avec suivi précis du temps une fois la température atteinte.',
  },
  {
    index: '05',
    title: 'Coffret complet prêt dès réception',
    summary:
      'Livré avec 2 kits botaniques de 50 g, un accessoire de filtration fine, un guide illustré « 1er Cycle en 2 h » et la garantie légale de conformité de 2 ans.',
  },
];

export const HOME_COMPARISON_ROWS: ComparisonRow[] = [
  {
    criterion: 'Maîtrise thermique',
    traditional: 'Aléatoire (soleil 20–45 °C) ou ébullition brutale',
    blender: 'Haute chauffe sans palier botanique bas',
    bloomlab: 'Contrôle au degré près de 0 à 121 °C',
  },
  {
    criterion: 'Intégrité du Totum végétal',
    traditional: 'Oxydation longue ou perte des notes volatiles',
    blender: 'Lames broyeuses : pulpe amère et trouble',
    bloomlab: 'Agitation douce sans lames · Totum préservé',
  },
  {
    criterion: 'Matériaux au contact',
    traditional: 'Couvercles plastiques ou joints parfois exposés',
    blender: 'Bol plastique ou revêtement antiadhésif',
    bloomlab: 'Cuve 100 % Inox 304 alimentaire sans PTFE/PFAS',
  },
  {
    criterion: 'Filtration & clarté',
    traditional: 'Pressage manuel long et salissant',
    blender: 'Micro-débris broyés colmatant les filtres',
    bloomlab: 'Infusion limpide · Accessoire de filtration fine inclus',
  },
  {
    criterion: 'Temps d’obtention',
    traditional: '28 à 42 jours de macération traditionnelle',
    blender: 'Cycles culinaires rapides sans palier doux',
    bloomlab: 'Dès 2 heures (minuterie 30 min à 12 h)',
  },
];

export const HOME_ENGINEERING_BLOCKS: EngineeringBlock[] = [
  {
    metric: '0 – 121 °C',
    title: 'Extraction Thermique Contrôlée',
    description:
      'Chaque famille végétale réagit différemment à la chaleur. Le pilotage digital permet de choisir le palier thermique adapté aux fleurs fragiles, feuilles aromatiques, racines ou résines.',
    detail: 'Minuterie programmable de 30 min à 12 h · Rappel sécurité : ne jamais laisser sans surveillance.',
  },
  {
    metric: '0 Lames',
    title: 'Agitation Douce & Spectre Végétal (Totum)',
    description:
      'La pâle de brassage assure une circulation régulière du solvant à travers la plante entière sans cisaillement mécanique. Vous évitez l’amertume liée au broyage des tiges et parois végétales.',
    detail: 'Macérats limpides prêts à filtrer et à mettre en flacon.',
  },
  {
    metric: 'Inox 304',
    title: 'Pureté de Contact & Nettoyage Facile',
    description:
      'La chambre d’extraction en acier inoxydable 304 de grade alimentaire est garantie sans revêtement PTFE/PFAS et sans plastique immergé à chaud, pour un entretien rapide à l’eau tiède.',
    detail: 'Conforme aux normes européennes · Garantie légale 2 ans.',
  },
];

export const HOME_UNIVERSES: HomeUniverseTab[] = [
  {
    id: 'cosmetique',
    label: 'Cosmétique Fraîche & Sur-Mesure',
    kicker: 'Univers 01 · Soins cutanés frais',
    title: 'Composez vos macérats huileux, sérums et baumes sans conservateurs superflus',
    description:
      'Infusez vos plantes séchées dans des huiles végétales vierges (jojoba, amande douce, olive, argan) pour élaborer des huiles visage, baumes nourrissants et huiles capillaires cosmétiques adaptées à votre routine.',
    preparations: [
      'Macérats huileux floraux & racines pour le visage et le corps',
      'Baumes protecteurs à base de cire et beurres végétaux',
      'Huiles capillaires nourrissantes et brillance sur mesure',
    ],
    cautionNotice:
      'Précautions cosmétique maison (Règlement CE 1223/2009) : réalisez toujours un test cutané au pli du coude 24 à 48 h avant application, utilisez des flacons propres et désinfectés, et conservez au réfrigérateur sur une durée courte toute préparation intégrant une phase aqueuse.',
    ctaLabel: 'Explorer l’espace Cosmétique Fraîche',
    targetView: 'cosmetiques',
    image: '/assets/images/Bloom_Soins.jpg',
    imageAlt: 'Flacons de soins cosmétiques frais et macérats botaniques maison',
  },
  {
    id: 'culinaire',
    label: 'Gastronomie Botanique & Arômes',
    kicker: 'Univers 02 · Table & créations aromatiques',
    title: 'Signez vos huiles parfumées, vinaigres botaniques et infusions culinaires',
    description:
      'Transformez herbes aromatiques, épices entières, zestes d’agrumes et champignons culinaires en huiles d’assaisonnement limpides, beurres aromatiques, laits végétaux et bouillons de caractère.',
    preparations: [
      'Huiles vierges aromatisées aux herbes, ail confit ou épices entières',
      'Vinaigres botaniques, sirops floraux et miels infusés',
      'Bouillons aromatiques et boissons végétales filtrées',
    ],
    ctaLabel: 'Découvrir la Gastronomie Botanique',
    targetView: 'culinaire',
    image: '/images/BloomLab_rosemary_infusion.png',
    imageAlt: 'Infusion culinaire de romarin et huiles aromatisées avec BloomLab®',
  },
  {
    id: 'rituels',
    label: 'Rituels d’Équilibre Quotidien',
    kicker: 'Univers 03 · Autonomie & gestes du quotidien',
    title: 'Des infusions concentrées et décoctions douces adaptées à votre rythme',
    description:
      'Retrouvez le plaisir de préparer vos propres infusions concentrées, macérations glycérinées sans alcool et rituels de bien-être quotidien dans une démarche éducative d’autonomie botanique.',
    preparations: [
      'Infusions concentrées multi-plantes en chambre fermée',
      'Macérats glycérinés végétaux doux sans alcool',
      'Parcours documentaires et fiches de préparation étape par étape',
    ],
    cautionNotice:
      'Usage culinaire, cosmétique et éducatif uniquement. Ne remplace pas une consultation médicale ni un traitement prescrit.',
    ctaLabel: 'Parcourir les Fiches & Recettes',
    targetView: 'recettes-hub',
    image: '/images/modern_herbalist_shelves_1786699793560.jpg',
    imageAlt: 'Atelier domestique de plantes séchées et rituels botaniques quotidiens',
  },
];

export const HOME_COFFRET_INCLUDES: CoffretIncludedItem[] = [
  {
    number: '01',
    title: 'Extracteur Botanique BloomLab®',
    detail: 'Cuve 100 % acier inoxydable 304 alimentaire sans PTFE/PFAS, pilotage digital 0–121 °C et minuterie jusqu’à 12 h.',
  },
  {
    number: '02',
    title: '2 Kits Botaniques de Démarrage (2 × 50 g)',
    detail: 'Plantes brutes sélectionnées et prêtes pour vos deux premières réalisations dès l’ouverture du coffret.',
  },
  {
    number: '03',
    title: '1 Accessoire de Filtration Fine',
    detail: 'Conçu pour obtenir des macérats huileux et infusions limpides sans résidus végétaux en suspension.',
  },
  {
    number: '04',
    title: 'Guide Illustré « 1er Cycle en 2 h » + Garantie 2 ans',
    detail: 'Prise en main pas à pas en français, règles d’hygiène et d’entretien, garantie légale 2 ans assurée par SAS GLOBSELL.',
  },
];

export const HOME_REFILL_PRODUCTS: RefillProductCard[] = [
  {
    id: 'kits-botaniques-reassort',
    subscriptionId: 'kits-botaniques-reassort-abo',
    title: 'Kits Botaniques Réassort (50 g)',
    subtitle: 'Plantes brutes sélectionnées · Format 50 g',
    priceTTC: 49.0,
    priceHT: 40.83,
    taux_tva: 20, // À valider par l'expert-comptable (coffret multi-références)
    subscriptionPriceTTC: 44.1,
    subscriptionPriceHT: 36.75,
    imageKey: 'trio',
    imageUrl: '/img/produit/trio-pouches-1200x1200.jpg',
    imageAlt: 'Kits Botaniques Réassort 50 g Bloom by BotaniK®',
    targetView: 'boutique-kits',
    highlights: [
      'Achat unique à 49,00 € TTC ou abonnement -10 % à 44,10 € TTC',
      'Plantes brutes séchées à basse température, traçabilité lot par lot',
    ],
  },
  {
    id: 'complexe-mineral-trio-action',
    title: 'Complexe Minéral Trio-Action',
    subtitle: 'Poudre minérale surfine pour préparations externes',
    priceTTC: 34.0,
    priceHT: 28.33,
    taux_tva: 20, // À valider par l'expert-comptable (usage cosmétique/minéral)
    imageKey: 'mineral',
    imageUrl: '/img/produit/duo-argiles-1200x1200.jpg',
    imageAlt: 'Complexe Minéral Trio-Action Bloom by BotaniK®',
    targetView: 'product-detail',
    targetParam: 'duo-argiles',
    highlights: [
      'Texture fine micronisée pour masques et cataplasmes cosmétiques',
      'Conditionnement hermétique haute protection sans additifs',
    ],
  },
  {
    id: 'algue-sea-moss',
    title: 'Chondrus — Mousse de Bretagne',
    subtitle: 'Algue rouge entière séchée · 50 g (50 portions de 1 g)',
    priceTTC: 9.9,
    priceHT: 9.38,
    taux_tva: 5.5, // À valider par l'expert-comptable (denrée alimentaire brute)
    imageKey: 'seaMoss',
    imageUrl: '/images/Chondrus_rouge.webp',
    imageAlt: 'Sachet kraft Chondrus, mousse de Bretagne, algue entière séchée, Bloom by BotaniK',
    targetView: 'product-detail',
    targetParam: 'algue-sea-moss',
    highlights: [
      'Lot analysé en laboratoire (métaux, iode et microbiologie)',
      'Portion de 1 g/jour calculée sur sa teneur mesurée en iode (224 µg/g)',
    ],
  },
];

export const HOME_FAQ_ITEMS: HomeFaqItem[] = [
  {
    question: 'Quelle est la différence entre la BloomLab® et un blender chauffant ou un bain-marie ?',
    answer:
      'Contrairement au bain-marie approximatif ou aux blenders chauffants qui hachent les végétaux avec des lames broyeuses, la BloomLab® est un extracteur botanique thermique à infusion contrôlée avec réglage au degré près (0 à 121 °C) et agitation douce sans lames pour préserver l’intégralité du spectre végétal (Totum) et faciliter la filtration.',
  },
  {
    question: 'Que puis-je préparer concrètement avec le Coffret Découverte ?',
    answer:
      'Le Coffret Découverte vous permet de préparer des macérats huileux, sérums visage sur mesure, baumes et huiles capillaires nourrissantes en cosmétique fraîche, ainsi que des huiles aromatisées, vinaigres botaniques, laits végétaux et infusions concentrées pour la gastronomie botanique et vos rituels de bien-être quotidiens.',
  },
  {
    question: 'Combien de temps dure un cycle d’extraction ?',
    answer:
      'La minuterie de la BloomLab® est programmable de 30 minutes à 12 heures selon le type de préparation souhaité (par exemple dès 2 heures pour vos premiers macérats avec le guide inclus). Par sécurité, ne laissez jamais l’appareil sans surveillance en fonctionnement ni lorsqu’il est branché.',
  },
  {
    question: 'Quels liquides (bases d’extraction) sont compatibles avec la cuve ?',
    answer:
      'La cuve en acier inoxydable 304 alimentaire accepte les huiles végétales vierges, l’eau filtrée et la glycérine végétale. Les préparations hydroalcooliques éventuelles (environ 10 % vol.) obéissent au cadre légal strict et sont strictement réservées aux personnes majeures dans le respect des consignes de sécurité.',
  },
  {
    question: 'L’appareil contient-il du plastique ou des revêtements antiadhésifs (PTFE / PFAS) ?',
    answer:
      'Non. La cuve est fabriquée à 100 % en acier inoxydable 304 de qualité alimentaire, sans revêtement antiadhésif PTFE ni PFAS et sans plastique immergé au contact des préparations chaudes.',
  },
  {
    question: 'Comment se nettoie la BloomLab® après utilisation ?',
    answer:
      'Une fois la cuve refroidie, videz les végétaux filtrés et nettoyez l’intérieur en Inox 304 à l’eau tiède avec une éponge douce ou le cycle de rinçage dédié, sans jamais immerger la base électrique ni le bloc moteur.',
  },
  {
    question: 'Combien de temps se conservent les soins cosmétiques préparés maison ?',
    answer:
      'Les soins huileux anhydres se conservent dans des flacons propres et désinfectés à l’abri de la lumière. Toute préparation contenant une phase aqueuse doit être conservée au réfrigérateur sur une durée courte. Réalisez systématiquement un test cutané préalable au pli du coude 24 à 48 h avant toute application.',
  },
  {
    question: 'Faut-il obligatoirement acheter les kits Bloom by BotaniK® pour utiliser la machine ?',
    answer:
      'Non. La BloomLab® fonctionne librement avec vos propres plantes séchées, herbes culinaires et huiles végétales de qualité. Les kits Bloom by BotaniK® (format 50 g) offrent un réassort prêt à l’emploi pratique et traçable.',
  },
  {
    question: 'La BloomLab® ou les plantes incluses remplacent-elles un avis médical ?',
    answer:
      'Non. La BloomLab® est un appareil domestique de préparation culinaire et cosmétique et ne constitue pas un dispositif médical. Les contenus associés ne remplacent en aucun cas une consultation ou un suivi médical.',
  },
  {
    question: 'Quelle est la garantie du Coffret Découverte et où est situé le service client ?',
    answer:
      'Le Coffret Découverte BloomLab® bénéficie de la garantie légale de 2 ans dans l’Union européenne ainsi que d’un essai de 30 jours. Le service client est assuré directement en France par SAS GLOBSELL (58 rue Monceau, 75008 Paris).',
  },
];

export const HOME_PRODUCT_SCHEMA: Record<string, any> = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  '@id': 'https://bloombybotanik.com/#product',
  name: 'Coffret Découverte BloomLab®',
  description:
    'Extracteur botanique thermique à infusion contrôlée BloomLab® (cuve 100 % Inox 304 sans revêtement PTFE/PFAS, 0 à 121 °C, minuterie jusqu’à 12 h) avec 2 kits botaniques (2 × 50 g), accessoire de filtration fine et guide illustré 1er Cycle en 2 h.',
  sku: 'BLOOMLAB-COFFRET',
  image: HERO_GALLERY_MEDIA.filter((m) => m.type === 'image').map((m) => `https://bloombybotanik.com${m.src}`),
  brand: {
    '@type': 'Brand',
    name: 'Bloom by BotaniK',
  },
  offers: {
    '@type': 'Offer',
    url: 'https://bloombybotanik.com/',
    priceCurrency: 'EUR',
    price: '269.00',
    priceValidUntil: '2026-12-31',
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: {
      '@type': 'Organization',
      name: 'SAS GLOBSELL',
    },
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: {
        '@type': 'MonetaryAmount',
        value: '15.99',
        currency: 'EUR',
      },
      shippingDestination: {
        '@type': 'DefinedRegion',
        addressCountry: 'FR',
      },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: {
          '@type': 'QuantitativeValue',
          minValue: 1,
          maxValue: 2,
          unitCode: 'DAY',
        },
        transitTime: {
          '@type': 'QuantitativeValue',
          minValue: 2,
          maxValue: 4,
          unitCode: 'DAY',
        },
      },
    },
  },
};

export const HOME_FAQ_SCHEMA: Record<string, any> = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': 'https://bloombybotanik.com/#faq',
  mainEntity: HOME_FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};
