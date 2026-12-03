export type EvidenceStatus = 'mesure' | 'pratique' | 'estimation';

export interface OilCatalogueCard {
  id: string;
  name: string;
  latin: string;
  tradition: string;
  family: string;
  texture: string;
  stability: {
    level: string;
    status: EvidenceStatus;
    note: string;
  };
  bloomlab_params: {
    temperature_c: string;
    cycle_min: string;
    cycle_status: string;
    best_with: string[];
  };
  strengths: string[];
  cautions: string[];
  storage: string;
}

export interface OilSummaryRow {
  id: string;
  oil: string;
  family: string;
  texture: string;
  stability: string;
  status: EvidenceStatus;
  typicalUse: string;
  heatingRange: string;
}

export const OIL_READING_GUIDE = {
  stability_scale: ['Très élevée', 'Élevée', 'Moyenne', 'Faible', 'Très faible'] as const,
  status_legend: {
    mesure: 'Classement appuyé sur des mesures publiées',
    pratique: 'Usage traditionnel ou de pratique, sans mesure comparative',
    estimation: 'Estimation Bloom à confirmer par fiche fournisseur ou essai',
  } satisfies Record<EvidenceStatus, string>,
  temperature_note:
    'Les plages de température ci-dessous sont des repères Bloom pour la macération douce avec la BloomLab. Elles sont à valider par essai. Elles ne reprennent pas les températures des préparations ayurvédiques traditionnelles, qui associent huile et décoction aqueuse.',
};

export const OIL_SUMMARY_TABLE: {
  caption: string;
  columns: string[];
  rows: OilSummaryRow[];
} = {
  caption: 'Comparatif rapide : quelle huile pour quel usage',
  columns: [
    'Huile',
    'Famille',
    'Texture',
    'Stabilité',
    'Usage typique',
    'Plage de chauffe indicative',
  ],
  rows: [
    {
      id: 'jojoba',
      oil: 'Jojoba',
      family: 'Cire liquide',
      texture: 'Légère, non grasse',
      stability: 'Très élevée',
      status: 'mesure',
      typicalUse: 'Visage, huile à garder longtemps',
      heatingRange: '40–55 °C',
    },
    {
      id: 'olive',
      oil: 'Olive',
      family: 'Huile végétale',
      texture: 'Riche, enveloppante',
      stability: 'Élevée',
      status: 'mesure',
      typicalUse: 'Corps, mains, massage, baumes',
      heatingRange: '40–55 °C',
    },
    {
      id: 'sesame',
      oil: 'Sésame',
      family: 'Huile végétale (ayurvédique)',
      texture: 'Fluide, chaude, pénétrante',
      stability: 'Élevée',
      status: 'estimation',
      typicalUse: 'Massage du corps, cuir chevelu',
      heatingRange: '40–60 °C',
    },
    {
      id: 'macadamia',
      oil: 'Macadamia',
      family: 'Huile végétale',
      texture: 'Soyeuse, nourrissante',
      stability: 'Élevée',
      status: 'estimation',
      typicalUse: 'Corps, cheveux, peaux sèches',
      heatingRange: '40–55 °C',
    },
    {
      id: 'karite',
      oil: 'Karité (beurre)',
      family: 'Beurre végétal',
      texture: 'Solide, fondant',
      stability: 'Élevée',
      status: 'estimation',
      typicalUse: 'Baumes, mains, lèvres, cheveux',
      heatingRange: '40–50 °C (juste fondu)',
    },
    {
      id: 'avocat',
      oil: 'Avocat',
      family: 'Huile végétale',
      texture: 'Épaisse, très riche',
      stability: 'Moyenne',
      status: 'estimation',
      typicalUse: 'Peaux très sèches, cheveux, masques',
      heatingRange: '40–50 °C',
    },
    {
      id: 'amande-douce',
      oil: 'Amande douce',
      family: 'Huile végétale',
      texture: 'Douce, fluide',
      stability: 'Moyenne',
      status: 'pratique',
      typicalUse: 'Visage et corps sensibles',
      heatingRange: '40–50 °C',
    },
    {
      id: 'tournesol',
      oil: 'Tournesol',
      family: 'Huile végétale',
      texture: 'Fluide, économique',
      stability: 'Faible',
      status: 'mesure',
      typicalUse: 'Macérâts de massage à finir vite',
      heatingRange: '40–50 °C',
    },
    {
      id: 'ghee',
      oil: 'Ghee (beurre clarifié)',
      family: 'Corps gras animal (ayurvédique)',
      texture: 'Solide fondant, riche',
      stability: 'Élevée si bien clarifié',
      status: 'pratique',
      typicalUse: 'Soins traditionnels : peau très sèche, lèvres, pieds',
      heatingRange: '45–60 °C',
    },
    {
      id: 'nigelle',
      oil: 'Nigelle (cumin noir)',
      family: 'Huile végétale à forte personnalité',
      texture: 'Dense, odeur marquée',
      stability: 'Moyenne',
      status: 'estimation',
      typicalUse: 'À ajouter en petite proportion, jamais seule',
      heatingRange: 'Sans chauffe : mélange à froid',
    },
    {
      id: 'rose-musquee',
      oil: 'Rose musquée',
      family: 'Huile végétale précieuse',
      texture: 'Sèche, légère',
      stability: 'Très faible',
      status: 'mesure',
      typicalUse: 'À ajouter en fin de préparation',
      heatingRange: 'Sans chauffe, ou 40 °C maximum',
    },
  ],
};

