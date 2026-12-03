import { CANONICAL_RECIPES, CanonicalRecipe } from './data/canonicalRecipesRegistry';
import { HERBIER_RECIPES, HerbierRecipe } from './data/herbierRecipesRegistry';

export interface CosmeticRecipe {
  id: string;
  plant_id: string;
  herbier_id?: string;
  nom_commun: string;
  nom_latin?: string;
  type_produit: string;
  categorie: string;
  peau: string;
  cible: string;
  temps_total: string;
  difficulte: string;
  terrains?: string[];
  axes?: string[];
  solvants: {
    phase_A: { type: string; volume: string; role: string };
    phase_B: { type: string; volume: string; role: string };
  };
  plantes: {
    phase_A: { nom: string; grammage: string; actifs: string };
    phase_B: { nom: string; grammage: string; actifs: string };
  };
  parametres_bloomlab: {
    phase_A: { temp: string; temps: string; agitation: string };
    phase_B: { temp: string; temps: string; agitation: string };
  };
  recette_pas_a_pas: {
    batch_standard: string;
    ingredients: {
      phase_A: string[];
      phase_B: string[];
    };
    phase_A_instructions: string[];
    transition: string[];
    phase_B_instructions: string[];
    filtration_et_finition: string[];
  };
  conditionnement: string;
  mode_utilisation: string;
  conservation: string;
  precautions: string;
  contraindications?: string[];
  synergies_kits_internes: string;
  // Propriétés de compatibilité & liens canoniques
  slug?: string;
  canonicalUrl?: string;
  herbierCanonicalUrl?: string;
  title?: string;
  summary?: string;
  image?: string;
  imageAlt?: string;
  ingredients?: string[];
  instructions?: string[];
  difficultyLevel?: number;
  difficultyLabel?: string;
  category?: string;
  isHerbier24?: boolean;
  [key: string]: any;
}

interface CsvCosmeticMeta {
  type_produit: string;
  categorie: string;
  peau: string;
  cible: string;
  conservation: string;
}

