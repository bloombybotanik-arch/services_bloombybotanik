import React from 'react';
import { 
  ArrowRight, 
  BookOpen, 
  Layers, 
  HelpCircle, 
  CheckCircle2, 
  Info, 
  ShieldAlert, 
  Sparkles, 
  Compass, 
  Clock, 
  FlaskConical, 
  Microscope, 
  FileCheck, 
  Award 
} from 'lucide-react';
import { View } from './types';
import { Language } from './translations';
import AcademyNavigation from './components/AcademyNavigation';
import { PageIntroHeader } from './components/ui/PageIntroHeader';
import { SeoHead } from './components/SeoHead';
import { buildArticleSchema } from './seo/schemaBuilders';

interface CommentLireModeleBloomProps {
  onNavigate: (view: View, param?: string) => void;
  lang?: Language;
}

export default function CommentLireModeleBloomContent({ onNavigate, lang = 'fr' }: CommentLireModeleBloomProps) {
  const articleSchema = buildArticleSchema({
    headline:
      lang === 'en'
        ? 'Understanding the Bloom Model: Architectures, Terrains, Axes & Monographs'
        : lang === 'de'
        ? 'Das Bloom-Modell verstehen: Architekturen, Terrains, Achsen & Pflanzenprofile'
        : 'Comprendre le modèle Bloom : architectures, terrains, axes et fiches plantes',
    description:
      lang === 'en'
        ? 'Understanding the Bloom model: architectures, terrains, axes, and plant monographs. Reading guide and methodological landmarks.'
        : lang === 'de'
        ? 'Das Bloom-Modell verstehen: Architekturen, Terrains, Achsen und Pflanzenmonographien. Leitfaden und methodische Orientierungspunkte.'
        : 'Comprendre le modèle Bloom : architectures, terrains, axes et fiches plantes. Guide de lecture et repères méthodologiques.',
    url: '/academie/comprendre-le-modele-bloom/',
    articleSection: 'Bloom Académie',
  });

  const t = {
    fr: {
      badge: "BLOOM ACADÉMIE · GUIDE D'ORIENTATION",
      title: "Comprendre le modèle Bloom : architectures, terrains, axes et fiches plantes",
      subtitle: "Bloom étudie les liens entre les grandes fonctions du corps, les habitudes de vie et les plantes. Pour vous orienter dans l'Académie, nous utilisons plusieurs niveaux de lecture : architectures, terrains, axes et fiches botaniques. Cette organisation est une méthode pédagogique propre à Bloom. Elle n'est ni un diagnostic ni une classification médicale universelle.",
      ctaBloomLab: "Découvrir l'extracteur BloomLab®",
      ctaArchitectures: "Accéder aux 4 Architectures",
      sec1Badge: "Repères Fondamentaux",
      sec1Title: "Quatre mots, quatre rôles",
      sec1Intro: "Une architecture donne une vue d'ensemble du modèle Bloom. Un terrain désigne un domaine que nous étudions, comme l'intestin ou l'énergie cellulaire. Un axe décrit un processus qui relie plusieurs terrains, par exemple les rythmes biologiques ou le métabolisme glucidique. Une fiche plante présente une matière botanique précise, la partie utilisée, sa préparation, les connaissances disponibles et ses précautions. Ces niveaux sont complémentaires ; ils ne sont pas interchangeables.",
      card1Title: "L'Architecture",
      card1Desc: "La vue d'ensemble : Les quatre grands piliers intégrateurs du vivant (SRA, Axe HPA, Fascia, SEC) qui orchestrent la communication globale et maintiennent l'équilibre général.",
      card2Title: "Le Terrain",
      card2Desc: "Le domaine fonctionnel : Une zone d'apprentissage spécifique (ex : digestion, détoxication hépatique, régulation nerveuse) observée dans ses interactions avec le reste du corps.",
      card3Title: "L'Axe",
      card3Desc: "Le processus transversal : Un mécanisme dynamique qui relie plusieurs terrains entre eux, comme les rythmes circadiens ou la régulation du glucose et de l'insuline.",
      card4Title: "La Fiche Plante",
      card4Desc: "La matière botanique : La description précise d'une plante, de sa partie utilisée (racine, sommité, feuille), de son mode d'extraction, de ses données scientifiques et de ses contre-indications.",
      themeNote: "Thèmes du site vs Terrains du Reset : Les rubriques et thèmes de navigation aident les lecteurs à trouver des contenus et des recettes selon leurs centres d'intérêt, mais ne correspondent pas automatiquement aux terrains d'observation biologique formalisés du Reset.",
      sec2Badge: "Méthodologie & Discernement",
      sec2Title: "Lire une fiche plante sans aller trop vite",
      sec2Intro: "Commencez par vérifier le nom botanique, la partie utilisée et la forme de préparation. Repérez ensuite pourquoi Bloom relie cette plante à un thème : composition décrite, usage traditionnel, étude expérimentale ou étude menée chez l'humain. Vérifiez enfin les limites de ces données et les précautions. Une étude sur un extrait standardisé ne prouve pas qu'une infusion ou une préparation réalisée avec BloomLab possède la même composition ou produit le même effet.",
      exampleTitle: "Exemple de lecture éclairée",
      exampleDesc: "Si une fiche associe une plante au thème « Énergie », comprenez : « cette plante est étudiée dans ce chapitre pour une raison documentée ». Ne comprenez pas : « cette plante traite ma fatigue » ou « elle convient à ma situation ».",
      rule1: "La partie de la plante compte : une racine n'a pas les mêmes principes actifs ni la même action qu'une sommité fleurie ou une feuille.",
      rule2: "La préparation étudiée compte : un extrait hydro-alcoolique concentré diffère fondamentalement d'une tisane classique ou d'une huile.",
      rule3: "La dose n'est pas transférable : la quantité et le produit utilisés dans un essai clinique ne s'appliquent pas automatiquement à une recette maison.",
      rule4: "Pas de prescription déguisée : un rattachement éditorial à un chapitre ne constitue jamais un avis médical ni une prescription.",
      sec3Badge: "Rigueur Scientifique",
      sec3Title: "Ce que signifient les niveaux de preuve",
      sec3Intro: "Un usage traditionnel renseigne sur l'histoire d'une pratique ; il ne démontre pas à lui seul une efficacité clinique. Une étude en laboratoire ou chez l'animal explore un mécanisme, sans établir directement un bénéfice pour une personne. Une étude chez l'humain porte sur une population, un produit, une dose et un résultat définis. Lorsque Bloom dispose d'essais sur une préparation ou un appareil précis, ils doivent être présentés avec leur méthode et leurs limites.",
      proof1Title: "Usage traditionnel",
      proof1Desc: "Témoignage historique et empirique d'une culture ou d'une pharmacopée ancienne. Renseigne sur l'usage, pas sur une preuve d'efficacité clinique standardisée.",
      proof2Title: "Composition documentée",
      proof2Desc: "Identification chromatographique des métabolites secondaires (polyphénols, flavonoïdes, terpènes, saponines) caractérisés dans la plante.",
      proof3Title: "Étude préclinique",
      proof3Desc: "Essais in vitro sur lignées cellulaires ou in vivo sur modèles animaux. Permet d'explorer un mécanisme biologique, sans preuve directe chez l'humain.",
      proof4Title: "Étude humaine",
      proof4Desc: "Essai contrôlé sur cohorte humaine avec extrait standardisé, protocole précis, posologie définie et critères d'évaluation mesurables.",
      proof5Title: "Préparation Bloom testée",
      proof5Desc: "Extraction spécifique au protocole BloomLab avec cinétique mesurée, solvants définis et rendement du Totum vérifié en laboratoire.",
      proof6Title: "À confirmer",
      proof6Desc: "Hypothèse biologique prometteuse mais nécessitant des études complémentaires indépendantes avant toute conclusion définitive.",
      sec4Badge: "Approfondissement Transversal",
      sec4Title: "Pourquoi l'insuline mérite un dossier à part",
      sec4Intro: "L'insuline participe à la gestion du glucose et de l'énergie. Une sensibilité à l'insuline diminuée est un sujet de recherche important, y compris pendant la transition vers la ménopause. Nous lui consacrons un dossier d'approfondissement relié à plusieurs terrains, plutôt que d'en faire une étiquette qui résumerait une personne.",
      sec4CardTitle: "Dossier d'approfondissement transversal",
      sec4CardSubtitle: "Métabolisme glucidique, insuline et homéostasie énergétique",
      sec4CardBadge: "Nouveau dossier",
      sec5Badge: "Parcours Pédagogique",
      sec5Title: "Comment parcourir l'Académie",
      sec5Intro: "Commencez par ce guide, puis choisissez un cours selon la question que vous souhaitez comprendre. Les 7 Terrains présentent une grille d'apprentissage du corps. Les 9 Axes décrivent une version historique des processus étudiés par Bloom. Le dossier sur l'insuline complète cette réflexion.",
      sec6Title: "Ce que ce modèle ne permet pas",
      sec6Desc: "Cette grille ne permet pas d'identifier à distance une maladie, d'interpréter un bilan biologique personnel, de choisir une dose ou de remplacer un suivi médical. Si une question concerne vos symptômes, un traitement, une grossesse, une maladie ou un examen biologique, demandez conseil à un professionnel de santé qualifié.",
      charteBadge: "Charte de Recherche Bloom",
      charteTitle: "Charte de recherche Bloom : distinguer histoire, hypothèse et preuve",
      charteIntro: "Bloom étudie les savoirs des plantes depuis les sources anciennes jusqu'aux publications contemporaines (traditions orales, pharmacopées, histoire des métiers, chimie analytique, biologie, pharmacologie et essais cliniques) sans confondre ces registres.",
      charteRules: [
        "Aucun sujet n'est écarté du seul fait qu'il est ancien, controversé ou minoritaire ; à l'inverse, aucune hypothèse ni aucun usage traditionnel n'est présenté comme une preuve clinique.",
        "Chaque fiche distingue explicitement : (1) le savoir traditionnel ou historique, (2) la composition phytochimique documentée, (3) les essais précliniques in vitro / animaux, (4) les études chez l'humain et leurs limites de dose ou d'extrait, (5) les paramètres de préparation domestique.",
        "Une corrélation biologique ou une étude sur extrait standardisé ne prouve ni l'équivalence d'une préparation maison ni un bénéfice médical garanti. Bloom s'interdit tout diagnostic, toute promesse de guérison et toute incitation à modifier un traitement.",
        "Les données de sécurité (allergies, interactions, grossesse, allaitement, enfants, pathologies, limites d'appareillage) priment sur toute hypothèse exploratoire."
      ],
      footerQuote: "L'objectif de Bloom Académie est de vous aider à comprendre les questions que nous étudions, la méthode utilisée et ce qui reste à démontrer. Apprendre à lire une fiche, c'est aussi apprendre à reconnaître ses limites.",
      btnExploreCourses: "Explorer les cours publiés",
      btnDiscoverHerbarium: "Découvrir l'Herbier"
    },
    en: {
      badge: "BLOOM ACADEMY · ORIENTATION GUIDE",
      title: "Understanding the Bloom Model: Architectures, Terrains, Axes, and Plant Monographs",
      subtitle: "Bloom examines the connections between major bodily functions, lifestyle habits, and botanicals. To guide you through the Academy, we use distinct layers of understanding: architectures, terrains, axes, and plant monographs. This structure is Bloom's educational framework—not a clinical diagnosis nor a universal medical classification.",
      ctaBloomLab: "Discover the BloomLab® Extractor",
      ctaArchitectures: "Access the 4 Architectures",
      sec1Badge: "Fundamental Landmarks",
      sec1Title: "Four concepts, four roles",
      sec1Intro: "An architecture offers a big-picture view of the Bloom framework. A terrain designates a functional domain we study, such as the gut or cellular energy. An axis describes a transversal process linking multiple terrains, such as circadian rhythms or glucose metabolism. A plant monograph covers a specific botanical substance, its part used, preparation methods, available evidence, and safety precautions.",
      card1Title: "The Architecture",
      card1Desc: "The big picture: The four master integrative pillars of living physiology (RAS, HPA Axis, Fascia, ECS) coordinating whole-body communication and global balance.",
      card2Title: "The Terrain",
      card2Desc: "The functional domain: A specific learning focus (e.g., digestion, hepatic clearance, nervous regulation) examined in its interconnectedness with the body.",
      card3Title: "The Axis",
      card3Desc: "The transversal process: A dynamic mechanism linking multiple terrains together, such as biological clocks or glucose-insulin signaling.",
      card4Title: "The Plant Monograph",
      card4Desc: "Botanical matter: Detailed description of a plant, its used part (root, flowering top, leaf), extraction kinetics, scientific data, and contraindications.",
      themeNote: "Website themes vs. Reset Terrains: Navigation categories help readers discover contents and formulations by interest, but do not automatically equate to the formalized biological observation terrains of the Reset.",
      sec2Badge: "Methodology & Discernment",
      sec2Title: "Reading a plant monograph with scientific discernment",
      sec2Intro: "Always begin by checking the botanical binomial name, the plant part used, and the extraction format. Then identify why Bloom links this botanical to a theme: phytochemical profile, historical use, preclinical trial, or human study. Notice the limits of the data. A trial using a standardized pharmaceutical extract does not mean a home brew or BloomLab recipe yields the identical composition or outcome.",
      exampleTitle: "An example of informed reading",
      exampleDesc: "If a monograph links a herb to 'Energy', understand: 'this botanical is examined in this section for a documented rationale'. Do not interpret as: 'this plant cures my chronic fatigue' or 'it fits my personal condition'.",
      rule1: "The plant part matters: a root contains completely different phytochemicals and bioactivity than leaves or flowering tops.",
      rule2: "The preparation method matters: a concentrated hydroalcoholic extract differs fundamentally from a water infusion or an infused oil.",
      rule3: "Doses cannot be extrapolated: quantities and extracts evaluated in a clinical trial cannot be directly applied to a homemade preparation.",
      rule4: "No disguised prescriptions: linking a botanical to an educational topic never constitutes medical advice or therapeutic prescription.",
      sec3Badge: "Scientific Rigor",
      sec3Title: "What levels of evidence actually mean",
      sec3Intro: "Traditional usage highlights historical and cultural lineage; it does not by itself validate clinical efficacy. Preclinical bench or animal trials illuminate mechanistic hypotheses, without guaranteeing direct human benefit. Human clinical trials involve a defined cohort, standardized extract, and measurable endpoints. Bloom clarifies these distinctions rather than conflating them into a single promise.",
      proof1Title: "Traditional Usage",
      proof1Desc: "Empirical historical documentation from ancestral herbal pharmacopeias. Indicates cultural custom, not standardized clinical efficacy proof.",
      proof2Title: "Documented Phytochemistry",
      proof2Desc: "Chromatographic identification of secondary metabolites (polyphenols, flavonoids, terpenes, saponins) characterized in the plant matrix.",
      proof3Title: "Preclinical Research",
      proof3Desc: "In vitro cellular models or in vivo animal assays. Unveils biological pathways without demonstrating direct human clinical outcomes.",
      proof4Title: "Human Clinical Study",
      proof4Desc: "Controlled clinical trial on human cohorts with standardized extracts, strict protocols, defined dosing, and validated endpoints.",
      proof5Title: "Tested Bloom Preparation",
      proof5Desc: "Extraction run with the BloomLab protocol, measured kinetics, calibrated solvent ratios, and verified Totum yields.",
      proof6Title: "Pending Confirmation",
      proof6Desc: "Promising biological hypothesis requiring further independent peer-reviewed trials before firm conclusions can be drawn.",
      sec4Badge: "Transversal In-Depth Dossier",
      sec4Title: "Why insulin warrants a dedicated dossier",
      sec4Intro: "Insulin governs glucose partitioning and cellular bioenergetics. Diminished insulin sensitivity is a major research focus across health stages, including perimenopause. We dedicate a comprehensive transversal dossier to it across multiple terrains, without reducing anyone to a clinical label.",
      sec4CardTitle: "Transversal In-Depth Dossier",
      sec4CardSubtitle: "Glucose metabolism, insulin dynamics, and energy homeostasis",
      sec4CardBadge: "New Dossier",
      sec5Badge: "Educational Pathway",
      sec5Title: "How to navigate the Academy",
      sec5Intro: "Start with this guide, then pick a course aligned with the physiological question you wish to explore. The 7 Terrains outline our learning framework. The 9 Historical Axes trace our original systems map. The Insulin Dossier deepens cellular bioenergetics.",
      sec6Title: "What this framework cannot do",
      sec6Desc: "This framework cannot diagnose illness remotely, evaluate personal lab results, calculate medical dosages, or substitute for licensed medical supervision. Botanicals possess active constituents and potential interactions with prescription drugs. Always consult a qualified physician for symptoms or medical concerns.",
      charteBadge: "Bloom Research Charter",
      charteTitle: "Bloom Research Charter: distinguishing history, hypothesis, and clinical proof",
      charteIntro: "Bloom examines botanical knowledge from ancient pharmacopeias to contemporary research (oral traditions, historical practices, phytochemistry, biology, pharmacology, and clinical trials) without conflating these distinct levels of evidence.",
      charteRules: [
        "No topic is dismissed merely because it is ancient, debated, or minority; conversely, no hypothesis or traditional use is ever presented as clinical proof or commercial guarantee.",
        "Every dossier distinguishes: (1) historical or traditional usage, (2) documented phytochemistry, (3) preclinical in vitro or animal models, (4) human studies with their exact extract and dosage boundaries, and (5) domestic preparation parameters.",
        "A mechanistic pathway or trial on a standardized extract does not prove equivalence for a homemade preparation or guarantee a clinical outcome. Bloom never diagnoses, promises cures, or advises altering prescribed treatments.",
        "Safety boundaries (allergies, drug interactions, pregnancy, breastfeeding, children, medical conditions, and hardware limits) always take precedence over exploratory hypotheses."
      ],
      footerQuote: "The purpose of Bloom Academy is to help you comprehend the biological questions we explore, our extraction methodology, and what remains to be proven. Learning to read a monograph is learning to respect its boundaries.",
      btnExploreCourses: "Explore published courses",
      btnDiscoverHerbarium: "Discover the Herbarium"
    },
    de: {
      badge: "BLOOM AKADEMIE · ORIENTIERUNGSLEITFADEN",
      title: "Das Bloom-Modell verstehen: Architekturen, Terrains, Achsen und Pflanzenmonographien",
      subtitle: "Bloom erforscht die Zusammenhänge zwischen den großen Körperfunktionen, Lebensgewohnheiten und Heilpflanzen. Um Sie durch die Akademie zu führen, nutzen wir mehrere Verständnisebenen: Architekturen, Terrains, Achsen und Pflanzenprofile. Diese Struktur ist ein pädagogisches Modell von Bloom – weder eine Diagnose noch eine medizinische Klassifikation.",
      ctaBloomLab: "Den BloomLab®-Extraktor entdecken",
      ctaArchitectures: "Zu den 4 Architekturen",
      sec1Badge: "Grundlegende Orientierungspunkte",
      sec1Title: "Vier Begriffe, vier Aufgaben",
      sec1Intro: "Eine Architektur bietet den Gesamtüberblick über das Bloom-Modell. Ein Terrain bezeichnet ein funktionelles Lernfeld wie den Darm oder die Zellenergie. Eine Achse beschreibt einen übergreifenden Prozess, der mehrere Terrains verbindet (z. B. Biorhythmen oder Glukosestoffwechsel). Ein Pflanzenprofil stellt eine präzise botanische Substanz, den verwendeten Teil, Zubereitungsweisen, Evidenz und Vorsichtsmaßnahmen dar.",
      card1Title: "Die Architektur",
      card1Desc: "Der Gesamtüberblick: Die vier integrativen Säulen des lebendigen Organismus (RAS, HPA-Achse, Faszie, ECS), die die globale Kommunikation und Homöostase koordinieren.",
      card2Title: "Das Terrain",
      card2Desc: "Das Funktionsfeld: Ein spezifischer Lernbereich (z. B. Verdauung, hepatische Ausleitung, Nervenregulation) in Wechselwirkung mit dem Gesamtsystem.",
      card3Title: "Die Achse",
      card3Desc: "Der Querschnittsprozess: Ein dynamischer Mechanismus, der mehrere Terrains verbindet, wie der zirkadiane Rhythmus oder die Insulinregulation.",
      card4Title: "Das Pflanzenprofil",
      card4Desc: "Die botanische Substanz: Genaue Beschreibung der Pflanze, des verwendeten Pflanzenteils (Wurzel, Blüte, Blatt), der Extraktionsweise und der Kontraindikationen.",
      themeNote: "Webseiten-Themen vs. Reset-Terrains: Navigationsthemen helfen Lesern beim Auffinden von Rezepten nach Interesse, entsprechen aber nicht automatisch den formalisierten biologischen Terrains des Resets.",
      sec2Badge: "Methodik & Urteilsvermögen",
      sec2Title: "Ein Pflanzenprofil mit Sorgfalt lesen",
      sec2Intro: "Prüfen Sie stets den botanischen Artnamen, den verwendeten Teil und die Zubereitungsform. Erkennen Sie, warum Bloom diese Pflanze mit einem Thema verknüpft: beschriebene Phytochemie, traditionelle Verwendung, präklinische oder klinische Humanstudien. Beachten Sie die Grenzen der Daten.",
      exampleTitle: "Beispiel für aufgeklärtes Lesen",
      exampleDesc: "Wenn ein Profil eine Pflanze dem Thema « Energie » zuordnet, verstehen Sie: « Diese Pflanze wird in diesem Kapitel aus dokumentierten Gründen erforscht ». Verstehen Sie nicht: « Diese Pflanze heilt meine Erschöpfung ».",
      rule1: "Der Pflanzenteil zählt: Eine Wurzel besitzt völlig andere Inhaltsstoffe und Wirkungen als Blüten oder Blätter.",
      rule2: "Die Zubereitungsform zählt: Ein konzentrierter hydroalkoholischer Extrakt unterscheidet sich grundlegend von einem einfachen Tee oder Öl.",
      rule3: "Dosen sind nicht übertragbar: In klinischen Studien untersuchte Mengen lassen sich nicht direkt auf Hausrezepte anwenden.",
      rule4: "Keine getarnte Verschreibung: Die redaktionelle Zuordnung zu einem Thema stellt niemals eine medizinische Diagnose oder Verordnung dar.",
      sec3Badge: "Wissenschaftliche Sorgfalt",
      sec3Title: "Was Evidenzstufen wirklich bedeuten",
      sec3Intro: "Traditionelle Anwendung belegt historische Überlieferung, liefert aber für sich allein keinen klinischen Wirksamkeitsnachweis. Labor- oder Tierstudien erforschen Mechanismen, ohne direkten Nutzen beim Menschen zu beweisen. Humanstudien untersuchen definierte Kollektive mit standardisierten Extrakten. Bloom unterscheidet diese Stufen präzise.",
      proof1Title: "Traditionelle Anwendung",
      proof1Desc: "Historischer und empirischer Erfahrungsbericht alter Arzneibücher. Belegt Brauchtum, keinen standardisierten klinischen Nachweis.",
      proof2Title: "Dokumentierte Phytochemie",
      proof2Desc: "Chromatographische Identifizierung sekundärer Pflanzenstoffe (Polyphenole, Flavonoide, Terpene, Saponine) in der Pflanzenmatrix.",
      proof3Title: "Präklinische Forschung",
      proof3Desc: "In-vitro-Zelllinien oder In-vivo-Tiermodelle zur Erforschung biologischer Pfade ohne direkten Wirksamkeitsnachweis am Menschen.",
      proof4Title: "Klinische Humanstudie",
      proof4Desc: "Kontrollierte Studie an Probanden mit standardisiertem Extrakt, klarem Protokoll, fester Dosierung und messbaren Endpunkten.",
      proof5Title: "Geprüfte Bloom-Zubereitung",
      proof5Desc: "Spezifische BloomLab-Extraktion mit gemessener Kinetik, definierten Lösungsmitteln und laborgeprüfter Totum-Ausbeute.",
      proof6Title: "Noch zu bestätigen",
      proof6Desc: "Vielversprechende biologische Hypothese, die vor endgültigen Schlussfolgerungen weiterer unabhängiger Studien bedarf.",
      sec4Badge: "Vertiefendes Querschnitts-Dossier",
      sec4Title: "Warum Insulin ein eigenes Dossier verdient",
      sec4Intro: "Insulin steuert die Glukoseverteilung und die Zellbioenergetik. Eine verminderte Insulinsensitivität ist ein zentraler Forschungsschwerpunkt. Wir widmen diesem Thema ein eigenes Dossier, ohne Menschen auf ein Label zu reduzieren.",
      sec4CardTitle: "Vertiefendes Querschnitts-Dossier",
      sec4CardSubtitle: "Glukosestoffwechsel, Insulin und Energie-Homöostase",
      sec4CardBadge: "Neues Dossier",
      sec5Badge: "Pädagogischer Lehrpfad",
      sec5Title: "Wie Sie die Akademie erkunden",
      sec5Intro: "Beginnen Sie mit diesem Leitfaden und wählen Sie dann ein Modul nach Ihren Fragen. Die 7 Terrains bieten ein integratives Modell. Die 9 historischen Achsen beschreiben unsere ursprüngliche Matrix. Das Insulin-Dossier vertieft den Energiestoffwechsel.",
      sec6Title: "Was dieses Modell nicht leisten kann",
      sec6Desc: "Dieses Modell ersetzt keine ärztliche Diagnose, bewertet keine persönlichen Laborwerte und bestimmt keine individuellen Therapien. Pflanzenextrakte besitzen wirksame Inhaltsstoffe und mögliche Wechselwirkungen mit Medikamenten. Konsultieren Sie bei Beschwerden stets einen qualifizierten Arzt.",
      charteBadge: "Bloom Forschungscharta",
      charteTitle: "Bloom Forschungscharta: Geschichte, Hypothese und klinischen Nachweis trennen",
      charteIntro: "Bloom untersucht Pflanzenwissen von historischen Quellen bis zur aktuellen Forschung (Überlieferungen, Arzneibücher, Phytochemie, Biologie, Pharmakologie und Humanstudien), ohne diese Evidenzstufen zu vermischen.",
      charteRules: [
        "Kein Thema wird allein deshalb ausgeschlossen, weil es alt, umstritten oder wenig beachtet ist; umgekehrt wird keine Hypothese oder traditionelle Anwendung als klinischer Beweis oder Wirkversprechen dargestellt.",
        "Jedes Dossier trennt klar: (1) historische/traditionelle Nutzung, (2) dokumentierte Phytochemie, (3) präklinische In-vitro-/Tiermodelle, (4) Humanstudien samt Extrakt- und Dosisgrenzen sowie (5) häusliche Zubereitungsparameter.",
        "Ein Mechanismus oder eine Studie mit standardisiertem Extrakt beweist weder Gleichwertigkeit für Hauszubereitungen noch einen garantierten Nutzen. Bloom stellt keine Diagnosen und rät niemals vom Absetzen ärztlicher Therapien ab.",
        "Sicherheitsgrenzen (Allergien, Wechselwirkungen, Schwangerschaft, Stillzeit, Kinder, Gerätegrenzen) haben stets Vorrang vor explorativen Hypothesen."
      ],
      footerQuote: "Das Ziel der Bloom Akademie ist es, biologische Fragen, Extraktionsmethoden und das noch zu Beweisende verständlich zu machen. Ein Profil zu verstehen heißt auch, seine Grenzen zu respektieren.",
      btnExploreCourses: "Veröffentlichte Kurse erkunden",
      btnDiscoverHerbarium: "Das Herbarium entdecken"
    }
  };

  const cur = t[lang] || t.fr;

  return (
    <div 
      className="w-full min-h-screen bg-[#F9F6F0] text-[#1E2E25] font-sans selection:bg-[#E8772E]/30 selection:text-black pb-24"
      data-bloom-academie="true"
    >
      <SeoHead
        title="Comprendre le modèle Bloom | Bloom Académie"
        description="Guide de lecture méthodologique de l'Académie Bloom : architectures, terrains, axes et fiches botaniques."
        canonical="/academie/comprendre-le-modele-bloom/"
        ogType="article"
        schemas={[articleSchema]}
      />

      {/* Secondary Academy Navigation */}
      <AcademyNavigation
        currentView="comment-lire-modele-bloom"
        onNavigate={onNavigate}
        currentPageTitle={lang === 'fr' ? 'Comment lire le modèle Bloom' : lang === 'de' ? 'Wie man das Bloom-Modell liest' : 'How to read the Bloom model'}
        sectionName={lang === 'fr' ? 'Comprendre le Corps' : lang === 'de' ? 'Den Körper verstehen' : 'Understanding the Body'}
        lang={lang}
      />

      {/* 2. En-tête contextuel PageIntroHeader en pleine largeur */}
      <PageIntroHeader
        theme="sage"
        badge={cur.badge}
        title={cur.title}
        subtitle="Architectures, terrains, axes et fiches botaniques : le guide méthodologique"
        context="Vous êtes dans l'espace méthodologique de l'Académie Bloom by BotaniK. Ce guide vous donne les clés pour explorer nos 4 architectures, nos 7 terrains et nos protocoles systémiques en articulant sagesses ancestrales et biologie cellulaire."
        actions={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="/bloomlab/"
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault();
                  onNavigate('machine');
                }
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] text-xs font-bold transition-all shadow-md shadow-orange-900/20 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{cur.ctaBloomLab}</span>
            </a>
            <button
              onClick={() => onNavigate('4-architectures')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-[#0F261E] text-xs font-bold transition-all cursor-pointer border border-[#E7DFD3] shadow-xs"
            >
              <Layers className="w-4 h-4 text-[#E8772E]" />
              <span>{cur.ctaArchitectures}</span>
            </button>
          </div>
        }
      />

      {/* 3. MAIN CONTENT CONTAINER */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-16">

        {/* SECTION 0 : LA VOCATION DE BLOOM ACADÉMIE — RELIER LES PLANTES ET LA BIOCHIMIE DU CORPS */}
        <section aria-labelledby="section-vocation-academie" className="scroll-mt-24 p-6 sm:p-8 md:p-10 rounded-3xl bg-white border border-[#E7DFD3] shadow-sm space-y-6">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-[#E8772E] font-mono">
            <Sparkles className="w-3.5 h-3.5 text-[#E8772E]" />
            <span>La Démarche Fondatrice • Pourquoi Bloom Académie ?</span>
          </div>

          <h2 id="section-vocation-academie" className="text-2xl sm:text-3xl font-black text-[#0F261E] tracking-tight leading-tight">
            Relier l'intelligence des plantes à la biochimie du corps humain
          </h2>

          <div className="space-y-4 text-sm sm:text-base text-[#0F261E] leading-relaxed font-light">
            <p>
              La phytothérapie moderne souffre d'une rupture artificielle : d'un côté, une tradition empirique souvent imprécise (« une tisane pour chaque mal » sans dosage ni contrôle thermique) ; de l'autre, une industrie pharmaceutique réductionniste qui isole une seule molécule active en ignorant les synergies naturelles du <strong>Totum végétal</strong>.
            </p>
            <p>
              <strong>Bloom Académie</strong> a été créée pour bâtir une <em>Troisième Voie</em> : un enseignement rigoureux, scientifique et accessible qui relie directement les principes actifs botaniques (polyphénols, flavonoïdes, terpènes, saponines) aux récepteurs cellulaires et aux grands équilibres biochimiques de notre organisme (axe entéro-hépatique, système nerveux autonome, homéostasie mitochondriale).
            </p>
          </div>

          {/* 3 piliers fondateurs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#E8772E]/15 text-[#E8772E] flex items-center justify-center font-bold text-xs">
                <Microscope className="w-4 h-4 text-[#E8772E]" />
              </div>
              <h3 className="font-bold text-sm text-[#0F261E]">Biologie &amp; Récepteurs</h3>
              <p className="text-xs text-[#4A5D4A] leading-relaxed">
                Comprendre comment les molécules végétales se lient aux récepteurs du corps pour soutenir l'auto-régulation sans forcer la physiologie.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center font-bold text-xs">
                <FlaskConical className="w-4 h-4 text-emerald-600" />
              </div>
              <h3 className="font-bold text-sm text-[#0F261E]">Extraction &amp; Totum</h3>
              <p className="text-xs text-[#4A5D4A] leading-relaxed">
                Maîtriser la cinétique, la régulation thermique et les solvants documentés (eau, huiles végétales, glycérine) pour préserver l'intégrité moléculaire.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-2">
              <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-600 flex items-center justify-center font-bold text-xs">
                <Compass className="w-4 h-4 text-blue-600" />
              </div>
              <h3 className="font-bold text-sm text-[#0F261E]">Le Terrain Biologique</h3>
              <p className="text-xs text-[#4A5D4A] leading-relaxed">
                Travailler sur le terrain et la charge allostatique plutôt que de masquer les symptômes isolés : libérer les émonctoires d'abord.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 1: QUATRE MOTS, QUATRE RÔLES */}
        <section aria-labelledby="section-quatre-mots" className="scroll-mt-24">
          <div className="mb-6">
            <div className="text-[10px] font-black uppercase tracking-[0.25em] text-[#E8772E] mb-2 font-mono">
              {cur.sec1Badge}
            </div>
            <h2 id="section-quatre-mots" className="text-2xl sm:text-3xl font-black text-[#0F261E] tracking-tight">
              {cur.sec1Title}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#0F261E] leading-relaxed mb-8">
            {cur.sec1Intro}
          </p>

          <div className="grid sm:grid-cols-2 gap-4">
            {/* Carte 1 : Architecture */}
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] hover:border-[#E8772E]/50 transition-colors shadow-xs">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-[#E8772E]/15 text-[#E8772E] flex items-center justify-center font-bold text-xs">
                  01
                </div>
                <h3 className="text-lg font-bold text-[#0F261E]">
                  {cur.card1Title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#4A5D4A] leading-relaxed">
                {cur.card1Desc}
              </p>
            </div>

            {/* Carte 2 : Terrain */}
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] hover:border-emerald-500/50 transition-colors shadow-xs">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 flex items-center justify-center font-bold text-xs">
                  02
                </div>
                <h3 className="text-lg font-bold text-[#0F261E]">
                  {cur.card2Title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#4A5D4A] leading-relaxed">
                {cur.card2Desc}
              </p>
            </div>

            {/* Carte 3 : Axe */}
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] hover:border-blue-500/50 transition-colors shadow-xs">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-600 flex items-center justify-center font-bold text-xs">
                  03
                </div>
                <h3 className="text-lg font-bold text-[#0F261E]">
                  {cur.card3Title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#4A5D4A] leading-relaxed">
                {cur.card3Desc}
              </p>
            </div>

            {/* Carte 4 : Fiche Plante */}
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] hover:border-[#E8772E]/50 transition-colors shadow-xs">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-[#E8772E]/15 text-[#E8772E] flex items-center justify-center font-bold text-xs">
                  04
                </div>
                <h3 className="text-lg font-bold text-[#0F261E]">
                  {cur.card4Title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#4A5D4A] leading-relaxed">
                {cur.card4Desc}
              </p>
            </div>
          </div>

          {/* Note de repère */}
          <div className="mt-4 p-4 rounded-xl bg-white border border-[#E7DFD3] flex items-start gap-3 shadow-xs">
            <Compass className="w-5 h-5 text-[#E8772E] shrink-0 mt-0.5" />
            <p className="text-xs text-[#0F261E] leading-relaxed">
              {cur.themeNote}
            </p>
          </div>
        </section>

        {/* SECTION 2: LIRE UNE FICHE PLANTE SANS ALLER TROP VITE */}
        <section aria-labelledby="section-lire-fiche" className="scroll-mt-24 pt-10 border-t border-[#0F261E]/10">
          <div className="mb-6">
            <div className="text-[10px] font-black uppercase tracking-[0.25em] text-[#E8772E] mb-2 font-mono">
              {cur.sec2Badge}
            </div>
            <h2 id="section-lire-fiche" className="text-2xl sm:text-3xl font-black text-[#0F261E] tracking-tight">
              {cur.sec2Title}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#0F261E] leading-relaxed mb-6">
            {cur.sec2Intro}
          </p>

          {/* Exemple concret */}
          <div className="p-5 rounded-2xl bg-white border-l-4 border-[#E8772E] border-y border-r border-[#E7DFD3] mb-8 shadow-xs">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-[#E8772E] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#E8772E] mb-1">
                  {cur.exampleTitle}
                </h4>
                <p className="text-xs sm:text-sm text-[#0F261E] leading-relaxed">
                  {cur.exampleDesc}
                </p>
              </div>
            </div>
          </div>

          {/* Les 4 points d'exigence */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#E7DFD3] shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="text-xs text-[#0F261E]">{cur.rule1}</span>
            </div>
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#E7DFD3] shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="text-xs text-[#0F261E]">{cur.rule2}</span>
            </div>
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#E7DFD3] shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="text-xs text-[#0F261E]">{cur.rule3}</span>
            </div>
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#E7DFD3] shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="text-xs text-[#0F261E]">{cur.rule4}</span>
            </div>
          </div>
        </section>

        {/* SECTION 3: CE QUE SIGNIFIENT LES NIVEAUX DE PREUVE */}
        <section aria-labelledby="section-niveaux-preuve" className="scroll-mt-24 pt-10 border-t border-[#0F261E]/10">
          <div className="mb-6">
            <div className="text-[10px] font-black uppercase tracking-[0.25em] text-[#E8772E] mb-2 font-mono">
              {cur.sec3Badge}
            </div>
            <h2 id="section-niveaux-preuve" className="text-2xl sm:text-3xl font-black text-[#0F261E] tracking-tight">
              {cur.sec3Title}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#0F261E] leading-relaxed mb-8">
            {cur.sec3Intro}
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white border border-[#E7DFD3] shadow-xs space-y-2 hover:border-[#E8772E]/50 transition-colors">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#E8772E]" />
                <span className="text-xs font-bold text-[#0F261E]">{cur.proof1Title}</span>
              </div>
              <p className="text-xs text-[#4A5D4A] leading-relaxed">{cur.proof1Desc}</p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#E7DFD3] shadow-xs space-y-2 hover:border-emerald-500/50 transition-colors">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold text-[#0F261E]">{cur.proof2Title}</span>
              </div>
              <p className="text-xs text-[#4A5D4A] leading-relaxed">{cur.proof2Desc}</p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#E7DFD3] shadow-xs space-y-2 hover:border-blue-500/50 transition-colors">
              <div className="flex items-center gap-2">
                <Microscope className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold text-[#0F261E]">{cur.proof3Title}</span>
              </div>
              <p className="text-xs text-[#4A5D4A] leading-relaxed">{cur.proof3Desc}</p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#E7DFD3] shadow-xs space-y-2 hover:border-amber-500/50 transition-colors">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-amber-600" />
                <span className="text-xs font-bold text-[#0F261E]">{cur.proof4Title}</span>
              </div>
              <p className="text-xs text-[#4A5D4A] leading-relaxed">{cur.proof4Desc}</p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#E8772E]/50 bg-[#E8772E]/5 space-y-2 shadow-xs">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#E8772E]" />
                <span className="text-xs font-bold text-[#E8772E]">{cur.proof5Title}</span>
              </div>
              <p className="text-xs text-[#4A5D4A] leading-relaxed">{cur.proof5Desc}</p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#E7DFD3] shadow-xs space-y-2 hover:border-slate-400 transition-colors">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-slate-500" />
                <span className="text-xs font-bold text-[#0F261E]">{cur.proof6Title}</span>
              </div>
              <p className="text-xs text-[#4A5D4A] leading-relaxed">{cur.proof6Desc}</p>
            </div>
          </div>
        </section>

        {/* SECTION 4: POURQUOI L'INSULINE MÉRITE UN DOSSIER À PART */}
        <section aria-labelledby="section-insuline" className="scroll-mt-24 pt-10 border-t border-[#0F261E]/10">
          <div className="mb-6">
            <div className="text-[10px] font-black uppercase tracking-[0.25em] text-[#E8772E] mb-2 font-mono">
              {cur.sec4Badge}
            </div>
            <h2 id="section-insuline" className="text-2xl sm:text-3xl font-black text-[#0F261E] tracking-tight">
              {cur.sec4Title}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#0F261E] leading-relaxed mb-6">
            {cur.sec4Intro}
          </p>

          <div 
            onClick={() => onNavigate('metabolisme-insuline')}
            className="p-5 rounded-2xl bg-white border-2 border-[#E8772E] hover:border-[#EE8A48] flex items-center justify-between gap-4 cursor-pointer transition-all hover:-translate-y-0.5 shadow-sm group"
          >
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-[#E8772E] shrink-0 group-hover:scale-110 transition-transform" />
              <div>
                <div className="text-sm font-bold text-[#0F261E] group-hover:text-[#E8772E] transition-colors">
                  {cur.sec4CardTitle}
                </div>
                <div className="text-xs text-[#4A5D4A]">
                  {cur.sec4CardSubtitle}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-1 rounded-full bg-[#E8772E] text-[#1E2E25] text-xs font-mono uppercase tracking-wider font-bold">
                {cur.sec4CardBadge}
              </span>
              <ArrowRight className="w-4 h-4 text-[#E8772E]" />
            </div>
          </div>
        </section>

        {/* SECTION 5: COMMENT PARCOURIR L'ACADÉMIE */}
        <section aria-labelledby="section-parcourir" className="scroll-mt-24 pt-10 border-t border-[#0F261E]/10">
          <div className="mb-6">
            <div className="text-[10px] font-black uppercase tracking-[0.25em] text-[#E8772E] mb-2 font-mono">
              {cur.sec5Badge}
            </div>
            <h2 id="section-parcourir" className="text-2xl sm:text-3xl font-black text-[#0F261E] tracking-tight">
              {cur.sec5Title}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#0F261E] leading-relaxed mb-6">
            {cur.sec5Intro}
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <button
              onClick={() => onNavigate('4-architectures')}
              className="p-5 rounded-2xl bg-white border border-[#E7DFD3] hover:border-[#E8772E] text-left transition-all group cursor-pointer shadow-xs"
            >
              <div className="text-[10px] font-mono text-[#E8772E] uppercase tracking-wider mb-1">
                Pilier 01 · Fondement
              </div>
              <h3 className="text-base font-bold text-[#0F261E] group-hover:text-[#E8772E] transition-colors mb-2">
                {lang === 'fr' ? 'Les 4 Architectures →' : lang === 'de' ? 'Die 4 Architekturen →' : 'The 4 Architectures →'}
              </h3>
              <p className="text-xs text-[#4A5D4A]">
                {lang === 'fr' ? "Explorez le SRA, l'Axe HPA, le Fascia et le SEC." : lang === 'de' ? 'Erforschen Sie RAS, HPA, Faszie und ECS.' : 'Explore RAS, HPA Axis, Fascia, and ECS.'}
              </p>
            </button>

            <button
              onClick={() => onNavigate('terrain')}
              className="p-5 rounded-2xl bg-white border border-[#E7DFD3] hover:border-emerald-500 text-left transition-all group cursor-pointer shadow-xs"
            >
              <div className="text-[10px] font-mono text-emerald-600 uppercase tracking-wider mb-1">
                Pilier 02 · Grille Thématique
              </div>
              <h3 className="text-base font-bold text-[#0F261E] group-hover:text-emerald-600 transition-colors mb-2">
                {lang === 'fr' ? 'Les 7 Terrains →' : lang === 'de' ? 'Die 7 Terrains →' : 'The 7 Terrains →'}
              </h3>
              <p className="text-xs text-[#4A5D4A]">
                {lang === 'fr' ? 'Interactions fonctionnelles : digestion, énergie, élimination.' : lang === 'de' ? 'Funktionelle Interaktionen: Verdauung, Energie, Ausleitung.' : 'Functional interactions: digestion, energy, elimination.'}
              </p>
            </button>

            <button
              onClick={() => onNavigate('9-axes')}
              className="p-5 rounded-2xl bg-white border border-[#E7DFD3] hover:border-[#E8772E] text-left transition-all group cursor-pointer shadow-xs"
            >
              <div className="text-[10px] font-mono text-[#E8772E] uppercase tracking-wider mb-1">
                Pilier 03 · Version Historique
              </div>
              <h3 className="text-base font-bold text-[#0F261E] group-hover:text-[#E8772E] transition-colors mb-2">
                {lang === 'fr' ? 'Les 9 Axes historiques →' : lang === 'de' ? 'Die 9 Historischen Achsen →' : 'The 9 Historical Axes →'}
              </h3>
              <p className="text-xs text-[#4A5D4A]">
                {lang === 'fr' ? "La matrice opératoire d'origine et ses 9 processus." : lang === 'de' ? 'Die ursprüngliche Matrix mit 9 Prozessen.' : 'The original operational matrix and its 9 processes.'}
              </p>
            </button>

            <button
              onClick={() => onNavigate('charge-allostatique')}
              className="p-5 rounded-2xl bg-white border border-[#E7DFD3] hover:border-emerald-500 text-left transition-all group cursor-pointer shadow-xs"
            >
              <div className="text-[10px] font-mono text-emerald-600 uppercase tracking-wider mb-1">
                Pilier 04 · Neuro-Endocrinien
              </div>
              <h3 className="text-base font-bold text-[#0F261E] group-hover:text-emerald-600 transition-colors mb-2">
                {lang === 'fr' ? 'La Charge Allostatique →' : lang === 'de' ? 'Die Allostatische Last →' : 'The Allostatic Load →'}
              </h3>
              <p className="text-xs text-[#4A5D4A]">
                {lang === 'fr' ? "Le coût biologique du stress chronique et le délestage." : lang === 'de' ? 'Die biologischen Kosten chronischen Stresses.' : 'Biological wear and tear of chronic stress and relief.'}
              </p>
            </button>

            <button
              onClick={() => onNavigate('phytotherapie-reset')}
              className="p-5 rounded-2xl bg-white border border-[#E7DFD3] hover:border-[#E8772E] text-left transition-all group cursor-pointer shadow-xs"
            >
              <div className="text-[10px] font-mono text-[#E8772E] uppercase tracking-wider mb-1">
                Pilier 05 · Démarche Pivot
              </div>
              <h3 className="text-base font-bold text-[#0F261E] group-hover:text-[#E8772E] transition-colors mb-2">
                {lang === 'fr' ? 'Le Reset Homéostasique →' : lang === 'de' ? 'Der Homöostatische Reset →' : 'The Homeostatic Reset →'}
              </h3>
              <p className="text-xs text-[#4A5D4A]">
                {lang === 'fr' ? 'La phytothérapie intégrale en action et ses protocoles.' : lang === 'de' ? 'Ganzheitliche Phytotherapie in Aktion.' : 'Full-spectrum phytotherapy in action and protocols.'}
              </p>
            </button>

            <button
              onClick={() => onNavigate('metabolisme-insuline')}
              className="p-5 rounded-2xl bg-white border-2 border-[#E8772E] hover:border-[#EE8A48] text-left transition-all group cursor-pointer shadow-xs"
            >
              <div className="text-[10px] font-mono text-[#E8772E] uppercase tracking-wider mb-1 font-bold">
                Pilier 06 · {lang === 'fr' ? 'Nouveau Dossier' : lang === 'de' ? 'Neues Dossier' : 'New Dossier'}
              </div>
              <h3 className="text-base font-bold text-[#0F261E] group-hover:text-[#E8772E] transition-colors mb-2">
                {lang === 'fr' ? 'Métabolisme & Insuline →' : lang === 'de' ? 'Stoffwechsel & Insulin →' : 'Metabolism & Insulin →'}
              </h3>
              <p className="text-xs text-[#4A5D4A]">
                {lang === 'fr' ? "L'insuline comme chef d'orchestre anabolique et mitochondrial." : lang === 'de' ? 'Insulin als Dirigent des Energiestoffwechsels.' : 'Insulin as anabolic conductor and mitochondrial flexibility.'}
              </p>
            </button>
          </div>
        </section>

        {/* CHARTE DE RECHERCHE BLOOM */}
        <section id="charte-recherche-bloom" aria-labelledby="section-charte" className="scroll-mt-24 p-6 sm:p-8 rounded-3xl bg-[#0F261E] text-white border border-[#C8AB8A]/40 shadow-sm space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#C8AB8A] text-[10px] font-black uppercase tracking-widest">
            <FileCheck className="w-3.5 h-3.5" />
            <span>{cur.charteBadge}</span>
          </div>
          <h2 id="section-charte" className="text-xl sm:text-2xl font-black tracking-tight text-white">
            {cur.charteTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#FAF7F2]/85 leading-relaxed">
            {cur.charteIntro}
          </p>
          <ul className="space-y-2.5 text-xs sm:text-sm text-[#FAF7F2]/85 leading-relaxed">
            {cur.charteRules.map((rule: string, idx: number) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#C8AB8A] shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* SECTION 6: CE QUE CE MODÈLE NE PERMET PAS */}
        <section aria-labelledby="section-limites" className="scroll-mt-24 p-6 sm:p-8 rounded-3xl bg-white border border-red-200 relative overflow-hidden shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 mt-1">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="space-y-3">
              <h2 id="section-limites" className="text-xl sm:text-2xl font-black text-[#0F261E] tracking-tight">
                {cur.sec6Title}
              </h2>
              <p className="text-xs sm:text-sm text-[#4A5D4A] leading-relaxed">
                {cur.sec6Desc}
              </p>
            </div>
          </div>
        </section>

        {/* CLOSING & CALL TO ACTION */}
        <div className="text-center pt-8 border-t border-[#0F261E]/10 space-y-6">
          <p className="text-sm sm:text-base text-[#0F261E] font-medium max-w-2xl mx-auto leading-relaxed">
            {cur.footerQuote}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('4-architectures')}
              className="px-6 py-3.5 rounded-2xl bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-orange-900/20"
            >
              <span>{cur.btnExploreCourses}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('herbier')}
              className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-[#0F261E] text-xs font-bold border border-[#E7DFD3] hover:border-[#E8772E] transition-all flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <BookOpen className="w-4 h-4 text-[#E8772E]" />
              <span>{cur.btnDiscoverHerbarium}</span>
            </button>
          </div>
        </div>

      </main>

      {/* FOOTER ACADÉMIE */}
      <footer className="border-t border-[#0F261E]/10 py-12 text-center text-xs mt-20 max-w-2xl mx-auto space-y-3 px-4">
        <div className="text-base text-[#0F261E] font-bold tracking-wide">Bloom by BotaniK</div>
        <p className="text-xs text-[#16382C] leading-relaxed font-medium">
          {lang === 'fr' 
            ? 'Transmission pédagogique du vivant • Phytothérapie de haute précision'
            : lang === 'de'
            ? 'Pädagogische Wissensvermittlung • Hochpräzise Phytotherapie'
            : 'Educational transmission • High-precision phytotherapy'}
        </p>
        <p className="text-[11px] text-[#4A5D4A] leading-relaxed">
          {lang === 'fr'
            ? 'Bloom Académie est une ressource éducative. Elle ne constitue ni un diagnostic, ni un dispositif médical.'
            : lang === 'de'
            ? 'Bloom Academy ist eine Bildungsressource. Sie stellt weder eine Diagnose noch ein Medizinprodukt dar.'
            : 'Bloom Academy is an educational resource. It constitutes neither a clinical diagnosis nor a medical device.'}
        </p>
      </footer>
    </div>
  );
}