export const OIL_CATALOGUE_CARDS: OilCatalogueCard[] = [
  {
    id: 'jojoba',
    name: 'Jojoba',
    latin: 'Simmondsia chinensis',
    tradition: 'Moderne',
    family: 'Cire liquide',
    texture: 'Légère, non grasse, absorption rapide',
    stability: {
      level: 'Très élevée',
      status: 'mesure',
      note: "Première des quatre huiles comparées dans une étude de stabilité à l'oxydation.",
    },
    bloomlab_params: {
      temperature_c: '40–55 °C',
      cycle_min: '45–90 min',
      cycle_status: 'estimation à valider par essai Bloom',
      best_with: ['Fleurs séchées délicates', 'Plantes aromatiques', 'Longue conservation'],
    },
    strengths: ['Très bonne stabilité', 'Neutre, convient à beaucoup de plantes', 'Bon choix par défaut'],
    cautions: ['Prix plus élevé que les huiles de cuisine'],
    storage: 'Flacon ambré, au frais.',
  },
  {
    id: 'olive',
    name: 'Olive',
    latin: 'Olea europaea',
    tradition: 'Méditerranéenne, souvent citée dans les traditions antiques',
    family: 'Huile végétale',
    texture: 'Riche, enveloppante',
    stability: {
      level: 'Élevée',
      status: 'mesure',
      note: 'Deuxième dans la même étude.',
    },
    bloomlab_params: {
      temperature_c: '40–55 °C',
      cycle_min: '45–120 min',
      cycle_status: 'estimation à valider par essai Bloom',
      best_with: ['Calendula', 'Arnica', 'Millepertuis', 'Romarin'],
    },
    strengths: ['Très bonne stabilité', 'Facile à trouver', 'Convient aux baumes et au massage'],
    cautions: ['Odeur marquée selon la qualité', 'Texture parfois lourde pour un visage gras'],
    storage: 'Flacon ambré, au frais.',
  },
  {
    id: 'sesame',
    name: 'Sésame',
    latin: 'Sesamum indicum',
    tradition: 'Ayurvédique : base classique des huiles de massage et des huiles médicinales (taila)',
    family: 'Huile végétale',
    texture: 'Fluide, chaude, pénétrante',
    stability: {
      level: 'Élevée',
      status: 'estimation',
      note: 'Huile réputée stable. Confirmer sur la fiche du fournisseur.',
    },
    bloomlab_params: {
      temperature_c: '40–60 °C',
      cycle_min: '45–90 min',
      cycle_status: 'estimation à valider par essai Bloom',
      best_with: ['Plantes robustes', 'Massage du corps', 'Cuir chevelu'],
    },
    strengths: ['Texture fluide pour le massage', 'Usage traditionnel documenté', 'Bonne tenue à la chaleur douce'],
    cautions: [
      'Allergie au sésame possible : test cutané indispensable',
      'Préférer une huile non grillée pour la cosmétique',
    ],
    storage: 'Flacon ambré, au frais.',
  },
  {
    id: 'macadamia',
    name: 'Macadamia',
    latin: 'Macadamia integrifolia',
    tradition: 'Moderne',
    family: 'Huile végétale',
    texture: 'Soyeuse, nourrissante, bien étalée',
    stability: {
      level: 'Élevée',
      status: 'estimation',
      note: 'Huile pauvre en acides gras polyinsaturés, donc plutôt stable. À confirmer par fiche fournisseur.',
    },
    bloomlab_params: {
      temperature_c: '40–55 °C',
      cycle_min: '45–90 min',
      cycle_status: 'estimation à valider par essai Bloom',
      best_with: ['Calendula', 'Camomille', 'Soins des cheveux'],
    },
    strengths: ['Texture agréable', 'Bonne tolérance générale', 'Convient aux peaux et cheveux secs'],
    cautions: ['Allergie aux fruits à coque possible : test cutané et vigilance', 'Prix élevé'],
    storage: 'Flacon ambré, au frais.',
  },
  {
    id: 'karite',
    name: 'Karité (beurre)',
    latin: 'Vitellaria paradoxa',
    tradition: 'Africaine : beurre traditionnel des soins de la peau et des cheveux',
    family: 'Beurre végétal',
    texture: 'Solide à température ambiante, fond au contact de la peau',
    stability: {
      level: 'Élevée',
      status: 'estimation',
      note: "Beurre stable en anhydre. Bien le conserver à l'abri de la chaleur et de l'humidité.",
    },
    bloomlab_params: {
      temperature_c: '40–50 °C, juste assez pour fondre',
      cycle_min: '30–60 min',
      cycle_status: 'estimation à valider par essai Bloom',
      best_with: [
        'Baumes',
        'Soins des mains et des lèvres',
        'Plantes douces en association avec une huile liquide',
      ],
    },
    strengths: ['Donne du corps aux baumes', 'Très bonne tolérance cutanée en général'],
    cautions: [
      'Ne pas surchauffer',
      'Peut devenir granuleux au refroidissement : refroidir de façon régulière',
    ],
    storage: "Pot propre, au frais, à l'abri de la lumière.",
  },
  {
    id: 'avocat',
    name: 'Avocat',
    latin: 'Persea americana',
    tradition: 'Moderne',
    family: 'Huile végétale',
    texture: 'Épaisse, très riche',
    stability: {
      level: 'Moyenne',
      status: 'estimation',
      note: "Moins stable que l'olive ou le jojoba. Conserver au frais.",
    },
    bloomlab_params: {
      temperature_c: '40–50 °C',
      cycle_min: '30–60 min',
      cycle_status: 'estimation à valider par essai Bloom',
      best_with: ['Peaux très sèches', 'Masques capillaires', 'Plantes douces'],
    },
    strengths: ['Très nourrissante', "Idéale en complément d'une huile plus légère"],
    cautions: ['Texture lourde', 'Utiliser en mélange pour les visages gras'],
    storage: "Flacon ambré, au frais, durée plus courte qu'une huile stable.",
  },
  {
    id: 'amande-douce',
    name: 'Amande douce',
    latin: 'Prunus amygdalus var. dulcis',
    tradition: 'Européenne et méditerranéenne',
    family: 'Huile végétale',
    texture: 'Douce, fluide',
    stability: {
      level: 'Moyenne',
      status: 'pratique',
      note: "Bonne huile de départ, mais plus sensible que le jojoba ou l'olive.",
    },
    bloomlab_params: {
      temperature_c: '40–50 °C',
      cycle_min: '30–60 min',
      cycle_status: 'estimation à valider par essai Bloom',
      best_with: ['Camomille', 'Calendula', 'Peaux sensibles'],
    },
    strengths: ['Douceur', 'Convient aux peaux sensibles et aux bébés en usage externe courant'],
    cautions: ['Allergie aux fruits à coque possible'],
    storage: 'Flacon ambré, au frais.',
  },
  {
    id: 'tournesol',
    name: 'Tournesol',
    latin: 'Helianthus annuus',
    tradition: 'Moderne',
    family: 'Huile végétale',
    texture: 'Fluide, économique',
    stability: {
      level: 'Faible',
      status: 'mesure',
      note: "Troisième sur quatre dans l'étude de stabilité.",
    },
    bloomlab_params: {
      temperature_c: '40–50 °C',
      cycle_min: '30–60 min',
      cycle_status: 'estimation à valider par essai Bloom',
      best_with: ['Macérâts de massage à utiliser rapidement'],
    },
    strengths: ['Prix', 'Grande disponibilité'],
    cautions: ['Rancit plus vite', 'À consommer sur une courte durée'],
    storage: 'Flacon ambré, au frais, délai court.',
  },
  {
    id: 'ghee',
    name: 'Ghee (beurre clarifié)',
    latin: 'Ghṛta',
    tradition:
      'Ayurvédique : base des préparations médicinales (ghṛta), notamment en application sur la peau et en soins traditionnels',
    family: 'Corps gras animal',
    texture: 'Solide fondant, riche, légèrement parfumé',
    stability: {
      level: 'Élevée si bien clarifié',
      status: 'pratique',
      note: "Sa stabilité tient à sa très faible teneur en eau (moins de 0,5 % après clarification). Une étude sur un ghee médicinal retient une durée de conservation de 16 mois dans ses conditions d'essai.",
    },
    bloomlab_params: {
      temperature_c: '45–60 °C',
      cycle_min: '30–60 min',
      cycle_status: 'estimation à valider par essai Bloom',
      best_with: ['Plantes séchées uniquement', 'Soins des lèvres, des pieds et des peaux très sèches'],
    },
    strengths: ['Texture traditionnelle très nourrissante', "Pas d'eau si le ghee est bien clarifié"],
    cautions: [
      'Allergène laitier — origine animale : ne convient pas aux végans ni aux personnes allergiques aux produits laitiers.',
      "Ne jamais infuser de plante fraîche dans du ghee : l'eau de la plante dégrade la conservation.",
      'Les préparations ayurvédiques traditionnelles chauffent plus fort et ajoutent une décoction aqueuse. Elles ne se transposent pas telles quelles avec la BloomLab.',
    ],
    storage: "Bocal propre et sec, au frais, à l'abri de la lumière.",
  },
  {
    id: 'nigelle',
    name: 'Nigelle (cumin noir)',
    latin: 'Nigella sativa',
    tradition: 'Moyen-Orient, souvent appelée « huile prophétique » dans la tradition culturelle',
    family: 'Huile végétale à forte personnalité',
    texture: 'Dense, odeur épicée marquée',
    stability: {
      level: 'Moyenne',
      status: 'estimation',
      note: "Huile riche en composés actifs. À conserver à l'abri de la lumière et de la chaleur.",
    },
    bloomlab_params: {
      temperature_c: 'Sans chauffe : mélange à froid',
      cycle_min: 'Sans objet',
      cycle_status: 'usage prudent recommandé',
      best_with: ['À ajouter en petite proportion à une huile de base déjà infusée'],
    },
    strengths: ["Forte tradition d'usage", 'Se combine bien avec une huile de base neutre'],
    cautions: [
      "Des cas de dermatite de contact allergique, parfois sévère, sont rapportés avec l'huile pure appliquée sur la peau.",
      'La thymoquinone est identifiée comme allergène dans certains cas.',
      'Ne jamais appliquer pure : diluer fortement et faire un test cutané de 24 h au pli du coude.',
      "Éviter sur peau lésée, sur le visage et chez l'enfant sans avis professionnel.",
    ],
    storage: 'Flacon ambré, au frais, bien fermé.',
  },
  {
    id: 'rose-musquee',
    name: 'Rose musquée',
    latin: 'Rosa rubiginosa / Rosa canina',
    tradition: 'Moderne',
    family: 'Huile végétale précieuse',
    texture: 'Sèche, légère',
    stability: {
      level: 'Très faible',
      status: 'mesure',
      note: "Dernière des quatre huiles comparées dans l'étude de stabilité.",
    },
    bloomlab_params: {
      temperature_c: 'Sans chauffe, ou 40 °C maximum',
      cycle_min: 'Sans objet : ajout en fin de préparation',
      cycle_status: 'règle de prudence Bloom',
      best_with: ['Mélange final avec un macérât déjà préparé'],
    },
    strengths: ['Texture agréable', 'Intéressante en petite proportion'],
    cautions: ['Très fragile : acheter en petit flacon, conserver au frais, consommer vite'],
    storage: 'Petit flacon ambré, au frais, après ouverture consommer rapidement.',
  },
];