const CSV_COSMETIC_META: Record<string, CsvCosmeticMeta> = {
  serum_liftant_encens_myrrhe: {
    type_produit: 'Sérum bi-phase liftant',
    categorie: 'Visage',
    peau: 'Mature',
    cible: "Peaux matures, relâchées, en perte de fermeté et d'élasticité",
    conservation: '6 à 8 semaines au réfrigérateur dans un flacon en verre ambré hermétique.',
  },
  serum_reparateur_nuit: {
    type_produit: 'Sérum visage huileux',
    categorie: 'Visage',
    peau: 'Sensible',
    cible: 'Peaux sensibles, réparation de la barrière et du microbiote cutané',
    conservation: "6 mois à l'abri de la lumière et de la chaleur. Réfrigérateur après ouverture.",
  },
  elixir_croissance_capillaire: {
    type_produit: 'Huile capillaire leave-on',
    categorie: 'Cheveux',
    peau: 'Toutes',
    cible: 'Chute de cheveux, cuir chevelu sensibilisé, fortification de la tige',
    conservation: "6 mois à température ambiante, à l'abri de la lumière.",
  },
  huile_corps_drainante: {
    type_produit: 'Huile de massage corps',
    categorie: 'Corps',
    peau: 'Toutes',
    cible: "Cellulite, rétention d'eau, fermeté cutanée, massage drainant",
    conservation: '12 mois.',
  },
  nettoyant_botanique_doux: {
    type_produit: 'Huile lavante / Démaquillant',
    categorie: 'Visage',
    peau: 'Sensible / Sèche',
    cible: 'Nettoyage profond, démaquillage, respect du film hydrolipidique',
    conservation: '9 mois.',
  },
  masque_eclat_hibiscus: {
    type_produit: 'Masque huileux / Soin minute',
    categorie: 'Visage',
    peau: 'Toutes / Teint terne',
    cible: 'Éclat du teint, antioxydant, lissage des ridules',
    conservation: '6 mois.',
  },
  huile_massage_recuperation: {
    type_produit: 'Huile de massage botanique',
    categorie: 'Corps',
    peau: 'Toutes',
    cible: 'Confort musculaire, récupération après effort, massage ciblé',
    conservation: '12 mois.',
  },
  serum_anti_imperfections: {
    type_produit: 'Sérum visage ciblé',
    categorie: 'Visage',
    peau: 'Grasse / Acnéique',
    cible: 'Excès de sébum, imperfections, pores dilatés',
    conservation: '6 mois.',
  },
  elixir_regard_frais: {
    type_produit: 'Sérum contour des yeux',
    categorie: 'Visage',
    peau: 'Toutes',
    cible: 'Cernes, poches, ridules de déshydratation',
    conservation: '6 mois.',
  },
  baume_levres_calendula: {
    type_produit: 'Baume lèvres',
    categorie: 'Visage',
    peau: 'Sèche / Gercée',
    cible: 'Lèvres abîmées, protection contre le froid',
    conservation: '9 mois.',
  },
  lotion_tonique_camomille: {
    type_produit: 'Lotion aqueuse',
    categorie: 'Visage',
    peau: 'Sensible / Irritée',
    cible: 'Apaisement après nettoyage, préparation au soin',
    conservation: '3 mois au frais.',
  },
  huile_precieuse_rose: {
    type_produit: 'Huile visage luxe',
    categorie: 'Visage',
    peau: 'Mûre / Fatiguée',
    cible: 'Rides, fermeté, éclat du teint',
    conservation: '12 mois.',
  },
  gommage_corps_sel_botanique: {
    type_produit: 'Exfoliant corps',
    categorie: 'Corps',
    peau: 'Toutes',
    cible: 'Exfoliation, peau douce, rituel corporel',
    conservation: '6 mois.',
  },
  huile_jambes_legeres: {
    type_produit: 'Huile de soin circulatoire',
    categorie: 'Corps',
    peau: 'Toutes',
    cible: 'Confort des jambes, massage drainant tonique',
    conservation: '12 mois.',
  },
  masque_capillaire_nutrition: {
    type_produit: 'Soin cheveux profond',
    categorie: 'Cheveux',
    peau: 'Toutes',
    cible: 'Cheveux secs, cassants, pointes abîmées',
    conservation: '6 mois.',
  },
  baume_mains_karite: {
    type_produit: 'Baume mains',
    categorie: 'Corps',
    peau: 'Sèche / Abîmée',
    cible: 'Mains sèches, gerçures, protection quotidienne',
    conservation: '12 mois.',
  },
  huile_demaquillante_yeux: {
    type_produit: 'Démaquillant yeux',
    categorie: 'Visage',
    peau: 'Sensible',
    cible: 'Démaquillage doux des yeux, soin des cils',
    conservation: '9 mois.',
  },
  elixir_nuit_apaisant: {
    type_produit: 'Sérum nuit psycho-cutané',
    categorie: 'Visage',
    peau: 'Toutes / Stressées',
    cible: 'Peau fatiguée, détente cutanée nocturne',
    conservation: '12 mois.',
  },
  serum_hydratation_profonde: {
    type_produit: 'Sérum aqueux',
    categorie: 'Visage',
    peau: 'Déshydratée',
    cible: "Manque d'eau, tiraillements",
    conservation: '3 mois au frais.',
  },
  huile_barbe_visage: {
    type_produit: 'Huile de soin barbe & visage',
    categorie: 'Visage',
    peau: 'Toutes',
    cible: 'Entretien de la barbe, confort de la peau sensible',
    conservation: '12 mois.',
  },
  masque_detox_argile: {
    type_produit: 'Masque poudre à activer',
    categorie: 'Visage',
    peau: 'Mixte / Grasse',
    cible: 'Purification, impuretés, excès de sébum',
    conservation: '12 mois (poudres séparées).',
  },
  lotion_capillaire_ortie: {
    type_produit: 'Lotion cuir chevelu',
    categorie: 'Cheveux',
    peau: 'Toutes',
    cible: 'Fortification, brillance, cuir chevelu sain',
    conservation: '6 mois.',
  },
  soin_pieds_relaxant: {
    type_produit: 'Baume pieds',
    categorie: 'Corps',
    peau: 'Sèche',
    cible: 'Pieds fatigués, échauffements cutanés',
    conservation: '6 mois.',
  },
  dentifrice_remineralisant_coco_girofle: {
    type_produit: 'Dentifrice solide / Macérat buccal',
    categorie: 'Hygiène buccale',
    peau: 'Toutes',
    cible: "Hygiène bucco-dentaire naturelle, fraîcheur et soin des gencives",
    conservation: "4 à 6 mois à l'abri de la lumière.",
  },
  'discovery-02': {
    type_produit: 'Huile de massage aromatique',
    categorie: 'Corps',
    peau: 'Toutes',
    cible: 'Massage externe ciblé à l’Arnica et à l’Hélichryse',
    conservation: 'Flacon ambré hermétique, 1 à 3 mois au frais',
  },
  'discovery-03': {
    type_produit: 'Sérum visage huileux',
    categorie: 'Visage',
    peau: 'Toutes',
    cible: "Rituel cosmétique d'éclat et de douceur à la Rose de Damas",
    conservation: 'Flacon ambré hermétique, 1 à 3 mois au frais',
  },
  'discovery-04': {
    type_produit: 'Baume lèvres protecteur',
    categorie: 'Visage',
    peau: 'Sèche / Gercée',
    cible: 'Protection et nutrition des lèvres au Calendula',
    conservation: 'Flacon ambré hermétique, 1 à 3 mois au frais',
  },
  'discovery-12': {
    type_produit: 'Extrait double action cuir chevelu',
    categorie: 'Cheveux',
    peau: 'Toutes',
    cible: 'Soin cosmétique externe du cuir chevelu (Palmier Nain, Ortie & Ginkgo)',
    conservation: 'Flacon ambré hermétique, 1 à 3 mois au frais',
  },
};

const herbierByKey = new Map<string, HerbierRecipe>(
  HERBIER_RECIPES.filter((r) => r.category === 'cosmetique').map((r) => [
    r.id.replace(/^herbier-cosmetic-/, ''),
    r,
  ])
);

const canonicalByKey = new Map<string, CanonicalRecipe>(
  CANONICAL_RECIPES.filter((r) => r.category === 'cosmetique').map((r) => [
    r.id.replace(/^cosmetique-/, ''),
    r,
  ])
);

function cleanIngredientName(raw: string, fallback: string): string {
  if (!raw) return fallback;
  return raw
    .replace(/^Phase\s*[AB]\s*:\s*/i, '')
    .split(' dans ')[0]
    .replace(/\([^)]*\)/g, '')
    .trim() || fallback;
}

interface CosmeticProtocolPhases {
  phaseA: string[];
  transition: string[];
  phaseB: string[];
  filtration: string[];
}