export const OIL_DECISION_RULES = [
  { if: 'Vous voulez un flacon qui se garde longtemps', then: 'Jojoba ou olive en huile de base.' },
  { if: 'Vous voulez un massage du corps', then: 'Sésame ou olive.' },
  { if: 'Vous voulez un baume', then: 'Karité en structure, huile liquide stable en complément.' },
  { if: 'Vous voulez un soin pour peau très sèche', then: 'Avocat ou macadamia en mélange, ou ghee en soin local.' },
  {
    if: 'Vous voulez utiliser une huile fragile ou très active',
    then: "Ne pas la chauffer : l'ajouter à la fin et en petite quantité.",
  },
];

export const OIL_GLOBAL_CAUTIONS = [
  'Test cutané de 24 h avant toute utilisation.',
  'Fruits à coque (amande, macadamia) et sésame : allergies possibles.',
  'Usage externe uniquement pour toutes ces huiles infusées.',
  "Aucune plante fraîche dans l'huile ni dans le ghee (voir la section sur les risques).",
];

/* --- RESET HOMÉOSTASIQUE EXTENSION (oils-v1) --- */

export const RESET_OILS_INTEGRATION_RULES = {
  formLabel: 'Usage cutané externe uniquement (hors cure interne)',
  noMedicinalInternalUse:
    "Le ghee médicinal (ghṛta) pris en cure interne et l'huile de nigelle prise en cure ne sont pas intégrés. Ils relèvent d'un avis professionnel.",
  plants: "Plantes séchées uniquement. Aucune plante fraîche dans l'huile ni dans le ghee.",
  temperaturePolicy:
    'Respecter la règle du protocole : macérats huileux entre 45 et 65 °C maximum. Les plages ci-dessous restent dans cette limite.',
  ratioPolicy:
    "Rapport indicatif de 1 part de plante séchée pour 5 à 10 parts d'huile en poids, repère à valider par essai Bloom.",
};