const COSMETIC_PROTOCOL_STEPS: Record<string, CosmeticProtocolPhases> = {
  serum_liftant_encens_myrrhe: {
    phaseA: [
      "Versez dans la cuve BloomLab® : 500 ml d'eau distillée extra pure et 100 ml de glycérine végétale.",
      "Ajoutez 30 g de Centella asiatica et 10 g d'Aloe vera poudre 200:1.",
      "Sélectionnez TEMP 42–45°C, TEMPS 2 heures, agitation cyclique douce.",
      "En fin de cycle, filtrez soigneusement pour obtenir ~550 ml d'extrait aqueux et conservez au frais en flacon ambré.",
    ],
    transition: [
      "Laisser reposer naturellement cuve éteinte jusqu'à refroidissement complet avant ouverture sécurisée.",
      "Rincez parfaitement la cuve de l'extracteur BloomLab® à l'eau chaude puis séchez intégralement.",
    ],
    phaseB: [
      "Concassez grossièrement les larmes de résine de Boswellia serrata (50 g) et de Myrrhe (15 g).",
      "Versez 600 ml de glycérine végétale bio ou d'huile végétale vierge (Jojoba) dans la cuve BloomLab® sèche.",
      "Ajoutez les 50 g de Boswellia et 15 g de Myrrhe concassées.",
      "Réglez TEMP 50°C, TEMPS 3 heures, agitation cyclique régulière, puis filtrez et réservez au frais (~550 ml).",
    ],
    filtration: [
      "Au bain-marie à 70°C, faites fondre 20 g de cire d'abeille naturelle avec 100 ml d'huile de Rose musquée et 60 ml d'huile de Jojoba.",
      "Versez délicatement 300 ml de Phase B (extrait résineux) tiédie à 45°C dans la phase huileuse en fouettant.",
      "Versez 300 ml de Phase A (extrait aqueux) à 45°C en filet continu tout en fouettant énergiquement jusqu'à refroidissement complet (~5 minutes).",
      "Incorporez 40 gouttes d'huile essentielle d'Encens et 2 g de Vitamine E naturelle, puis conditionnez en flacons en verre ambré hermétiques (~800 ml).",
    ],
  },
  serum_reparateur_nuit: {
    phaseA: [
      "Versez les 500 ml d'huile de Jojoba dans la cuve propre de la BloomLab®.",
      "Ajoutez les 50 g de Centella Asiatica et fermez la cuve hermétiquement.",
      "Sélectionnez le mode manuel 'OIL', réglez TEMP 45°C, TEMPS 3h00 et appuyez sur START.",
    ],
    transition: [
      "À la fin du cycle, éteignez la machine et laissez reposer 20 minutes cuve éteinte jusqu'à refroidissement complet avant ouverture.",
      "⚠️ SÉCURITÉ : Attendez que la cuve soit tiédie (< 40°C) avant d'ouvrir et de lancer la Phase B pour préserver les actifs thermolabiles du Rosehip.",
    ],
    phaseB: [
      "Ouvrez la cuve, versez délicatement les 250 ml d'huile de Rosehip et ajoutez les 25 g de fleurs de Calendula.",
      "Refermez hermétiquement et lancez le mode manuel 'OIL' à TEMP 40°C, TEMPS 2h00.",
    ],
    filtration: [
      "Laissez reposer 10 minutes puis filtrez très finement avec le sac filtre fourni la préparation encore tiède en pressant fermement le marc.",
      "Ajoutez 15 à 20 gouttes de Vitamine E naturelle (Tocophérol), mélangez doucement et conditionnez en flacon ambré.",
    ],
  },
  elixir_croissance_capillaire: {
    phaseA: [
      "Versez les 500 ml d'huile de Jojoba dans la cuve et ajoutez les 50 g de Romarin.",
      "Fermez la cuve, sélectionnez le mode manuel 'OIL', TEMP 50°C, TEMPS 3h00 et appuyez sur START.",
    ],
    transition: [
      "Éteignez et laissez reposer 20 minutes cuve éteinte jusqu'à refroidissement sécurisé avant ouverture.",
      "⚠️ SÉCURITÉ : Vérifiez que la température est redescendue avant d'ajouter l'huile de Ricin.",
    ],
    phaseB: [
      "Ouvrez la cuve, versez les 250 ml d'huile de Ricin et ajoutez les 25 g de racine d'Ortie concassée.",
      "Fermez et lancez le mode manuel 'OIL', TEMP 45°C, TEMPS 3h00.",
    ],
    filtration: [
      "Filtrez à l'étamine en pressant fermement le marc (la racine d'ortie retient beaucoup d'huile).",
      "Ajoutez 20 gouttes de Vitamine E naturelle, mélangez doucement et conditionnez en flacon ambré.",
    ],
  },
  huile_corps_drainante: {
    phaseA: [
      "Versez l'huile de Sésame dans la cuve et ajoutez le Lierre Grimpant.",
      "Lancez le mode 'OIL' à 55°C pendant 4h00.",
    ],
    transition: [
      "Laissez refroidir naturellement cuve éteinte jusqu'à 45°C avant ouverture sécurisée.",
    ],
    phaseB: [
      "Ajoutez l'huile de Macadamia et le Genièvre.",
      "Relancez le mode 'OIL' à 45°C pendant 2h00.",
    ],
    filtration: [
      "Filtrez encore tiède à l'aide de l'étamine fine.",
      "Ajoutez 20 gouttes de Vitamine E naturelle et conditionnez en flacon ambré.",
    ],
  },
  nettoyant_botanique_doux: {
    phaseA: [
      "Versez l'huile de Tournesol dans la cuve avec la Lavande.",
      "Lancez le mode 'OIL' à 40°C pendant 2h00.",
    ],
    transition: [
      "Laissez refroidir passivement cuve éteinte pendant 15 minutes avant ouverture sécurisée.",
    ],
    phaseB: [
      "Ajoutez l'huile d'Amande Douce et la Camomille.",
      "Relancez le mode 'OIL' à 35°C pendant 2h00.",
    ],
    filtration: [
      "Procédez à une filtration fine à l'étamine.",
      "Ajoutez la Vitamine E naturelle et conditionnez en flacon ambré.",
    ],
  },
  masque_eclat_hibiscus: {
    phaseA: [
      "Versez l'huile de Noyau d'Abricot et les fleurs d'Hibiscus dans la cuve.",
      "Lancez le mode 'OIL' à 45°C pendant 2h00.",
    ],
    transition: [
      "Laissez refroidir cuve éteinte et vérifiez que la température soit inférieure à 40°C avant ouverture.",
    ],
    phaseB: [
      "Ajoutez l'huile de Rose Musquée et les pétales de Rose.",
      "Relancez le mode 'OIL' à 35°C pendant 1h30.",
    ],
    filtration: [
      "Réalisez une filtration très fine à l'étamine.",
      "Ajoutez la Vitamine E naturelle et conditionnez en flacon ambré.",
    ],
  },
  huile_massage_recuperation: {
    phaseA: [
      "Versez le macérat d'Arnica et les fleurs dans la cuve.",
      "Lancez le mode 'OIL' à 50°C pendant 3h00.",
    ],
    transition: [
      "Laissez refroidir passivement cuve éteinte pendant 30 minutes avant ouverture sécurisée.",
    ],
    phaseB: [
      "Ajoutez l'huile de Calophylle et l'Hélichryse.",
      "Relancez le mode 'OIL' à 40°C pendant 2h00.",
    ],
    filtration: [
      "Procédez à une filtration fine à l'étamine.",
      "Ajoutez la Vitamine E naturelle et conditionnez en flacon ambré.",
    ],
  },
  serum_anti_imperfections: {
    phaseA: [
      "Versez l'huile de Noisette et la Bardane dans la cuve.",
      "Lancez le mode 'OIL' à 55°C pendant 3h00.",
    ],
    transition: [
      "Laissez refroidir naturellement cuve éteinte jusqu'à refroidissement sécurisé avant ouverture.",
    ],
    phaseB: [
      "Ajoutez l'huile de Nigelle et la Pensée Sauvage.",
      "Relancez le mode 'OIL' à 45°C pendant 2h00.",
    ],
    filtration: [
      "Réalisez une filtration très fine à l'étamine.",
      "Ajoutez la Vitamine E naturelle et conditionnez en flacon ambré.",
    ],
  },
  elixir_regard_frais: {
    phaseA: [
      "Versez l'huile de Calophylle et les fleurs de Bleuet dans la cuve.",
      "Lancez le mode 'OIL' à 40°C pendant 2h00.",
    ],
    transition: [
      "Laissez tiédir cuve éteinte quelques minutes avant ouverture sécurisée.",
    ],
    phaseB: [
      "Ajoutez l'huile d'Avocat et le Thé Vert.",
      "Relancez le mode 'OIL' à 40°C pendant 2h00.",
    ],
    filtration: [
      "Procédez à une filtration ultra-fine (papier filtre ou étamine fine).",
      "Ajoutez la Vitamine E naturelle et conditionnez en flacon pipette ou roll-on ambré.",
    ],
  },
  baume_levres_calendula: {
    phaseA: [
      "Faites fondre le Beurre de Karité avec les fleurs de Calendula en mode 'OIL' à 50°C pendant 1h30.",
    ],
    transition: [
      "Filtrez le beurre fondu encore tiède pour retirer les fleurs avant la Phase B.",
      "Laissez refroidir naturellement cuve éteinte jusqu'à ~45°C avant ouverture sécurisée.",
    ],
    phaseB: [
      "Ajoutez l'huile d'Amande Douce et le Miel.",
      "Relancez le mode 'OIL' à 45°C pendant 1h00.",
    ],
    filtration: [
      "Coulez immédiatement dans des petits pots propres.",
      "Laissez durcir au froid avant de refermer les pots.",
    ],
  },
  lotion_tonique_camomille: {
    phaseA: [
      "Placez l'eau pure et la Camomille dans la cuve.",
      "Lancez le cycle doux à 40°C pendant 1h30.",
    ],
    transition: [
      "Laissez reposer naturellement cuve éteinte jusqu'à refroidissement sécurisé avant ouverture.",
    ],
    phaseB: [
      "Ajoutez la Lavande vraie dans la cuve.",
      "Relancez le cycle doux à 40°C pendant 1h00.",
    ],
    filtration: [
      "Procédez à une filtration très fine (filtre papier).",
      "Ajoutez le conservateur naturel (Cosgard) et conditionnez en flacon ambré au frais.",
    ],
  },
  huile_precieuse_rose: {
    phaseA: [
      "Versez l'huile d'Argan et la Rose de Damas dans la cuve.",
      "Lancez le mode 'OIL' à 45°C pendant 3h00.",
    ],
    transition: [
      "Laissez reposer 20 minutes cuve éteinte jusqu'à refroidissement sécurisé avant ouverture.",
    ],
    phaseB: [
      "Ajoutez l'huile de Rose Musquée et le Ciste Ladanifère.",
      "Relancez le mode 'OIL' à 40°C pendant 2h00.",
    ],
    filtration: [
      "Procédez à une filtration fine à l'étamine.",
      "Ajoutez la Vitamine E naturelle et conditionnez en flacon ambré.",
    ],
  },
  gommage_corps_sel_botanique: {
    phaseA: [
      "Infusez le Fucus dans l'huile de Tournesol à 45°C pendant 2h00.",
    ],
    transition: [
      "Laissez refroidir cuve éteinte puis filtrez soigneusement l'huile infusée.",
    ],
    phaseB: [
      "Hors cuve (25°C), mélangez l'huile filtrée avec le sel de l'Himalaya et le Romarin.",
    ],
    filtration: [
      "Homogénéisez soigneusement le mélange.",
      "Mettez immédiatement en pot hermétique propre et étiqueté.",
    ],
  },
  huile_jambes_legeres: {
    phaseA: [
      "Versez l'huile de Calophylle et la Vigne Rouge dans la cuve.",
      "Lancez le mode 'OIL' à 50°C pendant 3h00.",
    ],
    transition: [
      "Laissez reposer 20 minutes cuve éteinte jusqu'à refroidissement sécurisé avant ouverture.",
    ],
    phaseB: [
      "Ajoutez l'huile de Macadamia et le Marron d'Inde.",
      "Relancez le mode 'OIL' à 45°C pendant 2h00.",
    ],
    filtration: [
      "Procédez à une filtration fine à l'étamine.",
      "Ajoutez la Vitamine E naturelle et conditionnez en flacon ambré.",
    ],
  },
  masque_capillaire_nutrition: {
    phaseA: [
      "Faites fondre le Beurre de Karité avec l'Ortie à 55°C pendant 2h00.",
    ],
    transition: [
      "Filtrez le beurre fondu encore tiède et laissez redescendre vers 45°C cuve éteinte.",
    ],
    phaseB: [
      "Ajoutez l'huile d'Avocat et le Fénugrec.",
      "Relancez le cycle doux à 45°C pendant 2h00.",
    ],
    filtration: [
      "Procédez à une filtration finale encore tiède.",
      "Laissez refroidir pour obtenir une texture crémeuse et conditionnez en pot.",
    ],
  },
  baume_mains_karite: {
    phaseA: [
      "Faites fondre le Beurre de Karité avec le Calendula à 55°C pendant 2h00.",
    ],
    transition: [
      "Laissez tiédir cuve éteinte vers 40°C puis filtrez le beurre infusé.",
    ],
    phaseB: [
      "Ajoutez la Glycérine végétale et la Camomille.",
      "Relancez le cycle doux à 40°C pendant 1h00.",
    ],
    filtration: [
      "Filtrez soigneusement à l'étamine fine.",
      "Fouettez pendant le refroidissement pour obtenir une texture chantilly et mettez en pot.",
    ],
  },
  huile_demaquillante_yeux: {
    phaseA: [
      "Versez l'huile d'Amande Douce et le Bleuet dans la cuve.",
      "Lancez le cycle doux à 35°C pendant 2h00.",
    ],
    transition: [
      "Laissez reposer naturellement cuve éteinte avant ouverture sécurisée.",
    ],
    phaseB: [
      "Ajoutez l'huile de Ricin et la Camomille.",
      "Relancez le cycle doux à 35°C pendant 1h00.",
    ],
    filtration: [
      "Réalisez une filtration ultra-fine (filtre papier ou étamine serrée).",
      "Ajoutez la Vitamine E naturelle et conditionnez en flacon ambré.",
    ],
  },
  elixir_nuit_apaisant: {
    phaseA: [
      "Versez l'huile de Jojoba et la Mélisse dans la cuve.",
      "Lancez le cycle doux à 45°C pendant 3h00.",
    ],
    transition: [
      "Laissez reposer 20 minutes cuve éteinte jusqu'à refroidissement sécurisé avant ouverture.",
    ],
    phaseB: [
      "Ajoutez l'huile de Millepertuis et la Valériane.",
      "Relancez le cycle doux à 40°C pendant 2h00.",
    ],
    filtration: [
      "Procédez à une filtration fine à l'étamine.",
      "Ajoutez la Vitamine E naturelle et conditionnez en flacon pipette ambré.",
    ],
  },
  serum_hydratation_profonde: {
    phaseA: [
      "Placez le Gel d'Aloé Vera et la Mauve dans la cuve.",
      "Lancez le cycle doux à 35°C pendant 1h30.",
    ],
    transition: [
      "Laissez reposer naturellement cuve éteinte jusqu'à refroidissement complet avant ouverture sécurisée.",
    ],
    phaseB: [
      "Ajoutez l'Eau de Rose et le Tilleul.",
      "Relancez le cycle doux à 35°C pendant 1h00.",
    ],
    filtration: [
      "Filtrez très finement encore tiède à l'aide de l'étamine BloomLab®.",
      "Ajoutez le conservateur naturel adapté à la phase aqueuse et conditionnez immédiatement en flacon ambré propre au frais.",
    ],
  },
  huile_barbe_visage: {
    phaseA: [
      "Versez l'huile de Jojoba et le Cèdre de l'Atlas dans la cuve.",
      "Lancez le cycle doux à 55°C pendant 4h00.",
    ],
    transition: [
      "Laissez reposer 20 minutes cuve éteinte jusqu'à refroidissement sécurisé avant ouverture.",
    ],
    phaseB: [
      "Ajoutez l'huile de Sésame et le Gingembre.",
      "Relancez le cycle doux à 50°C pendant 2h00.",
    ],
    filtration: [
      "Procédez à une filtration fine à l'étamine.",
      "Ajoutez la Vitamine E naturelle et conditionnez en flacon pipette ambré.",
    ],
  },
  masque_detox_argile: {
    phaseA: [
      "Infusez l'Ortie dans l'huile de Noisette à 50°C pendant 2h00.",
    ],
    transition: [
      "Laissez refroidir cuve éteinte avant ouverture, puis filtrez soigneusement l'huile infusée.",
    ],
    phaseB: [
      "Hors cuve (25°C), mélangez l'argile verte et le charbon actif dans un pot sec séparé.",
    ],
    filtration: [
      "L'assemblage final se fait au moment de l'usage : 1 dose d'huile infusée + 1 dose de poudre + eau purifiée.",
    ],
  },
  lotion_capillaire_ortie: {
    phaseA: [
      "Placez le Vinaigre de Cidre et l'Ortie dans la cuve.",
      "Lancez le cycle doux à 45°C pendant 3h00.",
    ],
    transition: [
      "Laissez reposer naturellement cuve éteinte jusqu'à refroidissement complet avant ouverture sécurisée.",
    ],
    phaseB: [
      "Ajoutez l'eau de source et le Romarin.",
      "Relancez le cycle doux à 40°C pendant 2h00.",
    ],
    filtration: [
      "Filtrez très finement à l'aide de l'étamine BloomLab®.",
      "Conditionnez immédiatement en flacon ambré propre pour une utilisation diluée en rinçage.",
    ],
  },
  soin_pieds_relaxant: {
    phaseA: [
      "Faites fondre l'huile de Coco avec la Menthe Poivrée à 45°C pendant 2h00.",
    ],
    transition: [
      "Laissez reposer naturellement cuve éteinte jusqu'à refroidissement sécurisé avant ouverture.",
    ],
    phaseB: [
      "Ajoutez le Beurre de Karité et l'Eucalyptus.",
      "Relancez le cycle doux à 40°C pendant 1h30.",
    ],
    filtration: [
      "Filtrez soigneusement encore tiède.",
      "Coulez en pot hermétique propre et laissez refroidir.",
    ],
  },
  dentifrice_remineralisant_coco_girofle: {
    phaseA: [
      "Versez l'huile de Coco BIO dans la cuve (elle fondra dès 25°C).",
      "Ajoutez les clous de girofle et la cannelle.",
      "Sélectionnez TEMP 45°C, TEMPS 2h00, agitation douce.",
    ],
    transition: [
      "Filtrez l'huile encore tiède avec le sac filtre fin.",
      "Laissez l'huile infusée refroidir dans un bol de mélange jusqu'à ce qu'elle commence à redevenir opaque/pommade.",
    ],
    phaseB: [
      "Ajoutez progressivement l'argile et l'hydroxyapatite en mélangeant.",
      "Incorporez le bicarbonate, le xylitol et la réglisse, puis terminez par l'huile essentielle de Menthe poivrée.",
    ],
    filtration: [
      "Mélangez vigoureusement pour obtenir une pâte lisse sans grumeaux.",
      "Transférez dans un pot opaque en verre et étiquetez avec la date de fabrication.",
    ],
  },
  'discovery-02': {
    phaseA: [
      "Versez l'huile végétale d'Arnica dans la cuve propre avec les plantes de Phase A et lancez à 45°C.",
    ],
    transition: [
      "Laissez refroidir naturellement cuve éteinte avant ouverture sécurisée.",
    ],
    phaseB: [
      "Ajoutez les fleurs d'Hélichryse en Phase B et relancez le cycle doux à 40°C.",
    ],
    filtration: [
      "Filtrez finement à l'étamine BloomLab® et conditionnez immédiatement en flacon en verre ambré.",
    ],
  },
  'discovery-03': {
    phaseA: [
      "Versez l'huile végétale de Jojoba dans la cuve propre avec la préparation de Phase A à 45°C.",
    ],
    transition: [
      "Laissez refroidir naturellement cuve éteinte avant ouverture sécurisée.",
    ],
    phaseB: [
      "Ajoutez les pétales de Rose en Phase B et relancez le cycle doux à 40°C.",
    ],
    filtration: [
      "Filtrez finement à l'étamine BloomLab® et conditionnez en flacon pipette ambré.",
    ],
  },
  'discovery-04': {
    phaseA: [
      "Faites fondre la cire d'abeille et le beurre de Karité avec les fleurs de Calendula en Phase A à 50°C.",
    ],
    transition: [
      "Filtrez le mélange fondu encore tiède et laissez refroidir vers 40°C cuve éteinte.",
    ],
    phaseB: [
      "Incorporez la phase lipidique tiédie en Phase B et homogénéisez à 40°C.",
    ],
    filtration: [
      "Coulez immédiatement en petits pots propres et laissez durcir à l'abri de la chaleur.",
    ],
  },
  'discovery-12': {
    phaseA: [
      "Extraction hydroglycérinée des composés hydrosolubles, de la silice d'ortie et des flavonoïdes de Ginkgo à 72°C pendant 2h00 dans BloomLab® (sous surveillance).",
    ],
    transition: [
      "Filtrez et réservez la Phase A, puis videz, nettoyez et séchez intégralement la cuve.",
    ],
    phaseB: [
      "Macération du Palmier Nain concassé soit à 70° en bocal hermétique hors appareil, soit dans un alcool ≥ 75 % vol. sans eau via programme Tincture (71 °C / 4 h par défaut, réglable manuellement) en pièce ventilée loin de toute flamme et sous surveillance.",
    ],
    filtration: [
      "Filtrez finement et procédez au conditionnement bimodal hors cuve en flacons ambrés hermétiques.",
    ],
  },
};

function dedupeSteps(steps: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const step of steps) {
    const clean = step.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
  }
  return out;
}

function buildCosmeticRecipe(
  key: string,
  canon?: CanonicalRecipe,
  herbier?: HerbierRecipe
): CosmeticRecipe {
  const csvMeta = CSV_COSMETIC_META[key];
  const r = canon || ({} as CanonicalRecipe);

  const title = r.title || herbier?.title || key;
  const summary = r.summary || herbier?.subtitle || csvMeta?.cible || '';
  const subcategory = csvMeta?.categorie || r.subcategory || 'Visage';
  const peau = csvMeta?.peau || 'Toutes';
  const typeProduit = csvMeta?.type_produit || r.subcategory || subcategory;

  const temps = (r.temperatures || `${herbier?.tempSachetA || '45°C'} / ${herbier?.tempSachetB || '40°C'}`).split('/');
  const tempA = herbier?.sachetA?.temp || temps[0]?.replace(/Phase A:?/i, '').trim() || '45°C';
  const tempB = herbier?.sachetB?.temp || temps[1]?.replace(/Phase B:?/i, '').trim() || '40°C';

  const durationA =
    herbier?.sachetA?.duration ||
    `${Math.max(20, Math.round(((r.machineTimeMinutes || herbier?.machineTimeMinutes || 60) as number) * 0.6))} min`;
  const durationB =
    herbier?.sachetB?.duration ||
    `${Math.max(15, Math.round(((r.machineTimeMinutes || herbier?.machineTimeMinutes || 60) as number) * 0.4))} min`;

  const solventA =
    herbier?.sachetA?.solvent ||
    r.ingredients?.[0]?.split(' dans ')?.[1]?.trim() ||
    (r.id === 'discovery-02'
      ? "Huile végétale d'Arnica"
      : r.id === 'discovery-03'
        ? 'Huile végétale de Jojoba'
        : r.id === 'discovery-04'
          ? "Cire d'abeille & Beurre de Karité"
          : r.id === 'discovery-12'
            ? 'Base hydroglycérinée (Eau + Glycérine)'
            : 'Huile végétale vierge bio');

  const solventB =
    herbier?.sachetB?.solvent ||
    r.ingredients?.[1]?.split(' dans ')?.[1]?.trim() ||
    (r.id === 'discovery-02'
      ? "Macérat huileux d'Arnica (Phase A)"
      : r.id === 'discovery-03'
        ? 'Huile de Jojoba (Phase A)'
        : r.id === 'discovery-04'
          ? 'Phase lipidique tiédie'
          : r.id === 'discovery-12'
            ? 'Alcool ≥ 75 % vol. sans eau (Tincture) ou bocal hermétique hors appareil'
            : 'Huile végétale précieuse ou phase complémentaire');

  const plantAName =
    herbier?.sachetA?.composition?.join(', ') ||
    cleanIngredientName(r.ingredients?.[0] || '', 'Plantes Phase A');
  const plantBName =
    herbier?.sachetB?.composition?.join(', ') ||
    cleanIngredientName(r.ingredients?.[1] || r.ingredients?.[2] || '', 'Plantes Phase B');

  const plantAGrammage =
    r.ingredients?.[0]?.match(/\(([^)]+)\)/)?.[1] ||
    herbier?.sachetA?.composition?.[0]?.match(/\(([^)]+)\)/)?.[1] ||
    'Selon formule';
  const plantBGrammage =
    r.ingredients?.[1]?.match(/\(([^)]+)\)/)?.[1] ||
    herbier?.sachetB?.composition?.[0]?.match(/\(([^)]+)\)/)?.[1] ||
    'Selon formule';

  const yieldVol = herbier?.yieldMl ? `${herbier.yieldMl} ml` : '500 ml';
  const rawInstructions = (r.instructions && r.instructions.length > 0 ? r.instructions : herbier?.instructions) || [];
  const instructions = dedupeSteps(rawInstructions);
  const protocolOverride = COSMETIC_PROTOCOL_STEPS[key];

  const phaseAInstructions = protocolOverride
    ? protocolOverride.phaseA
    : [
        `Verser le solvant Phase A (${solventA}) dans la cuve propre de la BloomLab®.`,
        `Ajouter les végétaux de la Phase A (${plantAName}).`,
        `Lancer le cycle thermo-régulé à ${tempA}.`,
      ];

  const transitionInstructions = protocolOverride
    ? protocolOverride.transition
    : [
        'Laisser refroidir naturellement cuve éteinte avant ouverture sécurisée et nettoyage complet entre les deux phases.',
      ];

  const phaseBInstructions = protocolOverride
    ? protocolOverride.phaseB
    : [
        `Ajouter les plantes ou huiles précieuses de la Phase B (${plantBName}).`,
        `Relancer le cycle doux à ${tempB}.`,
      ];

  const filtrationInstructions = protocolOverride
    ? protocolOverride.filtration
    : [
        'Filtrer finement à l’aide de l’étamine BloomLab®.',
        'Conditionner immédiatement en flacon en verre ambré propre et étiqueté.',
      ];

  const cleanPrecautions =
    r.allergensOrPrecautions && r.allergensOrPrecautions.length > 0
      ? r.allergensOrPrecautions.join(' ')
      : "Usage cosmétique externe exclusif. Ne pas ingérer. Effectuer un test de tolérance cutanée dans le pli du coude 24 h avant la première utilisation.";

  const usageParts = (r.dosageOrUsage || '').split('|').map((s) => s.trim());
  const modeUtilisation =
    usageParts[0] ||
    'Usage externe uniquement : appliquer une petite quantité sur zone ciblée propre et sèche ou légèrement humide.';
  const conditionnement =
    usageParts[1]?.replace(/^Flacon\s*:\s*/i, '') ||
    'Flacon en verre ambré hermétique à l’abri de la lumière et de la chaleur';

  return {
    ...r,
    id: r.id || `cosmetique-${key}`,
    plant_id: key,
    herbier_id: herbier?.id,
    nom_commun: title,
    type_produit: typeProduit,
    categorie: subcategory,
    peau,
    cible: csvMeta?.cible || summary,
    temps_total: `${r.totalTimeMinutes || herbier?.totalTimeMinutes || 60} min`,
    difficulte: r.difficultyLabel || herbier?.difficultyLabel || 'Intermédiaire',
    terrains: herbier?.terrains || [],
    axes: herbier?.axes || [],
    solvants: {
      phase_A: {
        type: solventA,
        volume: yieldVol,
        role: 'Solvant porteur principal (Phase A)',
      },
      phase_B: {
        type: solventB,
        volume: yieldVol,
        role: "Solvant d'enrichissement et protection des fractions délicates (Phase B)",
      },
    },
    plantes: {
      phase_A: {
        nom: plantAName.replace(/\([^)]*\)/g, '').trim() || plantAName,
        grammage: plantAGrammage,
        actifs: 'Composés extractibles principaux de la Phase A',
      },
      phase_B: {
        nom: plantBName.replace(/\([^)]*\)/g, '').trim() || plantBName,
        grammage: plantBGrammage,
        actifs: 'Composés aromatiques volatils et fractions thermosensibles',
      },
    },
    parametres_bloomlab: {
      phase_A: {
        temp: tempA,
        temps: durationA,
        agitation: "Cycle doux 'OIL' ou programme adapté",
      },
      phase_B: {
        temp: tempB,
        temps: durationB,
        agitation: "Cycle doux 'OIL' ou programme adapté",
      },
    },
    recette_pas_a_pas: {
      batch_standard: `${title} — Lot standard ${yieldVol}`,
      ingredients: {
        phase_A: herbier?.sachetA?.composition || [r.ingredients?.[0] || plantAName],
        phase_B: herbier?.sachetB?.composition || [r.ingredients?.[1] || plantBName],
      },
      phase_A_instructions: dedupeSteps(phaseAInstructions),
      transition: dedupeSteps(transitionInstructions),
      phase_B_instructions: dedupeSteps(phaseBInstructions),
      filtration_et_finition: dedupeSteps(filtrationInstructions),
    },
    conditionnement,
    mode_utilisation: modeUtilisation,
    conservation:
      csvMeta?.conservation ||
      r.conservationRequirement ||
      herbier?.shelfLife ||
      "À conserver en flacon ambré hermétique au frais, à l'abri de la lumière.",
    precautions: cleanPrecautions,
    contraindications: r.contraindications || herbier?.contraindications || [],
    synergies_kits_internes: herbier?.heritage?.register
      ? `Tradition & méthode : ${herbier.heritage.register}. Associer aux huiles végétales stables décrites dans le dossier Huiles & macérats.`
      : 'Associer aux huiles végétales stables adaptées à votre type de peau (voir dossier Huiles & macérats).',
    slug: r.slug || herbier?.slug,
    canonicalUrl: r.canonicalUrl || herbier?.canonicalUrl,
    herbierCanonicalUrl: herbier?.canonicalUrl,
    title,
    summary,
    image: r.image || herbier?.image || '/images/og/cosmetique-botanique-macerat-huileux-1080x1080.jpg',
    imageAlt: r.imageAlt || herbier?.imageAlt || title,
    ingredients: r.ingredients || herbier?.ingredients || [],
    instructions,
    difficultyLevel: r.difficultyLevel || herbier?.difficultyLevel || 3,
    difficultyLabel: r.difficultyLabel || herbier?.difficultyLabel || 'Intermédiaire',
    category: 'cosmetique',
    isHerbier24: Boolean(herbier),
  };
}

// 1. Les 24 recettes de soins cosmétiques répertoriées dans l'Herbier / CSV
export const herbierCosmeticRecipes: CosmeticRecipe[] = HERBIER_RECIPES.filter(
  (r) => r.category === 'cosmetique'
).map((herbier) => {
  const key = herbier.id.replace(/^herbier-cosmetic-/, '');
  return buildCosmeticRecipe(key, canonicalByKey.get(key), herbier);
});

// 2. Les recettes cosmétiques complémentaires du catalogue découverte (4 ateliers)
const discoveryCosmeticRecipes: CosmeticRecipe[] = CANONICAL_RECIPES.filter(
  (r) => r.category === 'cosmetique' && r.id.startsWith('discovery-')
).map((canon) => buildCosmeticRecipe(canon.id, canon, undefined));

// Catalogue complet : les 24 soins de l'Herbier + les 4 formulations découverte (28 recettes)
export const cosmeticsRecipes: CosmeticRecipe[] = [
  ...herbierCosmeticRecipes,
  ...discoveryCosmeticRecipes,
];

export const cosmeticsRecipesFR = cosmeticsRecipes;
export const getCosmeticsRecipes = (_lang?: any) => cosmeticsRecipes;
export default cosmeticsRecipes;