export interface ResetOilModule {
  id: string;
  oil: string;
  title: string;
  role: string;
  public_text: string;
  cautions: string[];
  link_to_recipe: string;
}

export const RESET_OILS_MODULES: ResetOilModule[] = [
  {
    id: 'module-ghee-reset',
    oil: 'Ghee (beurre clarifié)',
    title: 'Module Ghee — Soin local traditionnel',
    role: "Soin cutané traditionnel de l'axe cutané et de la routine du soir",
    public_text:
      'Le ghee est le corps gras des préparations ayurvédiques traditionnelles (ghṛta). Dans le Reset, il se prépare avec des plantes séchées, à chaleur douce, pour un soin local des lèvres, des mains et des pieds.',
    cautions: [
      'Origine laitière : à signaler comme allergène.',
      "Aucune plante fraîche : l'eau fait rancir et fragilise la conservation.",
      'Les préparations ayurvédiques classiques chauffent plus fort et ajoutent une décoction aqueuse : ne pas les transposer telles quelles.',
      'Usage externe uniquement dans cette extension.',
    ],
    link_to_recipe: 'recipe-ghee-calendula-soin-local',
  },
  {
    id: 'module-nigelle-reset',
    oil: 'Nigelle (cumin noir)',
    title: 'Module Nigelle — Additif à froid très dilué',
    role: 'Additif à froid en petite proportion dans un soin des mains',
    public_text:
      "L'huile de nigelle est une huile de tradition très employée au Moyen-Orient. Dans le Reset, elle s'utilise très diluée, jamais chauffée, ajoutée à un macérat déjà préparé.",
    cautions: [
      'Dermatite de contact possible : test cutané de 24 h obligatoire.',
      'Dilution maximale de départ : 2 %.',
      'Pas de contact avec les yeux, la peau lésée ou le visage sans avis.',
      'Pas de cure interne ni de dose orale dans ces recettes.',
    ],
    link_to_recipe: 'recipe-nigelle-mains-dilution',
  },
];

export interface ResetOilRecipe {
  id: string;
  title: string;
  oil: string;
  use_case: string;
  plant: {
    name: string;
    part: string;
  };
  params: {
    temperature_c: string;
    cycle_min: string;
    ratio: string;
  };
  steps: string[];
  usage?: string;
  storage: string;
  precautions: string[];
  traditionNote: string;
}

export const RESET_OILS_RECIPES: ResetOilRecipe[] = [
  {
    id: 'recipe-jojoba-calendula-serum-visage',
    title: 'Sérum visage léger au calendula',
    oil: 'Jojoba',
    use_case: 'Soin du visage, huile de longue conservation',
    plant: { name: 'Calendula', part: 'fleurs séchées' },
    params: {
      temperature_c: '40–50 °C',
      cycle_min: '45–60 min',
      ratio: "1 part de plante pour 8 parts d'huile (indicatif)",
    },
    steps: [
      "Peser la plante séchée et l'huile.",
      'Cycle doux en cuve fermée.',
      'Laisser refroidir, filtrer finement.',
      'Conditionner en flacon ambré.',
    ],
    usage: '3 à 5 gouttes sur peau propre, matin ou soir.',
    storage: 'Flacon ambré, au frais, 3 à 6 mois.',
    precautions: [
      'Test cutané 24 h.',
      'Famille des Astéracées : allergie croisée possible.',
      'Usage externe uniquement.',
    ],
    traditionNote: "Macérats de calendula dans l'huile : tradition européenne documentée de soins cutanés.",
  },
  {
    id: 'recipe-sesame-romarin-massage',
    title: 'Huile de massage ayurvédique au romarin',
    oil: 'Sésame',
    use_case: 'Massage du corps (abhyanga), cuir chevelu',
    plant: { name: 'Romarin', part: 'feuilles séchées' },
    params: {
      temperature_c: '50–60 °C',
      cycle_min: '60–90 min',
      ratio: "1 part de plante pour 8 parts d'huile (indicatif)",
    },
    steps: [
      'Utiliser du sésame non grillé.',
      'Cycle doux avec la plante séchée.',
      'Laisser refroidir, filtrer.',
      'Conditionner en flacon ambré.',
    ],
    usage: "Massage léger sur peau tiède, rincer ou essuyer l'excès.",
    storage: 'Flacon ambré, au frais, 3 mois.',
    precautions: [
      'Allergie au sésame : test cutané.',
      'Éviter sur peau irritée.',
      'Usage externe uniquement.',
    ],
    traditionNote: 'Huile de sésame : base classique des huiles de massage ayurvédiques.',
  },
  {
    id: 'recipe-olive-romarin-cheveux',
    title: 'Huile de pré-shampoing au romarin',
    oil: 'Olive',
    use_case: "Cheveux et cuir chevelu, bain d'huile avant lavage",
    plant: { name: 'Romarin', part: 'feuilles séchées' },
    params: {
      temperature_c: '45–55 °C',
      cycle_min: '60–90 min',
      ratio: "1 part de plante pour 8 parts d'huile (indicatif)",
    },
    steps: [
      'Cycle doux avec romarin séché.',
      'Filtrer.',
      'Appliquer sur longueurs et cuir chevelu, laisser poser, puis laver.',
    ],
    storage: 'Flacon ambré, au frais, 4 à 6 mois.',
    precautions: [
      'Peau sensible, sèche ou à tendance atopique : choisir une autre huile pour le corps et le visage.',
      'Test cutané 24 h.',
    ],
    traditionNote: "Huile d'olive : base des soins capillaires méditerranéens.",
  },
  {
    id: 'recipe-karite-calendula-baume',
    title: 'Baume mains et lèvres au calendula',
    oil: 'Karité',
    use_case: 'Baume protecteur mains, lèvres',
    plant: { name: 'Calendula', part: 'fleurs séchées, en macérat dans une huile stable' },
    params: {
      temperature_c: '40–50 °C (juste fondu)',
      cycle_min: '30–60 min',
      ratio: "Macérat préparé d'abord, puis ajout du beurre fondu",
    },
    steps: [
      'Préparer le macérat de calendula dans une huile stable.',
      'Faire fondre le karité à chaleur douce.',
      'Mélanger, refroidir de façon régulière pour éviter le grain.',
      'Conditionner en pot.',
    ],
    storage: 'Pot propre, au frais, 6 mois.',
    precautions: ['Test cutané 24 h.', 'Ne pas surchauffer le beurre.'],
    traditionNote: "Beurre de karité : soin traditionnel de la peau et des cheveux en Afrique de l'Ouest.",
  },
  {
    id: 'recipe-macadamia-camomille-corps',
    title: 'Huile corps nourrissante à la camomille',
    oil: 'Macadamia',
    use_case: 'Peau sèche du corps, pointes sèches',
    plant: { name: 'Camomille', part: 'fleurs séchées' },
    params: {
      temperature_c: '40–50 °C',
      cycle_min: '45–60 min',
      ratio: "1 part de plante pour 8 parts d'huile (indicatif)",
    },
    steps: [
      'Cycle doux avec camomille séchée.',
      'Filtrer.',
      'Conditionner en flacon ambré.',
    ],
    storage: 'Flacon ambré, au frais, 4 mois.',
    precautions: ['Allergie aux fruits à coque : vigilance.', 'Astéracée : test cutané 24 h.'],
    traditionNote: 'Huile végétale contemporaine douce utilisée en soin corporel de confort.',
  },
  {
    id: 'recipe-avocat-masque-cheveux',
    title: "Masque capillaire riche à l'avocat",
    oil: 'Avocat',
    use_case: 'Cheveux secs, masque en pose longue',
    plant: { name: 'Fenugrec ou romarin', part: 'poudre ou feuilles séchées' },
    params: {
      temperature_c: '40–50 °C',
      cycle_min: '30–60 min',
      ratio: "1 part de plante pour 8 parts d'huile (indicatif)",
    },
    steps: [
      'Cycle doux.',
      'Filtrer finement.',
      'Appliquer sur cheveux secs, poser, puis laver.',
    ],
    storage: 'Flacon ambré, au frais, 2 à 3 mois.',
    precautions: ['Test cutané 24 h.', 'Huile moins stable : préparer en petite quantité.'],
    traditionNote: 'Usage traditionnel des Amériques pour la peau et les cheveux.',
  },
  {
    id: 'recipe-ghee-calendula-soin-local',
    title: 'Soin local au ghee et au calendula',
    oil: 'Ghee',
    use_case: 'Lèvres, mains, pieds secs',
    plant: { name: 'Calendula', part: 'fleurs séchées' },
    params: {
      temperature_c: '45–60 °C',
      cycle_min: '30–60 min',
      ratio: '1 part de plante pour 8 parts de ghee (indicatif)',
    },
    steps: [
      'Utiliser un ghee bien clarifié, sec.',
      'Cycle doux avec plante séchée.',
      'Filtrer encore tiède.',
      'Conditionner dans un bocal propre et sec.',
    ],
    storage: 'Au frais, 2 à 3 mois en usage cosmétique.',
    precautions: ['Allergène laitier.', 'Aucune plante fraîche.', 'Usage externe uniquement.'],
    traditionNote: 'Ghṛta : base de préparations ayurvédiques traditionnelles en usage local.',
  },
  {
    id: 'recipe-nigelle-mains-dilution',
    title: 'Soin des mains à la nigelle (très dilué)',
    oil: 'Nigelle',
    use_case: 'Soin des mains sèches, usage ponctuel',
    plant: { name: 'Calendula', part: "macérat préparé à l'avance dans le jojoba" },
    params: {
      temperature_c: 'Sans chauffe : mélange à froid',
      cycle_min: 'Sans objet',
      ratio: '2 % de nigelle dans le macérat de base (maximum de départ)',
    },
    steps: [
      "Préparer d'abord le macérat de jojoba et de calendula.",
      'Ajouter la nigelle à froid, à 2 % maximum.',
      'Mélanger, conditionner en petit flacon ambré.',
    ],
    usage: 'Test sur le pli du coude pendant 24 h avant la première application sur les mains.',
    storage: 'Petit flacon ambré, au frais, 2 mois.',
    precautions: [
      'Dermatite de contact allergique possible, parfois sévère.',
      'Éviter visage, yeux, peau lésée.',
      "Interrompre au moindre signe d'irritation.",
    ],
    traditionNote: "Huile de nigelle : très ancienne tradition d'usage au Moyen-Orient.",
  },
  {
    id: 'recipe-rose-musquee-finition',
    title: 'Finition précieuse à la rose musquée',
    oil: 'Rose musquée',
    use_case: 'Ajout à froid dans un sérum visage',
    plant: { name: 'Aucune : huile ajoutée à un macérat déjà prêt', part: 'sans objet' },
    params: {
      temperature_c: 'Sans chauffe, 40 °C maximum',
      cycle_min: 'Sans objet',
      ratio: '10 à 20 % du sérum final (indicatif)',
    },
    steps: [
      'Préparer le macérat de base.',
      'Ajouter la rose musquée à froid.',
      'Conserver au réfrigérateur.',
    ],
    storage: 'Petit flacon, au réfrigérateur, 1 mois après ouverture.',
    precautions: ['Très fragile : acheter en petit flacon.', 'Jeter si odeur rance.'],
    traditionNote: 'Usage contemporain en finition à froid issu des huiles de rose sauvage.',
  },
];
