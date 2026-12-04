
import { CHRISTMAS_OFFER, getBloomLabSoloPrice } from './config/christmasOffer';

export type Language = 'fr' | 'en' | 'de';

const SOLO_PRICE_LABEL = `${getBloomLabSoloPrice()} €`;
const SOLO_SAVING_AMOUNT = Math.max(0, CHRISTMAS_OFFER.regularPrice - getBloomLabSoloPrice());

export const translations = {
  fr: {
    seo: {
      home: {
        title: "BloomLab® : L'Extracteur Botanique de Précision | Bloom by BotaniK",
        description: "Découvrez l'extracteur botanique BloomLab® : cuve inox 304 inerte, thermorégulation de précision et agitation vortex pour réussir macérâts, huiles infusées et extraits purs.",
        h1: "BloomLab® : L'Extracteur botanique de précision pour maîtriser vos préparations maison",
        intro: "Libérez le totum des principes actifs végétaux. BloomLab® est l'extracteur botanique de précision pour réussir vos préparations maison et extraire le totum en préservant le vivant.",
      },
      machine: {
        title: "BloomLab® | L'Art de l'Extraction Botanique : Libérer le Potentiel de Vos Plantes",
        description: "Alliance unique de science moderne et d'herboristerie. Maîtrisez l'extraction séquentielle A/B, libérez le Totum végétal et soutenez l'équilibre de votre terrain.",
        h1: "L'art de l'extraction botanique : libérer le potentiel de vos plantes",
        intro: "Bienvenue dans l'ère de la santé du terrain. Bloom by BotaniK apporte la rigueur de l'extraction botanique de précision pour vos préparations maison et un rééquilibrage profond.",
      },
      extraction: {
        title: "Extraction Botanique : Guide Complet des Méthodes, Solvants et Paramètres | Bloom",
        description: "Infusion, décoction, macération, extraction séquentielle A/B : comparez les méthodes, choisissez le bon solvant et maîtrisez température et agitation pour libérer le Totum végétal.",
        h1: "Extraction botanique : guide complet des méthodes, solvants et paramètres",
        intro: "Infusion, décoction, macération, extraction séquentielle : comparez les méthodes, choisissez le bon solvant et maîtrisez température et agitation pour libérer le Totum végétal.",
      },
      infusion: {
        title: "Infusion botanique maison : méthode et BloomLab | Bloom by BotaniK",
        description: "Découvrez l’infusion botanique de précision avec BloomLab : plantes sélectionnées, recettes guidées, huiles infusées et préparations maison.",
        h1: "Infusion botanique maison : de la plante à la préparation",
        intro: "L’infusion botanique ne se limite pas à verser de l’eau chaude sur une plante. Elle repose sur un équilibre entre la plante choisie, le solvant utilisé, la température, la durée et le mouvement du mélange.",
      },
      infuseur: {
        title: "Infuseur Botanique BloomLab® | Machine d'infusion de plantes",
        description: "BloomLab® : l'infuseur botanique de précision pour réaliser vos infusions arômatiques et extraire le totum végétal à basse température.",
        h1: "BloomLab : Infuseur Basse Température et Extracteur de Précision",
        intro: "Réalisez vos propres préparations botaniques et infusions aux plantes. Notre technologie d'extraction du totum végétal respecte les équilibres délicats de la santé du terrain.",
      },
      pillar: {
        title: "Guide Expert : Extracteur Botanique, Totum et Autonomie Botanique",
        description: "Tout savoir sur l'infuseur botanique BloomLab®. Comparatif extracteurs, macération et activation thermique douce des résines et aromates pour une pratique botanique maîtrisée.",
        h1: "Le Guide de l'Extraction Botanique de Précision et du Totum",
        intro: "L'autonomie botanique commence par la connaissance. Découvrez comment l'extraction du totum végétal enrichit votre pratique quotidienne.",
      },
      herbarium: {
        title: "Herbier Systémique : Guide des Plantes et Biodisponibilité | BloomLab",
        description: "Explorez l'Herbier Bloom : soutien de l'homéostasie, biodisponibilité du totum et protocoles d'extraction du totum végétal pour chaque système.",
        h1: "L'Herbier Systémique : L'Intelligence Végétale au Service du Terrain",
        intro: "Une place pour chaque plante et chaque plante à sa place. L'approche terrain s'appuie sur une compréhension profonde de la biodisponibilité pour un soutien durable.",
      },
      shop: {
        title: "Boutique BloomLab : Extracteur Botanique & Machine d'infusion de plantes",
        description: "Équipez-vous de l'extracteur botanique de précision BloomLab® pour vos préparations végétales maison. Retrouvez aussi le Duo Argiles minérales.",
        h1: "La Boutique BloomLab : Ingénierie Botanique et Autonomie",
        intro: "Nos équipes vous accompagnent dans votre projet de préparations sur mesure. Du BloomLab® aux infusions aromatiques, gagnez en autonomie botanique.",
      },
      blog: {
        title: "Journal Botanique : Savoirs et Transmissions | Bloom by BotaniK",
        description: "Dossiers sur l'extraction botanique maison, la cosmétique naturelle et les soins DIY. Une approche documentée pour comprendre le vivant.",
        h1: "Le Journal Botanique : Savoirs et Transmissions",
        intro: "Approfondissez vos connaissances avec nos guides thématiques, études de cas et actualités sur le monde végétal et l'autonomie botanique.",
      },
      how_it_works: {
        title: "Infusion Botanique Maison : Comment ça marche ? | BloomLab®",
        description: "Guide complet sur le fonctionnement de l'infusion botanique de précision. Maîtrisez la température et le temps d'extraction pour vos préparations naturelles.",
        h1: "Comment utiliser votre Infuseur Botanique ?",
        intro: "Maîtrisez la BloomLab en quelques étapes simples. De l'activation thermique douce des résines et aromates à l'émulsion, découvrez comment transformer vos plantes en préparations botaniques d'exception.",
      },
      manifesto: {
        title: "Notre Vision | Bloom by BotaniK : Plantes et Extraction",
        description: "Découvrez la vision de Bloom by BotaniK : relier les plantes, les préparations botaniques et l’extraction maîtrisée grâce à des méthodes claires.",
        h1: "Bloom by BotaniK : Une Vision du Vivant",
        intro: "Votre corps n'est pas cassé. Il est verrouillé. Découvrez notre manifeste pour une autonomie de soin retrouvée grâce à l'alliance de la nature et de l'ingénierie.",
      },
      reset: {
        title: "Reset Bloom : Rituels de Terrain | Phytothérapie de Précision",
        description: "Parcours de rituels et d'hygiène de vie non médical. L'alliance des argiles, plantes et pratiques botaniques pour un terrain équilibré.",
        h1: "Le Reset Bloom : Retrouver son Équilibre",
        intro: "Un parcours holistique alliant respiration, mouvement et nutrition botanique pour libérer votre pharmacie intérieure et restaurer votre homéostasie.",
      },
      recettes: {
        title: "Recettes Botaniques : Soins et Remèdes DIY | BloomLab®",
        description: "Recettes de soins naturels maison : huiles infusées, baumes, sérums et préparations culinaires. Guide pas à pas avec BloomLab.",
        h1: "Les Recettes Bloom : Créations Botaniques Maison",
        intro: "Faites fleurir toutes vos envies de bien-être végétal. Explorez nos recettes testées et approuvées pour créer vos propres rituels de soin et de gastronomie botanique.",
      },
      faq: {
        title: "Questions Fréquentes | Infusion et Extraction Botanique",
        description: "Réponses à vos questions sur BloomLab, les plantes et l'herboristerie moderne. Précautions, conservation et conseils d'experts.",
        h1: "Vos Questions, Nos Réponses Botaniques",
        intro: "Nous répondons ici aux questions réellement posées par notre communauté pour vous guider dans votre pratique de l'extraction de précision.",
      },
      infusion_precision: {
        title: "Méthode d'Infusion Botanique de Précision | BloomLab®",
        description: "Apprenez à maîtriser les paramètres d'infusion : temps, température et agitation pour des remèdes de plantes médicinales maîtrisés.",
        h1: "L'Infusion de Précision : Maîtriser le Temps et la Température",
        intro: "L'infusion n'est pas une approximation. Découvrez comment la science de la précision thermique transforme une simple tisane en un extrait botanique puissant.",
      },
      totum_definition: {
        title: "Le Totum Végétal : Définition et Bienfaits en Phytothérapie",
        description: "Qu'est-ce que le Totum d'une plante ? Comprendre la synergie moléculaire et pourquoi l'extraction intégrale est supérieure aux actifs isolés.",
        h1: "Le Totum Végétal : L'Intelligence Collective de la Plante",
        intro: "Découvrez pourquoi l'intégralité des molécules d'une plante (le Totum) est plus efficace que la somme de ses parties pour votre santé et votre microbiome.",
      },
      solvants_extraction: {
        title: "Solvants d'Extraction : Eau, Huile, Glycérine & Alcool | Guide Pratique",
        description: "Comment choisir le bon solvant pour vos plantes ? Guide sur les préparations aqueuses, huileuses et glycérinées sur BloomLab®, ainsi que les teintures alcooliques en herboristerie.",
        h1: "Eau, Huile ou Glycérine : Choisir le Bon Vecteur d'Actifs",
        intro: "Chaque molécule végétale a son affinité. Apprenez à choisir le solvant idéal pour extraire les principes actifs dont votre terrain a besoin.",
      },
      infusion_guide: {
        title: "Préparations & Infusions Botaniques Maison : Guide Pratique",
        summary: "Bienvenue dans l'ère de la botanique de précision. Chez Bloom by BotaniK, nous croyons que votre corps n'est pas cassé, il est simplement verrouillé. L'infusion botanique devient un véritable outil d'autonomie botanique au quotidien. Grâce au BloomLab®, extracteur botanique de précision en France, vous accédez au Totum des plantes sélectionnées. Notre technologie d'extraction à température maîtrisée préserve l'intégrité biochimique de chaque feuille, racine ou fleur.",
        faq_title: "Questions fréquentes sur l'infusion botanique",
        faq: [
          {
            q: "Quelle est la différence entre une tisane classique et une infusion botanique BloomLab ?",
            a: "Contrairement à une tisane qui ébouillante les actifs, l'infusion botanique BloomLab® utilise une thermorégulation contrôlée pour extraire le totum végétal sans le dénaturer. C'est l'outil indispensable pour un rééquilibrage de terrain profond."
          },
          {
            q: "Comment l'extraction basse température favorise-t-elle l'homéostasie ?",
            a: "La précision thermique préserve les arômes et composés fragiles. L'extraction basse température respecte la richesse naturelle des plantes dans vos préparations botaniques."
          },
          {
            q: "Peut-on réaliser tous types de préparations avec l'extracteur botanique BloomLab ?",
            a: "BloomLab® vous offre toutes les clés pour réaliser vos propres préparations botaniques : huiles, macérâts, et baumes. Développez votre autonomie avec une précision inspirée du laboratoire."
          },
          {
            q: "Pourquoi le Totum est-il plus efficace pour le microbiome ?",
            a: "Le Totum végétal capture l'intégralité du spectre moléculaire. Cette synergie naturelle est mieux reconnue par le terrain et participe au maintien de l'équilibre physiologique."
          },
          {
            q: "Quelles sont les températures de précision pour une extraction optimale ?",
            a: "Nos protocoles recommandent une dilution précise : 60° pour les résines (ex: Boswellia), 55° pour les racines, et 45° pour les fleurs tendres afin d'assurer une préservation optimale."
          }
        ]
      },
      oil: {
        title: "Huiles Infusées & Macérâts : Guide d'Extraction Liposoluble | BloomLab",
        description: "Apprenez à créer des huiles infusées et macérâts de qualité laboratoire. Extraction basse température des actifs liposolubles pour soins et préparations botaniques.",
        h1: "L'Art de l'Huile Infusée et du Macérât Botanique",
        intro: "Capturez l'or végétal. L'extraction lipidique de précision permet de libérer les molécules que l'eau ne peut atteindre, pour un soin profond de la peau et du terrain.",
      },
      adaptogens: {
        title: "Plantes Adaptogènes : Résilience et Équilibre Systémique | Bloom",
        description: "Guide expert sur les plantes adaptogènes : Ashwagandha, Rhodiola, Ginseng. Comment extraire leur totum pour soutenir l'homéostasie face au stress.",
        h1: "Les Plantes Adaptogènes : Autonomie et Résilience",
        intro: "Donnez à votre corps les outils pour s'adapter. Découvrez comment l'extraction de précision des plantes adaptogènes déverrouille votre potentiel de vitalité.",
      },
      keywords: "infuseur botanique, extracteur botanique, BloomLab, extraction botanique de précision, préparations botaniques, phytothérapie, plantes médicinales, extraction basse température, extraction du totum, macération, infusion, activation thermique douce des résines et aromates, émulsion, huiles végétales, sérums, baumes, soins naturels, travail du terrain, microbiome, précision thermique, Bloom by BotaniK",
      alt: {
        bloomlab: "La BloomLab, extracteur botanique réalisant une macération huileuse à basse température pour extraire le totum végétal",
        extracteur: "L'extracteur botanique BloomLab - Appareil de phytothérapie maison pour infusion et macération de précision en France",
        herbs: "Plantes médicinales pour infusion botanique et extraction du totum - Guide d'herboristerie moderne Bloom by BotaniK",
        lab: "Laboratoire botanique Bloom - Recherche en médecine des systèmes, protocoles systémiques et extraction de précision",
        reset_hero: "Protocoles Systémiques Bloom by BotaniK - Protocole de phytothérapie pour soutenir l'équilibre du terrain biologique",
        phase0: "Phase 0 : Reset Émonctoires - Extraction botanique et tisanes pour l'autonomie botanique",
        phase1: "Phase 1 : Reset Terrain Hépatique - Remèdes naturels de plantes médicinales extraits à basse température",
        phase2: "Phase 2 : Pureté Sanguine - Infuseur botanique BloomLab pour extraction du totum apaisant et protecteur",
        phase3: "Phase 3 : Reset Immunitaire - Remèdes de grand mère et expertise en extraction botanique de précision",
      }
    },
    nav: {
      accueil: "ACCUEIL",
      pourquoi_bloom: "POURQUOI BLOOM",
      pourquoi_bloom_sub: {
        manifeste: "Le Manifeste",
        audit: "Je commence / Diagnostic"
      },
      methode_ab: "LA MÉTHODE A/B",
      methode_ab_sub: {
        extraction: "Extraction de précision",
        bloomlab: "L'Extracteur BloomLab®",
        guide_methodes: "Guide de l'extraction botanique",
        totum: "Le Totum Végétal"
      },
      votre_pratique: "VOTRE PRATIQUE",
      votre_pratique_sub: {
        culinaire: "Atelier Culinaire",
        cosmetique: "Cosmétique Botanique",
        systemique: "Protocoles Systémiques",
        herbier: "L'Herbier"
      },
      transmission: "TRANSMISSION",
      transmission_sub: {
        bibliotheque: "Bibliothèque Scientifique",
        faq: "Questions Fréquentes",
        contact: "Nous Contacter"
      },
      decouvrir: "DÉCOUVRIR",
      decouvrir_sub: {
        how_it_works: "BloomLab : comment ça marche ?",
        herbier: "L'Herbier",
        recettes: "10 recettes gratuites"
      },
      apprendre: "APPRENDRE",
      apprendre_sub: {
        preparations: "Préparations avancées",
        cosmetiques: "Recettes cosmétiques",
        bibliotheque: "Bibliothèque de protocoles"
      },
      boutique_nav: "BOUTIQUE",
      boutique_sub: {
        bloomlab: "L'extracteur BloomLab",
        kits: "Kits de plantes",
        abonnement: "Abonnements numériques"
      },
      abonnement: "Abonnements numériques",
      marque: "LA MARQUE",
      marque_sub: {
        manifeste: "Notre manifeste",
        contact: "Contact"
      },
      compte: "MON COMPTE",
      compte_sub: {
        espace: "Espace membre"
      },
      guide: "Guide",
      herbarium: "L'Herbier",
      blog: "Journal Botanique",
      chat: "Alma Chat",
      shop: "Boutique",
      account: "Compte",
      manifesto: "Le Manifeste",
      culinary: "Atelier Culinaire",
      cosmetics: "Cosmétique",
      reset: "Protocoles Systémiques",
      universes: "Les 3 Univers",
      cart: "Panier"
    },
    home2026: {
      hero: {
        h1: "Créez vos soins botaniques maison avec la précision d'un laboratoire. Sans chimie, sans dépendance, sans compromis.",
        subtitle: "La BloomLab est conçue pour structurer la préparation de vos plantes à domicile en quelques heures : huiles infusées, sérums et préparations aqueuses ou glycérinées.",
        cta_primary: "Je découvre la BloomLab",
        cta_secondary: "Voir les offres"
      },
      problem: {
        title: "Vous perdez une grande partie des bienfaits de vos plantes avec les méthodes traditionnelles.",
        content: "L'infusion classique, le bain-marie ou la macération artisanale ne permettent pas de capturer l'intégralité des principes actifs. Une température mal maîtrisée détruit les molécules fragiles, tandis qu'un temps trop court laisse les bienfaits prisonniers des fibres végétales. Résultat : vous gaspillez vos plantes et vos efforts.",
        cta: "Découvrir la solution"
      },
      solution: {
        title: "La BloomLab : l'extraction de précision à la maison.",
        content: "Grâce à un contrôle millimétré du temps, de la température et de l'agitation, la BloomLab libère l'intégralité des actifs de vos plantes. Sa cuve en inox 304, ses programmes guidés et son nettoyage simplifié en font l'outil indispensable de votre autonomie sanitaire.",
        cta: "Comment ça marche ?"
      },
      universes: {
        title: "Une machine, trois univers de soin.",
        culinaire: {
          title: "Culinaire",
          desc: "Huiles infusées, beurres aromatiques, élixirs gastronomiques sans amertume.",
          cta: "Voir les recettes culinaires"
        },
        cosmetique: {
          title: "Cosmétique",
          desc: "Sérums visage, huiles capillaires, baumes régénérants 100 % purs.",
          cta: "Découvrir les soins cosmétiques"
        },
        phytotherapie: {
          title: "Phytothérapie",
          desc: "Macérats huileux, macérats glycérinés et infusions concentrées.",
          cta: "Explorer les protocoles"
        }
      },
      comparison: {
        title: "BloomLab vs Bain-Marie : la différence est flagrante.",
        headers: ["Critère", "Bain-Marie", "BloomLab"],
        rows: [
          ["Contrôle thermique", "Incertain (variations fréquentes)", "Régulé (spécification fabricant)"],
          ["Rendement des actifs", "Variable selon la plante", "Extraction optimisée par conception"],
          ["Temps de préparation", "Plusieurs semaines", "Quelques heures"],
          ["Nettoyage", "Fastidieux", "Rapide"],
          ["Sécurité", "Vapeurs, risque de brûlure", "Circuit fermé"]
        ]
      },
      testimonials: {
        title: "Avis clients vérifiés sur Amazon.fr",
        list: []
      },
      offers: {
        title: "Choisissez votre configuration.",
        solo: {
          title: "BloomLab Solo",
          price: SOLO_PRICE_LABEL,
          tag: "L'essentiel",
          desc: "Machine BloomLab® Inox 304 + Panier filtrant micrométrique + Guide digital 100 recettes",
          cta: "Ajouter au panier"
        },
        signature: {
          title: "Pack Signature",
          price: "269 €",
          tag: "Le plus populaire",
          desc: "Machine BloomLab® + Kit apothicaire + L'Herbier Complet + Duo Argiles + 3 mois Premium Académie",
          cta: "Commander le Pack"
        },
        mention: "Paiement en 3x sans frais. Expédition sous 24/48h."
      },
      guarantee_faq: {
        title: "Rétractation légale 14 j + essai commercial 30 jours.",
        guarantee: "Droit légal de rétractation 14 j et fenêtre d'essai commerciale 30 jours (conditions sur Livraison & Retours).",
        faq: [
          {
            q: "Est-ce compliqué à utiliser ?",
            a: "Pas du tout. La BloomLab dispose de programmes pré-enregistrés. Il vous suffit de choisir votre préparation, d'ajouter vos ingrédients et de laisser la machine travailler pour vous."
          },
          {
            q: "Que puis-je créer avec BloomLab ?",
            a: "Huiles de soin, sérums, beurres aromatiques, macérats aqueux ou glycérinés et teintures mères (programme Tincture avec alcool fort anhydre ≥ 75 % vol. sans ajout d'eau selon le manuel et en pièce ventilée, ou bocal hermétique hors appareil pour dilutions hydroalcooliques)."
          },
          {
            q: "Pourquoi c'est mieux qu'un bain-marie ?",
            a: "Le bain-marie ne permet pas une température stable, ce qui dégrade souvent les principes actifs. BloomLab offre une régulation stable et un gain de temps considérable."
          }
        ]
      },
      newsletter: {
        title: "Recevez 10 recettes gratuites pour débuter.",
        desc: "Conseil d'expert, recette de saison, témoignage client chaque mardi.",
        cta: "M'inscrire gratuitement"
      }
    },
    universes: {
      title: "Une Seule Machine. Trois Univers de Pratique Botanique au Quotidien.",
      subtitle_part1: "La BloomLab est l'alternative concrète que vous attendiez : une machine qui transforme vos plantes en soins actifs, sans chimie, sans déchets, sans dépendance. En 2026, il ne s'agit plus seulement de consommer, mais de (re)devenir acteur de sa santé. Et ça commence par la bonne extraction.",
      subtitle_part2: "🔬 L'Extraction Précise, Clé de l'Efficacité\nAvec les méthodes traditionnelles (infusion libre, bain-marie, macération non régulée), une grande partie des principes actifs reste prisonnière des fibres végétales ou se dégrade à la chaleur.\n\nLa BloomLab change la donne. Grâce au contrôle millimétré de la température, du temps et de l'agitation, elle libère le totum végétal – l'intégralité du spectre d'action de la plante, en préservant les composés thermo-sensibles.",
      tabs: { culinaire: "Culinaire", cosmetique: "Cosmétique", phytotherapie: "Phytothérapie" },
      descriptions: {
        culinaire: "1. La Santé Digestive : Les plantes amères (gentiane, artichaut) sont des alliées précieuses. Avec l'extraction de précision, vous récupérez toute leur puissance amère et cholagogue.",
        cosmetique: "2. La Beauté Naturelle : Les huiles de soin (calendula, arnica) infusées à basse température préservent leurs propriétés émollientes et régénérantes. Sans conservateurs.",
        phytotherapie: "3. Le Bien-Être Global : Les plantes dépuratives (pissenlit, bardane) extraites selon le protocole optimal soutiennent votre vitalité sans agresser votre corps."
      },
    },
    footer: {
      description: "L'ingénierie de la résilience biologique par l'extraction botanique de précision.",
      legal: "Mentions Légales",
      privacy: "Confidentialité",
      cookies: "Cookies",
      cgv: "CGV"
    },
    common: {
      discover: "Découvrir",
      add_to_cart: "Ajouter au panier",
      loading: "Chargement...",
      back: "Retour",
      start_now: "Démarrer maintenant",
      details: "Détails",
      see_more: "En savoir plus"
    },
    home: {
      hero: {
        intro: "Introduction",
        onboarding: "Onboarding",
        title: "L’Expertise de l’Infusion et de l’Extraction Botanique", 
        description: "Bienvenue dans l'ère de la botanique de précision. Bloom by BotaniK est la référence de l'infusion et de l'extraction botanique à domicile, alliant sagesses anciennes et technologie moderne pour votre autonomie botanique.",
      },
      extractionGuide: {
        badge: "Méthode A/B — Autonomie Botanique",
        title: "Infuseur Botanique & Préparations de Plantes :",
        subtitle: "Le Guide Expert du Totum",
        description: "Maîtrisez les solvants, les températures précises et les protocoles d'infusion botanique pour révéler la puissance du Totum végétal chez vous avec l'extracteur BloomLab®.",
        cta_read: "Lire le guide complet",
        cta_buy: "Acheter BloomLab",
        cta_discover: "Découvrir la BloomLab"
      },
      understandingInfusion: {
        sidebar_label: "I. Infuseur Botanique Maison",
        h2: "Extraction Botanique de Précision à la Maison : Comment ça marche ?",
        intro: "Un extracteur botanique maison comme BloomLab® permet de travailler avec de l'eau filtrée, des huiles végétales vierges, du beurre, de la glycérine végétale ou de l'alcool fort anhydre (programme Tincture ≥ 75 % vol. sans eau selon les consignes du manuel ; les dilutions hydroalcooliques se font en bocal hors appareil). Maîtrisez l'infusion, la décoction, la teinture et la macération avec réglage de température et de durée.",
        cards: [
          {
            title: "Infusion",
            text: "La plante est mise en contact avec un liquide chaud pendant un temps défini. Cette méthode convient généralement aux feuilles, fleurs et parties délicates."
          },
          {
            title: "Décoction",
            text: "La plante est maintenue dans un liquide chaud afin de travailler des parties plus denses, comme certaines racines, écorces ou graines."
          },
          {
            title: "Macération",
            text: "La plante reste en contact avec un solvant pendant une durée plus longue. Le solvant peut être aqueux, huileux ou glycériné selon la préparation."
          },
          {
            title: "Extraction contrôlée",
            text: "Le temps, la température et l'agitation sont réglés pour rendre la préparation plus régulière et reproductible, selon la plante et le solvant choisi."
          }
        ],
        bloomlab_h2: "BloomLab : L'Extracteur Botanique de Précision",
        bloomlab_text: "BloomLab® vous offre toutes les clés pour réaliser vos propres préparations et soins botaniques naturels avec notre technologie d'extraction de précision.",
        cta: "Découvrir BloomLab",
        safety_note: "Les préparations botaniques sont à utiliser selon la recette concernée. Les contenus Bloom sont pédagogiques et ne remplacent pas un avis médical."
      },
      manifesto: {
        h2: "Autonomie Botanique et Précision",
        text: "Nos équipes vous accompagnent dans votre projet de soins sur mesure. Une place pour chaque plante et chaque plante à sa place."
      },
      cards: {
        welcome: {
          title: "Un savoir ancestral, encore incomplet hier",
          description: "Infuser à l'eau chaude, macérer dans l'huile ou la glycérine : nos anciens savaient déjà que chaque solvant révèle des molécules différentes. Ce qui manquait, c'était la constance — reproduire le même résultat, plante après plante."
        },
        what_we_do: {
          title: "Ce que la précision moderne apporte",
          description: "Nous unissons ce savoir ancestral à la machine BloomLab, qui calibre solvant, température et durée selon la structure de chaque plante — pour révéler fidèlement son Totum, sans approximation."
        },
        in_app: {
          title: "Dans cette application",
          description: "Explorez l'Herbier systémique, accédez à vos protocoles de Reset, maîtrisez l'art de l'infusion via nos ateliers et apprenez à lire votre propre terrain biologique avec l'aide d'ALMA."
        },
        start: {
          title: "Une place pour chaque plante",
          description: "Évoluez à votre rythme à travers nos 4 niveaux d'expertise : Découverte, Initiation, Maîtrise et Expertise. BloomLab® vous accompagne de vos premières infusions à la formulation systémique avancée.",
          cta: "Voir BloomLab"
        }
      },
      science: {
        badge: "Philosophie",
        title: "La science du Totum",
        description: "La plante est une intelligence vivante que l'on ne peut réduire à une seule molécule isolée. Notre approche repose sur le respect de cette complexité biologique.",
        q1: {
          title: "Qu'est-ce que le Totum ?",
          subtitle: "L'INTÉGRALITÉ DU VIVANT",
          description: "Le Totum est l'ensemble des principes actifs d'une plante. Contrairement à l'approche industrielle qui isole une molécule, le Totum préserve la synergie naturelle où chaque composé module et soutient l'action des autres."
        },
        q2: {
          title: "Pourquoi cette approche ?",
          subtitle: "RÉPONSE BIOLOGIQUE",
          description: "Le corps reconnaît mieux les structures complexes du Totum. Cette \"langue\" biologique permet une assimilation optimale et réduit les effets secondaires souvent liés aux actifs isolés et sur-concentrés."
        },
        q3: {
          title: "Notre lecture du corps",
          subtitle: "SYSTÈMES INTERCONNECTÉS",
          description: "Nous ne traitons pas des symptômes isolés. Stress, immunité, inflammation et microbiote forment un terrain unique. Bloom s'attache à restaurer la régulation globale de ces systèmes interconnectés."
        },
        q4: {
          title: "Le sens de l'extraction",
          subtitle: "RÉVÉLER LA PUISSANCE",
          description: "L'extraction est l'art de révéler les différentes familles de composés d'une plante. BloomLab permet de maîtriser ce processus pour capturer l'essence pure du Totum adaptée à votre terrain spécifique."
        }
      },
      alternative: {
        title: "Une autre voie",
        quote: "\"L'Ingénierie au service du vivant.\"",
        q1: {
          title: "Pourquoi une autre voie ?",
          description: "Face à la fragmentation des routines modernes qui s'épuisent à masquer les signaux, nous proposons de revenir à la source : la régulation des systèmes biologiques profonds."
        },
        q2: {
          title: "L'autonomie botanique",
          description: "L'autonomie n'est pas l'isolement, c'est la maîtrise par la connaissance. Comprendre son rythme biologique et maîtriser ses propres préparations est un véritable acte de liberté."
        },
        q3: {
          title: "La différence Bloom",
          description: "Nous ne cherchons pas l'accumulation d'actifs, mais la cohérence du geste. Chaque protocole Bloom est une éducation au vivant, alliant rigueur scientifique et respect botanique."
        },
        q4: {
          title: "Une vision profonde",
          description: "Le soin quotidien est un dialogue. Nous vous apprenons à lire les messages de votre peau, de votre énergie et de vos rythmes pour y répondre avec justesse."
        }
      },
      way: {
        badge: "Orientation",
        title: "Trouver votre voie",
        description: "Chaque parcours commence par une intention. Identifiez le point d'entrée qui résonne avec votre besoin actuel.",
        discover: {
          title: "Découvrir la marque",
          description: "Plongez dans l'univers Bloom, notre histoire et notre vision du Totum à travers nos dossiers thématiques et notre manifeste.",
          cta: "Manifeste"
        },
        solution: {
          title: "Cosmétique & Soins Maison",
          description: "Créez vos propres sérums et cosmétiques naturels avec l'extracteur botanique BloomLab®. Accédez à notre boutique d'outils de précision.",
          cta: "La Boutique"
        },
        reset: {
          title: "Reset Systémique",
          description: "Prêt pour une transformation profonde ? Entrez dans le protocole de Reset pour rééquilibrer vos systèmes de régulation.",
          cta: "Le Reset"
        },
        more: {
          title: "Aller plus loin",
          description: "Explorez l'Herbier systémique pour approfondir votre connaissance des plantes ou participez à nos ateliers experts.",
          cta: "L'Herbier"
        }
      },
      featured: {
        badge: "Protocole Signature",
        title: "Le Protocoles Systémiques",
        description: "Un voyage de 21 jours pour réinitialiser vos mécanismes naturels. La puissance du Totum à portée de main.",
        cta: "Découvrir le Protocole",
        items: {
          respiration: { title: "Respiration", subtitle: "Nerf Vague & thymus", detail: "Système Nerveux Autonome" },
          movement: { title: "Mouvement", subtitle: "Lymphe et Fascia", detail: "Système Lymphatique" },
          sleep: { title: "Sommeil", subtitle: "Nuit de reconstruction", detail: "Apaisement & Réparation" },
          nutrition: { title: "Alimentation", subtitle: "Nourrir le terrain", detail: "Métabolisme & Vitalité" }
        }
      }
    },
    manifesto: {
      nav: {
        back: "Retour",
        title: "Manifeste Bloom"
      },
      hero: {
        badge: "ADN & Philosophie",
        title: "Le corps n'est pas trahi,",
        title_accent: "il signale.",
        quote: "Votre corps n'est pas cassé. Il est verrouillé. Nous sommes ici pour vous donner les clés de sa libération."
      },
      section1: {
        title: "Notre ADN",
        p1: "Bloom by BotaniK est né d'une conviction profonde : la santé n'est pas l'absence de symptômes, mais la présence de vitalité. Nous traçons une troisième voie entre l'herboristerie traditionnelle et la science moderne.",
        p2: "Nous croyons en l'intelligence du Totum végétal — cette synergie complexe de molécules qu'aucune chimie de synthèse ne peut égaler. Notre mission est de vous redonner cette autonomie botanique.",
        box: "L'alliance des sagesses ancestrales et de l'ingénierie de précision."
      },
      section2: {
        title: "Le Signal Botanique",
        p1: "Le corps ne vous trahit pas. Une inflammation, une fatigue chronique ou un déséquilibre sont des messages. Chez Bloom, nous ne cherchons pas à faire taire le symptôme, mais à comprendre le terrain.",
        p2: "Votre corps n'est pas cassé. Il signale. Donnez-lui simplement les bons outils. Notre approche systémique accompagne l'équilibre homéostatique au quotidien.",
        box: ""
      },
      section3: {
        title: "Nos Objectifs",
        p1: "Notre objectif est simple : vous offrir l'autonomie botanique. Grâce à BloomLab®, vous cessez d'être un simple consommateur pour devenir l'artisan de vos propres préparations.",
        p2: "Nous vous accompagnons dans la création de vos extraits végétaux, de vos soins cosmétiques et de votre cuisine fonctionnelle, avec une rigueur structurée pour la cuisine botanique.",
        box: ""
      },
      section4: {
        title: "L'Intelligence de l'Extraction",
        p1: "L'extraction est le pont entre la plante et la matière végétale préparée. BloomLab® accompagne ce processus grâce à une thermorégulation suivie (spécification nominale annoncée par le fabricant, non certifiée indépendamment) visant à préserver les fractions sensibles.",
        phaseA: {
          title: "Le Respect du Vivant",
          description: "Chaque plante a son rythme. Notre technologie respecte la structure moléculaire pour extraire le totum intégral, sans dégradation thermique."
        },
        phaseB: {
          title: "L'Autonomie par l'Outil",
          description: "Avoir une BloomLab chez soi, c'est posséder une station d'extraction de précision accessible pour vos préparations botaniques, culinaires et cosmétiques."
        },
        footer: "Une place pour chaque plante et chaque plante à sa place."
      },
      section5: {
        title: "Une Vision Holistique",
        p1: "Nous ne vendons pas des produits, nous proposons une architecture de soin. Une lecture globale du corps où chaque système — nerveux, immunitaire, digestif — dialogue avec les autres.",
        p2: "Bloom est une éducation au vivant, un retour à la source de ce qui nous rend résilients."
      },
      section6: {
        title: "Engagement & Rigueur",
        p1: "Nous sommes rigoureux car le vivant ne supporte pas l'approximation. Sourcing éthique, matériaux inertes, précision thermique : voilà nos piliers pour votre sérénité.",
        p2: "La troisième voie est celle de la clarté et de l'excellence."
      },
      section7: {
        title: "Faites fleurir votre bien-être.",
        p1: "Rejoindre Bloom, c'est choisir de ne plus subir. C'est entrer dans un écosystème où la connaissance et l'outil se rejoignent pour servir votre vitalité.",
        p2: "",
        box: "Bloom by BotaniK : L'ingénierie au service de votre pharmacie intérieure."
      },
      cta: {
        badge: "Rejoindre l'Écosystème",
        title: "Prêt à libérer votre terrain ?",
        buttons: {
          bloomlab: "Découvrir BloomLab",
          kits: "Explorer les kits botaniques",
          protocols: "Voir les protocoles",
          approach: "Comprendre notre approche"
        }
      }
    },
    library: {
      hero: {
        badge: "L'Herbier Intelligent & Systémique",
        title: "Bibliothèque Botanique",
        title_accent: "& Herboristerie.",
        description: "Explorez notre répertoire complet de plantes médicinales et protocoles d'extraction botanique. Apprenez à réaliser vos propres préparations naturelles avec la précision BloomLab®.",
        search_placeholder: "Rechercher une plante médicinale (ex: Mélisse, Ortie...)"
      },
      categories: {
        title: "Les Trois Dimensions des Plantes",
        subtitle: "Explorez l'intelligence végétale et les usages traditionnels par domaine.",
        therapeutic: { name: "Herboristerie", desc: "Accédez au répertoire complet des plantes et à leurs protocoles d'extraction." },
        culinary: { name: "Culinaire", desc: "Accédez au répertoire complet des plantes culinaires et leurs protocoles d'extraction." },
        cosmetic: { name: "Cosmétique", desc: "Accédez au répertoire complet des plantes cosmétiques et leurs protocoles d'extraction." },
        explorer: "Explorer",
        fiches: "fiches"
      },
      inventory: {
        title: "L'Inventaire Complet",
        description: "Un répertoire unique regroupant toutes les plantes de l'écosystème Bloom. Cliquez sur une plante pour accéder à sa fiche protocolaire complète."
      },
      features: {
        badge: "Contenu des Fiches",
        title: "Une précision botanique.",
        item1: { title: "Signature Terrain", desc: "Quelle dimension systémique la plante active-t-elle ?" },
        item2: { title: "Paramètres Bloom", desc: "Température, durée et solvant exacts pour l'extraction." },
        item3: { title: "Signature Sensorielle", desc: "Profil aromatique et synergies culinaires expertes." },
        item4: { title: "Traçabilité", desc: "Conseils de sourcing et critères de pureté du grade Totum." }
      },
      header: {
        category: "Reset Systémique",
        subtitle: "Fiches Protocoles",
        info: "Reset O inclus • 93 fiches premium",
        title: "Protocoles Systémiques",
        description: "Un protocole de régulation systémique profonde."
      },
      free: {
        title: "Reset O (Fondamentaux)",
        badge: "ACCÈS LIBRE",
        description: "L'hygiène quotidienne sans compromis. Adoptez ces pratiques fondamentales avant d'engager les protocoles systémiques de phytothérapie.",
        action: "Action",
        recipes: {
          respiration: {
            name: "Respiration Vague & Thymus",
            target: "Système Nerveux Autonome",
            description: "Exercices de respiration pour activer le nerf vague et stimuler le thymus."
          },
          mouvement: {
            name: "Mouvement Lymphe & Fascia",
            target: "Système Lymphatique",
            description: "Exercices physiques à son rythme pour activer la lymphe et libérer le fascia."
          },
          sommeil: {
            name: "Hygiène du Sommeil",
            target: "Apaisement des tensions",
            description: "Sommeil à heure régulière pour apaiser les tensions et la fatigue chronique."
          },
          chronobiologie: {
            name: "Chronobiologie & Alimentation",
            target: "Métabolisme",
            description: "Respecter la chronobiologie du corps. Jeûne de 8h, 12h, ou 16h quand on le peut."
          }
        }
      },
      premium: {
        title: "Les Protocoles Premium",
        badge_locked: "VERROUILLÉ",
        unlock: "Débloquer",
        others: "+ 48 autres recettes",
        cta_premium: "Découvrir Bloom Premium",
        recipes: {
          kit_renaissance: { name: "Kit Renaissance (Terrain)", desc: "Protocole complet · 12 plantes · 84 jours" },
          kit_purete: { name: "Kit Pureté Minérale", desc: "Protocole complet · 10 plantes · 84 jours" },
          kit_nerveux: { name: "Élixir Système Nerveux", desc: "Séquençage Actif · 6 plantes" },
          reset_84: { name: "Protocole Reset 84 Jours", desc: "Systémique complète · 15 plantes" },
          p1: { name: "Élixir Saisonnier", desc: "Extraction Biphasique · 4 plantes" },
          p2: { name: "Aromates & Infusions", desc: "Extraction Aqueuse · 3 plantes" },
          p3: { name: "Synergie Adaptogène", desc: "Séquençage Actif · 5 plantes" },
          p4: { name: "Macérat Résine & Racines", desc: "Extraction Huileuse · 6 plantes" }
        }
      }
    },
    herbarium: {
      header: {
        title: "Herbier botanique :",
        subtitle: "comprendre les plantes et leurs usages",
        description: "BloomLab® vous offre toutes les clés pour réaliser vos propres préparations botaniques naturelles.",
        search_placeholder: "Chercher une plante, un actif..."
      },
      filters: {
        all: "Tous",
        therapeutic: "Phytothérapie",
        culinary: "Culinaire",
        cosmetic: "Cosmétique"
      },
      card: {
        premium_access: "Accès Premium",
        subscribe: "Abonnez-vous pour débloquer"
      },
      empty: {
        title: "Aucune plante trouvée",
        description: "Essayez une autre recherche ou changez de catégorie."
      },
      details: {
        back: "Retour au Répertoire",
        science: {
          title: "I. La Science du Totum",
          actives_title: "Actifs Clés & Polarité",
          evidence_title: "Preuve Scientifique"
        },
        engineering: {
          title: "II. Ingénierie BloomLab",
          why_extraction: "Pourquoi l'extraction ?",
          phase_a: "Phase A : Hydrosoluble",
          phase_b: "Phase B : Liposoluble",
          temperature: "Température",
          time: "Temps",
          variable: "Variable"
        },
        protocol: {
          title: "III. Protocole d'Extraction",
          preparation: "1. Préparation des plantes",
          phase_a: "2. Lancement Phase A",
          transition: "Transition de Sécurité",
          phase_b: "3. Lancement Phase B",
          filtration: "4. Filtration & Finition"
        },
        usage: {
          title: "III bis. Mode d'Emploi & Sécurité",
          daily: "Utilisation quotidienne",
          mode: "Mode :",
          dosage: "Posologie :",
          max_dose: "Dose max :",
          duration: "Durée :",
          contraindications: "Contre-indications"
        },
        specific_protocols: {
          title: "Protocoles Spécifiques",
          params: "Paramètres",
          plants: "Plantes",
          usage: "Usage",
          max_hours: "max"
        },
        synergy: {
          title: "IV. Socle Synergique",
          cofactors: "Compléments Cofacteurs",
          levers: "Leviers du Vivant"
        },
        expert: {
          title: "L'Expert Bloom",
          default_note: "Cette plante est un pilier de la régulation systémique. Sa biodisponibilité est décuplée par l'extraction BloomLab.",
          convergence: "Convergence Ancestrale",
          synergies: "Synergies",
          precautions: "Précautions"
        },
        terrains: {
          "T1": "Microbiome",
          "T2": "Énergie",
          "T3": "Immunité",
          "T4": "Foie & Détox",
          "T5": "Métabolisme",
          "T6": "Élimination",
          "T7": "Sérénité",
          "T8": "Inflammation",
          "T9": "Sommeil",
          "T1 (Digestion)": "T1 (Microbiome)",
          "T2 (Énergie)": "T2 (Énergie)",
          "T3 (Immunité)": "T3 (Immunité)",
          "T4 (Élimination)": "T4 (Foie & Détox)",
          "T5 (Poumons)": "T5 (Métabolisme)",
          "T6 (Cœur)": "T6 (Élimination)",
          "T7 (Peau)": "T7 (Sérénité)",
          "T8 (Inflammation)": "T8 (Inflammation)",
          "T9 (Vitalité)": "T9 (Sommeil)",
          "T10 (Performance)": "T10 (Performance)"
        },
        families: {
          "Bouclier (Modulateur Immunitaire)": "Bouclier (Modulateur Immunitaire)",
          "Moteur (Adaptogène Énergétique)": "Moteur (Adaptogène Énergétique)",
          "Éclat (Détox & Peau)": "Éclat (Détox & Peau)",
          "Souffle (Poumons & Oxygène)": "Souffle (Poumons & Oxygène)",
          "Calme (Système Nerveux)": "Calme (Système Nerveux)",
          "Structure (Articulations & Os)": "Structure (Articulations & Os)",
          "Équilibre (Hormonal)": "Équilibre (Hormonal)",
          "Pureté (Sang & Lymphe)": "Pureté (Sang & Lymphe)"
        }
      }
    },
    store: {
      header: {
        title: "Boutique Bloom by BotaniK : BloomLab® & Plantes Bio",
        subtitle: "BloomLab, kits et préparations maison",
        search_placeholder: "Chercher un kit, une plante..."
      },
      hero: {
        badge: "L'Extracteur de Totum de Précision",
        title: "Boutique BloomLab® — Votre Laboratoire de Phytothérapie Maison",
        description: "Une place pour chaque plante et chaque plante à sa place.",
        price_from: "À partir de",
        cta: "Découvrir"
      },
      grid: {
        results_for: "Résultats pour",
        title: "Nos Extracteurs & Synergies Botaniques"
      },
      trust: {
        payment: "Paiement 100% Sécurisé",
        lab: "Qualité Laboratoire Certifiée",
        guarantee: "Garantie légale de conformité 2 ans (UE)"
      },
      products: {
        bloomlab: {
          name: "BloomLab® — Extracteur Botanique de Précision & Infuseur",
          subtitle: "AUTONOMIE BOTANIQUE — INGÉNIERIE DE PRÉCISION",
          description: "L'extracteur botanique conçu pour préparer vos extraits végétaux avec une thermorégulation suivie (spécification nominale fabricant). Réalisez vos préparations botaniques et cosmétiques à domicile.",
          bullets: [
            "Extraction du Totum végétal à basse température",
            "Thermorégulation suivie (spécification nominale fabricant, 0 °C à 121 °C)",
            "Cuve en acier Inox 304 alimentaire, inerte et sans revêtement"
          ]
        },
        pack_signature: {
          name: "Pack Signature — BloomLab® + Herbier Complet + Bibliothèque numérique & 100 recettes incluses",
          subtitle: "LE PLUS POPULAIRE",
          description: "Machine BloomLab® Inox 304, Kit accessoires apothicaire, L'Herbier Complet (4 mélanges), Duo Argiles et accès complet à la Bibliothèque numérique & 100 recettes inclus."
        },
        bundle_apothicaire: {
          name: "Pack Herbier Complet — 4 Mélanges + Duo Argiles",
          subtitle: "4 MÉLANGES DE PLANTES + DUO ARGILES",
          description: "Le coffret complet regroupant nos 4 mélanges (Sève, Douceur du Soir, Fraîcheur & Légèreté, Souplesse & Détente) et le Duo Argiles (Zéolithe-Bentonite)."
        },
        kit_starter: {
          name: "Kit Sève Fondamentale",
          subtitle: "VITALITÉ & STRUCTURE",
          description: "Le mélange signature pour accompagner la vitalité quotidienne. Une synergie de plantes adaptogènes pour soutenir la structure."
        },
        kit_nuit: {
          name: "Infusion Douceur du Soir — Valériane & Passiflore Bio",
          subtitle: "RITUEL DU SOIR",
          description: "Une synergie aromatique traditionnelle de valériane et passiflore bio, sélectionnée pour les infusions calmes de fin de journée."
        },
        kit_digestion: {
          name: "Infusion Fraîcheur & Légèreté — Aromates & Plantes Bio",
          subtitle: "AROMATES & INFUSIONS",
          description: "Mélange aromatique traditionnel d'herboristerie (brou de noix, gingembre, romarin, ginkgo) conçu pour les rituels d'infusion après les repas."
        },
        kit_articulaire: {
          name: "Infusion Souplesse & Détente — Reine-des-Prés, Gingembre & Boswellia",
          subtitle: "SYNERGIE BOTANIQUE",
          description: "Synergie botanique traditionnelle de reine-des-prés, gingembre et résine de boswellia, sélectionnée dans la tradition herboriste."
        },
        kit_hiver: {
          name: "Infusion Épicée d'Hiver — Gingembre, Girofle, Sureau & Thym",
          subtitle: "BOTANIQUE DE SAISON",
          description: "Synergie végétale aromatique de saison, préparée pour les rituels chauds et infusions hivernales."
        },
        kit_reset: {
          name: "Duo Argiles — Zéolithe & Bentonite 6 µm",
          subtitle: "ARGILES MINÉRALES VOLCANIQUES",
          description: "Le Duo Argiles associe Zéolithe et Bentonite (ratio 70:30) micronisées à 6 µm pour vos préparations minérales et botaniques maison."
        },
        freemium_access: {
          name: "Accès Découverte — 10 Recettes Gratuites",
          subtitle: "VOTRE POINT D'ENTRÉE",
          description: "Explorez l'univers Bloom avec une sélection de 10 recettes guidées pour débuter vos premières infusions."
        },
        premium_access: {
          name: "Bibliothèque Numérique & 100 Recettes — Incluse avec BloomLab®",
          subtitle: "INCLUS AVEC VOTRE APPAREIL",
          description: "L'accès complet à la Bibliothèque numérique et aux 100 recettes est inclus directement avec votre BloomLab®, sans abonnement séparé."
        }
      }
    },
    cosmetics: {
      header: {
        badge: "Cosmétique Maison de Précision",
        badge_alt: "Beauté Totale & Systémique",
        title: "Soin Cosmétique DIY",
        subtitle: "Sélection Botanique",
        description: "La frontière entre le soin et le remède était autrefois poreuse. Les femmes préparaient leurs onguents à base de cire d'abeille et d'huiles infusées au millepertuis ou au calendula. Les cataplasmes d'argile et de plantes apaisaient les peaux au quotidien. Ce savoir-faire transmis de génération en génération constituait une véritable cosmétique botanique traditionnelle.\n\nAujourd'hui, Bloom by BotaniK vous invite à renouer avec cette tradition documentée. Maîtrisez la formulation de soins topiques maison avec l'extracteur botanique BloomLab®. Créez vos sérums, baumes et huiles de soin avec des paramètres de température et de durée reproductibles (spécification nominale fabricant), et réintroduisez les plantes dans votre rituel de beauté quotidien.\n\nFormulez vos soins avec méthode et respect de la matière végétale."
      },
      filters: {
        search_placeholder: "Rechercher une recette, un besoin, une plante...",
        body_zone: "Zone du corps",
        skin_type: "Type de peau",
        all: "Tous"
      },
      sidebar: {
        title: "Recettes Formulées",
        no_results: "Aucune recette ne correspond à vos filtres.",
        reset: "Réinitialiser",
        rules: {
          title: "Règles d'Or BloomLab",
          rule1: "Température sacrée: Ne jamais dépasser 50°C pour préserver acides gras et vitamines.",
          rule2: "Volume labo: Formulez en batch de 750ml pour 6 mois d'autonomie.",
          rule3: "Vitamine E: Obligatoire pour la conservation des huiles."
        }
      },
      details: {
        intro: "Les recettes et protocoles cosmétiques Bloom permettent de créer vos propres sérums et élixirs systémiques sans chimie de synthèse.",
        phase_a: {
          title: "Phase A",
          solvent: "Solvant",
          plant: "Plante"
        },
        phase_b: {
          title: "Phase B",
          solvent: "Solvant",
          plant: "Plante"
        },
        protocol: {
          title: "Protocole BloomLab",
          step1: "1. Extraction Primaire (Phase A)",
          step2: "2. Transition Thermique",
          step3: "3. Intégration Secondaire (Phase B)",
          step4: "4. Filtration & Finition"
        },
        footer: {
          usage: "Conditionnement & Usage",
          safety: "Conservation & Précautions",
          synergy: "Synergie 360° (Logique Bloom)"
        }
      }
    },
    culinary: {
      header: {
        badge: "Art Culinaire & Précision",
        badge_alt: "Extraction de Terpènes Maison",
        title: "Gastronomie Botanique",
        subtitle: "L'Art de l'Infusion Culinaire",
        description: "La frontière entre l'aliment et le remède était autrefois poreuse. Les jeunes pousses d'ortie se préparaient en soupe ou en salade pour leurs vertus dépuratives. Le pissenlit se consommait en salade pour « purifier le sang ». Le topinambour, la bardane ou l'oseille faisaient partie de la pharmacopée quotidienne. Cette cuisine médicinale, qui alliait nutrition et prévention, a été reléguée au rang de « recettes de grand-mère » folkloriques, alors qu'elle constituait une véritable médecine nutritionnelle avant l'heure.\n\nAujourd'hui, Bloom by BotaniK vous invite à renouer avec cette sagesse oubliée. Maîtrisez l'infusion botanique et l'extraction de terpènes.\n\nAvec la BloomLab®, la cuisine redevient un acte de santé. La précision de l'extraction séquentielle vous permet de capturer l'intégralité du spectre aromatique et thérapeutique des plantes, sans dénaturer leurs principes actifs. Que vous prépariez une huile infusée au romarin pour vos grillades, un beurre d'ortie pour vos tartines ou un miel au thym pour apaiser les gorges, vous transformez chaque repas en une opportunité de prévention et de bien-être.\n\nRedonnez à votre cuisine ses lettres de noblesse médicinale. Bloom by BotaniK vous guide pas à pas."
      },
      search: {
        placeholder: "Ex: Romarin, Boisé, Miel...",
        button: "Rechercher",
        results_for: "Résultats pour",
        all_profiles: "Tous les profils aromatiques",
        count_label: "fiche(s) culinaire(s)",
        no_results: "Aucune fiche trouvée",
        no_results_desc: "Essayez d'élargir votre recherche par arôme ou par plante."
      },
      card: {
        premium_badge: "Fiche Recette Premium",
        unlock_label: "Débloquer avec Bloom Complet",
        profile_label: "Profil Culinaire",
        extraction_title: "Paramètres d'Extraction BloomLab",
        synergies_title: "🤝 Synergies & Accords",
        associations_label: "Meilleures associations :",
        chef_tip: "L'astuce du Chef",
        params: {
          oil: "Huile de Finition",
          butter: "Beurre / Ghee",
          honey: "Miel Aromatique",
          vinegar: "Vinaigre Infusé",
          sugar: "Sucre Aromatisé",
          temp: "Temp :",
          time: "Temps :",
          ratio: "Ratio :",
          solvent: "Solvant :",
          usage: "Usage :"
        }
      }
    },
    product_detail: {
      back: "Retour à la boutique",
      add_to_cart: "Ajouter au panier",
      shipping_info: "Paiement sécurisé · Expédition sous 48h",
      reviews_count: "avis",
      view_alt: "Vue",
      disclaimer: "est un produit de préparation botanique. Il ne constitue pas un dispositif médical et n'est pas destiné à diagnostiquer, traiter ou guérir des maladies."
    },
    cart: {
      empty: {
        title: "Votre panier est vide",
        subtitle: "Explorez notre boutique et découvrez nos solutions d'autonomie botanique.",
        button: "Retour à la boutique"
      },
      header: {
        badge: "Votre Sélection",
        title: "La Cohérence de votre Terrain.",
        subtitle: "Chaque élément de votre panier a été choisi pour dialoguer avec votre pratique botanique et votre équilibre quotidien."
      },
      why_works: {
        title: "Pourquoi cet ensemble fonctionne ?",
        bloomlab: "L'acquisition de la BloomLab® vous donne automatiquement l'accès complet à la Bibliothèque numérique et aux 100 recettes incluses.",
        remedies: "Votre sélection d'infusions et mélanges botaniques bio s'adapte à vos préparations quotidiennes. Chaque plante a été sourcée pour sa qualité aromatique et botanique.",
        offer_badge: "Bibliothèque Numérique Incluse",
        offer_desc: "L'accès complet à la Bibliothèque numérique et aux 100 recettes est inclus avec votre BloomLab® dès votre commande.",
        lab_grade: "Protocoles structurés pour la cuisine botanique"
      },
      upsell: {
        title: "Bibliothèque Numérique Incluse avec BloomLab®",
        description: "Accès complet à la Bibliothèque numérique et aux 100 recettes inclus avec votre BloomLab®, sans aucun abonnement payant séparé.",
        button: "Découvrir BloomLab®"
      },
      recommended: {
        title: "Compléments Recommandés",
        bloomlab_title: "La BloomLab®",
        bloomlab_desc: "Préparez vous-même vos infusions, macérats huileux et glycérinés en cuve inox 304 avec régulation thermique précise.",
        bloomlab_btn: "Découvrir l'instrument",
        premium_title: "Bibliothèque Numérique & 100 Recettes Incluses",
        premium_desc: "Accès complet à la Bibliothèque numérique et aux 100 recettes inclus avec votre BloomLab®.",
        premium_btn: "Découvrir BloomLab®"
      },
      shipping: {
        title: "Mode de livraison",
        free: "Gratuit",
        more_for_free: "Ajoutez {amount} sachet(s) de plus pour bénéficier de la livraison offerte !",
        remedies_note: "Note : La livraison est offerte à partir de 3 sachets (kits thés).",
        methods: {
          mondialrelay: "Mondial Relay (4-5j)",
          mondialrelay_desc: "Point Relais de votre choix",
          colissimo: "Colissimo Domicile (48h-72h)",
          colissimo_desc: "Tarif adapté au poids de la commande",
          laposte: "La Poste Suivi (48h)",
          laposte_desc: "Tarif postal selon le poids du colis",
          express: "Chronopost Express (24h)",
          express_desc: "Livraison express selon le poids"
        }
      },
      summary: {
        title: "Récapitulatif",
        subtotal: "Sous-total",
        shipping: "Livraison",
        free: "Gratuite",
        total: "Total",
        checkout: "Procéder au paiement",
        secure: "Paiement 100% sécurisé",
        guarantee: "Garantie légale de conformité 2 ans",
        guarantee_desc: "Chaque BloomLab est certifiée Inox 304 Grade Alimentaire et testée individuellement.",
        shipping_24h: "Expédition 24h",
        shipping_desc: "Préparé avec soin dans notre atelier en France. Numéro de suivi communiqué dès l'envoi."
      },
      engagement: {
        title: "Engagement Bloom",
        refund_title: "Satisfait ou Remboursé :",
        refund_desc: "Vous disposez de 14 jours pour changer d'avis dès réception de votre commande.",
        data_title: "Données Personnelles :",
        data_desc: "Vos informations sont traitées conformément à notre Politique de Confidentialité et au RGPD.",
        support_title: "SAV & Support :",
        support_desc: "Une question ? Contactez-nous à contact@bloombybotanik.com."
      }
    },
    checkout: {
      steps: {
        info: "Informations",
        shipping: "Livraison",
        payment: "Paiement"
      },
      header: "Finalisation de commande",
      client_info: {
        title: "Informations Client",
        individual: "Particulier",
        professional: "Professionnel",
        company: "Nom de l'entreprise",
        vat: "Numéro de TVA",
        first_name: "Prénom",
        last_name: "Nom",
        email: "Email",
        phone: "Téléphone"
      },
      shipping: {
        title: "Adresse de livraison",
        address: "Adresse",
        zip: "Code Postal",
        city: "Ville"
      },
      payment: {
        title: "Paiement sécurisé",
        stripe: "Carte Bancaire (Stripe)",
        paypal: "PayPal",
        secure_note: "Vos données bancaires sont cryptées et jamais stockées."
      },
      summary: {
        title: "Votre commande",
        quantity: "Quantité :",
        shipping_free: "Offerte",
        total: "Total",
        premium_logistics: "Logistique Premium",
        premium_logistics_desc: "Expédition prioritaire sous 24h. Emballage éco-conçu et sécurisé. Suivi temps réel par SMS et Email."
      },
      actions: {
        cancel: "Annuler",
        processing: "Traitement...",
        pay: "Payer maintenant",
        continue: "Continuer"
      },
      confirmation: {
        title: "Merci pour votre commande !",
        order_number: "Votre numéro de commande est",
        conf_sent: "Confirmation envoyée",
        conf_desc: "Un email avec votre facture a été envoyé à",
        logistics: "Suivi logistique",
        logistics_desc: "Vous recevrez une notification à chaque étape de l'acheminement.",
        download_invoice: "Télécharger la facture",
        back_home: "Retour à l'accueil"
      }
    },
    legal: {
      back: "Retour",
      cgv: {
        title: "Conditions Générales de Vente (CGV)",
        intro: "Les présentes Conditions Générales de Vente (CGV) s’appliquent à toute commande passée sur le site bloombybotanik.com par un consommateur majeur résidant en France. En passant commande, le client reconnaît avoir pris connaissance et accepté sans réserve les présentes CGV.",
        sections: [
          {
            title: "1. Champ d’application",
            text: "Les présentes Conditions Générales de Vente (CGV) s’appliquent à toute commande passée sur le site bloombybotanik.com par un consommateur majeur résidant en France.\nEn passant commande, le client reconnaît avoir pris connaissance et accepté sans réserve les présentes CGV."
          },
          {
            title: "2. Produits et services",
            text: "Les produits proposés à la vente sont décrits et présentés avec le plus grand soin (appareils BloomLab, produits botaniques, kits, contenus et services). Les photographies et illustrations n’ont pas de valeur contractuelle.\nBloom by BotaniK se réserve le droit de modifier à tout moment l’assortiment des produits, sans préjudice pour les commandes déjà validées."
          },
          {
            title: "3. Prix",
            text: "Les prix sont indiqués en euros, toutes taxes comprises (TTC), hors frais de livraison. Les frais de livraison sont précisés avant la validation définitive de la commande.\nBloom by BotaniK / Globsell se réserve le droit de modifier ses prix à tout moment, mais les produits seront facturés sur la base des tarifs en vigueur au moment de l’enregistrement de la commande."
          },
          {
            title: "4. Commande",
            text: "La validation de la commande par le client constitue une acceptation irrévocable des présentes CGV, sans préjudice du droit de rétractation légal pour les achats à distance.\nLe client reçoit un e‑mail de confirmation récapitulant sa commande. Bloom by BotaniK / Globsell se réserve le droit d’annuler ou de refuser toute commande en cas de litige existant avec le client, de non‑paiement, ou de comportement manifestement frauduleux."
          },
          {
            title: "5. Paiement",
            text: "Le paiement s’effectue en ligne par les moyens indiqués sur le site (carte bancaire, autres solutions). Le client garantit qu’il dispose des autorisations nécessaires pour utiliser le moyen de paiement choisi.\nEn cas de refus de paiement par l’établissement bancaire, la commande est automatiquement annulée."
          },
          {
            title: "6. Livraison",
            text: "Les produits sont livrés à l’adresse indiquée par le client lors de la commande.\nLe délai indicatif de livraison est précisé lors de la validation de la commande. En cas de retard, le client est informé et peut, le cas échéant, exercer ses droits légaux.\nLes risques liés au transport sont supportés par Bloom by BotaniK / Globsell jusqu’à la livraison effective au client. En cas de colis endommagé, il appartient au client de formuler les réserves nécessaires auprès du transporteur et d’en informer Bloom by BotaniK / Globsell dans un délai raisonnable."
          },
          {
            title: "7. Droit de rétractation",
            text: "Le client dispose d’un délai de quatorze (14) jours calendaires pour exercer son droit de rétractation à compter de la réception du produit (délai légal de rétractation, distinct de toute extension commerciale éventuelle de 30 jours annoncée sur certains produits), conformément aux articles L.221‑18 et suivants du Code de la consommation, sauf exceptions légales (produits personnalisés, biens périssables, contenus numériques déjà consommés, etc.).\nLes modalités détaillées d’exercice du droit de rétractation (conditions, formulaire type, frais de retour, remboursement) sont précisées sur la page dédiée « Droit de rétractation »."
          },
          {
            title: "8. Retours et remboursement",
            text: "En cas de rétractation dans le délai légal, le client doit retourner les produits dans leur état d’origine, complets et non endommagés, au plus tard dans les quatorze (14) jours suivant la communication de sa décision.\nBloom by BotaniK / Globsell rembourse l’intégralité des sommes versées (y compris les frais de livraison initiaux) au plus tard quatorze (14) jours après avoir été informé de la décision de rétractation. Le remboursement peut être différé jusqu’à réception des biens ou de la preuve d’expédition."
          },
          {
            title: "9. Garanties légales",
            text: "Les produits bénéficient des garanties légales de conformité (articles L.217‑3 et suivants du Code de la consommation) et de la garantie des vices cachés (articles 1641 et suivants du Code civil).\nEn cas de défaut de conformité ou de vice caché, le client peut obtenir la réparation, le remplacement ou le remboursement du produit conformément aux textes applicables."
          },
          {
            title: "10. Responsabilité",
            text: "Bloom by BotaniK / Globsell ne saurait être tenu responsable des dommages indirects ou immatériels résultant de l’utilisation des produits. L’usage des produits BloomLab et des préparations botaniques doit se conformer aux notices et précautions fournies.\nLe client reste responsable de la compatibilité des produits et protocoles avec son état de santé et est invité à consulter un professionnel de santé en cas de doute."
          },
          {
            title: "11. Propriété intellectuelle",
            text: "Les contenus (textes, images, protocoles, documents) restent la propriété exclusive de Bloom by BotaniK / Globsell. Toute reproduction, diffusion ou utilisation non autorisée est interdite."
          },
          {
            title: "12. Données personnelles",
            text: "Les données collectées dans le cadre des commandes sont traitées conformément à la Politique de confidentialité du site, dans le respect du RGPD."
          },
          {
            title: "13. Règlement des litiges",
            text: "En cas de litige, le client doit d’abord contacter le service clientèle de Bloom by BotaniK / Globsell pour rechercher une solution amiable.\nÀ défaut d’accord amiable, le consommateur peut saisir le médiateur de la consommation désigné dans les mentions légales, puis, en dernier recours, les tribunaux compétents.\nLes présentes CGV sont soumises au droit français."
          }
        ]
      },
      cgu: {
        title: "Conditions Générales d’Utilisation (CGU)",
        intro: "Les présentes CGU ont pour objet de définir les modalités d’accès et d’utilisation du site bloombybotanik.com et des espaces associés (contenus, bibliothèque, outils pédagogiques, application ALMA le cas échéant).",
        sections: [
          {
            title: "1. Objet",
            text: "Les présentes CGU ont pour objet de définir les modalités d’accès et d’utilisation du site bloombybotanik.com et des espaces associés (contenus, bibliothèque, outils pédagogiques, application ALMA le cas échéant)."
          },
          {
            title: "2. Acceptation des CGU",
            text: "En consultant le site, en créant un compte ou en utilisant les services proposés, l’utilisateur accepte sans réserve les présentes CGU."
          },
          {
            title: "3. Accès au site",
            text: "Le site est accessible 24h/24 et 7j/7, sauf interruption programmée ou non pour maintenance ou cas de force majeure. Bloom by BotaniK / Globsell ne peut garantir l’absence totale d’interruptions ou d’anomalies mais s’engage à faire ses meilleurs efforts pour assurer la disponibilité du service."
          },
          {
            title: "4. Compte utilisateur",
            text: "Certaines fonctionnalités peuvent nécessiter la création d’un compte (bibliothèque, suivis, commandes). L’utilisateur s’engage à fournir des informations exactes et à les mettre à jour.\nLes identifiants de connexion sont personnels et confidentiels. Toute activité réalisée via ce compte est présumée être le fait de l’utilisateur."
          },
          {
            title: "5. Usage du site et des contenus",
            text: "L’utilisateur s’engage à ne pas utiliser le site à des fins illicites ou contraires aux lois et règlements en vigueur, ni à porter atteinte aux droits de tiers.\nLes contenus proposés (articles, herbier, protocoles, vidéos, textes) ont une vocation pédagogique et ne constituent pas un avis médical personnalisé. Ils ne se substituent pas à une consultation médicale ou à un traitement prescrit."
          },
          {
            title: "6. Propriété intellectuelle",
            text: "Tous les contenus du site bloombybotanik.com restent la propriété exclusive de Bloom by BotaniK / Globsell ou de ses partenaires. Toute reproduction, représentation, modification, adaptation ou exploitation non autorisée est strictement interdit."
          },
          {
            title: "7. Liens hypertextes",
            text: "Le site peut proposer des liens vers d’autres sites. Bloom by BotaniK / Globsell n’est pas responsable du contenu ni des pratiques de ces sites tiers.\nLa création de liens vers bloombybotanik.com est autorisée dans la mesure où elle ne porte pas atteinte à l’image de la marque et ne suggère pas un partenariat inexistant. Bloom by BotaniK / Globsell se réserve le droit de demander la suppression d’un lien jugé préjudiciable."
          },
          {
            title: "8. Responsabilité de l’éditeur",
            text: "Bloom by BotaniK / Globsell ne peut être tenue responsable des dommages directs ou indirects résultant de l’utilisation du site ou de l’impossibilité d’y accéder.\nL’utilisateur est seul responsable de la vérification de la compatibilité des informations et des protocoles proposés avec sa situation personnelle."
          },
          {
            title: "9. Modifications des CGU",
            text: "Bloom by BotaniK / Globsell se réserve le droit de modifier les présentes CGU à tout moment. La version applicable est celle disponible sur le site au moment de l’utilisation. L’utilisateur est invité à consulter régulièrement cette page."
          },
          {
            title: "10. Droit applicable",
            text: "Les présentes CGU sont régies par le droit français. En cas de litige, et après tentative de résolution amiable, les tribunaux compétents seront ceux du ressort du siège social de Bloom by BotaniK / Globsell, sauf règles d’ordre public contraires."
          }
        ]
      },
      privacy: {
        title: "Politique de Confidentialité",
        intro: "Votre intimité biologique et numérique est sacrée. Nous protégeons vos données avec la même rigueur que nous sélectionnons nos plantes.",
        sections: [
          {
            title: "1. Responsable de traitement",
            text: "Les données personnelles collectées sur le site bloombybotanik.com sont traitées par : Bloom by BotaniK / Globsell. Email de contact : contact@bloombybotanik.com"
          },
          {
            title: "2. Données collectées",
            text: "Nous collectons et traitons notamment les données suivantes :\n- Données d’identification : nom, prénom, adresse postale, adresse e‑mail, numéro de téléphone.\n- Données de commande : produits achetés, montant, mode de paiement, historique de commandes.\n- Données de navigation : pages consultées, temps de visite, préférences (via cookies et outils de mesure d’audience).\n- Éventuels questionnaires ou bilans (données de terrain, préférences de soin) lorsque l’utilisateur les renseigne volontairement."
          },
          {
            title: "3. Finalités et bases légales",
            text: "Les données sont traitées pour les finalités suivantes :\n- Gestion des commandes et de la relation client (exécution du contrat).\n- Envoi d’e‑mails de confirmation, de suivi, de factures (exécution du contrat).\n- Gestion du compte utilisateur et accès à la bibliothèque/protocoles (exécution du contrat).\n- Envoi d’informations et contenus pédagogiques (newsletter) sur la base du consentement de l’utilisateur.\n- Analyse statistique de l’utilisation du site pour améliorer l’expérience (intérêt légitime).\n- Respect des obligations légales (facturation, comptabilité, exercice des droits des personnes)."
          },
          {
            title: "4. Durée de conservation",
            text: "Les données sont conservées pour la durée nécessaire aux finalités ci‑dessus, dans les limites suivantes :\n- Données de commande : durée légale de conservation (facturation et comptabilité).\n- Données liées au compte : tant que le compte est actif, puis pour une durée limitée après fermeture, selon les contraintes légales.\n- Données de prospection : jusqu’au retrait du consentement ou opposition de la personne concernée."
          },
          {
            title: "5. Destinataires des données",
            text: "Les données sont susceptibles d’être communiquées :\n- Aux équipes internes de Bloom by BotaniK / Globsell chargées de la gestion des commandes, du support client et des contenus.\n- À des prestataires techniques (hébergement, solution de paiement, e‑mailing) dans le cadre de l’exécution des services, dans le respect du RGPD.\nAucune donnée n’est vendue à des tiers. Toute sous‑traitance fait l’objet d’un encadrement contractuel."
          },
          {
            title: "6. Droits des personnes",
            text: "Conformément au RGPD, vous disposez des droits suivants :\n- Droit d’accès à vos données.\n- Droit de rectification de données inexactes ou incomplètes.\n- Droit d’effacement (dans les limites légales).\n- Droit d’opposition au traitement de vos données pour la prospection.\n- Droit à la limitation du traitement.\n- Droit à la portabilité de certaines données.\nPour exercer ces droits, vous pouvez contacter contact@bloombybotanik.com ou écrire au siège social."
          },
          {
            title: "7. Cookies et traceurs",
            text: "Le site utilise des cookies pour assurer le bon fonctionnement (cookies techniques), mesurer l'audience et proposer éventuellement des contenus adaptés.\nLors de votre première visite, un bandeau d’information vous permet d’accepter, de refuser ou de paramétrer les cookies."
          },
          {
            title: "8. Transfert hors Union européenne",
            text: "Si certains prestataires sont situés hors de l’Union européenne, nous nous assurons que des garanties appropriées sont mises en place."
          },
          {
            title: "9. Mise à jour",
            text: "La présente Politique de confidentialité peut être mise à jour pour tenir compte des évolutions légales et des traitements réalisés. La version en vigueur est celle publiée sur cette page."
          }
        ]
      },
      mentions: {
        title: "Mentions Légales",
        publisher: {
          title: "Éditeur du site",
          text: "Bloom by BotaniK / Globsell\nSiège social : 58 rue Monceau Cs 48756 75380 75008 Paris France\nImmatriculée au RCS de Paris sous le numéro SIREN 933678898\nNuméro de TVA intracommunautaire : FR07933678898"
        },
        director: {
          title: "Directeur de publication",
          text: "Direction de la publication : Équipe Bloom by BotaniK\nContact : contact@bloombybotanik.com"
        },
        hosting: {
          title: "Hébergement",
          text: "Hostinger international LTD\n61 Lordou Vironos Street, 6023 Larnaca, Chypre"
        },
        contact: {
          title: "Activité et responsabilité",
          text: "Bloom by BotaniK propose à la vente des appareils d’extraction botanique, des produits botaniques et des services associés. Les informations fournies sur le site ne constituent ni un diagnostic médical, ni une prescription.\nBloom by BotaniK / Globsell ne saurait être tenu responsable des dommages directs ou indirects résultant de l’accès ou de l’utilisation du site."
        }
      },
      withdrawal: {
        title: "Droit de Rétractation",
        intro: "Conformément à la loi, vous disposez d'un droit de rétractation pour vos achats en ligne.",
        sections: [
          {
            title: "1. Principe",
            text: "Conformément aux articles L.221‑18 et suivants du Code de la consommation, le client dispose d’un délai de quatorze (14) jours calendaires pour exercer son droit de rétractation à compter de la réception du bien pour les contrats de vente de produits."
          },
          {
            title: "2. Exercice du droit de rétractation",
            text: "Pour exercer son droit de rétractation, le client doit notifier à Bloom by BotaniK / Globsell sa décision de se rétracter avant l’expiration du délai de 14 jours par e-mail à contact@bloombybotanik.com ou par courrier au siège social."
          },
          {
            title: "3. Formulaire type de rétractation",
            text: "« Je vous notifie par la présente ma rétractation du contrat portant sur la vente du bien ci‑dessous :\n– Commande du : [date]\n– Numéro de commande : [numéro]\n– Produit(s) : [description]\nNom : [Nom]\nAdresse : [Adresse]\nDate : [Date] »"
          },
          {
            title: "4. Effets de la rétractation",
            text: "En cas de rétractation, nous remboursons tous les paiements reçus, y compris les frais de livraison initiaux, au plus tard quatorze jours à compter de la date à laquelle nous sommes informés de votre décision."
          },
          {
            title: "5. Retour des produits",
            text: "Le client doit renvoyer les produits au siège social sans retard excessif et au plus tard quatorze jours après sa décision. Les produits doivent être dans leur état d’origine. Les frais de retour sont à la charge du client."
          },
          {
            title: "6. Exceptions",
            text: "Le droit de rétractation ne s’applique pas notamment aux biens susceptibles de se détériorer ou de se périmer rapidement, ou aux produits ouverts pour des raisons d'hygiène."
          },
          {
            title: "7. Information",
            text: "Si le consommateur n’a pas été informé de son droit de rétractation, le délai est prolongé conformément à la loi."
          }
        ]
      }
    },
    account: {
      title: "Espace Membre Bloom",
      subtitle: "Connectez-vous pour accéder à votre herbier et vos protocoles personnalisés.",
      back_home: "Retour à l'Accueil",
      logout: "Déconnexion",
      settings: "Paramètres",
      security: "Sécurité",
      verify_email: {
        title: "Vérifiez votre adresse email",
        description: "Un email de vérification est nécessaire pour sécuriser votre accès et débloquer les fonctionnalités premium.",
        button: "Recevoir le code",
        sent: "Email envoyé"
      },
      subscription: {
        title: "Mon Abonnement",
        manage: "Gérez votre accès aux protocoles experts Bloom.",
        premium: "Membre Premium",
        free: "Membre Gratuit",
        current_plan: "Formule Actuelle",
        next_payment: "Prochain Paiement",
        manage_payment: "Gérer le paiement",
        cancel: "Résilier",
        upgrade_title: "Passez au niveau supérieur",
        upgrade_desc: "Accédez aux 56 kits de précision, l'Herbier illimité et tous les protocoles experts.",
        upgrade_button: "S'abonner maintenant"
      },
      stats: {
        extractions: "Extractions",
        favorites: "Favoris",
        orders: "Commandes"
      },
      plans: {
        title: "Accès Bibliothèque Numérique Inclus avec BloomLab®",
        subtitle: "L'accès complet à la Bibliothèque numérique et aux 100 recettes est inclus avec votre BloomLab®.",
        monthly: {
          name: "Bibliothèque Numérique & 100 Recettes",
          price: "Inclus",
          period: "avec BloomLab®",
          features: ["Accès illimité à l'Herbier", "100 fiches recettes documentées", "Bibliothèque Numérique incluse", "Aucun abonnement séparé"],
          button: "Découvrir BloomLab®"
        },
        yearly: {
          name: "Bloom Complet (Envoi Mensuel)",
          price: "59€",
          period: "/mois",
          save: "Sans engagement",
          features: ["1 préparation botanique 100 ml/mois", "Guide imprimé d'utilisation", "Accès Bibliothèque inclus", "Orientation avec Alma"],
          button: "Choisir Bloom Complet"
        },
        back: "Retour à mon compte"
      }
    },
    machine: {
      hero: {
        badge: "Autonomie Botanique — Méthode A/B",
        title: "BloomLab® :",
        title_accent: "L'Extracteur botanique de précision pour maîtriser vos préparations maison",
        history_badge: "Héritage Millénaire & Rigueur Botanique",
        history_title: "Le naturel ne doit plus être approximatif.",
        history_subtitle: "Il y a 5 000 ans, l'Asie savait déjà tout de l'extraction.",
        history_p1: "En Médecine Traditionnelle Chinoise comme en Ayurveda, l'extraction n'était ni un geste approximatif, ni une habitude de cuisine. C'était un art codifié, où le temps, le feu et la matière obéissaient à des règles précises. Décoctions longuement mijotées, macérations à feu doux, résines travaillées avec patience : les praticiens d'Orient savaient qu'une plante trahie par la chaleur est une plante qui perd son intelligence.",
        history_p2: "Ce savoir a fondé l'herboristerie du monde.",
        description: "Libérez le totum actif de vos plantes. Avec BloomLab, vous ne faites plus “chauffer une plante”, vous libérez réellement ses principes actifs dans des conditions inspirées du laboratoire. La température est maintenue au degré près : assez élevée pour optimiser l’extraction des phytocomposés (polyphénols, flavonoïdes, huiles essentielles…), mais jamais au‑delà des seuils qui les dégradent, ce qui est exactement ce que montrent les études sur l’impact de la température en extraction végétale.\n\nLà où une casserole ou un bain‑marie improvisé chauffent trop fort ou de façon irrégulière (perte d’antioxydants, arômes altérés, actifs dégradés), BloomLab offre un profil thermique maîtrisé qui préserve les molécules sensibles à la chaleur et optimise la quantité d’actifs réellement présents dans vos huiles infusées et macérâts.",
        cta: "Acquérir ma BloomLab",
        discover: "Découvrir la technologie"
      },
      heritage: {
        badge: "Origines & Sagesse Botanique",
        title: "Un héritage de sagesse pour un monde moderne",
        subtitle: "Aux origines asiatiques de l'extraction de précision",
        text: "BloomLab n'est pas une invention occidentale. C'est la réponse moderne à un besoin millénaire né au cœur des traditions botaniques asiatiques. Pendant des siècles, les maîtres herboristes d'Asie ont cherché un moyen d'extraire l'essence parfaite de leurs plantes, sans la brûler ni la gaspiller. La BloomLab est l'aboutissement de cette quête : un outil de précision qui réconcilie la sagesse ancestrale avec la technologie du XXIe siècle. Approuvée d'abord par les experts asiatiques, elle arrive aujourd'hui en Europe pour redonner à chacun le pouvoir de créer ses propres élixirs de soin.",
        quote: "Extraire sans brûler, révéler sans dénaturer : l'alliance de la tradition herboriste asiatique et de la thermorégulation contemporaine."
      },
      details: {
        badge: "L'Instrument",
        title: "Extracteur Botanique Maison : L'Art de l'Infusion de Précision.",
        p1: "BloomLab est un extracteur botanique domestique conçu pour réguler la chauffe (selon la spécification nominale annoncée par le fabricant, non certifiée indépendamment) pour vos huiles infusées et macérations. Vous obtenez des préparations plus régulières et reproductibles, avec la même recette, jour après jour.",
        features: {
          inox: {
            title: "Inox 304 & Extraction Pure",
            desc: "Aucune migration de métaux lourds. Adapté à vos macérats glycérinés et huiles de soin."
          },
          digital: {
            title: "Extraction Thermorégulée",
            desc: "Cycles thermiques programmés pour préserver les actifs fragiles lors de vos infusions et macérations huileuses ou glycérinées."
          }
        }
      },
      vision: {
        quote: "\"L'Ingénierie au service du vivant.\"",
        p1: "Nous avons créé Bloom pour redonner à chacun la clé de ses propres préparations botaniques. Le système industriel actuel standardise les extraits, oubliant que chaque terrain biologique est unique.",
        check1: "<strong>Sortez de la dépendance :</strong> Ne subissez plus les formulations génériques du commerce.",
        check2: "<strong>Précision Botanique :</strong> Adaptez chaque gramme, chaque minute, chaque degré à vos préférences."
      },
      levels: {
        badge: "Parcours d'Autonomie Botanique",
        title: "Un Seul Instrument. 3 Voies d'Expertise.",
        description: "La BloomLab est un outil évolutif qui s'adapte à votre cheminement.",
        lvl1: {
          badge: "Niveau 1",
          status: "Libre accès",
          title: "Découvrir : L'Art Culinaire",
          quote: "\"Relancez vos sens et vos fonctions digestives par la cuisine vivante.\"",
          description: "Ce premier niveau s'adresse à tous. Ici, la BloomLab devient l'alliée de votre cuisine. Apprenez à extraire les terpènes et les saveurs délicates des plantes.",
          learn_title: "Ce que vous apprenez :",
          learn1: "Extraction thermique douce",
          learn2: "Synergies aromatiques",
          cta: "Explorer l'Atelier Culinaire"
        },
        lvl2: {
          badge: "Niveau 2",
          status: "Approfondissement",
          title: "Approfondir : Cosmétique Systémique",
          quote: "\"La peau est le miroir de votre terrain. Prenez-en soin naturellement au quotidien.\"",
          description: "Passez à l'étape supérieure en formulant vos propres soins topiques. La BloomLab vous permet d'extraire des actifs puissants pour créer des sérums et élixirs.",
          learn_title: "Ce que vous maîtrisez :",
          learn1: "Extractions biphasiques",
          learn2: "Logique peau/émonctoire",
          cta: "Découvrir l'Espace Cosmétique"
        },
        lvl3: {
          badge: "Niveau 3",
          status: "Expertise Premium",
          title: "Maîtriser : Herboristerie de Précision",
          quote: "\"Le Totum intégral : le dialogue harmonieux entre la plante et votre équilibre.\"",
          description: "Le sommet de la pratique botanique. Accédez aux 56 protocoles de précision BloomLab. Ici, vous utilisez la machine comme un véritable atelier de formulation.",
          learn_title: "Votre niveau d'expertise :",
          learn1: "Protocoles Totum 56",
          learn2: "Protocoles Systémiques",
          cta: "Accéder aux Protocoles Experts"
        }
      },
      pricing: {
        title: "Bibliothèque Numérique Incluse & Accompagnement",
        subtitle: "L'accès complet à la Bibliothèque numérique et aux 100 recettes est inclus avec votre BloomLab®.",
        discovery: {
          name: "Accès Libre",
          price: "0€",
          period: "",
          tagline: "Pour découvrir les bases de l'extraction botanique.",
          bullets: [
            "Accès aux articles et guides fondamentaux de l'Académie.",
            "Découverte des principes du totum végétal et du séquençage A/B.",
            "Accès à l'assistant Alma pour vos questions d'usage général."
          ],
          cta: "Explorer librement"
        },
        method: {
          name: "Bibliothèque Numérique BloomLab®",
          price: "Inclus",
          period: "avec BloomLab®",
          tagline: "Accès complet à la Bibliothèque numérique et aux 100 recettes inclus avec votre BloomLab®.",
          bullets: [
            "Bibliothèque complète et 100 recettes documentées incluses sans surcoût.",
            "Paramètres précis de température, temps et solvants.",
            "Fiches botaniques détaillées et précautions d'emploi."
          ],
          cta: "Découvrir BloomLab®",
          badge: "Inclus avec la machine"
        },
        annual: {
          name: "Bloom Complet",
          price: "59€",
          period: "/mois",
          tagline: "Recevez chaque mois une préparation botanique prête à découvrir, sans machine.",
          bullets: [
            "1 préparation botanique Bloom (100 ml) livrée chaque mois.",
            "Guide papier et accès complet aux ressources numériques inclus.",
            "Sans engagement — résiliable à tout moment."
          ],
          cta: "Découvrir Bloom Complet",
          highlight: "Sans équipement"
        }
      },
      final_cta: {
        title: "Maîtrisez vos soins botaniques à la maison.",
        description: "La BloomLab® est disponible dès maintenant pour votre autonomie cosmétique et votre bien-être naturel au quotidien.",
        button: "Commander ma BloomLab®",
        guide: "Voir le Guide d'Usage"
      },
      faq: [
        {
          q: "Faut-il avoir des compétences ou des connaissances en herboristerie pour l'utiliser ?",
          a: "Non. Le guide digital de 100 recettes en français vous donne exactement la quantité de plantes, le type d'huile ou d'eau, la température et la durée. Vous suivez la fiche pas à pas."
        },
        {
          q: "L'appareil fait-il du bruit ?",
          a: "Non. Contrairement aux mixeurs chauffants bruyants équipés de lames, BloomLab® utilise un brassage lent et silencieux qui n'écrase pas la plante."
        },
        {
          q: "Puis-je utiliser mes propres plantes du jardin ou de l'herboristerie du coin ?",
          a: "Oui, la machine accepte toutes les plantes sèches ou fraîches (fleurs, feuilles, racines, écorces, épices)."
        },
        {
          q: "Est-ce que la machine presse les graines pour faire de l'huile ?",
          a: "Non. BloomLab® est un extracteur/infuseur domestique qui transfère les principes actifs de vos plantes dans un solvant existant : huile végétale, beurre, eau filtrée, glycérine végétale ou alcool fort anhydre (programme Tincture ≥ 75 % vol. sans eau en pièce ventilée selon le manuel ; les mélanges hydroalcooliques dilués se réalisent en bocal hors appareil). Elle ne remplace pas une presse mécanique à graines."
        },
        {
          q: "J'ai acheté la machine sur Amazon, ai-je accès aux recettes ?",
          a: "Oui ! Rendez-vous sur notre page Activation Amazon, importez votre facture et votre accès Premium à la Bibliothèque Bloom est débloqué immédiatement."
        }
      ]
    },
    alma: {
      online: "En ligne",
      auth_required: "Votre terrain est cartographié. Pour finaliser votre bilan et enregistrer votre profil dans votre espace personnel, merci de vous connecter ou de créer votre compte.",
      preparing_bilan: "Merci pour toutes ces précisions. Votre terrain est désormais cartographié. Je prépare votre bilan systémique... Cela ne prendra qu'un instant.",
      diagnostic_title: "Diagnostic ALMA",
      analysis_complete: "Analyse de Terrain Terminée",
      bilan_dominant: "Bilan Systémique Dominant",
      verrouillage_title: "Verrouillage Systémique",
      verrouillage_subtitle: "T8 (Inflammation) & T1",
      bilan_desc: "Votre terrain exprime une saturation inflammatoire couplée à une fragilité de la barrière intestinale. Ce double verrouillage empêche une régulation fluide de votre énergie.",
      quote: "L'Ingénierie au service du vivant.",
      priority_axe_1: "Axe Prioritaire 1",
      priority_axe_2: "Axe Prioritaire 2",
      axe_1_desc: "Apaisement T8",
      axe_2_desc: "Perméabilité T1",
      solution_recommended: "Solution Recommandée",
      solution_title: "Le Protocoles Systémiques Bloom",
      discover_reset: "Découvrir le Protocoles Systémiques",
      resolution_paths: "Chemins de Résolution",
      recommended_for_you: "Recommandé pour vous",
      redo_diagnostic: "Refaire le diagnostic",
      question: "Question",
      guided_session: "Session guidée par ALMA",
      choose_bloom_complet: "Choisir Bloom Complet",
      discover: "Découvrir",
      offers: {
        lab: {
          name: "Bloom Lab",
          desc: "L'autonomie totale. Idéal pour les profils explorateurs souhaitant maîtriser leurs extractions."
        },
        complet: {
          name: "Bloom Complet",
          desc: "La Voie Royale. Le protocole complet, guidé et sans équipement. Le choix de la simplicité."
        },
        essentiel: {
          name: "Essentiel",
          desc: "Une approche douce pour initier les premiers changements de terrain."
        }
      }
    },
    guide: {
      hero: {
        badge: "Ingénierie du Vivant",
        title: "Guide d'Usage",
        subtitle: "Maîtriser l'Autonomie Botanique",
        description: "Apprenez à utiliser votre BloomLab et à suivre nos protocoles pour une régulation systémique optimale.",
        tags: ["Autonomie", "Transmission", "Extraction"],
        main_title: "Infusion botanique :",
        main_title_accent: "de la macération à l’extraction de précision",
        main_desc: "Faites fleurir toutes vos envies de bien-être végétal.",
        cta_shop: "Voir la Boutique",
        cta_levels: "Découvrir les Niveaux"
      },
      machine: {
        title: "BloomLab® : L'Instrument de votre Autonomie Botanique",
        precision: {
          title: "Thermorégulation suivie (spéc. nominale)",
          desc: "Une régulation thermique guidée pour conduire vos extractions végétales maison sans brûler la plante."
        },
        extraction: {
          title: "Extraction Intégrale",
          desc: "Maîtrisez l'infusion, l'activation thermique douce des résines et aromates et la macération pour vos sérums et baumes maison."
        },
        price_save: SOLO_SAVING_AMOUNT > 0 ? `Économisez ${SOLO_SAVING_AMOUNT} €` : "Offre directe atelier"
      },
      levels: {
        title: "Trois Niveaux. Une Seule Machine.",
        subtitle: "Votre progression est le coeur du protocole Bloom.",
        lvl1: {
          badge: "Niveau 1",
          status: "Libre accès • Gratuit",
          title: "L'Art Culinaire Botanique",
          desc: "Huiles aromatiques, Miels infusés, Vinaigres botaniques. Maîtrisez l'art de l'infusion pour une gastronomie vivante.",
          cta: "Voir les 9 recettes gratuites"
        },
        lvl2: {
          badge: "Niveau 2",
          status: "Intermédiaire • Gratuit",
          title: "La Cosmétique Systémique",
          desc: "Sérums, Élixirs, Huiles de massage. Créez vos propres soins topiques avec des paramètres ultra-précis.",
          cta: "Voir les 9 soins gratuits"
        },
        lvl3: {
          badge: "Niveau 3",
          status: "Expert • Réservé BloomLab",
          title: "La Phytothérapie de Précision",
          desc: "Protocoles avancés, Totum intégral. Accédez aux 93 fiches de précision pour un accompagnement profond.",
          cta: "Découvrir les 93 fiches"
        }
      },
      principles: {
        title: "Principes d'Usage",
        p1: {
          title: "La Propreté Labo",
          desc: "Nettoyez et rincez soigneusement la cuve en inox à l'eau chaude savonneuse (ou lancez le programme Nettoyage de 5 min), puis séchez-la intégralement entre la Phase A et la Phase B."
        },
        p2: {
          title: "Le Respect des Solvants",
          desc: "N'utilisez que des huiles bio de première pression à froid. Pour l'eau, privilégiez les hydrolats ou l'eau distillée ultra-pure pour éviter le calcaire."
        },
        p3: {
          title: "Le Séquençage Thermique",
          desc: "Respectez scrupuleusement les phases A et B. La Phase A extrait les principes résistants, la Phase B préserve les actifs fragiles et volatiles."
        }
      },
      sections: {
        safety: {
          title: "Sécurité & Précautions",
          p1: "L'usage des plantes demande de la rigueur. Toujours respecter les dosages indiqués et vérifier les contre-indications.",
          p2: "La BloomLab est un instrument de précision. Ne jamais laisser l'appareil sans surveillance en fonctionnement ni lorsqu'il est branché."
        },
        maintenance: {
          title: "Entretien de votre BloomLab",
          p1: "Après chaque extraction, nettoyez la cuve à l'eau chaude. L'Inox 304 est résistant mais sensible aux chocs thermiques brutaux.",
          p2: "Détartrez régulièrement avec du vinaigre blanc pour préserver la précision de la sonde thermique."
        }
      }
    },
    activation: {
      badge: "Garantie & Manuel Français",
      title: "Espace Enregistrement Garantie & Manuel Français",
      subtitle: "Enregistrez votre appareil BloomLab® pour activer votre suivi de garantie, télécharger gratuitement votre livret PDF en français et accéder à vos fiches d'usage détaillées.",
      form: {
        serial: "Numéro de série",
        serial_placeholder: "Ex: BL-2026-XXXX",
        date: "Date d'achat",
        submit: "Enregistrer ma garantie & télécharger le manuel",
        invoice: "Déposez votre justificatif d'achat ici",
        invoice_sub: "ou cliquez pour parcourir vos fichiers",
        invoice_limit: "PDF, JPG, PNG · Max 10MB",
        change_file: "Changer de fichier",
        loading: "Vérification en cours..."
      },
      success: {
        title: "Garantie enregistrée !",
        description: "Votre appareil BloomLab® est enregistré. Vous pouvez désormais télécharger votre manuel français PDF et consulter vos fiches d'usage incluses."
      },
      error: {
        connection: "Erreur de connexion au serveur.",
        generic: "Une erreur est survenue lors de l'enregistrement."
      },
      faq: {
        title: "Questions fréquentes",
        q1: {
          q: "Que contient le livret PDF gratuit en français ?",
          a: "Le livret réunit les instructions de prise en main, les consignes de sécurité complètes, les plages de température des programmes et les fiches d'usage pas à pas de votre BloomLab®."
        },
        q2: {
          q: "L'enregistrement de garantie est-il gratuit ?",
          a: "Oui. Le téléchargement du manuel français, l'accès aux fiches d'usage et l'enregistrement de garantie sont entièrement gratuits et sans aucune obligation."
        }
      }
    },
    phytotherapyReset: {
      badge: "Autonomie Botanique",
      title: "Phytothérapie & Reset Homéostasique",
      title_accent: "\"L'Ingénierie au service du vivant.\"",
      subtitle: "Le protocole de régulation profonde par les plantes",
      quote: "Réinitialiser vos systèmes de régulation, pas “juste” détoxifier.",
      intro_editorial: "Le Reset Homéostasique Bloom est un parcours botanique pédagogique de 90 jours pensé pour structurer une routine végétale et d'hygiène de vie durable. Phase après phase, il propose un accompagnement botanique organisé autour de vos habitudes quotidiennes, de votre alimentation et de votre rythme de repos.\n\nGuidé par notre ingénierie botanique et la chronobiologie, vous traversez un parcours structuré : préparation progressive, mobilisation douce, pauses intégratives d'écoute des ressentis (clarté, rythme du soir, vitalité perçue), puis phase de stabilisation et de consolidation.\n\nCe protocole s'inscrit dans une démarche éducative d'hygiène de vie et de bien-être et ne se substitue pas à un avis ni à un traitement médical ; il ne constitue ni un diagnostic ni une allégation thérapeutique.",
      journey: {
        subtitle: "Un voyage de 90 jours en 5 temps",
        text: "Le Reset Homéostasique se déploie en phases successives, chacune avec une intention précise et des plantes ciblées :",
        step0: { title: "Étape 0 – Anamnèse systémique", desc: "L’intelligence ALMA cartographie vos terrains biologiques (T1–T10) pour personnaliser le protocole : on ne lance pas un reset sans savoir où votre corps a besoin d’aide en priorité." },
        phase0: { title: "Phase 0 – Préparation des émonctoires", desc: "Ouverture douce des voies d’élimination (reins, lymphe, intestin, peau) pour que le corps puisse mobiliser, conjuguer et capturer les charges circulantes sans se fragiliser. C’est le socle sur lequel les phases suivantes peuvent agir en profondeur." },
        phase1: { title: "Phase 1 – Relance hépatique", desc: "Travail ciblé sur le foie et la bile pour mobiliser les toxines, relancer la filtration et fluidifier les sorties. Le terrain s'allège, les flux se réorganisent." },
        phase2: { title: "Phase 2 – Équilibre du terrain", desc: "Accompagnement botanique du terrain via des plantes traditionnelles sélectionnées dans le cadre d'une hygiène de vie globale, sans allégation médicale." },
        phase3: { title: "Phase 3 – Stabilisation & Routines", desc: "Consolidation des routines végétales et alimentaires pour ancrer des habitudes quotidiennes durables dans le respect du rythme biologique." },
        pauses: { title: "Les Pauses intégratives", desc: "Entre chaque phase, des pauses de 7 jours permettent à la machinerie enzymatique d’intégrer le travail effectué. Ce ne sont pas des arrêts, mais des temps où votre corps stabilise, ajuste et mémorise : c’est là que le reset devient durable." },
        footer: "En suivant ces phases dans l’ordre, vous ne “faites pas une cure de plantes” : vous accompagnez votre biologie dans un vrai processus de régulation, en respectant ses rythmes, ses seuils et ses capacités d’auto‑réparation."
      },
      description: "Retrouvez votre autonomie avec l'extraction botanique de précision. Le protocole Bloom pour rééquilibrer vos systèmes de régulation profonde.",
      cta_primary: "Démarrer Bloom Complet (59€/mois)",
      cta_secondary: "Découvrir Bloom Lab",
      phases: {
        activation: "Activation",
        metabolism: "Métabolisme",
        preparation: "Préparation",
        regeneration: "Régénération"
      },
      chronobiology: {
        title: "Chronobiologie du Vivant",
        description: "Respectez les rythmes circadiens pour une efficacité maximale du Totum."
      }
    },
    alma_recommendation: {
      badge: "Orientation Personnalisée",
      title: "Par où commencer",
      title_accent: "votre voyage ?",
      description: "Nous vous recommandons de débuter par un bilan personnalisé avec ALMA pour identifier vos besoins prioritaires ou de plonger dans la Science du Totum pour comprendre notre vision.",
      cta_primary: "Faire mon bilan",
      cta_secondary: "Science du Totum",
      quote: "Retrouvez votre autonomie botanique par la compréhension de votre terrain."
    },
    newsletter: {
      title: "Rejoignez la communauté Bloom",
      subtitle: "Recevez nos protocoles saisonniers, conseils de terrain et exclusivités botaniques.",
      placeholder: "votre@email.com",
      button: "S'inscrire",
      success: "Bienvenue dans l'écosystème Bloom.",
      privacy: "Vos données sont protégées et ne seront jamais partagées."
    },
    admin_newsletter: {
      title: "Gestion Newsletter",
      generate: "Générer la prochaine édition",
      approve: "Approuver & Envoyer",
      history: "Historique des envois",
      preview: "Aperçu de l'édition",
      status_draft: "Brouillon",
      status_sent: "Envoyé",
      status_scheduled: "Planifié"
    },
    christmasOffer: {
      banner: "🎄 Offre de Noël : BloomLab® Solo à {offerPrice} € au lieu de {regularPrice} €, jusqu'au 18 décembre",
      badge: "Offre de Noël",
      lowestPrice30d: "Prix le plus bas des 30 derniers jours : {regularPrice} €",
      validity: "Offre valable du 3 au 18 décembre 2026 inclus",
      installment3x: "3 × {installment} € sans frais",
      orderCta: "Je commande ma BloomLab — {offerPrice} €",
      deliveryBeforeChristmas: "Commandez avant le 19 décembre pour une livraison avant Noël (France métropolitaine)."
    }
  },
  en: {
    seo: {
      home: {
        title: "BloomLab®: Precision Botanical Extractor | Bloom by BotaniK",
        description: "Discover the BloomLab® extractor: inert 304 stainless steel, degree-accurate thermal control, and patented vortex agitation for pure homemade plant preparations.",
        h1: "BloomLab®: Precision Botanical Extractor for Mastering Homemade Preparations",
        intro: "Unlock the plant totum. BloomLab® is the precision botanical extractor designed to master homemade preparations while keeping the living matrix intact.",
      },
      machine: {
        title: "BloomLab® | Precision Botanical Extraction for Systemic Terrain Health",
        description: "Unique fusion of modern science and herbalism. Master sequential A/B extraction, unlock the plant Totum, and support your biological terrain balance.",
        h1: "The art of precision botanical extraction for systemic terrain health",
        intro: "Welcome to the era of terrain wellness. Bloom by BotaniK brings precision botanical extraction to homemade preparations and cellular homeostasis.",
      },
      extraction: {
        title: "Botanical Extraction: Complete Guide to Methods, Solvents & Parameters | Bloom",
        description: "Infusion, decoction, maceration, sequential A/B extraction: compare methods, choose the right solvent, and master temperature and agitation to unlock the botanical Totum.",
        h1: "Botanical extraction: a complete guide to methods, solvents and parameters",
        intro: "Infusion, decoction, maceration, sequential extraction: compare methods, choose the right solvent and master temperature and agitation to unlock the botanical Totum.",
      },
      infusion: {
        title: "Homemade Botanical Infusion: Method & BloomLab | Bloom by BotaniK",
        description: "Discover precision botanical infusion with BloomLab: selected plants, guided recipes, infused oils, and homemade preparations.",
        h1: "Homemade Botanical Infusion: From Plant to Preparation",
        intro: "Botanical infusion is not merely pouring hot water on plants. It relies on a precise balance between the plant, the solvent, temperature, time, and gentle agitation.",
      },
      infuseur: {
        title: "BloomLab® Precision Botanical Extractor | Totum Extraction & Infusions",
        description: "Discover BloomLab®, the precision botanical extractor for plant totum extraction. Master low-temperature maceration for pure natural remedies.",
        h1: "BloomLab: Precision Botanical Extractor and Plant Totum Infuser",
        intro: "BloomLab® is the professional-grade botanical extractor designed to transform your plants into high purity totum extracts.",
      },
      pillar: {
        title: "Botanical Extractor & Totum: The Ultimate Precision Extraction Guide",
        description: "Everything about the BloomLab® botanical infuser. Extractors comparison, maceration, and gentle thermal activation of resins and aromatics for pure natural care.",
      },
      herbarium: {
        title: "Herbalism & Plant Remedies | The Bloom Systemic Herbarium",
        description: "Medicinal plants directory and botanical extraction protocols. Create your own natural remedies and DIY phytotherapy with thermal precision.",
      },
      shop: {
        title: "BloomLab Shop | Buy a Precision Botanical Extractor | Bloom",
        description: "Get the best countertop botanical infuser. Food-grade 304 stainless steel chamber, regulated thermoregulation, ideal for botanical oils, butters, infusions, and glycerin macerates.",
      },
      blog: {
        title: "Phytotherapy & Extraction Blog: The Art of Totum | Bloom",
        description: "Deep dives into home botanical extraction, natural skincare, and plant remedies. Become an expert in precision herbal infusion."
      },
      how_it_works: {
        title: "Home Botanical Infusion: How does it work? | BloomLab®",
        description: "Complete guide on how home botanical infusion works. Master precision extraction temperature and time for your natural remedies.",
      },
      manifesto: {
        title: "Our Botanical Precision Laboratory | Bloom by BotaniK",
        description: "The Bloom vision: bridging traditional herbalism and modern science. Your botanical extractor for daily botanical autonomy.",
      },
      reset: {
        title: "Systemic Protocols & Terrain | Precision Phytotherapy",
        description: "Systemic reset protocol to restore homeostasis. The alliance of clays, zeolites and plants extracted by precision for a balanced terrain.",
      },
      infusion_guide: {
        title: "Botanical Infusion: The Complete Guide to Natural Remedies",
        summary: "At Bloom by BotaniK, we explore botanical heritage with structured educational rigor. With BloomLab®, prepare your aqueous, oil-based, or glycerin botanical infusions at controlled temperatures while respecting heat-sensitive compounds.",
        faq_title: "Frequently Asked Questions about Botanical Infusion",
        faq: [
          {
            q: "What is the difference between a classic herbal tea and a Bloom botanical infusion?",
            a: "Where a classic herbal tea simply pours boiling water, Bloom botanical infusion uses BloomLab®'s controlled thermal profiles to support gentler, repeatable extractions."
          },
          {
            q: "Why choose low-temperature extraction for your botanical preparations?",
            a: "Excessive heat degrades fragile enzymes and volatile aromatics. Staying within controlled lower ranges (40–55°C depending on the solvent) helps preserve heat-sensitive plant fractions."
          },
          {
            q: "How to make your own botanical preparations with BloomLab®?",
            a: "BloomLab® provides guided parameters for your homemade preparations. In a few simple steps, you select time and temperature to craft infused oils, balms, and aqueous or glycerin extracts."
          },
          {
            q: "What is the Totum of a plant?",
            a: "The Totum refers to the whole spectrum of plant compounds working together rather than a single isolated synthetic molecule."
          },
          {
            q: "What sets BloomLab® apart for home preparation?",
            a: "BloomLab® combines controlled heating, cyclic stirring, and a food-grade 304 stainless steel chamber for repeatable home botanical preparation."
          }
        ]
      },
      oil: {
        title: "Infused Oils & Macerates: Liposoluble Extraction Guide | BloomLab",
        description: "Learn to create laboratory-quality infused oils and macerates. Low-temperature extraction of liposoluble actives for care and remedies.",
        h1: "The Art of Infused Oils and Botanical Macerates",
        intro: "Capture botanical gold. Precision lipid extraction releases molecules water cannot reach, for deep skin and system care.",
      },
      adaptogens: {
        title: "Adaptogenic Plants: Resilience and Systemic Balance | Bloom",
        description: "Expert guide on adaptogenic plants: Ashwagandha, Rhodiola, Ginseng. How to extract their totum to support homeostasis against stress.",
        h1: "Adaptogenic Plants: Autonomy and Resilience",
        intro: "Give your body the tools to adapt. Discover how precision extraction of adaptogenic plants unlocks your vitality potential.",
      },
      keywords: "totum extraction, botanical laboratory, botanical autonomy, botanical infusion, art of extraction, medicinal plants, natural remedies, herbal teas, home remedies, medicinal plant remedies, phytotherapy, BloomLab",
      alt: {
        bloomlab: "BloomLab Machine - Botanical Infusion, Herbal Teas, Natural Medicinal Plant Remedies",
        extracteur: "BloomLab Botanical Extractor - #1 in France for botanical infusion, herbal teas, home remedies, and homemade cosmetics",
        herbs: "Medicinal plants, botanical infusion, and herbal teas - Bloom by BotaniK Totum Extraction Guide - Natural home remedies",
        lab: "Bloom Botanical Laboratory - Research in precision phytotherapy, medicinal plant remedies, and botanical extraction",
        reset_hero: "Phytotherapy Reset - Bloom by BotaniK - Botanical infusion and natural home remedies",
        phase0: "Phase 0: Emunctories and Natural Drainage - Botanical infusion and medicinal herbal teas",
        phase1: "Phase 1: Hepatic Boost and Terrain Reset - Natural medicinal plant remedies",
        phase2: "Phase 2: Blood Purity and Anti-inflammation - Herbal teas and botanical extracts",
        phase3: "Phase 3: Stabilization & Immune Strengthening - Natural home remedies",
      }
    },
    nav: {
      accueil: "HOME",
      pourquoi_bloom: "WHY BLOOM",
      pourquoi_bloom_sub: {
        manifeste: "The Manifesto",
        audit: "Start Here / Diagnosis"
      },
      methode_ab: "THE A/B METHOD",
      methode_ab_sub: {
        extraction: "Precision Extraction",
        bloomlab: "BloomLab® Extractor",
        guide_methodes: "Botanical Extraction Guide",
        totum: "The Plant Totum"
      },
      votre_pratique: "YOUR PRACTICE",
      votre_pratique_sub: {
        culinaire: "Botanical Cuisine",
        cosmetique: "Homemade Cosmetics",
        systemique: "Systemic Protocols",
        herbier: "The Herbarium"
      },
      transmission: "TRANSMISSION",
      transmission_sub: {
        bibliotheque: "Scientific Library",
        faq: "FAQ",
        contact: "Contact Us"
      },
      decouvrir: "DISCOVER",
      decouvrir_sub: {
        how_it_works: "BloomLab: How does it work?",
        herbier: "The Herbarium",
        recettes: "10 Free Recipes"
      },
      apprendre: "LEARN",
      apprendre_sub: {
        preparations: "Advanced Preparations",
        cosmetiques: "Homemade Cosmetics",
        bibliotheque: "Protocol Library"
      },
      boutique_nav: "SHOP",
      boutique_sub: {
        bloomlab: "BloomLab Extractor",
        kits: "Plant Kits",
        abonnement: "Digital Subscriptions"
      },
      abonnement: "Digital Subscriptions",
      marque: "THE BRAND",
      marque_sub: {
        manifeste: "Our Manifesto",
        contact: "Contact"
      },
      compte: "MY ACCOUNT",
      compte_sub: {
        espace: "Member Area"
      },
      guide: "Guide",
      herbarium: "Herbarium",
      blog: "Botanical Journal",
      chat: "Alma Chat",
      shop: "Shop",
      account: "Account",
      manifesto: "Manifesto",
      culinary: "Culinary Atelier",
      cosmetics: "Cosmetics",
      reset: "Systemic Protocols",
      universes: "The 3 Universes",
      cart: "Cart"
    },
    home2026: {
      hero: {
        h1: "Create your homemade botanical care with laboratory precision. No chemicals, no dependence, no compromise.",
        subtitle: "The BloomLab is designed to prepare your plant-based extracts at home in a few hours: infused oils, serums, and aqueous or glycerin preparations.",
        cta_primary: "I discover the BloomLab",
        cta_secondary: "See offers"
      },
      problem: {
        title: "You lose a large part of your plants' benefits with traditional methods.",
        content: "Classic infusion, bain-marie or artisanal maceration do not capture all active principles. Poorly controlled temperature destroys fragile molecules, while too short a time leaves the benefits trapped in the plant fibers. Result: you waste your plants and your efforts.",
        cta: "Discover the solution"
      },
      solution: {
        title: "BloomLab: precision extraction at home.",
        content: "Thanks to millimetric control of time, temperature and agitation, the BloomLab releases all your plants' active principles. Its 304 stainless steel tank, guided programs and simplified cleaning make it the essential tool for your health autonomy.",
        cta: "How does it work?"
      },
      universes: {
        title: "One machine, three universes of care.",
        culinaire: {
          title: "Culinary",
          desc: "Infused oils, aromatic butters, gastronomic elixirs without bitterness.",
          cta: "See culinary recipes"
        },
        cosmetique: {
          title: "Cosmetic",
          desc: "Face serums, hair oils, regenerating balms 100% pure.",
          cta: "Discover cosmetic care"
        },
        phytotherapie: {
          title: "Phytotherapy",
          desc: "Oil and glycerin macerates and concentrated infusions.",
          cta: "Explore protocols"
        }
      },
      comparison: {
        title: "BloomLab vs Bain-Marie: the difference is clear.",
        headers: ["Criterion", "Bain-Marie", "BloomLab"],
        rows: [
          ["Thermal control", "Uncertain (frequent variations)", "Guided regulation (mfr. nominal spec)"],
          ["Active yield", "Variable depending on the plant", "Optimized extraction by design"],
          ["Preparation time", "Several weeks", "A few hours"],
          ["Cleaning", "Tedious", "Fast"],
          ["Safety", "Vapors, risk of burning", "Closed circuit"]
        ]
      },
      testimonials: {
        title: "Verified reviews on Amazon.fr.",
        list: []
      },
      offers: {
        title: "Choose your configuration.",
        solo: {
          title: "BloomLab Solo",
          price: SOLO_PRICE_LABEL,
          tag: "Essential",
          desc: "BloomLab® 304 steel machine + Micrometric filter basket + 100-recipe digital guide",
          cta: "Add to cart"
        },
        signature: {
          title: "Signature Pack",
          price: "269 €",
          tag: "Most Popular",
          desc: "BloomLab® + Apothecary kit + Complete Herbarium + Clay Duo + 3 months Premium Academy",
          cta: "Order the Pack"
        },
        mention: "Payment in 3 installments without fees. Shipping within 24/48h."
      },
      guarantee_faq: {
        title: "14-day legal withdrawal + 30-day commercial trial.",
        guarantee: "14-day EU statutory withdrawal right plus 30-day commercial trial window (see Shipping & Returns).",
        faq: [
          {
            q: "Is it complicated to use?",
            a: "Not at all. The BloomLab has pre-recorded programs. Just choose your preparation, add your ingredients and let the machine work for you."
          },
          {
            q: "What can I create with BloomLab?",
            a: "Botanical care oils, serums, aromatic butters, glycerin and aqueous macerates, and alcohol mother tinctures (using Tincture mode with anhydrous ≥75% ABV in a ventilated room per manual safety rules, or sealed glass jar outside the machine for diluted hydroalcoholic mixtures)."
          },
          {
            q: "Why is it better than a bain-marie?",
            a: "The bain-marie does not allow a stable temperature, which often degrades the active principles. BloomLab guarantees optimized extraction and a considerable time saving."
          }
        ]
      },
      newsletter: {
        title: "Receive 10 free recipes to start.",
        desc: "Expert advice, seasonal recipe, customer testimony every Tuesday.",
        cta: "Sign up for free"
      }
    },
    universes: {
      title: "One Single Machine. Three Universes of Botanical Practice Every Day.",
      subtitle_part1: "The BloomLab is the concrete alternative you've been waiting for: a machine that transforms your plants into active botanical care, without chemistry, without waste, without dependence. In 2026, it is no longer just about consuming, but about taking an active role in your well-being. And it starts with the right extraction.",
      subtitle_part2: "🔬 Precise Extraction, the Key to Efficacy\nWith traditional methods (open infusion, bain-marie, unregulated maceration), a large portion of active compounds stays trapped in the plant fibers or degrades under uncontrolled heat.\n\nThe BloomLab changes the game. Thanks to millimetric control of temperature, time, and agitation, it releases the plant totum – the full spectrum of the plant's delicate compounds, while preserving heat-sensitive actives.",
      tabs: { culinaire: "Culinary", cosmetique: "Cosmetic", phytotherapie: "Phytotherapy" },
      descriptions: {
        culinaire: "1. Digestive Health: Bitter plants (gentian, artichoke) are precious allies. With precision extraction, you recover all their bitter and cholagogue power.",
        cosmetique: "2. Natural Beauty: Care oils (calendula, arnica) infused at low temperatures preserve their emollient and regenerating properties. Without preservatives.",
        phytotherapie: "3. Global Well-being: Depurative plants (dandelion, burdock) extracted according to the optimal protocol support your vitality without attacking your body."
      },
    },
    footer: {
      description: "Biological resilience engineering through precision botanical extraction.",
      legal: "Legal Mentions",
      privacy: "Privacy Policy",
      cookies: "Cookies",
      cgv: "Terms of Service"
    },
    common: {
      discover: "Discover",
      add_to_cart: "Add to cart",
      loading: "Loading...",
      back: "Back",
      start_now: "Start now",
      details: "Details",
      see_more: "Learn more"
    },
    home: {
      hero: {
        intro: "Introduction",
        onboarding: "Onboarding",
        title: "The botanical extractor<br/>that reveals the totum<br/>of your plants.",
        description: "Master the art of botanical infusion with precision. Discover how the BloomLab® botanical extractor allows you to control temperature, time, and solvents for your natural remedies.",
      },
      extractionGuide: {
        badge: "Reference Guide — Botanical Autonomy",
        title: "Precision Botanical Extraction:",
        subtitle: "The BloomLab Expert Guide",
        description: "Master solvents, precise temperatures, and botanical infusion protocols to reveal the power of the plant Totum at home with BloomLab® extractor.",
        cta_read: "Read the complete guide",
        cta_buy: "Buy BloomLab",
        cta_discover: "Discover BloomLab"
      },
      understandingInfusion: {
        sidebar_label: "I. Home Botanical Infuser",
        h2: "Botanical Infuser & Well-being: The Home Ritual",
        intro: "A home botanical extractor like BloomLab® works with filtered water, virgin carrier oils, butter, vegetable glycerin, and anhydrous food-grade alcohol (via Tincture ≥75% ABV without water under manual safety rules; diluted hydroalcoholic macerations are prepared in a sealed jar outside the device). Master infusion, decoction, tinctures, and maceration with adjustable temperature and time.",
        cards: [
          {
            title: "Infusion",
            text: "The plant is placed in contact with a hot liquid for a defined period. This method is generally suited to leaves, flowers and delicate plant parts."
          },
          {
            title: "Decoction",
            text: "The plant is kept in a hot liquid to work with denser parts, such as certain roots, barks or seeds."
          },
          {
            title: "Maceration",
            text: "The plant remains in contact with a solvent for a longer period. The solvent may be water-based, oil-based, or glycerin-based, depending on the preparation."
          },
          {
            title: "Controlled extraction",
            text: "Time, temperature and agitation are controlled to make the preparation more consistent and reproducible, according to the plant and solvent used."
          }
        ],
        bloomlab_h2: "What BloomLab adds",
        bloomlab_text: "BloomLab does not replace traditional methods: it gives them a more precise framework. Depending on the preparation, it helps control time, temperature and agitation so that the same protocol can be reproduced more consistently.",
        cta: "Discover BloomLab",
        safety_note: "Botanical preparations should be used according to the relevant recipe. Bloom content is educational and does not replace medical advice."
      },
      cards: {
        welcome: {
          title: "Ancestral knowledge, incomplete until yesterday",
          description: "Infusing in hot water, macerating in oil, macerating in glycerin: our ancestors already knew that each solvent reveals different molecules. What was missing was consistency — reproducing the same result, plant after plant."
        },
        what_we_do: {
          title: "What modern precision brings",
          description: "We combine this ancestral knowledge with the BloomLab machine, which calibrates solvent, temperature, and duration according to the structure of each plant — to faithfully reveal its Totum, without approximation."
        },
        in_app: {
          title: "In this app",
          description: "Explore the systemic Herbarium, access your Reset protocols, master the art of infusion through our workshops, and learn to read your own biological terrain with ALMA's help."
        },
        start: {
          title: "Where to start?",
          description: "Discover BloomLab's 3 levels of expertise: culinary, cosmetic, and expert protocol. Learn to master the machine and its levels to unlock your botanical autonomy.",
          cta: "See the machine"
        }
      },
      science: {
        badge: "Philosophy",
        title: "The science of Totum",
        description: "The plant is a living intelligence that cannot be reduced to a single isolated molecule. Our approach is based on respecting this biological complexity.",
        q1: {
          title: "What is Totum?",
          subtitle: "THE ENTIRETY OF LIFE",
          description: "Totum is the set of active principles of a plant. Unlike the industrial approach that isolates a molecule, Totum preserves the natural synergy where each compound modulates and supports the action of others."
        },
        q2: {
          title: "Why this approach?",
          subtitle: "BIOLOGICAL RESPONSE",
          description: "The body better recognizes the complex structures of Totum. This biological \"language\" allows for optimal assimilation and reduces the side effects often linked to isolated and over-concentrated actives."
        },
        q3: {
          title: "Our reading of the body",
          subtitle: "INTERCONNECTED SYSTEMS",
          description: "We do not treat isolated symptoms. Stress, immunity, inflammation, and microbiota form a unique terrain. Bloom focuses on restoring the global regulation of these interconnected systems."
        },
        q4: {
          title: "The meaning of extraction",
          subtitle: "REVEALING THE POWER",
          description: "Extraction is the art of revealing the different families of compounds in a plant. BloomLab allows you to master this process to capture the pure essence of Totum adapted to your specific terrain."
        }
      },
      alternative: {
        title: "Another way",
        quote: "\"Engineering for life.\"",
        q1: {
          title: "Why another way?",
          description: "Faced with the fragmentation of modern routines that exhaust themselves masking signals, we propose to return to the source: the regulation of deep biological systems."
        },
        q2: {
          title: "Botanical Autonomy",
          description: "Autonomy is not isolation; it is mastery through knowledge. Understanding your body and mastering your own botanical tools is the ultimate act of freedom."
        },
        q3: {
          title: "The Bloom difference",
          description: "We do not seek the accumulation of actives, but the coherence of the gesture. Each Bloom protocol is an education in the living, combining scientific rigor and botanical respect."
        },
        q4: {
          title: "A deep vision",
          description: "Daily botanical care is a dialogue. We teach you to read the messages of your skin, your energy, and your rhythms to respond with clarity and precision."
        }
      },
      way: {
        badge: "Orientation",
        title: "Find your way",
        description: "Each journey starts with an intention. Identify the entry point that resonates with your current need.",
        discover: {
          title: "Discover the brand",
          description: "Dive into the Bloom universe, our history, and our vision of Totum through our thematic dossiers and our manifesto.",
          cta: "Manifesto"
        },
        solution: {
          title: "Natural Skincare & DIY",
          description: "Create your own natural serums and cosmetics with the BloomLab® botanical extractor. Access our precision tool shop directly.",
          cta: "The Shop"
        },
        reset: {
          title: "Systemic Reset",
          description: "Ready for a deep transformation? Enter the Reset protocol to rebalance your regulation systems.",
          cta: "The Reset"
        },
        more: {
          title: "Go further",
          description: "Explore the systemic Herbarium to deepen your knowledge of plants or participate in our expert workshops.",
          cta: "The Herbarium"
        }
      },
      featured: {
        badge: "Signature Protocol",
        title: "The Homéostasique Reset",
        description: "A 21-day journey to reset your natural mechanisms. The power of Totum at your fingertips.",
        cta: "Discover the Protocol",
        items: {
          respiration: { title: "Breathing", subtitle: "Vagus Nerve & thymus", detail: "Autonomic Nervous System" },
          movement: { title: "Movement", subtitle: "Lymph and Fascia", detail: "Lymphatic System" },
          sleep: { title: "Sleep", subtitle: "Night of reconstruction", detail: "Soothing & Repair" },
          nutrition: { title: "Nutrition", subtitle: "Nourishing the terrain", detail: "Metabolism & Vitality" }
        }
      }
    },
    manifesto: {
      nav: {
        back: "Back",
        title: "Bloom Manifesto"
      },
      hero: {
        badge: "DNA & Philosophy",
        title: "The body is not betrayed,",
        title_accent: "it signals.",
        quote: "Your body is not broken. It is locked. We are here to give you the keys to its liberation."
      },
      section1: {
        title: "Our DNA",
        p1: "Bloom by BotaniK was born from a deep conviction: health is not the absence of symptoms, but the presence of vitality. We trace a third way between traditional herbalism and modern science.",
        p2: "We believe in the intelligence of the plant Totum — this complex synergy of molecules that no synthetic chemistry can match. Our mission is to restore this botanical autonomy to you.",
        box: "The alliance of ancestral wisdom and precision engineering."
      },
      section2: {
        title: "The Botanical Signal",
        p1: "The body does not betray you. Inflammation, chronic fatigue, or imbalance are messages. At Bloom, we do not seek to silence the symptom, but to understand the terrain.",
        p2: "Our systemic framework approaches botanical habits as an educational companion — never as a medical treatment or cure.",
        box: ""
      },
      section3: {
        title: "Our Objectives",
        p1: "Our goal is simple: to offer you autonomy in botanical preparation. Thanks to BloomLab®, you become the artisan of your own home infusions and care oils.",
        p2: "We accompany you in creating your own botanical extracts, cosmetic care, and functional cooking, with structured home rigor.",
        box: ""
      },
      section4: {
        title: "The Intelligence of Extraction",
        p1: "Extraction is the bridge between the plant and your daily preparation. BloomLab® supports this process with guided thermoregulation (manufacturer nominal spec, not third-party certified) to limit thermal degradation.",
        phaseA: {
          title: "Respect for the Living",
          description: "Every plant has its rhythm. Controlled parameters respect the molecular structure to help preserve heat-sensitive compounds."
        },
        phaseB: {
          title: "Autonomy through the Tool",
          description: "Having a BloomLab at home gives you a structured home extraction station for culinary and cosmetic rituals."
        },
        footer: "A place for each plant and each plant in its place."
      },
      section5: {
        title: "A Holistic Vision",
        p1: "We do not sell medical cures, we propose an educational care framework. A systemic reading of how habits — nervous, immune, digestive — interact.",
        p2: "Bloom is an education in botanical craft, a return to the source of resilient daily habits."
      },
      section6: {
        title: "Engagement & Rigor",
        p1: "We value clarity because botanical work dislikes guesswork. Ethical sourcing, inert 304 steel materials, documented parameters: these are our pillars.",
        p2: "The third way is one of clarity and excellence."
      },
      section7: {
        title: "Make your well-being flourish.",
        p1: "Joining Bloom is choosing to no longer endure. It's entering an ecosystem where knowledge and tools come together to serve your vitality.",
        p2: "",
        box: "Bloom by BotaniK: Engineering at the service of your inner pharmacy."
      },
      cta: {
        badge: "Join the Ecosystem",
        title: "Ready to release your terrain?",
        buttons: {
          bloomlab: "Discover BloomLab",
          kits: "Explore botanical kits",
          protocols: "See protocols",
          approach: "Understand our approach"
        }
      }
    },
    library: {
      hero: {
        badge: "The Intelligent Herbarium",
        title: "The Living",
        title_accent: "Library.",
        description: "Explore our unified botanical database. Protocols, dosages, and synergies for each terrain.",
        search_placeholder: "Search for a plant (e.g., Lemon Balm, Nettle...)"
      },
      categories: {
        title: "The Three Dimensions",
        subtitle: "Explore plant intelligence by use.",
        therapeutic: { name: "Therapeutic", desc: "Access the complete directory of therapeutic plants and their extraction protocols." },
        culinary: { name: "Culinary", desc: "Access the complete directory of culinary plants and their extraction protocols." },
        cosmetic: { name: "Cosmetic", desc: "Access the complete directory of cosmetic plants and their extraction protocols." },
        explorer: "Explore",
        fiches: "files"
      },
      inventory: {
        title: "The Complete Inventory",
        description: "A unique directory grouping all the plants of the Bloom ecosystem. Click on a plant to access its complete protocol file."
      },
      features: {
        badge: "File Content",
        title: "Botanical precision.",
        item1: { title: "Terrain Signature", desc: "Which systemic dimension does the plant activate?" },
        item2: { title: "Bloom Parameters", desc: "Exact temperature, duration, and solvent for extraction." },
        item3: { title: "Sensory Signature", desc: "Aromatic profile and expert culinary synergies." },
        item4: { title: "Traceability", desc: "Sourcing advice and Totum grade purity criteria." }
      },
      header: {
        category: "Systemic Reset",
        subtitle: "Protocol Files",
        info: "Reset O included • 93 premium files",
        title: "Homéostasique Reset",
        description: "A protocol for deep systemic regulation."
      },
      free: {
        title: "Reset O (Fundamentals)",
        badge: "FREE ACCESS",
        description: "Daily hygiene without compromise. Adopt these fundamental practices before engaging in systemic phytotherapy protocols.",
        action: "Action",
        recipes: {
          respiration: {
            name: "Vagus Nerve & Thymus Breathing",
            target: "Autonomic Nervous System",
            description: "Breathing exercises to activate the vagus nerve and stimulate the thymus."
          },
          mouvement: {
            name: "Lymph & Fascia Movement",
            target: "Lymphatic System",
            description: "Physical exercises at your own pace to activate the lymph and release the fascia."
          },
          sommeil: {
            name: "Sleep Hygiene",
            target: "Soothing of tensions",
            description: "Sleep at regular hours to soothe tensions and chronic fatigue."
          },
          chronobiologie: {
            name: "Chronobiology & Nutrition",
            target: "Metabolism",
            description: "Respect the body's chronobiology. Fast for 8h, 12h, or 16h when you can."
          }
        }
      },
      premium: {
        title: "Premium Protocols",
        badge_locked: "LOCKED",
        unlock: "Unlock",
        others: "+ 48 other recipes",
        cta_premium: "Discover Bloom Premium",
        recipes: {
          kit_renaissance: { name: "Renaissance Kit (Liver)", desc: "Full protocol · 12 plants · 84 days" },
          kit_purete: { name: "Blood Purity Kit", desc: "Full protocol · 10 plants · 84 days" },
          kit_nerveux: { name: "Nervous System Elixir", desc: "Active Sequencing · 6 plants" },
          reset_84: { name: "84-Day Reset Protocol", desc: "Full systemic · 15 plants" },
          p1: { name: "Seasonal Elixir", desc: "Biphasic Extraction · 4 plants" },
          p2: { name: "Herbs & Infusions", desc: "Aqueous Extraction · 3 plants" },
          p3: { name: "Adaptogenic Synergy", desc: "Active Sequencing · 5 plants" },
          p4: { name: "Resin & Root Macerate", desc: "Oily Extraction · 6 plants" }
        }
      }
    },
    herbarium: {
      header: {
        title: "The Botanical Directory",
        subtitle: "Totum Intelligence • Systemic Mapping",
        description: "BloomLab® offers you all the keys to create your own natural remedies.",
        search_placeholder: "Search for a plant, an active..."
      },
      filters: {
        all: "All",
        therapeutic: "Therapeutic",
        culinary: "Culinary",
        cosmetic: "Cosmetic"
      },
      card: {
        premium_access: "Premium Access",
        subscribe: "Subscribe to unlock"
      },
      empty: {
        title: "No plant found",
        description: "Try another search or change category."
      },
      details: {
        back: "Back to Directory",
        science: {
          title: "I. The Science of Totum",
          actives_title: "Key Actives & Polarity",
          evidence_title: "Scientific Evidence"
        },
        engineering: {
          title: "II. BloomLab Engineering",
          why_extraction: "Why extraction?",
          phase_a: "Phase A: Water-soluble",
          phase_b: "Phase B: Fat-soluble",
          temperature: "Temperature",
          time: "Time",
          variable: "Variable"
        },
        protocol: {
          title: "III. Extraction Protocol",
          preparation: "1. Plant Preparation",
          phase_a: "2. Launch Phase A",
          transition: "Safety Transition",
          phase_b: "3. Launch Phase B",
          filtration: "4. Filtration & Finishing"
        },
        usage: {
          title: "III bis. Usage & Safety",
          daily: "Daily Use",
          mode: "Method:",
          dosage: "Dosage:",
          max_dose: "Max dose:",
          duration: "Duration:",
          contraindications: "Contraindications"
        },
        specific_protocols: {
          title: "Specific Protocols",
          params: "Parameters",
          plants: "Plants",
          usage: "Usage",
          max_hours: "max"
        },
        synergy: {
          title: "IV. Synergistic Base",
          cofactors: "Cofactor Supplements",
          levers: "Life Levers"
        },
        expert: {
          title: "The Bloom Expert",
          default_note: "This plant is a pillar of systemic regulation. Its bioavailability is multiplied by the BloomLab extraction.",
          convergence: "Ancestral Convergence",
          synergies: "Synergies",
          precautions: "Precautions"
        },
        terrains: {
          "T1": "Microbiome",
          "T2": "Energy",
          "T3": "Immune Support",
          "T4": "Liver & Daily Balance",
          "T5": "Metabolism",
          "T6": "Hydration & Movement",
          "T7": "Serenity",
          "T8": "Everyday Comfort",
          "T9": "Sleep",
          "T1 (Digestion)": "T1 (Microbiome)",
          "T2 (Énergie)": "T2 (Energy)",
          "T3 (Immunité)": "T3 (Immune Support)",
          "T4 (Élimination)": "T4 (Liver & Daily Balance)",
          "T5 (Poumons)": "T5 (Metabolism)",
          "T6 (Cœur)": "T6 (Hydration & Movement)",
          "T7 (Peau)": "T7 (Serenity)",
          "T8 (Inflammation)": "T8 (Everyday Comfort)",
          "T9 (Vitalité)": "T9 (Sleep)",
          "T10 (Performance)": "T10 (Performance)"
        },
        families: {
          "Bouclier (Modulateur Immunitaire)": "Shield (Immune Modulator)",
          "Moteur (Adaptogène Énergétique)": "Motor (Energy Adaptogen)",
          "Éclat (Détox & Peau)": "Radiance (Detox & Skin)",
          "Souffle (Poumons & Oxygène)": "Breath (Lungs & Oxygen)",
          "Calme (Système Nerveux)": "Calm (Nervous System)",
          "Structure (Articulations & Os)": "Structure (Joints & Bones)",
          "Équilibre (Hormonal)": "Balance (Hormonal)",
          "Pureté (Sang & Lymphe)": "Purity (Blood & Lymph)"
        }
      }
    },
    store: {
      header: {
        title: "Bloom by BotaniK Shop: BloomLab® & Organic Herbs",
        subtitle: "The Modern Apothecary",
        search_placeholder: "Search for a kit, a plant..."
      },
      hero: {
        badge: "Totum Extractor",
        title: "BloomLab® Shop — Your Home Botanical Laboratory",
        description: "Explore our botanical extractors and organic plant infusions. Full access to the Digital Library and 100 recipes is included with your BloomLab®.",
        price_from: "Starting from",
        cta: "Discover"
      },
      grid: {
        results_for: "Results for",
        title: "Our Botanical Extractors & Synergies"
      },
      trust: {
        payment: "100% Secure Payment",
        lab: "Certified Laboratory Quality",
        guarantee: "2-Yr EU Legal Conformity Warranty"
      },
      products: {
        bloomlab: {
          name: "BloomLab® — Precision Botanical Extractor & Infuser",
          subtitle: "BOTANICAL AUTONOMY — PRECISION EXTRACTION 2026",
          description: "A precision botanical extractor for home preparation. Prepare whole-plant infusions, oil macerates, and glycerin extracts with guided thermoregulation (manufacturer nominal spec, not independently certified).",
          bullets: [
            "Low-temperature plant Totum preparation (filtered water, carrier oils, and vegetable glycerin)",
            "Guided thermal sequencing (manufacturer nominal spec, 0°C to 121°C)",
            "Food-grade 304 Stainless Steel 1.2L chamber"
          ]
        },
        pack_signature: {
          name: "Signature Pack — BloomLab® + Complete Herbarium + Digital Library & 100 Recipes Included",
          subtitle: "MOST POPULAR",
          description: "BloomLab® 304 steel machine, Apothecary accessory kit, Complete Herbarium (4 blends), Clay Duo, and full access to the Digital Library & 100 recipes included."
        },
        bundle_apothicaire: {
          name: "Complete Herbarium Pack — 4 Blends + Clay Duo",
          subtitle: "4 ORGANIC PLANT BLENDS + CLAYS DUO",
          description: "Complete bundle bringing together all 4 organic plant blends (Sap, Evening Calm, Freshness & Lightness, Suppleness & Relaxation) and the Zeolite-Bentonite Clay Duo."
        },
        kit_starter: {
          name: "Fundamental Sap Kit",
          subtitle: "VITALITY & STRUCTURE",
          description: "The signature plant blend to support deep vitality. An adaptogenic synergy to accompany daily resilience."
        },
        kit_nuit: {
          name: "Evening Calm Infusion — Organic Valerian & Passionflower",
          subtitle: "EVENING RITUAL",
          description: "A traditional aromatic blend of organic valerian root and passionflower crafted for calm evening infusions."
        },
        kit_digestion: {
          name: "Freshness & Lightness Infusion — Organic Herbs & Aromatics",
          subtitle: "AROMATICS & INFUSIONS",
          description: "A traditional aromatic herbal blend (walnut hull, ginger, rosemary, ginkgo) selected for warm post-meal infusions."
        },
        kit_articulaire: {
          name: "Suppleness & Relaxation Infusion — Meadowsweet, Ginger & Boswellia",
          subtitle: "BOTANICAL SYNERGY",
          description: "Traditional botanical blend of meadowsweet, ginger, and boswellia resin drawn from classic herbalist preparations."
        },
        kit_hiver: {
          name: "Spiced Winter Infusion — Ginger, Clove, Elderberry & Thyme",
          subtitle: "SEASONAL BOTANICALS",
          description: "Aromatic seasonal spice and herbal blend crafted for warming infusions during colder months."
        },
        kit_reset: {
          name: "Clay Duo — Zeolite & Bentonite 6 µm",
          subtitle: "VOLCANIC MINERAL CLAYS",
          description: "Association of natural zeolites and bentonites (70:30, 6 µm micronized) for domestic mineral and botanical preparations."
        },
        freemium_access: {
          name: "Discovery Access — 10 Free Recipes",
          subtitle: "YOUR ENTRY POINT",
          description: "Explore the Bloom universe with a selection of 10 guided recipes to start your first infusions."
        },
        premium_access: {
          name: "Digital Library & 100 Recipes — Included with BloomLab®",
          subtitle: "INCLUDED WITH YOUR MACHINE",
          description: "Full access to the Digital Library and 100 recipes is included directly with your BloomLab® with no separate subscription."
        }
      }
    },
    cosmetics: {
      header: {
        badge: "360° Vision",
        badge_alt: "Total Beauty",
        title: "Cosmetic Care",
        subtitle: "Professional Grade",
        description: "The skin is a major emunctory. BloomLab's laboratory-level extraction allows you to formulate your topical treatments with ultra-precise parameters, in perfect synergy with your internal protocols."
      },
      filters: {
        search_placeholder: "Search for a recipe, a need, a plant...",
        body_zone: "Body area",
        skin_type: "Skin type",
        all: "All"
      },
      sidebar: {
        title: "Formulated Recipes",
        no_results: "No recipes match your filters.",
        reset: "Reset",
        rules: {
          title: "BloomLab Golden Rules",
          rule1: "Sacred temperature: Never exceed 50°C to preserve fatty acids and vitamins.",
          rule2: "Lab volume: Formulate in 750ml batches for 6 months of autonomy.",
          rule3: "Vitamin E: Mandatory for the preservation of oils."
        }
      },
      details: {
        intro: "Bloom cosmetic recipes and protocols allow you to create your own systemic serums and elixirs without synthetic chemistry.",
        phase_a: {
          title: "Phase A",
          solvent: "Solvent",
          plant: "Plant"
        },
        phase_b: {
          title: "Phase B",
          solvent: "Solvent",
          plant: "Plant"
        },
        protocol: {
          title: "BloomLab Protocol",
          step1: "1. Primary Extraction (Phase A)",
          step2: "2. Thermal Transition",
          step3: "3. Secondary Integration (Phase B)",
          step4: "4. Filtration & Finishing"
        },
        footer: {
          usage: "Packaging & Usage",
          safety: "Storage & Precautions",
          synergy: "360° Synergy (Bloom Logic)"
        }
      }
    },
    culinary: {
      header: {
        badge: "Culinary Art",
        badge_alt: "Aromatic Precision",
        title: "The Culinary Workshop",
        subtitle: "Extraction & Gastronomy",
        description: "From the kitchen to the pharmacy, just one machine. BloomLab helps limit evaporation of volatile aromatics compared to open boiling thanks to precise temperature control."
      },
      search: {
        placeholder: "Ex: Rosemary, Woody, Honey...",
        button: "Search",
        results_for: "Results for",
        all_profiles: "All aromatic profiles",
        count_label: "culinary sheet(s)",
        no_results: "No sheets found",
        no_results_desc: "Try broadening your search by aroma or plant."
      },
      card: {
        premium_badge: "Premium Recipe Sheet",
        unlock_label: "Unlock with Bloom Complet",
        profile_label: "Culinary Profile",
        extraction_title: "BloomLab Extraction Parameters",
        synergies_title: "🤝 Synergies & Pairings",
        associations_label: "Best associations:",
        chef_tip: "Chef's Tip",
        params: {
          oil: "Finishing Oil",
          butter: "Butter / Ghee",
          honey: "Aromatic Honey",
          vinegar: "Infused Vinegar",
          sugar: "Flavored Sugar",
          temp: "Temp:",
          time: "Time:",
          ratio: "Ratio:",
          solvent: "Solvent:",
          usage: "Usage:"
        }
      }
    },
    product_detail: {
      back: "Back to shop",
      add_to_cart: "Add to cart",
      shipping_info: "Secure payment · Shipping within 48h",
      reviews_count: "reviews",
      view_alt: "View",
      disclaimer: "is a botanical preparation product. It does not constitute a medical device and is not intended to diagnose, treat or cure diseases."
    },
    cart: {
      empty: {
        title: "Your cart is empty",
        subtitle: "Explore our shop and discover our botanical autonomy solutions.",
        button: "Back to shop"
      },
      header: {
        badge: "Your Selection",
        title: "The Coherence of your Terrain.",
        subtitle: "Each element of your cart has been chosen to enrich your daily botanical practice and autonomy."
      },
      why_works: {
        title: "Why does this set work?",
        bloomlab: "Acquiring BloomLab® includes full access to the Digital Library and 100 recipes at no extra subscription fee.",
        remedies: "Your selection of organic botanical blends pairs smoothly with your daily culinary and aromatic infusions.",
        offer_badge: "Digital Library Included",
        offer_desc: "Full access to the Digital Library and 100 recipes is included with your BloomLab® purchase.",
        lab_grade: "Laboratory grade protocols"
      },
      upsell: {
        title: "Digital Library Included with BloomLab®",
        description: "Full access to the Digital Library and 100 recipes is included with your BloomLab® with no separate paid subscription.",
        button: "Discover BloomLab®"
      },
      recommended: {
        title: "Recommended Complements",
        bloomlab_title: "The BloomLab®",
        bloomlab_desc: "Prepare your own whole-plant infusions, oil macerates, and glycerin extracts in food-grade 304 steel.",
        bloomlab_btn: "Discover the instrument",
        premium_title: "Digital Library & 100 Recipes Included",
        premium_desc: "Full access to the Digital Library and 100 recipes is included directly with your BloomLab®.",
        premium_btn: "Discover BloomLab®"
      },
      shipping: {
        title: "Shipping method",
        free: "Free",
        more_for_free: "Add {amount} more sachet(s) to benefit from free shipping!",
        remedies_note: "Note: Free shipping for orders of 3 sachets or more.",
        methods: {
          mondialrelay: "Mondial Relay (4-5d)",
          mondialrelay_desc: "Pick-up point of your choice",
          colissimo: "Colissimo Home Delivery (48h-72h)",
          colissimo_desc: "Rate adjusted to order weight",
          laposte: "La Poste Tracked (48h)",
          laposte_desc: "Postal rate based on parcel weight",
          express: "Chronopost Express (24h)",
          express_desc: "Express weight-based delivery"
        }
      },
      summary: {
        title: "Summary",
        subtotal: "Subtotal",
        shipping: "Shipping",
        free: "Free",
        total: "Total",
        checkout: "Proceed to checkout",
        secure: "100% secure payment",
        guarantee: "2-Year Legal Conformity Warranty",
        guarantee_desc: "Each BloomLab is certified Food Grade 304 Stainless Steel and individually tested.",
        shipping_24h: "24h Shipping",
        shipping_desc: "Carefully prepared in our workshop in France. Tracking number sent upon shipping."
      },
      engagement: {
        title: "Bloom Commitment",
        refund_title: "Satisfied or Refunded:",
        refund_desc: "You have 14 days to change your mind after receiving your order.",
        data_title: "Personal Data:",
        data_desc: "Your information is processed in accordance with our Privacy Policy and GDPR.",
        support_title: "After-Sales & Support:",
        support_desc: "A question? Contact us at contact@bloombybotanik.com."
      }
    },
    checkout: {
      steps: {
        info: "Information",
        shipping: "Shipping",
        payment: "Payment"
      },
      header: "Order Finalization",
      client_info: {
        title: "Client Information",
        individual: "Individual",
        professional: "Professional",
        company: "Company Name",
        vat: "VAT Number",
        first_name: "First Name",
        last_name: "Last Name",
        email: "Email",
        phone: "Phone"
      },
      shipping: {
        title: "Shipping Address",
        address: "Address",
        zip: "Zip Code",
        city: "City"
      },
      payment: {
        title: "Secure Payment",
        stripe: "Credit Card (Stripe)",
        paypal: "PayPal",
        secure_note: "Your banking data is encrypted and never stored."
      },
      summary: {
        title: "Your Order",
        quantity: "Quantity:",
        shipping_free: "Free",
        total: "Total",
        premium_logistics: "Premium Logistics",
        premium_logistics_desc: "Priority shipping within 24h. Eco-designed and secure packaging. Real-time tracking via SMS and Email."
      },
      actions: {
        cancel: "Cancel",
        processing: "Processing...",
        pay: "Pay now",
        continue: "Continue"
      },
      confirmation: {
        title: "Thank you for your order!",
        order_number: "Your order number is",
        conf_sent: "Confirmation sent",
        conf_desc: "An email with your invoice has been sent to",
        logistics: "Logistics tracking",
        logistics_desc: "You will receive a notification at each step of the journey.",
        download_invoice: "Download invoice",
        back_home: "Back home"
      }
    },
    legal: {
      back: "Back",
      cgv: {
        title: "General Terms of Sale",
        intro: "These conditions govern the acquisition of Bloom by Botanik instruments and preparations. They embody our commitment to transparency and botanical autonomy.",
        sections: [
          {
            title: "1. Philosophy of the Offer",
            text: "Bloom by Botanik offers extraction instruments (BloomLab) and botanical remedies. Our products are not medical devices and do not replace professional medical advice in any case."
          },
          {
            title: "2. Acquisition and Commitment",
            text: "Any order validated on our platform constitutes a firm commitment. Prices are expressed in Euros including tax. Ownership of the instrument is only transferred after full payment."
          },
          {
            title: "3. Shipping and Logistics of the Living",
            text: "We take extreme care in the preparation of your packages. Botanical remedies, by their precious nature, are subject to specific logistical treatment. Delivery times are given as an indication according to partner carriers."
          },
          {
            title: "4. Legal Conformity Warranty",
            text: "The BloomLab appliance is covered by the mandatory 2-year EU legal conformity guarantee for European consumers."
          },
          {
            title: "5. Right of Withdrawal",
            text: "According to the consumer code, you have 14 days to exercise your right of withdrawal, provided the products have not been opened or used."
          }
        ]
      },
      cgu: {
        title: "General Terms of Use",
        intro: "The Bloom digital ecosystem is a space for learning and guidance towards botanical autonomy.",
        sections: [
          {
            title: "1. Scope of the Application",
            text: "The protocols, recipes, and advice provided via the application are intended for well-being support. They do not constitute prescriptions. The user is solely responsible for the use they make of the extractions performed with the BloomLab."
          },
          {
            title: "2. Intellectual Property",
            text: "All content (texts, videos, protocols, reset algorithms) is the exclusive property of Bloom by Botanik. Any reproduction or sharing outside the private framework is strictly prohibited."
          },
          {
            title: "3. Premium Access",
            text: "Access to the expert library and advanced protocols is reserved for Premium subscribers. The subscription is personal and non-transferable."
          }
        ]
      },
      privacy: {
        title: "Privacy Policy",
        intro: "Your biological and digital privacy is sacred. We protect your data with the same rigor with which we select our plants.",
        sections: [
          {
            title: "1. Smart Collection",
            text: "We only collect data necessary to personalize your experience: terrain profile (anamnesis), recipe history, and shipping information."
          },
          {
            title: "2. Use of Data",
            text: "Your data is never sold or assigned. It is used exclusively to refine protocol recommendations and ensure the follow-up of your orders."
          },
          {
            title: "3. Security and Hosting",
            text: "Your information is stored on secure servers compliant with GDPR. We use state-of-the-art encryption protocols for your transactions and profile data."
          },
          {
            title: "4. Your Rights",
            text: "You have a total right of access, rectification, and deletion of your data upon simple request to contact@bloombybotanik.com."
          }
        ]
      },
      mentions: {
        title: "Legal Mentions",
        publisher: {
          title: "Publisher",
          text: "Bloom by BotaniK / Globsell\nHead office: 58 rue Monceau Cs 48756 75380 75008 Paris France\nRegistered at the RCS of Paris under number SIREN 933678898\nIntra-community VAT number: FR07933678898"
        },
        director: {
          title: "Publication Director",
          text: "Publication direction: Bloom by BotaniK Team\nContact: contact@bloombybotanik.com"
        },
        hosting: {
          title: "Hosting",
          text: "Hostinger international LTD\n61 Lordou Vironos Street, 6023 Larnaca, Cyprus"
        },
        contact: {
          title: "Activity and Responsibility",
          text: "Bloom by BotaniK offers botanical extraction devices, botanical products, and associated services for sale. The information provided on the site does not constitute a medical diagnosis or a prescription.\nBloom by BotaniK / Globsell cannot be held responsible for direct or indirect damage resulting from access to or use of the site."
        }
      }
    },
    account: {
      title: "Bloom Member Space",
      subtitle: "Log in to access your herbarium and personalized protocols.",
      back_home: "Back to Home",
      logout: "Logout",
      settings: "Settings",
      security: "Security",
      verify_email: {
        title: "Verify your email address",
        description: "An email verification is necessary to secure your access and unlock premium features.",
        button: "Receive code",
        sent: "Email sent"
      },
      subscription: {
        title: "My Subscription",
        manage: "Manage your access to Bloom expert protocols.",
        premium: "Premium Member",
        free: "Free Member",
        current_plan: "Current Plan",
        next_payment: "Next Payment",
        manage_payment: "Manage payment",
        cancel: "Cancel",
        upgrade_title: "Go to the next level",
        upgrade_desc: "Access the 56 precision kits, the unlimited Herbarium and all expert protocols.",
        upgrade_button: "Subscribe now"
      },
      stats: {
        extractions: "Extractions",
        favorites: "Favorites",
        orders: "Orders"
      },
      plans: {
        title: "Digital Library Included with BloomLab®",
        subtitle: "Full access to the Digital Library and 100 recipes is included with your BloomLab®.",
        monthly: {
          name: "Digital Library & 100 Recipes",
          price: "Included",
          period: "with BloomLab®",
          features: ["Unlimited Herbarium access", "100 documented recipe sheets", "Digital Library included", "No separate subscription"],
          button: "Discover BloomLab®"
        },
        yearly: {
          name: "Bloom Complete (Monthly Box)",
          price: "59€",
          period: "/month",
          save: "Cancel anytime",
          features: ["1 monthly botanical blend (100 ml)", "Printed discovery guide", "Full Library access included", "Alma orientation"],
          button: "Choose Bloom Complete"
        },
        back: "Back to my account"
      }
    },
    machine: {
      hero: {
        badge: "Expertise France — Botanical Autonomy",
        title: "BloomLab® :",
        title_accent: "The precision botanical extractor to master your homemade preparations",
        history_badge: "Millenary Heritage & Botanical Rigor",
        history_title: "Nature must no longer be approximate.",
        history_subtitle: "5,000 years ago, Asia already knew everything about extraction.",
        history_p1: "In Traditional Chinese Medicine as in Ayurveda, extraction was neither an approximation nor a kitchen habit. It was a codified art where time, fire, and matter followed precise rules. Long-simmered decoctions, gentle low-heat macerations, patiently crafted resins: Eastern practitioners knew that a plant betrayed by heat is a plant that loses its intelligence.",
        history_p2: "This knowledge laid the foundations of world herbalism.",
        description: "Extract water- and fat-soluble plant fractions in a closed, controlled vessel. With BloomLab, you no longer just \"heat a plant\", you truly release its active principles with guided home thermal cycles. The temperature is maintained to the exact degree: high enough to optimize the extraction of phytocompounds, yet never beyond the thresholds that degrade them.\n\nWhere an improvised pot or water bath heats too aggressively or irregularly (loss of antioxidants, burnt aromas, destroyed actives), BloomLab offers a mastered thermal profile that protects delicate heat-sensitive molecules.",
        cta: "Acquire my BloomLab",
        discover: "Discover the technology"
      },
      heritage: {
        badge: "Origins & Botanical Wisdom",
        title: "A Heritage of Wisdom for a Modern World",
        subtitle: "At the Asian origins of precision extraction",
        text: "BloomLab is not a Western invention. It is the modern answer to a millennia-old need born at the heart of Asian botanical traditions. For centuries, master herbalists across Asia sought a way to extract the perfect essence of their plants without burning or wasting it. BloomLab is the culmination of this quest: a precision instrument reconciling ancestral wisdom with 21st-century technology. First approved by Asian botanical experts, it now arrives in Europe to empower everyone to craft their own restorative herbal elixirs.",
        quote: "Extract without burning, reveal without denaturing: uniting Asian herbal tradition with contemporary thermoregulation."
      },
      details: {
        badge: "The Instrument",
        title: "Home Botanical Extractor: The Art of Precision Infusion.",
        p1: "Designed in France, BloomLab is the leading domestic botanical extractor. It maintains a stable temperature of manufacturer nominal spec for your herbal oil infusions and macerations.",
        features: {
          inox: {
            title: "304 Stainless Steel & Pure Extraction",
            desc: "No heavy metal migration. Suitable for glycerin macerates and botanical skincare oils."
          },
          digital: {
            title: "Regulated Thermal Extraction",
            desc: "Programmed thermal cycles designed to protect fragile plant compounds during infusions, oil, or glycerin macerations."
          }
        }
      },
      vision: {
        quote: "\"Engineering for life.\"",
        p1: "We created Bloom to give everyone back the key to their own interior pharmacy. The current industrial system standardizes remedies, forgetting that each biological terrain is unique.",
        check1: "<strong>Get out of dependency:</strong> No longer suffer from generic commercial formulations.",
        check2: "<strong>Botanical Precision:</strong> Adapt every gram, every minute, every degree to your preferences."
      },
      levels: {
        badge: "Autonomy Path",
        title: "One Instrument. 3 Expertise Paths.",
        description: "The BloomLab is an evolving tool that adapts to your journey.",
        lvl1: {
          badge: "Level 1",
          status: "Free access",
          title: "Discover: Culinary Art",
          quote: "\"Relaunch your senses and digestive functions through living cuisine.\"",
          description: "This first level is for everyone. Here, the BloomLab becomes your kitchen ally. Learn to extract terpenes and the delicate flavors of plants.",
          learn_title: "What you learn:",
          learn1: "Gentle thermal extraction",
          learn2: "Aromatic synergies",
          cta: "Explore the Culinary Workshop"
        },
        lvl2: {
          badge: "Level 2",
          status: "Deepening",
          title: "Deepen: Systemic Cosmetics",
          quote: "\"The skin is the mirror of your terrain. Treat it from the outside in.\"",
          description: "Take the next step by formulating your own topical treatments. The BloomLab allows you to extract powerful actives to create serums and elixirs.",
          learn_title: "What you master:",
          learn1: "Biphasic extractions",
          learn2: "Skin/emunctory logic",
          cta: "Discover the Cosmetics Space"
        },
        lvl3: {
          badge: "Level 3",
          status: "Premium Expertise",
          title: "Master: Precision Phytotherapy",
          quote: "\"The integral Totum: the sacred dialogue between the plant and your homeostasis.\"",
          description: "Go further in botanical exploration. Access the 56 BloomLab preparation sheets as a structured home extraction tool.",
          learn_title: "Your expertise level:",
          learn1: "Totum 56 Protocols",
          learn2: "Systemic Protocols",
          cta: "Access Expert Protocols"
        }
      },
      pricing: {
        title: "Included Digital Library & Monthly Guidance",
        subtitle: "Full access to the Digital Library and 100 recipes is included with your BloomLab®.",
        discovery: {
          name: "Open Discovery",
          price: "0€",
          period: "",
          tagline: "Explore the foundations of botanical extraction.",
          bullets: [
            "Open access to Academy articles and introductory guides.",
            "Overview of the botanical totum and A/B sequencing.",
            "Access to Alma for general educational guidance."
          ],
          cta: "Explore freely"
        },
        method: {
          name: "BloomLab® Digital Library",
          price: "Included",
          period: "with BloomLab®",
          tagline: "Full access to the Digital Library and 100 recipes included with your BloomLab®.",
          bullets: [
            "Complete Digital Library and 100 documented recipes included at no extra charge.",
            "Exact temperature, timing, and solvent parameters.",
            "Detailed botanical monographs and usage precautions."
          ],
          cta: "Discover BloomLab®",
          badge: "Included with machine"
        },
        annual: {
          name: "Bloom Complete",
          price: "59€",
          period: "/month",
          tagline: "Receive a ready-to-explore botanical preparation every month, no hardware required.",
          bullets: [
            "1 Bloom botanical preparation (100 ml) delivered monthly.",
            "Printed guide and full Digital Library access included.",
            "No commitment — cancel anytime."
          ],
          cta: "Discover Bloom Complete",
          highlight: "No hardware needed"
        }
      },
      final_cta: {
        title: "Master your homemade botanical care.",
        description: "BloomLab® is available now to support your cosmetic autonomy and everyday natural well-being.",
        button: "Order my BloomLab®",
        guide: "View Usage Guide"
      },
      faq: [
        {
          q: "Do I need herbalist knowledge to use BloomLab®?",
          a: "No. The 100-recipe digital guide gives you exact herb weights, oil or water type, temperature, and duration. You simply follow the sheet step by step."
        },
        {
          q: "Does the device make noise?",
          a: "No. Unlike noisy bladed heated blenders, BloomLab® uses a slow, quiet stirring motion that never crushes the herbs."
        },
        {
          q: "Can I use my own garden herbs or plants from a local herbalist?",
          a: "Yes, the chamber accepts all dried or fresh botanicals (flowers, leaves, roots, barks, and spices)."
        },
        {
          q: "Does the machine press seeds to make oil?",
          a: "No. BloomLab® is a precision extractor/infuser that transfers active plant compounds into an existing solvent: carrier oil (olive, jojoba, sunflower, sweet almond), butter, filtered water, vegetable glycerin, or anhydrous food-grade alcohol (Tincture program ≥75% ABV without water under manual ventilation & safety rules; diluted hydroalcoholic mixtures are prepared in a sealed jar outside the unit). It does not replace a mechanical seed press."
        },
        {
          q: "I bought the machine on Amazon, do I get access to the recipes?",
          a: "Yes! Visit our Amazon Activation page, upload your invoice, and your Premium access to the Bloom Library is unlocked immediately."
        }
      ]
    },
    alma: {
      online: "Online",
      auth_required: "Your terrain is mapped. To finalize your assessment and save your profile in your personal space, please log in or create your account.",
      preparing_bilan: "Thank you for all these details. Your terrain is now mapped. I am preparing your systemic assessment... It will only take a moment.",
      diagnostic_title: "ALMA Diagnostic",
      analysis_complete: "Terrain Analysis Completed",
      bilan_dominant: "Dominant Systemic Assessment",
      verrouillage_title: "Systemic Locking",
      verrouillage_subtitle: "T8 (Inflammation) & T1",
      bilan_desc: "Your terrain expresses inflammatory saturation coupled with fragility of the intestinal barrier. This double locking prevents a fluid regulation of your energy.",
      quote: "Engineering for life.",
      priority_axe_1: "Priority Axis 1",
      priority_axe_2: "Priority Axis 2",
      axe_1_desc: "T8 Soothing",
      axe_2_desc: "T1 Permeability",
      solution_recommended: "Recommended Solution",
      solution_title: "The Bloom Systemic Protocols",
      discover_reset: "Discover the Systemic Protocols",
      resolution_paths: "Resolution Paths",
      recommended_for_you: "Recommended for you",
      redo_diagnostic: "Redo diagnostic",
      question: "Question",
      guided_session: "Session guided by ALMA",
      choose_bloom_complet: "Choose Bloom Complet",
      discover: "Discover",
      offers: {
        lab: {
          name: "Bloom Lab",
          desc: "Total autonomy. Ideal for exploring profiles wishing to master their extractions."
        },
        complet: {
          name: "Bloom Complet",
          desc: "The Royal Path. The complete, guided protocol without equipment. The choice of simplicity."
        },
        essentiel: {
          name: "Essentiel",
          desc: "A gentle approach to initiate the first terrain changes."
        }
      }
    },
    guide: {
      hero: {
        badge: "Engineering of Life",
        title: "Usage Guide",
        subtitle: "Mastering Botanical Autonomy",
        description: "Learn how to use your BloomLab and follow our protocols for optimal systemic regulation.",
        tags: ["Autonomy", "Transmission", "Extraction"],
        main_title: "The Bloom Ecosystem.",
        main_title_accent: "Autonomy & Precision.",
        main_desc: "Discover the BloomLab, our integral Totum extractor, as well as our range of expert botanical synergies to support your daily balance.",
        cta_shop: "See the Shop",
        cta_levels: "Discover the Levels"
      },
      machine: {
        title: "The Companion of your Autonomy",
        precision: {
          title: "Guided Thermoregulation",
          desc: "Manufacturer nominal ±0.5°C regulation (not independently certified) to help preserve heat-sensitive fractions."
        },
        extraction: {
          title: "6-in-1 Extraction",
          desc: "Oils, serums, glycerin and aqueous macerates, syrups and complex infusions."
        },
        price_save: SOLO_SAVING_AMOUNT > 0 ? `Save ${SOLO_SAVING_AMOUNT} €` : "Direct workshop offer"
      },
      levels: {
        title: "Three Levels. One Machine.",
        subtitle: "Your progression is the heart of the Bloom protocol.",
        lvl1: {
          badge: "Level 1",
          status: "Free access • Free",
          title: "Botanical Culinary Art",
          desc: "Aromatic oils, Infused honeys, Botanical vinegars. Master the art of infusion for a living gastronomy.",
          cta: "See the 9 free recipes"
        },
        lvl2: {
          badge: "Level 2",
          status: "Intermediate • Free",
          title: "Systemic Cosmetics",
          desc: "Serums, Elixirs, Massage oils. Create your own topical care with ultra-precise parameters.",
          cta: "See the 9 free treatments"
        },
        lvl3: {
          badge: "Level 3",
          status: "Expert • Reserved BloomLab",
          title: "Precision Phytotherapy",
          desc: "Advanced protocols, integral Totum. Access the 93 precision sheets for deep support.",
          cta: "Discover the 93 sheets"
        }
      },
      principles: {
        title: "Usage Principles",
        p1: {
          title: "Lab Cleanliness",
          desc: "Always wash, rinse, and thoroughly dry the stainless steel tank with warm soapy water (or run the 5-min Clean program) between Phase A and Phase B cycles."
        },
        p2: {
          title: "Respect of Solvents",
          desc: "Only use organic cold-pressed oils. For water, prefer hydrosols or ultra-pure distilled water to avoid lime scale."
        },
        p3: {
          title: "Thermal Sequencing",
          desc: "Scrupulously respect phases A and B. Phase A extracts resistant principles, Phase B preserves fragile and volatile actives."
        }
      },
      sections: {
        safety: {
          title: "Safety & Precautions",
          p1: "Using plants requires rigor. Always respect indicated dosages and check contraindications.",
          p2: "The BloomLab is a precision instrument. Never leave the appliance unattended while operating or plugged in."
        },
        maintenance: {
          title: "BloomLab Maintenance",
          p1: "After each extraction, clean the tank with hot water. 304 Stainless Steel is resistant but sensitive to sudden thermal shocks.",
          p2: "Descale regularly with white vinegar to preserve the precision of the thermal probe."
        }
      }
    },
    activation: {
      badge: "Warranty & Digital Manual",
      title: "Warranty Registration & French Manual Portal",
      subtitle: "Register your BloomLab® device to activate warranty tracking, download your free French PDF booklet, and access detailed usage sheets.",
      form: {
        serial: "Serial Number",
        serial_placeholder: "Ex: BL-2026-XXXX",
        date: "Purchase Date",
        submit: "Register Warranty & Download Manual",
        invoice: "Drop your proof of purchase here",
        invoice_sub: "or click to browse your files",
        invoice_limit: "PDF, JPG, PNG · Max 10MB",
        change_file: "Change file",
        loading: "Verification in progress..."
      },
      success: {
        title: "Warranty registered!",
        description: "Your BloomLab® device is now registered. Your free French PDF manual and usage sheets are ready."
      },
      error: {
        connection: "Connection error to the server.",
        generic: "An error occurred during registration."
      },
      faq: {
        title: "Frequently Asked Questions",
        q1: {
          q: "What is included in the free PDF booklet?",
          a: "The booklet covers getting-started instructions, complete safety guidelines, preset temperature ranges, and step-by-step usage sheets for your BloomLab®."
        },
        q2: {
          q: "Is warranty and manual registration completely free?",
          a: "Yes. Downloading the PDF booklet, accessing usage sheets, and registering your warranty are completely free with no strings attached."
        }
      }
    },
    phytotherapyReset: {
      badge: "Botanical Autonomy",
      title: "Phytotherapy & Systemic Protocols",
      title_accent: "\"Engineering at the service of life.\"",
      subtitle: "Deep regulation protocol by plants",
      quote: "Reset your regulation systems, not 'just' detoxify.",
      intro_editorial: "The Bloom Systemic Protocols is a 90-day botanical journey designed to gently support your natural functions and establish a sustainable wellness routine. Phase after phase, it invites you to take care of your elimination pathways and digestion, rediscovering sensations of lightness, bodily comfort, and vitality, while respecting your organism's own rhythms.\n\nGuided by our botanical engineering and organ chronobiology, you navigate a structured path: opening of emunctories, phases of drainage and digestive support, times of inner purification in terms of feeling (clarity, energy, sleep quality), then stabilization and resource strengthening, punctuated by integrative pauses where you let your body integrate the changes.\n\nThis protocol is part of a global lifestyle and well-being approach and does not substitute for medical advice or treatment; it offers a botanical framework to better listen to your terrain and support your daily regulation sensations.",
      journey: {
        subtitle: "A 90-day journey in 5 steps",
        text: "The Systemic Protocols unfolds in successive phases, each with a precise intention and targeted plants:",
        step0: { title: "Step 0 – Systemic anamnesis", desc: "ALMA intelligence maps your biological terrains (T1–T10) to personalize the protocol: we don't start a reset without knowing where your body needs help first." },
        phase0: { title: "Phase 0 – Emunctories preparation", desc: "Gentle opening of the elimination pathways (kidneys, lymph, intestine, skin) so that the body can drain without becoming fragile. This is the foundation on which the following phases can act in depth." },
        phase1: { title: "Phase 1 – Hepatic relaunch", desc: "Targeted work on the liver and bile to mobilize toxins, restart filtration and fluidize exits. The terrain is cleaned, flows are reorganized." },
        phase2: { title: "Phase 2 – Terrain balance", desc: "Educational botanical routines featuring traditional plants selected within a balanced lifestyle approach, with no medical or clinical claims." },
        phase3: { title: "Phase 3 – Stabilization & Routines", desc: "Consolidation of botanical and nutritional daily habits while respecting natural biological rhythms." },
        pauses: { title: "Integrative Pauses", desc: "Between each phase, 7-day pauses allow the enzymatic machinery to integrate the work carried out. These are not stops, but times when your body stabilizes, adjusts and memorizes: this is where the reset becomes lasting." },
        footer: "By following these phases in order, you are not 'doing a plant cure': you are accompanying your biology in a real regulation process, respecting its rhythms, its thresholds and its self-repair capacities."
      },
      description: "Regain your autonomy with precision botanical extraction. The Bloom protocol to rebalance your deep regulation systems.",
      cta_primary: "Start Bloom Complet (59€/month)",
      cta_secondary: "Discover Bloom Lab",
      phases: {
        activation: "Activation",
        metabolism: "Metabolism",
        preparation: "Preparation",
        regeneration: "Regeneration"
      },
      chronobiology: {
        title: "Chronobiology of Life",
        description: "Respect circadian rhythms for maximum Totum effectiveness."
      }
    },
    alma_recommendation: {
      badge: "Personalized Guidance",
      title: "Where to start",
      title_accent: "your journey?",
      description: "We recommend starting with a personalized assessment with ALMA to identify your priority needs or diving into the Science of Totum to understand our vision.",
      cta_primary: "Take my assessment",
      cta_secondary: "Science of Totum",
      quote: "Regain your botanical autonomy through understanding your biological terrain."
    },
    newsletter: {
      title: "Join the Bloom Community",
      subtitle: "Receive our seasonal protocols, terrain advice, and botanical exclusives.",
      placeholder: "your@email.com",
      button: "Subscribe",
      success: "Welcome to the Bloom ecosystem.",
      privacy: "Your data is protected and will never be shared."
    },
    admin_newsletter: {
      title: "Newsletter Management",
      generate: "Generate Next Edition",
      approve: "Approve & Send",
      history: "Send History",
      preview: "Edition Preview",
      status_draft: "Draft",
      status_sent: "Sent",
      status_scheduled: "Scheduled"
    },
    christmasOffer: {
      banner: "🎄 Christmas Offer: BloomLab® Solo at €{offerPrice} instead of €{regularPrice}, until December 18",
      badge: "Christmas Offer",
      lowestPrice30d: "Lowest price in the last 30 days: €{regularPrice}",
      validity: "Offer valid from December 3 to 18, 2026",
      installment3x: "3 × €{installment} fee-free",
      orderCta: "Order BloomLab Solo — €{offerPrice}",
      deliveryBeforeChristmas: "Order by December 19 for delivery before Christmas (mainland France)."
    }
  },
  de: {
    seo: {
      home: {
        title: "BloomLab®: Der Botanische Präzisionsextraktor | Bloom by BotaniK",
        description: "Entdecken Sie den BloomLab® Extraktor: inerter 304-Edelstahl, geführte Thermoregulierung und zyklisches Rühren für reine pflanzliche Hauszubereitungen.",
        h1: "BloomLab®: Der botanische Präzisionsextraktor für eigene Hauszubereitungen",
        intro: "Setzen Sie das botanische Totum frei. BloomLab® ist der botanische Präzisionsextraktor für strukturierte Hauszubereitungen.",
      },
      machine: {
        title: "BloomLab® | Botanische Präzisionsextraktion für Ihr Terrain",
        description: "Verbindung von traditioneller Kräuterkunde und moderner Methode. Entdecken Sie die sequenzielle A/B-Extraktion (Wasser/Glycerin + Öl).",
        h1: "Die Kunst der botanischen Extraktion für Ihr Terrain",
        intro: "Willkommen in der Welt der strukturierten Pflanzenzubereitung. Bloom by BotaniK verbindet klassische Kräuterkunde mit kontrollierten Parametern.",
      },
      extraction: {
        title: "Botanische Extraktion: Kompletter Leitfaden zu Methoden, Lösungsmitteln & Parametern | Bloom",
        description: "Infusion, Dekokt, Mazeration, sequenzielle A/B-Extraktion: Methoden vergleichen, Lösungsmittel wählen, Temperatur und Bewegung zur Totum-Freisetzung beherrschen.",
        h1: "Botanische Extraktion: der komplette Guide zu Methoden, Lösungsmitteln und Parametern",
        intro: "Infusion, Dekokt, Mazeration, sequenzielle Extraktion: Methoden vergleichen, Lösungsmittel wählen, Temperatur und Bewegung meistern.",
      },
      infusion: {
        title: "Botanische Haus-Infusion: Methode & BloomLab | Bloom by BotaniK",
        description: "Entdecken Sie die botanische Infusion mit BloomLab: ausgewählte Pflanzen, geführte Rezepte, infundierte Öle und Zubereitungen.",
        h1: "Botanische Haus-Infusion: Von der Pflanze zur Zubereitung",
        intro: "Eine botanische Infusion bedeutet mehr als heißes Wasser über Pflanzen zu gießen. Sie basiert auf einem Gleichgewicht aus Pflanzenwahl, Lösungsmittel, Temperatur und Zeit.",
      },
      infuseur: {
        title: "BloomLab® Botanischer Extraktor | Totum-Extraktion & Infusionen",
        description: "Entdecken Sie BloomLab®, den botanischen Extraktor für die Hauszubereitung. Meistern Sie die Niedrigtemperatur-Mazeration in Öl, Wasser oder Glycerin.",
        h1: "BloomLab: Botanischer Extraktor und Pflanzen-Totum-Infuser",
        intro: "BloomLab® ist ein botanischer Extraktor für reine Pflanzenzubereitungen zu Hause.",
      },
      pillar: {
        title: "Botanischer Extraktor & Totum: Der Extraktionsleitfaden",
        description: "Alles über den BloomLab® botanischen Infuser. Methoden-Vergleich, Mazeration und schonende Temperaturführung für selbstgemachte Pflege.",
      },
      herbarium: {
        title: "Kräuterkunde & Pflanzenzubereitungen | Das systemische Herbarium Bloom",
        description: "Verzeichnis von Heilpflanzen und botanischen Extraktionsprotokollen mit kontrollierter Temperaturführung.",
      },
      shop: {
        title: "BloomLab Shop | Botanischen Extraktor kaufen | Bloom",
        description: "Entdecken Sie unseren botanischen Infuser: Edelstahlbehälter in Lebensmittelqualität, geführte Thermoregulation, ideal für Pflanzenöle, Butter, Aufgüsse, Glycerin-Mazerate und Tinkturen.",
      },
      blog: {
        title: "Blog Kräuterkunde & Extraktion: Die Kunst des Totums | Bloom",
        description: "Einblicke in die botanische Extraktion zu Hause, natürliche Kosmetik und traditionelle Pflanzenzubereitungen."
      },
      how_it_works: {
        title: "Botanische Infusion zu Hause: Wie funktioniert das? | BloomLab®",
        description: "Leitfaden zur botanischen Infusion. Meistern Sie Temperatur und Zeit der Extraktion für Ihre Hauszubereitungen.",
      },
      manifesto: {
        title: "Unsere Botanische Werkstatt | Bloom by BotaniK",
        description: "Die Bloom-Vision: Die Verbindung von traditioneller Kräuterkunde und moderner Methodik für Ihre selbstgemachten Pflanzenzubereitungen.",
      },
      reset: {
        title: "Systemische Protokolle & Terrain | Botanische Methodik",
        description: "Strukturierte Bildungsprotokolle zur Verbindung von Tonen, Zeolithen und präzise vorbereiteten Pflanzen.",
      },
      infusion_guide: {
        title: "Botanische Infusion: Der komplette Leitfaden",
        summary: "Bei Bloom by BotaniK verbinden wir traditionelle Kräuterkunde mit strukturierter Methodik. Mit BloomLab® steuern Sie Temperatur und Dauer für Ihre Aufgüsse, Öl- und Glycerin-Mazerate schonend zu Hause.",
        faq_title: "Häufig gestellte Fragen zur botanischen Infusion",
        faq: [
          {
            q: "Was ist der Unterschied zwischen einem klassischen Kräutertee und einer Bloom botanischen Infusion?",
            a: "Während ein klassischer Kräutertee Pflanzen einfach mit kochendem Wasser übergießt, nutzt die Bloom botanische Infusion kontrollierte Temperaturprofile des BloomLab® für reproduzierbare Zubereitungen."
          },
          {
            q: "Warum sollte man die Niedrigtemperatur-Extraktion wählen?",
            a: "Übermäßige Hitze schädigt empfindliche Enzyme und flüchtige Aromen. Durch niedrigere Temperaturbereiche (je nach Lösungsmittel 40–55 °C) werden hitzeempfindliche Pflanzenstoffe geschont."
          },
          {
            q: "Wie stellt man seine eigenen Pflanzenzubereitungen mit BloomLab® her?",
            a: "Sie wählen die gewünschte Temperatur und Dauer je nach Pflanze und Lösungsmittel (Wasser, Öl oder Glycerin) und kreieren Schritt für Schritt infundierte Öle, Balsame und Extrakte."
          },
          {
            q: "Was ist das Totum einer Pflanze?",
            a: "Das Totum bezeichnet die Gesamtheit der natürlichen Pflanzenstoffe im Zusammenspiel – im Unterschied zu einem einzeln isolierten Molekül."
          },
          {
            q: "Was zeichnet BloomLab® für die Anwendung zu Hause aus?",
            a: "BloomLab® kombiniert kontrollierte Erwärmung, sanftes zyklisches Rühren und eine kunststofffreie Kammer aus Edelstahl 304 für reproduzierbare Ergebnisse."
          }
        ]
      },
      oil: {
        title: "Infundierte Öle & Mazerate: Leitfaden zur liposolublen Extraktion | BloomLab",
        description: "Lernen Sie, infundierte Öle und Mazerate in Laborqualität herzustellen. Niedrigtemperaturextraktion von fettlöslichen Wirkstoffen für Pflege und Heilmittel.",
        h1: "Die Kunst der infundierten Öle und botanischen Mazerate",
        intro: "Fangen Sie botanisches Gold ein. Die Präzisions-Lipidextraktion setzt Moleküle frei, die Wasser nicht erreichen kann, für eine tiefe Haut- und Systempflege.",
      },
      adaptogens: {
        title: "Adaptogene Pflanzen: Resilienz und systemisches Gleichgewicht | Bloom",
        description: "Expertenleitfaden zu adaptogenen Pflanzen: Ashwagandha, Rhodiola, Ginseng. Wie man ihr Totum extrahiert, um die Homöostase gegen Stress zu unterstützen.",
        h1: "Adaptogene Pflanzen: Autonomie und Resilienz",
        intro: "Geben Sie Ihrem Körper die Werkzeuge zur Anpassung. Entdecken Sie, wie die Präzisionsextraktion adaptogener Pflanzen Ihr Vitalitätspotenzial freisetzt.",
      },
      keywords: "Totum-Extraktion, botanisches Labor, botanische Autonomie, botanische Infusion, Kunst der Extraktion, Heilpflanzen, natürliche Heilmittel, Kräutertees, Hausmittel, Heilpflanzen-Heilmittel, Phytotherapie, BloomLab",
      alt: {
        bloomlab: "BloomLab Maschine - Botanische Infusion, Kräutertees, natürliche Heilpflanzen-Heilmittel",
        extracteur: "BloomLab Botanischer Extraktor - Nr. 1 in Frankreich für botanische Infusion, Kräutertees, Hausmittel und selbstgemachte Kosmetik",
        herbs: "Heilpflanzen, botanische Infusion und Kräutertees - Bloom by BotaniK Totum-Extraktionsleitfaden - Natürliche Hausmittel",
        lab: "Bloom Botanisches Labor - Forschung in Präzisions-Phytotherapie, Heilpflanzen-Heilmitteln und botanischer Extraktion",
        reset_hero: "Phytotherapie Reset - Bloom by BotaniK - Botanische Infusion und natürliche Hausmittel",
        phase0: "Phase 0: Emunctorien und natürliche Drainage - Botanische Infusion und medizinische Kräutertees",
        phase1: "Phase 1: Hepatischer Schub und Terrain-Reset - Natürliche Heilpflanzen-Heilmittel",
        phase2: "Phase 2: Blutreinheit und Entzündungshemmung - Kräutertees und botanische Extrakte",
        phase3: "Phase 3: Stabilisierung & Immunstärkung - Natürliche Hausmittel",
      }
    },
    nav: {
      accueil: "STARTSEITE",
      pourquoi_bloom: "WARUM BLOOM",
      pourquoi_bloom_sub: {
        manifeste: "Das Manifest",
        audit: "Ich starte / Profil"
      },
      methode_ab: "DIE A/B-METHODE",
      methode_ab_sub: {
        extraction: "Präzisionsextraktion",
        bloomlab: "BloomLab® Extraktor",
        guide_methodes: "Leitfaden für botanische Extraktion",
        totum: "Das Pflanzen-Totum"
      },
      votre_pratique: "IHRE PRAXIS",
      votre_pratique_sub: {
        culinaire: "Botanische Küche",
        cosmetique: "Naturkosmetik DIY",
        systemique: "Systemische Protokolle",
        herbier: "Das Herbarium"
      },
      transmission: "ÜBERTRAGUNG",
      transmission_sub: {
        bibliotheque: "Wissenschaftliche Bibliothek",
        faq: "Häufige Fragen",
        contact: "Kontakt"
      },
      decouvrir: "ENTDECKEN",
      decouvrir_sub: {
        how_it_works: "BloomLab: Wie funktioniert das?",
        herbier: "Das Herbarium",
        recettes: "10 kostenlose Rezepte"
      },
      apprendre: "LERNEN",
      apprendre_sub: {
        preparations: "Fortgeschrittene Vorbereitungen",
        cosmetiques: "Hausgemachte Kosmetik",
        bibliotheque: "Protokoll-Bibliothek"
      },
      boutique_nav: "SHOP",
      boutique_sub: {
        bloomlab: "BloomLab Extraktor",
        kits: "Pflanzen-Kits",
        abonnement: "Digitale Abonnements"
      },
      abonnement: "Digitale Abonnements",
      marque: "DIE MARKE",
      marque_sub: {
        manifeste: "Unser Manifest",
        contact: "Kontakt"
      },
      compte: "MEIN KONTO",
      compte_sub: {
        espace: "Mitgliederbereich"
      },
      guide: "Guide",
      herbarium: "Herbarium",
      blog: "Botanisches Journal",
      chat: "Alma Chat",
      shop: "Shop",
      account: "Konto",
      manifesto: "Manifest",
      culinary: "Kulinarisches Atelier",
      cosmetics: "Kosmetik",
      reset: "Systemische Protokolle",
      universes: "Die 3 Universen",
      cart: "Warenkorb"
    },
    home2026: {
      hero: {
        h1: "Stellen Sie Ihre botanische Hauspflege mit Laborpräzision her. Ohne Chemie, ohne Abhängigkeit, ohne Kompromisse.",
        subtitle: "Die BloomLab wurde entwickelt, um pflanzliche Öle, Seren, Glycerin-Mazerate und Aufgüsse in wenigen Stunden strukturiert zuzubereiten.",
        cta_primary: "Ich entdecke die BloomLab",
        cta_secondary: "Angebote sehen"
      },
      problem: {
        title: "Mit traditionellen Methoden verlieren Sie einen Großteil der Vorteile Ihrer Pflanzen.",
        content: "Klassische Infusionen, Wasserbäder oder handwerkliche Mazeration erfassen nicht alle Wirkstoffe. Eine schlecht kontrollierte Temperatur zerstört zerbrechliche Moleküle, während eine zu kurze Zeit die Vorteile in den Pflanzenfasern gefangen lässt. Das Ergebnis: Sie verschwenden Ihre Pflanzen und Ihre Mühen.",
        cta: "Die Lösung entdecken"
      },
      solution: {
        title: "BloomLab: Präzisionsextraktion zu Hause.",
        content: "Dank der millimetergenauen Kontrolle von Zeit, Temperatur und Agitation setzt die BloomLab alle Wirkstoffe Ihrer Pflanzen frei. Sein Tank aus Edelstahl 304, die geführten Programme und die vereinfachte Reinigung machen ihn zum unverzichtbaren Werkzeug für Ihre botanische Praxis.",
        cta: "Wie funktioniert es?"
      },
      universes: {
        title: "Eine Maschine, drei Universen der Pflege.",
        culinaire: {
          title: "Kulinarisch",
          desc: "Infusionierte Öle, aromatische Butter, gastronomische Elixiere ohne Bitterkeit.",
          cta: "Kulinarische Rezepte ansehen"
        },
        cosmetique: {
          title: "Kosmetisch",
          desc: "Gesichtsseren, Haaröle, regenerierende Balsame, 100 % rein.",
          cta: "Kosmetische Pflege entdecken"
        },
        phytotherapie: {
          title: "Phytotherapie",
          desc: "Öl- und Glycerin-Mazerate sowie konzentrierte Aufgüsse.",
          cta: "Protokolle erkunden"
        }
      },
      comparison: {
        title: "BloomLab vs. Wasserbad: Der Unterschied ist deutlich.",
        headers: ["Kriterium", "Wasserbad", "BloomLab"],
        rows: [
          ["Thermische Kontrolle", "Unsicher (häufige Schwankungen)", "Geregelt (Herstellerangabe)"],
          ["Wirkstoffausbeute", "Variabel je nach Pflanze", "Durch Design optimierte Extraktion"],
          ["Vorbereitungszeit", "Mehrere Wochen", "Einige Stunden"],
          ["Reinigung", "Mühsam", "Schnell"],
          ["Sicherheit", "Dämpfe, Verbrennungsgefahr", "Geschlossener Kreislauf"]
        ]
      },
      testimonials: {
        title: "Verifizierte Bewertungen auf Amazon.fr.",
        list: []
      },
      offers: {
        title: "Wählen Sie Ihre Konfiguration.",
        solo: {
          title: "BloomLab Solo",
          price: SOLO_PRICE_LABEL,
          tag: "Das Wesentliche",
          desc: "BloomLab® 304-Edelstahl-Maschine + Mikrometrischer Filterkorb + Digitaler 100-Rezepte-Leitfaden",
          cta: "In den Warenkorb"
        },
        signature: {
          title: "Signatur-Paket",
          price: "269 €",
          tag: "Am beliebtesten",
          desc: "BloomLab® + Apotheker-Set + Vollständiges Herbarium + Tonerde-Duo + 3 Monate Premium",
          cta: "Paket bestellen"
        },
        mention: "Zahlung in 3 Raten ohne Gebühren. Versand innerhalb von 24/48 Std."
      },
      guarantee_faq: {
        title: "14 Tage gesetzlicher Widerruf + 30 Tage Testphase.",
        guarantee: "14 Tage gesetzliches Widerrufsrecht plus 30 Tage kommerzielle Testphase (siehe Versand & Rückgabe).",
        faq: [
          {
            q: "Ist die Anwendung kompliziert?",
            a: "Ganz und gar nicht. Die BloomLab verfügt über vorinstallierte Programme. Wählen Sie einfach Ihre Zubereitung, fügen Sie Ihre Zutaten hinzu und lassen Sie die Maschine für Sie arbeiten."
          },
          {
            q: "Was kann ich mit BloomLab kreieren?",
            a: "Pflegeöle, Seren, aromatische Butter, wässrige und Glycerin-Mazerate sowie Urtinkturen (Tincture-Programm mit wasserfreiem Alkohol ≥75 % Vol. gut belüftet gemäß Handbuch, oder verschlossenes Glas außerhalb des Geräts für verdünnte hydroalkoholische Ansätze)."
          },
          {
            q: "Warum ist es besser als ein Wasserbad?",
            a: "Das Wasserbad ermöglicht keine stabile Temperatur, was oft die Wirkstoffe verschlechtert. BloomLab ermöglicht eine reproduzierbare Extraktion und eine erhebliche Zeitersparnis."
          }
        ]
      },
      newsletter: {
        title: "Erhalten Sie 10 kostenlose Rezepte zum Einstieg.",
        desc: "Expertenrat, saisonales Rezept, Kundenaussage jeden Dienstag.",
        cta: "Kostenlos anmelden"
      }
    },
    universes: {
      title: "Eine einzige Maschine. Drei Universen botanischer Praxis im Alltag.",
      subtitle_part1: "Die BloomLab ist die konkrete Alternative, auf die Sie gewartet haben: eine Maschine, die Ihre Pflanzen in aktive botanische Zubereitungen verwandelt – ohne Chemie, ohne Abfall, ohne Abhängigkeit. Im Jahr 2026 geht es nicht mehr nur um Konsum, sondern darum, Ihre eigene botanische Praxis aktiv zu gestalten. Und das beginnt mit der richtigen Extraktion.",
      subtitle_part2: "🔬 Präzise Extraktion, der Schlüssel zur Wirksamkeit\nBei herkömmlichen Methoden (offener Aufguss, Wasserbad, ungeregelte Mazeration) bleibt ein großer Teil der Wirkstoffe in den Pflanzenfasern eingeschlossen oder wird durch unkontrollierte Hitze abgebaut.\n\nDie BloomLab ändert alles. Dank der millimetergenauen Kontrolle von Temperatur, Zeit und Rühren setzt sie das pflanzliche Totum frei – das gesamte Spektrum der empfindlichen Pflanzenstoffe unter Schonung hitzeempfindlicher Verbindungen.",
      tabs: { culinaire: "Kulinarik", cosmetique: "Kosmetik", phytotherapie: "Phytotherapie" },
      descriptions: {
        culinaire: "1. Verdauungsgesundheit: Bitterpflanzen (Enzian, Artischocke) sind wertvolle Verbündete. Mit der Präzisionsextraktion gewinnen Sie ihre gesamte bittere und cholagoge Kraft zurück.",
        cosmetique: "2. Natürliche Schönheit: Pflegeöle (Ringelblume, Arnika), die bei niedrigen Temperaturen infundiert werden, bewahren ihre geschmeidig machenden und regenerierenden Eigenschaften. Ohne Konservierungsstoffe.",
        phytotherapie: "3. Globales Wohlbefinden: Reinigende Pflanzen (Löwenzahn, Klette), die nach dem optimalen Protokoll extrahiert werden, unterstützen Ihre Vitalität, ohne Ihren Körper zu belasten."
      },
    },
    footer: {
      description: "Biologische Resilienz-Technik durch präzise botanische Extraktion.",
      legal: "Impressum",
      privacy: "Datenschutz",
      cookies: "Cookies",
      cgv: "AGB"
    },
    common: {
      discover: "Entdecken",
      add_to_cart: "In den Warenkorb",
      loading: "Laden...",
      back: "Zurück",
      start_now: "Jetzt starten",
      details: "Details",
      see_more: "Mehr erfahren"
    },
    home: {
      hero: {
        intro: "Einführung",
        onboarding: "Onboarding",
        title: "Der botanische Extraktor,<br/>der das Totum Ihrer<br/>Pflanzen erschließt.",
        description: "Meistern Sie die Kunst der botanischen Infusion mit Präzision. Entdecken Sie, wie der BloomLab® Extraktor Temperatur, Zeit und Lösungsmittel für Ihre Naturheilmittel steuert.",
      },
      extractionGuide: {
        badge: "Referenz-Leitfaden — Botanische Autonomie",
        title: "Präzise botanische Extraktion:",
        subtitle: "Der BloomLab Experten-Leitfaden",
        description: "Meistern Sie Lösungsmittel, präzise Temperaturen und Protokolle für die botanische Infusion, um die Kraft des pflanzlichen Totums zu Hause mit dem BloomLab®-Extraktor zu enthüllen.",
        cta_read: "Den kompletten Leitfaden lesen",
        cta_buy: "BloomLab kaufen",
        cta_discover: "BloomLab entdecken"
      },
      understandingInfusion: {
        sidebar_label: "I. Botanischer Infuser zu Hause",
        h2: "Botanischer Infuser & Wohlbefinden: Das Ritual zu Hause",
        intro: "Ein botanischer Extraktor für zu Hause wie BloomLab® arbeitet mit gefiltertem Wasser, nativem Pflanzenöl, Butter, Pflanzenglycerin und wasserfreiem Ansatzalkohol ≥75 % Vol. (Tincture-Programm ohne Wasserzugabe gemäß Sicherheitshinweisen; verdünnte hydroalkoholische Ansätze erfolgen im verschlossenen Glas außerhalb des Geräts). Meistern Sie Infusion, Dekokt, Tinkturen und Mazeration mit einstellbarer Temperatur und Dauer.",
        cards: [
          {
            title: "Aufguss",
            text: "Die Pflanze wird für eine festgelegte Zeit mit einer warmen Flüssigkeit in Kontakt gebracht. Diese Methode eignet sich in der Regel für Blätter, Blüten und empfindliche Pflanzenteile."
          },
          {
            title: "Dekokt",
            text: "Die Pflanze wird länger in einer warmen Flüssigkeit erhitzt, um dichtere Pflanzenteile wie bestimmte Wurzeln, Rinden oder Samen zu bearbeiten."
          },
          {
            title: "Mazeration",
            text: "Die Pflanze bleibt über einen längeren Zeitraum mit einem Lösungsmittel in Kontakt. Je nach Zubereitung kann das Lösungsmittel wasserbasiert, ölhaltig oder hydroalkoholisch sein."
          },
          {
            title: "Kontrollierte Extraktion",
            text: "Zeit, Temperatur und Bewegung werden gesteuert, damit die Zubereitung je nach Pflanze und Lösungsmittel gleichmäßiger und reproduzierbarer wird."
          }
        ],
        bloomlab_h2: "Was BloomLab ergänzt",
        bloomlab_text: "BloomLab ersetzt traditionelle Methoden nicht, sondern gibt ihnen einen präziseren Rahmen. Je nach Zubereitung unterstützt BloomLab die Kontrolle von Zeit, Temperatur und Bewegung, damit sich dasselbe Verfahren regelmäßiger wiederholen lässt.",
        cta: "BloomLab entdecken",
        safety_note: "Botanische Zubereitungen sollten entsprechend dem jeweiligen Rezept verwendet werden. Die Inhalte von Bloom dienen der Information und ersetzen keine medizinische Beratung."
      },
      cards: {
        welcome: {
          title: "Ein altes Wissen, bis gestern noch unvollständig",
          description: "In heißem Wasser aufgießen, in Öl mazerieren, in Alkohol ziehen lassen: Unsere Vorfahren wussten bereits, dass jedes Lösungsmittel unterschiedliche Moleküle freisetzt. Was fehlte, war die Konstanz – das gleiche Ergebnis Pflanze für Pflanze zu reproduisieren."
        },
        what_we_do: {
          title: "Was moderne Präzision bringt",
          description: "Wir vereinen dieses Wissen der Vorfahren mit der BloomLab-Maschine, die Lösungsmittel, Temperatur und Dauer entsprechend der Struktur jeder Pflanze kalibriert – um ihr Totum ohne Annäherung originalgetreu zu enthüllen."
        },
        in_app: {
          title: "In dieser App",
          description: "Erkunden Sie das systemische Herbarium, greifen Sie auf Ihre Reset-Protokolle zu, meistern Sie die Kunst der Infusion in unseren Workshops und lernen Sie, Ihr eigenes biologisches Terrain mit Hilfe von ALMA zu lesen."
        },
        start: {
          title: "Wo soll ich anfangen?",
          description: "Entdecken Sie die 3 Expertenstufen des BloomLab: Kulinarik, Kosmetik und Expertenprotokoll. Lernen Sie, die Maschine und ihre Stufen zu beherrschen, um Ihre botanische Autonomie zu entfalten.",
          cta: "Maschine ansehen"
        }
      },
      science: {
        badge: "Philosophie",
        title: "Die Wissenschaft des Totum",
        description: "Die Pflanze ist eine lebendige Intelligenz, die nicht auf ein einzelnes isoliertes Molekül reduziert werden kann. Unser Ansatz basiert auf dem Respekt vor dieser biologischen Komplexität.",
        q1: {
          title: "Was ist das Totum?",
          subtitle: "DIE GESAMTHEIT DES LEBENS",
          description: "Das Totum ist die Gesamtheit der Wirkstoffe einer Pflanze. Im Gegensatz zum industriellen Ansatz, der ein Molekül isoliert, bewahrt das Totum die natürliche Synergie, bei der jede Verbindung die Wirkung der anderen moduliert und unterstützt."
        },
        q2: {
          title: "Warum dieser Ansatz?",
          subtitle: "BIOLOGISCHE ANTWORT",
          description: "Der Körper erkennt die komplexen structures des Totums besser. Diese biologische \"Sprache\" ermöglicht eine optimale Aufnahme und reduziert die Nebenwirkungen, die oft mit isolierten und überkonzentrierten Wirkstoffen verbunden sind."
        },
        q3: {
          title: "Unsere Lesart des Körpers",
          subtitle: "VERNETZTE SYSTEME",
          description: "Wir behandeln keine isolierten Symptome. Stress, Immunität, Entzündungen und Mikrobiota bilden ein einzigartiges Terrain. Bloom konzentriert sich darauf, die globale Regulierung dieser vernetzten Systeme wiederherzustellen."
        },
        q4: {
          title: "Der Sinn der Extraktion",
          subtitle: "DIE KRAFT ENTHÜLLEN",
          description: "Die Extraktion ist die Kunst, die verschiedenen Wirkstoffgruppen einer Pflanze zu enthüllen. Mit BloomLab können Sie diesen Prozess meistern, um die reine Essenz des Totums einzufangen, die auf Ihr spezifisches Terrain abgestimmt ist."
        }
      },
      alternative: {
        title: "Ein anderer Weg",
        quote: "\"Ingenieurwesen im Dienste des Lebens.\"",
        q1: {
          title: "Warum ein anderer Weg?",
          description: "Angesichts der Fragmentierung moderner Routinen, die sich darin erschöpfen, Signale zu maskieren, schlagen wir vor, zur Quelle zurückzukehren: zur Regulierung der tiefen biologischen Systeme."
        },
        q2: {
          title: "Botanische Autonomie",
          description: "Autonomie bedeutet Eigenständigkeit durch Wissen. Den eigenen Körper zu verstehen und die eigenen botanischen Werkzeuge zu beherrschen, ist der ultimative Akt der Freiheit."
        },
        q3: {
          title: "Der Bloom-Unterschied",
          description: "Wir suchen nicht die Anhäufung von Wirkstoffen, sondern die Kohärenz der Geste. Jedes Bloom-Protokoll ist eine Ausbildung am Lebendigen, die wissenschaftliche Strenge mit botanischem Respekt verbindet."
        },
        q4: {
          title: "Eine tiefe Vision",
          description: "Die botanische Praxis ist ein Dialog. Wir lehren Sie, die Botschaften Ihrer Haut, Ihrer Energie und Ihrer Rhythmen zu lesen, um mit präziser Klarheit darauf zu reagieren."
        }
      },
      way: {
        badge: "Orientierung",
        title: "Finden Sie Ihren Weg",
        description: "Jede Reise beginnt mit einer Absicht. Identifizieren Sie den Einstiegspunkt, der Ihren aktuellen Bedürfnissen entspricht.",
        discover: {
          title: "Die Marke entdecken",
          description: "Tauchen Sie ein in das Bloom-Universum, unsere Geschichte und unsere Vision des Totum durch unsere thematischen Dossiers und unser Manifest.",
          cta: "Manifest"
        },
        solution: {
          title: "Naturkosmetik & DIY",
          description: "Erstellen Sie Ihre eigenen natürlichen Seren und Kosmetika mit dem botanischen Extraktor BloomLab®. Besuchen Sie direkt unseren Shop für botanische Werkzeuge.",
          cta: "Der Shop"
        },
        reset: {
          title: "Systemisches Reset",
          description: "Bereit für eine tiefe Transformation? Treten Sie in das Reset-Protokoll ein, um Ihre Regulierungssysteme neu ausbalancieren.",
          cta: "Das Reset"
        },
        more: {
          title: "Weiter gehen",
          description: "Erkunden Sie das systemische Herbarium, um Ihr Wissen über Pflanzen zu vertiefen, oder nehmen Sie an unseren Experten-Workshops teil.",
          cta: "Das Herbarium"
        }
      },
      featured: {
        badge: "Signatur-Protokoll",
        title: "Das Homöostasische Reset",
        description: "Eine 21-tägige Reise, um Ihre natürlichen Mechanismen neu zu starten. Die Kraft des Totums zum Greifen nah.",
        cta: "Protokoll entdecken",
        items: {
          respiration: { title: "Atmung", subtitle: "Vagusnerv & Thymus", detail: "Autonomes Nervensystem" },
          movement: { title: "Bewegung", subtitle: "Lymphe und Faszien", detail: "Lymphsystem" },
          sleep: { title: "Schlaf", subtitle: "Nacht der Rekonstruktion", detail: "Beruhigung & Reparatur" },
          nutrition: { title: "Ernährung", subtitle: "Das Terrain nähren", detail: "Stoffwechsel & Vitalité" }
        }
      }
    },
    manifesto: {
      nav: {
        back: "Zurück",
        title: "Bloom Manifest"
      },
      hero: {
        badge: "DNA & Philosophie",
        title: "Der Körper wird nicht verraten,",
        title_accent: "er signalisiert.",
        quote: "Ihr Körper ist nicht kaputt. Er ist verschlossen. Wir sind hier, um Ihnen die Schlüssel zu seiner Befreiung zu geben."
      },
      section1: {
        title: "Unsere DNA",
        p1: "Bloom by BotaniK entstand aus einer tiefen Überzeugung: Gesundheit ist nicht das Fehlen von Symptomen, sondern das Vorhandensein von Vitalität. Wir beschreiten einen dritten Weg zwischen traditioneller Kräuterkunde und moderner Wissenschaft.",
        p2: "Wir glauben an die Intelligenz des pflanzlichen Totums — diese komplexe Synergie von Molekülen, die keine synthetische Chemie erreichen kann. Unsere Mission ist es, Ihnen diese botanische Autonomie zurückzugeben.",
        box: "Die Allianz aus überlieferter Weisheit und Präzisionstechnik."
      },
      section2: {
        title: "Das botanische Signal",
        p1: "Der Körper verrät Sie nicht. Eine Entzündung, chronische Müdigkeit oder ein Ungleichgewicht sind Botschaften. Bei Bloom versuchen wir nicht, das Symptom zum Schweigen zu bringen, sondern das Terrain zu verstehen.",
        p2: "Unser systemischer Ansatz begleitet alltägliche Gewohnheiten auf pädagogischer Ebene — niemals als medizinische Behandlung.",
        box: ""
      },
      section3: {
        title: "Unsere Ziele",
        p1: "Unser Ziel ist einfach: Ihnen Eigenständigkeit bei Ihren botanischen Hauszubereitungen zu ermöglichen. Mit BloomLab® stellen Sie Ihre Öle und Auszüge selbst her.",
        p2: "Wir begleiten Sie bei der Kreation Ihrer eigenen Pflanzenextrakte, Kosmetikpflege und funktionellen Küche mit strukturierter Methode.",
        box: ""
      },
      section4: {
        title: "Die Intelligenz der Extraktion",
        p1: "Die Extraktion ist die Brücke zwischen der Pflanze und Ihrer Zubereitung. BloomLab® unterstützt diesen Prozess mit einer geführten Temperaturführung (Hersteller-Nennwert, nicht unabhängig zertifiziert), um empfindliche Fraktionen zu schonen.",
        phaseA: {
          title: "Respekt vor dem Lebendigen",
          description: "Jede Pflanze hat ihren Rhythmus. Kontrollierte Parameter schonen die Pflanzenstruktur bei niedriger Temperatur."
        },
        phaseB: {
          title: "Autonomie durch das Werkzeug",
          description: "Eine BloomLab zu Hause zu haben bedeutet, eine strukturierte Extraktionsstation für Küche und Naturkosmetik zu besitzen."
        },
        footer: "Ein Platz für jede Pflanze und jede Pflanze an ihrem Platz."
      },
      section5: {
        title: "Eine holistische Vision",
        p1: "Wir verkaufen keine medizinischen Therapien, wir bieten ein pädagogisches Rahmenmodell, wie Lebensgewohnheiten zusammenspielen.",
        p2: "Bloom ist eine Bildungsschule für botanische Praxis und bewusste Alltagsroutinen."
      },
      section6: {
        title: "Engagement & Strenge",
        p1: "Wir setzen auf Klarheit: ethische Beschaffung, inerte Materialien aus Edelstahl 304 und dokumentierte Parameter.",
        p2: "Der dritte Weg ist der der Klarheit und Sorgfalt."
      },
      section7: {
        title: "Lassen Sie Ihr Wohlbefinden erblühen.",
        p1: "Bloom beizutreten bedeutet, sich zu entscheiden, nicht länger zu leiden. Es ist der Eintritt in ein Ökosystem, in dem Wissen und Werkzeuge zusammenkommen, um Ihrer Vitalität zu dienen.",
        p2: "",
        box: "Bloom by BotaniK: Technik im Dienste Ihrer inneren Apotheke."
      },
      cta: {
        badge: "Dem Ökosystem beitreten",
        title: "Bereit, Ihr Terrain zu befreien?",
        buttons: {
          bloomlab: "BloomLab entdecken",
          kits: "Botanische Kits erkunden",
          protocols: "Protokolle ansehen",
          approach: "Unseren Ansatz verstehen"
        }
      }
    },
    library: {
      hero: {
        badge: "Das Intelligente Herbarium",
        title: "Die Lebende",
        title_accent: "Bibliothek.",
        description: "Erkunden Sie unsere vereinheitlichte botanische Datenbank. Protokolle, Dosierungen und Synergien für jedes Terrain.",
        search_placeholder: "Nach einer Pflanze suchen (z. B. Melisse, Brennnessel...)"
      },
      categories: {
        title: "Die Drei Dimensionen",
        subtitle: "Erkunden Sie die pflanzliche Intelligenz nach Verwendung.",
        therapeutic: { name: "Therapeutisch", desc: "Greifen Sie auf das vollständige Verzeichnis der therapeutischen Pflanzen und deren Extraktionsprotokolle zu." },
        culinary: { name: "Kulinarisch", desc: "Greifen Sie auf das vollständige Verzeichnis der kulinarischen Pflanzen und deren Extraktionsprotokolle zu." },
        cosmetic: { name: "Kosmetisch", desc: "Greifen Sie auf das vollständige Verzeichnis der kosmetischen Pflanzen und deren Extraktionsprotokolle zu." },
        explorer: "Erkunden",
        fiches: "Blätter"
      },
      inventory: {
        title: "Das Vollständige Inventar",
        description: "Ein einzigartiges Verzeichnis, das alle Pflanzen des Bloom-Ökosystems zusammenfasst. Klicken Sie auf eine Pflanze, um auf ihr vollständiges Protokollblatt zuzugreifen."
      },
      features: {
        badge: "Inhalt der Blätter",
        title: "Botanische Präzision.",
        item1: { title: "Terrain-Signatur", desc: "Welche systemische Dimension aktiviert die Pflanze?" },
        item2: { title: "Bloom-Parameter", desc: "Genaue Temperatur, Dauer und Lösungsmittel für die Extraktion." },
        item3: { title: "Sensorische Signatur", desc: "Aromaprofil und fachkundige kulinarische Synergien." },
        item4: { title: "Rückverfolgbarkeit", desc: "Sourcing-Beratung und Reinheitskriterien des Totum-Grades." }
      },
      header: {
        category: "Systemisches Reset",
        subtitle: "Protokoll-Dateien",
        info: "Reset O enthalten • 93 Premium-Dateien",
        title: "Homöostasiches Reset",
        description: "Ein Protokoll zur tiefen systemischen Regulierung."
      },
      free: {
        title: "Reset O (Grundlagen)",
        badge: "FREIER ZUGANG",
        description: "Tägliche Hygiene ohne Kompromisse. Übernehmen Sie diese grundlegenden Praktiken, bevor Sie systemische Phytotherapie-Protokolle anwenden.",
        action: "Aktion",
        recipes: {
          respiration: {
            name: "Vagusnerv & Thymus Atmung",
            target: "Autonomes Nervensystem",
            description: "Atemübungen zur Aktivierung des Vagusnervs und zur Stimulierung des Thymus."
          },
          mouvement: {
            name: "Lymph- & Faszienbewegung",
            target: "Lymphsystem",
            description: "Körperliche Übungen in Ihrem eigenen Tempo, um die Lymphe zu aktivieren und die Faszien zu befreien."
          },
          sommeil: {
            name: "Schlafhygiene",
            target: "Lösung von Spannungen",
            description: "Schlaf zu regelmäßigen Zeiten, um Spannungen und chronische Müdigkeit zu lindern."
          },
          chronobiologie: {
            name: "Chronobiologie & Ernährung",
            target: "Stoffwechsel",
            description: "Respektieren Sie die Chronobiologie des Körpers. Fasten Sie 8, 12 oder 16 Stunden, wenn Sie können."
          }
        }
      },
      premium: {
        title: "Premium-Protokolle",
        badge_locked: "GESPERRT",
        unlock: "Freischalten",
        others: "+ 48 weitere Rezepte",
        cta_premium: "Bloom Premium entdecken",
        recipes: {
          kit_renaissance: { name: "Renaissance-Kit (Leber)", desc: "Vollständiges Protokoll · 12 Pflanzen · 84 Tage" },
          kit_purete: { name: "Blutreinheits-Kit", desc: "Vollständiges Protokoll · 10 Pflanzen · 84 Tage" },
          kit_nerveux: { name: "Nervensystem-Elixier", desc: "Aktive Sequenzierung · 6 Pflanzen" },
          reset_84: { name: "84-Tage-Reset-Protokoll", desc: "Vollständig systemisch · 15 Pflanzen" },
          p1: { name: "Saisonal-Elixier", desc: "Biphasische Extraktion · 4 Pflanzen" },
          p2: { name: "Kräuter & Aufgüsse", desc: "Wässrige Extraktion · 3 Pflanzen" },
          p3: { name: "Adaptogene Synergie", desc: "Aktive Sequenzierung · 5 Pflanzen" },
          p4: { name: "Harz- & Wurzelmazerat", desc: "Ölige Extraktion · 6 Pflanzen" }
        }
      }
    },
    herbarium: {
      header: {
        title: "Das Botanische Verzeichnis",
        subtitle: "Totum-Intelligenz • Systemische Kartierung",
        description: "BloomLab® bietet Ihnen alle Schlüssel zur Erstellung Ihrer eigenen natürlichen Heilmittel.",
        search_placeholder: "Suchen Sie nach einer Pflanze, einem Wirkstoff..."
      },
      filters: {
        all: "Alle",
        therapeutic: "Therapeutisch",
        culinary: "Kulinarisch",
        cosmetic: "Kosmetisch"
      },
      card: {
        premium_access: "Premium-Zugang",
        subscribe: "Abonnieren zum Freischalten"
      },
      empty: {
        title: "Keine Pflanze gefunden",
        description: "Versuchen Sie eine andere Suche oder ändern Sie die Kategorie."
      },
      details: {
        back: "Zurück zum Verzeichnis",
        science: {
          title: "I. Die Wissenschaft des Totum",
          actives_title: "Wichtigste Wirkstoffe & Polarität",
          evidence_title: "Wissenschaftlicher Beleg"
        },
        engineering: {
          title: "II. BloomLab Engineering",
          why_extraction: "Warum Extraktion?",
          phase_a: "Phase A: Wasserlöslich",
          phase_b: "Phase B: Fettlöslich",
          temperature: "Temperatur",
          time: "Zeit",
          variable: "Variabel"
        },
        protocol: {
          title: "III. Extraktionsprotokoll",
          preparation: "1. Pflanzenvorbereitung",
          phase_a: "2. Start Phase A",
          transition: "Sicherheitsübergang",
          phase_b: "3. Start Phase B",
          filtration: "4. Filtration & Veredelung"
        },
        usage: {
          title: "III bis. Anwendung & Sicherheit",
          daily: "Tägliche Anwendung",
          mode: "Methode:",
          dosage: "Dosierung:",
          max_dose: "Höchstdosis:",
          duration: "Dauer:",
          contraindications: "Gegenanzeigen"
        },
        specific_protocols: {
          title: "Spezifische Protokolle",
          params: "Parameter",
          plants: "Pflanzen",
          usage: "Anwendung",
          max_hours: "max"
        },
        synergy: {
          title: "IV. Synergetische Basis",
          cofactors: "Cofaktor-Ergänzungen",
          levers: "Lebenshebel"
        },
        expert: {
          title: "Der Bloom-Experte",
          default_note: "Diese Pflanze ist eine Säule der systemischen Regulierung. Ihre Bioverfügbarkeit wird durch die BloomLab-Extraktion vervielfacht.",
          convergence: "Ancestrale Konvergenz",
          synergies: "Synergien",
          precautions: "Vorsichtsmaßnahmen"
        },
        terrains: {
          "T1": "Mikrobiom",
          "T2": "Energie",
          "T3": "Abwehrkräfte",
          "T4": "Leber & Alltag",
          "T5": "Stoffwechsel",
          "T6": "Flüssigkeit & Bewegung",
          "T7": "Gelassenheit",
          "T8": "Alltagskomfort",
          "T9": "Schlaf",
          "T1 (Digestion)": "T1 (Mikrobiom)",
          "T2 (Énergie)": "T2 (Energie)",
          "T3 (Immunité)": "T3 (Abwehrkräfte)",
          "T4 (Élimination)": "T4 (Leber & Alltag)",
          "T5 (Poumons)": "T5 (Stoffwechsel)",
          "T6 (Cœur)": "T6 (Flüssigkeit & Bewegung)",
          "T7 (Peau)": "T7 (Gelassenheit)",
          "T8 (Inflammation)": "T8 (Alltagskomfort)",
          "T9 (Vitalité)": "T9 (Schlaf)",
          "T10 (Performance)": "T10 (Leistung)"
        },
        families: {
          "Bouclier (Modulateur Immunitaire)": "Schild (Immunmodulator)",
          "Moteur (Adaptogène Énergétique)": "Motor (Energie-Adaptogen)",
          "Éclat (Détox & Peau)": "Ausstrahlung (Detox & Haut)",
          "Souffle (Poumons & Oxygène)": "Atem (Lunge & Sauerstoff)",
          "Calme (Système Nerveux)": "Ruhe (Nervensystem)",
          "Structure (Articulations & Os)": "Struktur (Gelenke & Knochen)",
          "Équilibre (Hormonal)": "Gleichgewicht (Hormonell)",
          "Pureté (Sang & Lymphe)": "Reinheit (Blut & Lymphe)"
        }
      }
    },
    store: {
      header: {
        title: "Bloom by BotaniK Shop: BloomLab® & Bio-Kräuter",
        subtitle: "Die moderne Apotheke",
        search_placeholder: "Suchen Sie nach einem Set, einer Pflanze..."
      },
      hero: {
        badge: "Totum-Extraktor",
        title: "BloomLab® Shop — Ihr Botanisches Labor für zu Hause",
        description: "Entdecken Sie unsere botanischen Extraktoren und Bio-Kräutermischungen. Vollständiger Zugang zur digitalen Bibliothek & 100 Rezepten ist im BloomLab® enthalten.",
        price_from: "Ab",
        cta: "Entdecken"
      },
      grid: {
        results_for: "Ergebnisse für",
        title: "Unsere botanischen Extraktoren & Synergien"
      },
      trust: {
        payment: "100% sichere Zahlung",
        lab: "Zertifizierte Labor-Qualität",
        guarantee: "2 Jahre gesetzliche Gewährleistung (EU)"
      },
      products: {
        bloomlab: {
          name: "BloomLab® — Botanischer Präzisionsextraktor & Infuser",
          subtitle: "BOTANISCHE AUTONOMIE — PRÄZISIONSEXTRAKTION 2026",
          description: "Der botanische Extraktor für Pflanzenzubereitungen zu Hause. Arbeiten Sie mit dem Totum-Ansatz bei geführter Thermoregulation (Hersteller-Nennwert, nicht unabhängig zertifiziert).",
          bullets: [
            "Pflanzen-Totum-Zubereitungen mit gefiltertem Wasser, Pflanzenölen und Glycerin",
            "Geführte thermische Sequenzierung (Hersteller-Nennwert, 0 °C bis 121 °C)",
            "Lebensmittelechter 304 Edelstahl, 1,2-L-Kammer"
          ]
        },
        pack_signature: {
          name: "Signatur-Paket — BloomLab® + Vollständiges Herbarium + Digitale Bibliothek & 100 Rezepte inklusive",
          subtitle: "AM BELIEBTESTEN",
          description: "BloomLab® 304-Edelstahl, Apotheker-Zubehör, Vollständiges Herbarium (4 Mischungen), Tonerde-Duo und voller Zugang zur digitalen Bibliothek & 100 Rezepten inklusive."
        },
        bundle_apothicaire: {
          name: "Vollständiges Herbarium — 4 Mischungen + Tonerde-Duo",
          subtitle: "4 BIO-PFLANZENMISCHUNGEN + TONERDEN-DUO",
          description: "Das komplette Set mit unseren 4 Pflanzenmischungen (Saft, Abendaufguss, Frische & Leichtigkeit, Geschmeidigkeit) und dem Zeolith-Bentonit-Duo."
        },
        kit_starter: {
          name: "Set Fundamentaler Saft",
          subtitle: "VITALITÄT & STRUKTUR",
          description: "Die Signatur-Pflanzenmischung zur Unterstützung tiefer Vitalität. Eine adaptogene Synergie für die tägliche Resilienz."
        },
        kit_nuit: {
          name: "Sanfter Abendaufguss — Bio-Baldrian & Passionsblume",
          subtitle: "ABENDRITUAL",
          description: "Traditionelle aromatische Bio-Mischung aus Baldrianwurzel und Passionsblume für ruhige Abendaufgüsse."
        },
        kit_digestion: {
          name: "Frische- & Leichtigkeit-Aufguss — Aromaten & Bio-Kräuter",
          subtitle: "AROMATEN & AUFGÜSSE",
          description: "Traditionelle aromatische Kräutermischung (Walnussschale, Ingwer, Rosmarin, Ginkgo) für wohltuende Aufgüsse nach den Mahlzeiten."
        },
        kit_articulaire: {
          name: "Geschmeidigkeits- & Entspannungsaufguss — Mädesüß, Ingwer & Boswellia",
          subtitle: "BOTANISCHE SYNERGIE",
          description: "Traditionelle botanische Mischung aus Mädesüß, Ingwer und Boswellia-Harz aus der klassischen Kräuterkunde."
        },
        kit_hiver: {
          name: "Würziger Winteraufguss — Ingwer, Nelke, Holunder & Thymian",
          subtitle: "SAISONALE BOTANIK",
          description: "Aromatische saisonale Gewürz- und Kräutermischung für wärmende Aufgüsse in den kälteren Monaten."
        },
        kit_reset: {
          name: "Tonerde-Duo — Zeolith & Bentonit 6 µm",
          subtitle: "VULKANISCHE MINERALERDEN",
          description: "Kombination aus natürlichem Zeolith und Bentonit (70:30, 6 µm mikronisiert) für mineralische und botanische Zubereitungen zu Hause."
        },
        freemium_access: {
          name: "Entdecker-Zugang — 10 kostenlose Rezepte",
          subtitle: "IHR EINSTIEGSPUNKT",
          description: "Erkunden Sie das Bloom-Universum mit einer Auswahl von 10 geführten Rezepten, um mit Ihren ersten Infusionen zu beginnen."
        },
        premium_access: {
          name: "Digitale Bibliothek & 100 Rezepte — Im BloomLab® enthalten",
          subtitle: "IM GERÄT INKLUSIVE",
          description: "Der vollständige Zugang zur digitalen Bibliothek und zu den 100 Rezepten ist ohne separates Abo direkt im BloomLab® enthalten."
        }
      }
    },
    cosmetics: {
      header: {
        badge: "360° Vision",
        badge_alt: "Ganzheitliche Schönheit",
        title: "Kosmetische Pflege",
        subtitle: "Professionelle Qualität",
        description: "Die Haut ist ein wichtiges Entgiftungsorgan. Die Extraktion auf Laborniveau des BloomLab ermöglicht es Ihnen, Ihre topischen Pflegeprodukte mit ultra-präzisen Parametern zu formulieren, in perfekter Synergie mit Ihren internen Protokollen."
      },
      filters: {
        search_placeholder: "Suche nach einem Rezept, einem Bedürfnis, einer Pflanze...",
        body_zone: "Körperzone",
        skin_type: "Hauttyp",
        all: "Alle"
      },
      sidebar: {
        title: "Formulierte Rezepte",
        no_results: "Keine Rezepte entsprechen Ihren Filtern.",
        reset: "Zurücksetzen",
        rules: {
          title: "BloomLab Goldene Regeln",
          rule1: "Heilige Temperatur: Niemals 50°C überschreiten, um Fettsäuren und Vitamine zu erhalten.",
          rule2: "Laborvolumen: Formulieren Sie in 750ml-Chargen für 6 Monate Autonomie.",
          rule3: "Vitamin E: Zwingend erforderlich für die Konservierung von Ölen."
        }
      },
      details: {
        intro: "Bloom Kosmetikrezepte und -protokolle ermöglichen es Ihnen, Ihre eigenen systemischen Seren und Elixiere ohne synthetische Chemie zu erstellen.",
        phase_a: {
          title: "Phase A",
          solvent: "Lösungsmittel",
          plant: "Pflanze"
        },
        phase_b: {
          title: "Phase B",
          solvent: "Lösungsmittel",
          plant: "Pflanze"
        },
        protocol: {
          title: "BloomLab Protokoll",
          step1: "1. Primäre Extraktion (Phase A)",
          step2: "2. Thermischer Übergang",
          step3: "3. Sekundäre Integration (Phase B)",
          step4: "4. Filtration & Veredelung"
        },
        footer: {
          usage: "Verpackung & Anwendung",
          safety: "Lagerung & Vorsichtsmaßnahmen",
          synergy: "360° Synergie (Bloom-Logik)"
        }
      }
    },
    culinary: {
      header: {
        badge: "Kulinarische Kunst",
        badge_alt: "Aromatische Präzision",
        title: "Die kulinarische Werkstatt",
        subtitle: "Extraktion & Gastronomie",
        description: "Von der Küche bis zur Apotheke, nur eine Maschine. Das BloomLab begrenzt das Verdampfen empfindlicher Aromastoffe im Vergleich zum offenen Kochen dank präziser Temperaturkontrolle."
      },
      search: {
        placeholder: "Ex: Rosmarin, Holzig, Honig...",
        button: "Suchen",
        results_for: "Ergebnisse für",
        all_profiles: "Alle Aromaprofile",
        count_label: "Kulinarikblatt/-blätter",
        no_results: "Keine Blätter gefunden",
        no_results_desc: "Versuchen Sie, Ihre Suche nach Aroma oder Pflanze zu erweitern."
      },
      card: {
        premium_badge: "Premium-Rezeptblatt",
        unlock_label: "Freischalten mit Bloom Complet",
        profile_label: "Kulinarik-Profil",
        extraction_title: "BloomLab Extraktionsparameter",
        synergies_title: "🤝 Synergien & Kombinationen",
        associations_label: "Beste Kombinationen:",
        chef_tip: "Tipp vom Chef",
        params: {
          oil: "Veredelungsöl",
          butter: "Butter / Ghee",
          honey: "Aromatischer Honig",
          vinegar: "Infusionsessig",
          sugar: "Aromatisierter Zucker",
          temp: "Temp:",
          time: "Zeit:",
          ratio: "Verhältnis:",
          solvent: "Lösungsmittel:",
          usage: "Anwendung:"
        }
      }
    },
    product_detail: {
      back: "Zurück zum Shop",
      add_to_cart: "In den Warenkorb",
      shipping_info: "Sichere Zahlung · Versand innerhalb von 48 Stunden",
      reviews_count: "Bewertungen",
      view_alt: "Ansicht",
      disclaimer: "ist ein botanisches Zubereitungsprodukt. Es stellt kein medizinisches Gerät dar und ist nicht dazu bestimmt, Krankheiten zu diagnostizieren, zu behandeln oder zu heilen."
    },
    cart: {
      empty: {
        title: "Ihr Warenkorb ist leer",
        subtitle: "Erkunden Sie unseren Shop und entdecken Sie unsere Lösungen für botanische Autonomie.",
        button: "Zurück zum Shop"
      },
      header: {
        badge: "Ihre Auswahl",
        title: "Die Kohärenz Ihres Terrains.",
        subtitle: "Jedes Element in Ihrem Warenkorb wurde ausgewählt, um Ihre botanische Praxis und Autonomie zu unterstützen."
      },
      why_works: {
        title: "Warum funktioniert dieses Set?",
        bloomlab: "Der Erwerb des BloomLab® beinhaltet den vollständigen Zugang zur digitalen Bibliothek und zu den 100 Rezepten.",
        remedies: "Ihre Auswahl an Bio-Kräuteraufgüssen passt ideal zu Ihren täglichen kulinarischen und aromatischen Zubereitungen.",
        offer_badge: "Digitale Bibliothek inklusive",
        offer_desc: "Vollständiger Zugang zur digitalen Bibliothek und zu den 100 Rezepten ist im BloomLab® enthalten.",
        lab_grade: "Protokolle in Laborqualität"
      },
      upsell: {
        title: "Digitale Bibliothek im BloomLab® enthalten",
        description: "Vollständiger Zugang zur digitalen Bibliothek und zu den 100 Rezepten ist im BloomLab® ohne separates Digital-Abo enthalten.",
        button: "BloomLab® entdecken"
      },
      recommended: {
        title: "Empfohlene Ergänzungen",
        bloomlab_title: "Das BloomLab®",
        bloomlab_desc: "Stellen Sie Aufgüsse, Ölauszüge und Glycerin-Extrakte selbst im 304-Edelstahlbehälter her.",
        bloomlab_btn: "Instrument entdecken",
        premium_title: "Digitale Bibliothek & 100 Rezepte inklusive",
        premium_desc: "Vollständiger Zugang zur digitalen Bibliothek und 100 Rezepten direkt im BloomLab® enthalten.",
        premium_btn: "BloomLab® entdecken"
      },
      shipping: {
        title: "Versandart",
        free: "Kostenlos",
        more_for_free: "Fügen Sie noch {amount} Beutel hinzu, um von kostenlosem Versand zu profitieren!",
        remedies_note: "Hinweis: Kostenloser Versand ab 3 Beuteln (Tee-Kits).",
        methods: {
          mondialrelay: "Mondial Relay (4-5 Tage)",
          mondialrelay_desc: "Abholstation Ihrer Wahl",
          colissimo: "Colissimo Heimlieferung (48h-72h)",
          colissimo_desc: "Tarif nach Bestellgewicht",
          laposte: "La Poste Verfolgt (48h)",
          laposte_desc: "Posttarif nach Paketgewicht",
          express: "Chronopost Express (24h)",
          express_desc: "Expressversand nach Gewicht"
        }
      },
      summary: {
        title: "Zusammenfassung",
        subtotal: "Zwischensumme",
        shipping: "Versand",
        free: "Kostenlos",
        total: "Gesamt",
        checkout: "Zur Kasse gehen",
        secure: "100% sichere Zahlung",
        guarantee: "2 Jahre gesetzliche Gewährleistung",
        guarantee_desc: "Jedes BloomLab ist nach Lebensmittelqualität 304 Edelstahl zertifiziert und einzeln getestet.",
        shipping_24h: "24h Versand",
        shipping_desc: "Sorgfältig in unserer Werkstatt in Frankreich vorbereitet. Sendungsnummer wird nach dem Versand mitgeteilt."
      },
      engagement: {
        title: "Bloom-Verpflichtung",
        refund_title: "Zufrieden oder erstattet:",
        refund_desc: "Sie haben 14 Tage Zeit, Ihre Meinung nach Erhalt Ihrer Bestellung zu ändern.",
        data_title: "Persönliche Daten:",
        data_desc: "Ihre Informationen werden in Übereinstimmung mit unserer Datenschutzrichtlinie und der DSGVO verarbeitet.",
        support_title: "Kundendienst & Support:",
        support_desc: "Eine Frage? Kontaktieren Sie uns unter contact@bloombybotanik.com."
      }
    },
    checkout: {
      steps: {
        info: "Informationen",
        shipping: "Versand",
        payment: "Zahlung"
      },
      header: "Bestellabschluss",
      client_info: {
        title: "Kundeninformationen",
        individual: "Privatperson",
        professional: "Geschäftskunde",
        company: "Unternehmensname",
        vat: "USt-IdNr.",
        first_name: "Vorname",
        last_name: "Nachname",
        email: "E-Mail",
        phone: "Telefon"
      },
      shipping: {
        title: "Lieferadresse",
        address: "Adresse",
        zip: "Postleitzahl",
        city: "Stadt"
      },
      payment: {
        title: "Sichere Zahlung",
        stripe: "Kreditkarte (Stripe)",
        paypal: "PayPal",
        secure_note: "Ihre Bankdaten sind verschlüsselt und werden niemals gespeichert."
      },
      summary: {
        title: "Ihre Bestellung",
        quantity: "Menge:",
        shipping_free: "Kostenlos",
        total: "Gesamt",
        premium_logistics: "Premium-Logistik",
        premium_logistics_desc: "Priorisierter Versand innerhalb von 24 Stunden. Umweltfreundliche und sichere Verpackung. Echtzeit-Verfolgung per SMS und E-Mail."
      },
      actions: {
        cancel: "Abbrechen",
        processing: "Wird verarbeitet...",
        pay: "Jetzt bezahlen",
        continue: "Weiter"
      },
      confirmation: {
        title: "Vielen Dank für Ihre Bestellung!",
        order_number: "Ihre Bestellnummer lautet",
        conf_sent: "BestBestätigung gesendet",
        conf_desc: "Eine E-Mail mit Ihrer Rechnung wurde gesendet an",
        logistics: "Logistik-Verfolgung",
        logistics_desc: "Sie erhalten bei jedem Schritt der Zustellung eine Benachrichtigung.",
        download_invoice: "Rechnung herunterladen",
        back_home: "Zurück zur Startseite"
      }
    },
    legal: {
      back: "Zurück",
      cgv: {
        title: "Allgemeine Verkaufsbedingungen",
        intro: "Diese Bedingungen regeln den Erwerb von Bloom by Botanik Instrumenten und Zubereitungen. Sie verkörpern unser Engagement für Transparenz und botanische Autonomie.",
        sections: [
          {
            title: "1. Philosophie des Angebots",
            text: "Bloom by Botanik bietet Extraktionsinstrumente (BloomLab) und botanische Heilmittel an. Unsere Produkte sind keine medizinischen Geräte und ersetzen in keinem Fall eine professionelle ärztliche Beratung."
          },
          {
            title: "2. Erwerb und Engagement",
            text: "Jede auf unserer Plattform validierte Bestellung stellt eine verbindliche Zusage dar. Die Preise sind in Euro inkl. MwSt. angegeben. Das Eigentum am Instrument geht erst nach vollständiger Bezahlung über."
          },
          {
            title: "3. Versand und Logistik des Lebendigen",
            text: "Wir lassen bei der Vorbereitung Ihrer Pakete äußerste Sorgfalt walten. Botanische Heilmittel unterliegen aufgrund ihrer kostbaren Natur einer spezifischen logistischen Behandlung. Lieferzeiten werden als Richtwerte gemäß den Partner-Transportunternehmen angegeben."
          },
          {
            title: "4. Gesetzliche Gewährleistung",
            text: "Für das BloomLab-Gerät gilt die gesetzliche 2-jährige EU-Gewährleistung für Verbraucher gemäß den Bloom-Nutzungsbedingungen."
          },
          {
            title: "5. Widerrufsrecht",
            text: "Gemäß dem Verbrauchergesetzbuch haben Sie 14 Tage Zeit, Ihr Widerrufsrecht auszuüben, vorausgesetzt, die Produkte wurden nicht geöffnet oder verwendet."
          }
        ]
      },
      cgu: {
        title: "Allgemeine Nutzungsbedingungen",
        intro: "Das digitale Ökosystem von Bloom ist ein Raum zum Lernen und zur Anleitung zur botanischen Autonomie.",
        sections: [
          {
            title: "1. Rahmen der Anwendung",
            text: "Die über die Anwendung bereitgestellten Protokolle, Rezepte und Ratschläge dienen der Unterstützung des Wohlbefindens. Sie stellen keine Verschreibungen dar. Der Nutzer ist allein verantwortlich für die Verwendung der mit dem BloomLab durchgeführten Extraktionen."
          },
          {
            title: "2. Geistiges Eigentum",
            text: "Der gesamte Inhalt (Texte, Videos, Protokolle, Reset-Algorithmen) ist das ausschließliche Eigentum von Bloom by Botanik. Jede Vervielfältigung oder Weitergabe außerhalb des privaten Rahmens ist strengstens untersagt."
          },
          {
            title: "3. Premium-Zugang",
            text: "Der Zugang zur Expertenbibliothek und zu fortgeschrittenen Protokollen ist Premium-Abonnenten vorbehalten. Das Abonnement ist persönlich und nicht übertragbar."
          }
        ]
      },
      privacy: {
        title: "Datenschutzrichtlinie",
        intro: "Ihre biologische und digitale Intimität ist heilig. Wir schützen Ihre Daten mit der gleichen Strenge, mit der wir unsere Pflanzen auswählen.",
        sections: [
          {
            title: "1. Intelligente Erfassung",
            text: "Wir erfassen nur die Daten, die zur Personalisierung Ihrer Erfahrung erforderlich sind: Terrain-Profil (Anamnese), Rezeptverlauf und Versandinformationen."
          },
          {
            title: "2. Verwendung der Daten",
            text: "Ihre Daten werden niemals verkauft oder abgetreten. Sie dienen ausschließlich der Verfeinerung von Protokollempfehlungen und der Sicherstellung der Nachverfolgung Ihrer Bestellungen."
          },
          {
            title: "3. Sicherheit und Hosting",
            text: "Ihre Informationen werden auf sicheren Servern gespeichert, die der DSGVO entsprechen. Wir verwenden modernste Verschlüsselungsprotokolle für Ihre Transaktionen und Profildaten."
          },
          {
            title: "4. Ihre Rechte",
            text: "Sie haben ein uneingeschränktes Recht auf Auskunft, Berichtigung und Löschung Ihrer Daten auf einfache Anfrage an contact@bloombybotanik.com."
          }
        ]
      },
      mentions: {
        title: "Impressum",
        publisher: {
          title: "Herausgeber",
          text: "Bloom by BotaniK / Globsell\nSitz der Gesellschaft: 58 rue Monceau Cs 48756 75380 75008 Paris France\nEingetragen im Handelsregister (RCS) von Paris unter der Nummer SIREN 933678898\nUSt-IdNr.: FR07933678898"
        },
        director: {
          title: "Verantwortlich für die Veröffentlichung",
          text: "Verantwortlich für die Veröffentlichung: Team Bloom by BotaniK\nKontakt: contact@bloombybotanik.com"
        },
        hosting: {
          title: "Hosting",
          text: "Hostinger international LTD\n61 Lordou Vironos Street, 6023 Larnaca, Zypern"
        },
        contact: {
          title: "Aktivität und Verantwortung",
          text: "Bloom by BotaniK bietet botanische Extraktionsgeräte, botanische Produkte und damit verbundene Dienstleistungen zum Verkauf an. Die auf der Website bereitgestellten Informationen stellen weder eine medizinische Diagnose noch eine Verschreibung dar.\nBloom by BotaniK / Globsell kann nicht für direkte oder indirekte Schäden haftbar gemacht werden, die aus dem Zugriff auf oder der Nutzung der Website entstehen."
        }
      }
    },
    account: {
      title: "Bloom-Mitgliederbereich",
      subtitle: "Melden Sie sich an, um auf Ihr Herbarium und Ihre personalisierten Protokolle zuzugreifen.",
      back_home: "Zurück zur Startseite",
      logout: "Abmelden",
      settings: "Einstellungen",
      security: "Sicherheit",
      verify_email: {
        title: "E-Mail-Adresse verifizieren",
        description: "Eine E-Mail-Verifizierung ist erforderlich, um Ihren Zugang zu sichern und Premium-Funktionen freizuschalten.",
        button: "Code erhalten",
        sent: "E-Mail gesendet"
      },
      subscription: {
        title: "Mein Abonnement",
        manage: "Verwalten Sie Ihren Zugriff auf die Bloom-Expertenprotokolle.",
        premium: "Premium-Mitglied",
        free: "Kostenloses Mitglied",
        current_plan: "Aktueller Plan",
        next_payment: "Nächste Zahlung",
        manage_payment: "Zahlung verwalten",
        cancel: "Kündigen",
        upgrade_title: "Steigen Sie auf die nächste Stufe auf",
        upgrade_desc: "Greifen Sie auf alle 56 Präzisionskits, das unbegrenzte Herbarium und alle Expertenprotokolle zu.",
        upgrade_button: "Jetzt abonnieren"
      },
      stats: {
        extractions: "Extraktionen",
        favorites: "Favoriten",
        orders: "Bestellungen"
      },
      plans: {
        title: "Digitale Bibliothek im BloomLab® Enthalten",
        subtitle: "Vollständiger Zugang zur digitalen Bibliothek und den 100 Rezepten im BloomLab® enthalten.",
        monthly: {
          name: "Digitale Bibliothek & 100 Rezepte",
          price: "Inklusive",
          period: "mit BloomLab®",
          features: ["Unbegrenzter Herbariumszugriff", "100 dokumentierte Rezepte", "Digitale Bibliothek inklusive", "Kein separates Abo"],
          button: "BloomLab® entdecken"
        },
        yearly: {
          name: "Bloom Komplett (Monatspaket)",
          price: "59€",
          period: "/Monat",
          save: "Jederzeit kündbar",
          features: ["1 botanische Zubereitung 100 ml/Monat", "Gedruckter Leitfaden", "Bibliothekszugang inklusive", "Orientierung mit Alma"],
          button: "Bloom Komplett wählen"
        },
        back: "Zurück zu meinem Konto"
      }
    },
    machine: {
      hero: {
        badge: "Expertise Frankreich — Botanische Autonomie",
        title: "BloomLab® :",
        title_accent: "Der botanische Präzisionsextraktor für Ihre hausgemachten Zubereitungen",
        history_badge: "Jahrtausendealtes Erbe & Botanische Strenge",
        history_title: "Das Natürliche darf nicht mehr ungefähr sein.",
        history_subtitle: "Vor 5.000 Jahren wusste Asien bereits alles über die Extraktion.",
        history_p1: "Sowohl in der Traditionellen Chinesischen Medizin als auch im Ayurveda war die Extraktion weder eine ungefähre Geste noch eine Küchengewohnheit. Es war eine kodifizierte Kunst, bei der Zeit, Feuer und Materie präzisen Regeln gehorchten. Langsam gekochte Abkochungen, sanfte Mazerationen bei schwacher Hitze, geduldig bearbeitete Harze: Die Praktiker des Orients wussten, dass eine durch Hitze verratene Pflanze ihre Intelligenz verliert.",
        history_p2: "Dieses Wissen begründete die Kräuterkunde der Welt.",
        description: "Extrahieren Sie pflanzliche Fraktionen kontrolliert im geschlossenen Gefäß. Mit BloomLab erhitzen Sie Pflanzen nicht einfach nur, sondern setzen deren aktive Wirkstoffe unter laboratoriennahen Bedingungen frei. Die Temperatur wird aufs Grad genau gehalten: hoch genug, um die Extraktion zu optimieren, aber niemals über der Zersetzungsschwelle.\n\nWo traditionelle Töpfe oder Wasserbäder unkontrolliert überhitzen, bietet BloomLab ein beherrschtes thermisches Profil, das empfindliche Moleküle schützt.",
        cta: "Mein BloomLab bestellen",
        discover: "Technologie entdecken"
      },
      heritage: {
        badge: "Ursprung & Botanische Weisheit",
        title: "Ein Erbe der Weisheit für eine moderne Welt",
        subtitle: "Die asiatischen Ursprünge der Präzisionsextraktion",
        text: "BloomLab ist keine westliche Erfindung. Sie ist die moderne Antwort auf ein jahrtausendealtes Bedürfnis, das im Herzen der asiatischen botanischen Traditionen entstand. Über Jahrhunderte suchten asiatische Kräutermeister nach einem Weg, die vollkommene Essenz ihrer Pflanzen zu extrahieren, ohne sie zu verbrennen oder zu verschwenden. BloomLab ist die Vollendung dieser Suche: ein Präzisionswerkzeug, das uralte Weisheit mit der Technologie des 21. Jahrhunderts vereint. Zunächst von asiatischen Experten geschätzt, erreicht sie nun Europa, um jedem die Freiheit zu schenken, eigene wirksame Heil- und Pflegeelixiere herzustellen.",
        quote: "Extrahieren ohne Verbrennen, Entfalten ohne Denaturieren: Die Verbindung asiatischer Kräutertradition mit moderner Thermoregulation."
      },
      details: {
        badge: "Das Instrument",
        title: "Botanischer Extraktor für zu Hause: Die Kunst der Präzisions-Infusion.",
        p1: "In Frankreich konzipiert, ist BloomLab ein botanischer Extraktor für den Haushalt mit geführter Temperaturregelung (Hersteller-Nennwert, nicht unabhängig zertifiziert) für Ihre Kräuteröl-Infusionen und Mazerationen.",
        features: {
          inox: {
            title: "304 Edelstahl & Reine Extraktion",
            desc: "Keine Schwermetallmigration. Ideal für wässrige Aufgüsse, Glycerin-Mazerate und botanische Hautpflegeöle."
          },
          digital: {
            title: "Geregelte Thermo-Extraktion",
            desc: "Programmierte Heizzyklen zum Schutz empfindlicher Wirkstoffe bei Aufgüssen sowie Öl- und Glycerinmazeraten."
          }
        }
      },
      vision: {
        quote: "\"Ingenieurwesen im Dienste des Lebens.\"",
        p1: "Wir haben Bloom geschaffen, um jedem den Schlüssel zu seiner eigenen inneren Apotheke zurückzugeben. Das aktuelle industrielle System standardisiert Heilmittel und vergisst dabei, dass jedes biologische Terrain einzigartig ist.",
        check1: "<strong>Raus aus der Abhängigkeit:</strong> Leiden Sie nicht länger unter generischen kommerziellen Formulierungen.",
        check2: "<strong>Botanische Präzision:</strong> Passen Sie jedes Gramm, jede Minute, jeden Grad an Ihre Bedürfnisse an."
      },
      levels: {
        badge: "Weg der Autonomie",
        title: "Ein Instrument. 3 Fachbereiche.",
        description: "Das BloomLab ist ein sich entwickelndes Werkzeug, das sich Ihrer Reise anpasst.",
        lvl1: {
          badge: "Ebene 1",
          status: "Freier Zugang",
          title: "Entdecken: Kulinarische Kunst",
          quote: "\"Beleben Sie Ihre Sinne und Verdauungsfunktionen durch lebendige Küche.\"",
          description: "Diese erste Stufe ist für jeden geeignet. Hier wird das BloomLab zum Verbündeten in Ihrer Küche. Lernen Sie, Terpene und die zarten Aromen von Pflanzen zu extrahieren.",
          learn_title: "Was Sie lernen:",
          learn1: "Sanfte thermische Extraktion",
          learn2: "Aromatische Synergien",
          cta: "Die Kulinarik-Werkstatt erkunden"
        },
        lvl2: {
          badge: "Ebene 2",
          status: "Vertiefung",
          title: "Vertiefen: Systemische Kosmetik",
          quote: "\"Die Haut ist der Spiegel Ihres Terrains. Pflegen Sie sie von außen nach innen.\"",
          description: "Gehen Sie den nächsten Schritt, indem Sie Ihre eigenen topischen Pflegeprodukte formulieren. Das BloomLab ermöglicht es Ihnen, kraftvolle Wirkstoffe zu extrahieren, um Seren und Elixiere zu kreieren.",
          learn_title: "Was Sie meistern:",
          learn1: "Biphasische Extraktionen",
          learn2: "Haut/Emunktorium-Logik",
          cta: "Den Kosmetikbereich entdecken"
        },
        lvl3: {
          badge: "Ebene 3",
          status: "Premium-Expertise",
          title: "Meistern: Präzisions-Phytotherapie",
          quote: "\"Das integrale Totum: der heilige Dialog zwischen der Pflanze und Ihrer Homöostase.\"",
          description: "Vertiefen Sie Ihre botanische Praxis mit den 56 BloomLab-Anleitungen als strukturiertem Extraktionswerkzeug für zu Hause.",
          learn_title: "Ihr Expertenniveau:",
          learn1: "Totum 56 Protokolle",
          learn2: "Homöostatischer Reset",
          cta: "Auf Expertenprotokolle zugreifen"
        }
      },
      pricing: {
        title: "Inkludierte Digitale Bibliothek & Begleitung",
        subtitle: "Vollständiger Zugang zur digitalen Bibliothek und den 100 Rezepten im BloomLab® enthalten.",
        discovery: {
          name: "Freier Zugang",
          price: "0€",
          period: "",
          tagline: "Grundlagen der botanischen Extraktion entdecken.",
          bullets: [
            "Zugang zu einführenden Artikeln und Leitfäden der Akademie.",
            "Einblick in das Pflanzentotum und die A/B-Sequenzierung.",
            "Zugang zu Alma für allgemeine Orientierungsfragen."
          ],
          cta: "Frei entdecken"
        },
        method: {
          name: "BloomLab® Digitale Bibliothek",
          price: "Inklusive",
          period: "mit BloomLab®",
          tagline: "Vollständiger Zugang zur digitalen Bibliothek und den 100 Rezepten im BloomLab® enthalten.",
          bullets: [
            "Digitale Bibliothek & 100 Rezepte ohne Aufpreis enthalten.",
            "Exakte Parameter zu Temperatur, Zeit und Lösungsmitteln.",
            "Ausführliche Monografien und Vorsichtshinweise."
          ],
          cta: "BloomLab® entdecken",
          badge: "Im Gerät enthalten"
        },
        annual: {
          name: "Bloom Komplett",
          price: "59€",
          period: "/Monat",
          tagline: "Erhalten Sie jeden Monat eine fertige botanische Zubereitung ganz ohne Gerät.",
          bullets: [
            "1 botanische Zubereitung (100 ml) monatlich geliefert.",
            "Gedruckter Leitfaden & voller Zugang zur Bibliothek inklusive.",
            "Ohne Mindestlaufzeit — jederzeit kündbar."
          ],
          cta: "Bloom Komplett entdecken",
          highlight: "Ohne Gerät"
        }
      },
      final_cta: {
        title: "Meistern Sie Ihre hausgemachte Pflanzenpflege.",
        description: "Die BloomLab® ist ab sofort verfügbar für Ihre kosmetische Selbstständigkeit und Ihr natürliches Wohlbefinden.",
        button: "Meine BloomLab® bestellen",
        guide: "Leitfaden ansehen"
      },
      faq: [
        {
          q: "Benötigt man Vorkenntnisse in Kräuterkunde zur Bedienung?",
          a: "Nein. Der digitale Leitfaden mit 100 Rezepten nennt Ihnen genau Pflanzenmenge, Öl- oder Wasserart, Temperatur und Dauer. Sie folgen Schritt für Schritt."
        },
        {
          q: "Ist das Gerät laut?",
          a: "Nein. Im Gegensatz zu lauten beheizten Mixern mit Messern rührt BloomLab® langsam und leise, ohne die Pflanze zu zerkleinern."
        },
        {
          q: "Kann ich eigene Gartenkräuter oder Pflanzen aus der Apotheke verwenden?",
          a: "Ja, die Kammer eignet sich für alle getrockneten oder frischen Pflanzenteile (Blüten, Blätter, Wurzeln, Rinden, Gewürze)."
        },
        {
          q: "Presst das Gerät Samen, um Öl herzustellen?",
          a: "Nein. BloomLab® ist ein Präzisionsextraktor/-infuser, der Pflanzenwirkstoffe in ein vorhandenes Lösungsmittel überträgt: Pflanzenöl, Butter, gefiltertes Wasser, pflanzliches Glycerin oder wasserfreier Ansatzalkohol ≥75 % Vol. (Tincture-Programm bei guter Belüftung gemäß Handbuch; verdünnte hydroalkoholische Mischungen im Glas außerhalb des Geräts). Es ersetzt keine Ölmühle."
        },
        {
          q: "Ich habe das Gerät auf Amazon gekauft – erhalte ich Zugang zu den Rezepten?",
          a: "Ja! Rufen Sie unsere Amazon-Aktivierungsseite auf, laden Sie Ihre Rechnung hoch und Ihr Premium-Zugang zur Bloom-Bibliothek wird sofort freigeschaltet."
        }
      ]
    },
    alma: {
      online: "Online",
      auth_required: "Ihr Terrain ist kartiert. Um Ihre Bewertung abzuschließen und Ihr Profil in Ihrem persönlichen Bereich zu speichern, melden Sie sich bitte an oder erstellen Sie ein Konto.",
      preparing_bilan: "Vielen Dank für all diese Details. Ihr Terrain ist nun kartiert. Ich bereite Ihre systemische Bewertung vor... Es wird nur einen Moment dauern.",
      diagnostic_title: "ALMA Orientierung",
      analysis_complete: "Terrain-Analyse abgeschlossen",
      bilan_dominant: "Dominante systemische Bewertung",
      verrouillage_title: "Systemische Sperre",
      verrouillage_subtitle: "T8 (Entzündung) & T1",
      bilan_desc: "Ihr Terrain weist eine entzündliche Sättigung gepaart mit einer Fragilität der Darmbarriere auf. Diese doppelte Sperre verhindert eine flüssige Regulierung Ihrer Energie.",
      quote: "Ihr Körper ist nicht kaputt. Er ist verschlossen.",
      priority_axe_1: "Prioritätsachse 1",
      priority_axe_2: "Prioritätsachse 2",
      axe_1_desc: "T8 Beruhigung",
      axe_2_desc: "T1 Durchlässigkeit",
      solution_recommended: "Empfohlene Lösung",
      solution_title: "Der homöostatische Reset von Bloom",
      discover_reset: "Entdecken Sie den homöostatischen Reset",
      resolution_paths: "Lösungswege",
      recommended_for_you: "Für Sie empfohlen",
      redo_diagnostic: "Orientierung neu starten",
      question: "Frage",
      guided_session: "Sitzung geführt von ALMA",
      choose_bloom_complet: "Bloom Complet wählen",
      discover: "Entdecken",
      offers: {
        lab: {
          name: "Bloom Lab",
          desc: "Vollständige Autonomie. Ideal für Forscherprofile, die ihre Extraktionen meistern möchten."
        },
        complet: {
          name: "Bloom Complet",
          desc: "Der Königsweg. Das vollständige, geführte Protokoll ohne Ausrüstung. Die Wahl der Einfachheit."
        },
        essentiel: {
          name: "Essentiel",
          desc: "Ein sanfter Ansatz, um die ersten Terrainveränderungen einzuleiten."
        }
      }
    },
    guide: {
      hero: {
        badge: "Ingenieurwesen des Lebendigen",
        title: "Gebrauchsanweisung",
        subtitle: "Botanische Autonomie meistern",
        description: "Lernen Sie, Ihr BloomLab zu bedienen und unsere Protokolle für eine optimale systemische Regulierung zu befolgen.",
        tags: ["Autonomie", "Transmission", "Extraktion"],
        main_title: "Das Bloom-Ökosystem.",
        main_title_accent: "Autonomie & Präzision.",
        main_desc: "Entdecken Sie das BloomLab, unseren integralen Totum-Extraktor, sowie unser Sortiment an botanischen Experten-Synergien für Ihr tägliches Gleichgewicht.",
        cta_shop: "Shop ansehen",
        cta_levels: "Ebenen entdecken"
      },
      machine: {
        title: "Der Begleiter Ihrer Autonomie",
        precision: {
          title: "Geführte Thermoregulation",
          desc: "Thermische Steuerung laut Hersteller-Nennwert (±0,5 °C, nicht unabhängig zertifiziert), um empfindliche Fraktionen zu schonen."
        },
        extraction: {
          title: "6-in-1 Extraktion",
          desc: "Öle, Seren, wässrige Aufgüsse, Glycerin-Mazerate, Sirupe und komplexe Dekokte."
        },
        price_save: SOLO_SAVING_AMOUNT > 0 ? `Sparen Sie ${SOLO_SAVING_AMOUNT} €` : "Direktangebot"
      },
      levels: {
        title: "Drei Ebenen. Eine einzige Maschine.",
        subtitle: "Ihr Fortschritt ist das Herzstück des Bloom-Protokolls.",
        lvl1: {
          badge: "Ebene 1",
          status: "Freier Zugang • Kostenlos",
          title: "Botanische Kulinarik-Kunst",
          desc: "Aromatische Öle, Infusionierter Honig, Botanische Essige. Meistern Sie die Kunst der Infusion für eine lebendige Gastronomie.",
          cta: "Die 9 kostenlosen Rezepte ansehen"
        },
        lvl2: {
          badge: "Ebene 2",
          status: "Mittelstufe • Kostenlos",
          title: "Systemische Kosmetik",
          desc: "Seren, Elixiere, Massageöle. Erstellen Sie Ihre eigenen topischen Pflegeprodukte mit ultra-präzisen Parametern.",
          cta: "Die 9 kostenlosen Pflegeprodukte ansehen"
        },
        lvl3: {
          badge: "Ebene 3",
          status: "Experte • BloomLab vorbehalten",
          title: "Präzisions-Phytotherapie",
          desc: "Fortgeschrittene Protokolle, integrales Totum. Greifen Sie auf die 93 Präzisionsblätter für eine tiefe Begleitung zu.",
          cta: "Die 93 Blätter entdecken"
        }
      },
      principles: {
        title: "Anwendungsprinzipien",
        p1: {
          title: "Labor-Sauberkeit",
          desc: "Reinigen, spülen und trocknen Sie den Edelstahlbehälter vor jedem Zyklus und zwischen Phase A und Phase B gründlich mit warmem Wasser (oder nutzen Sie das 5-Min.-Reinigungsprogramm)."
        },
        p2: {
          title: "Respekt vor Lösungsmitteln",
          desc: "Verwenden Sie nur biologische kaltgepresste Öle. Bevorzugen Sie bei Wasser Hydrolate oder ultrareines destilliertes Wasser, um Kalkablagerungen zu vermeiden."
        },
        p3: {
          title: "Thermische Sequenzierung",
          desc: "Beachten Sie strikt die Phasen A und B. Phase A extrahiert resistente Prinzipien, Phase B bewahrt fragile und flüchtige Wirkstoffe."
        }
      },
      sections: {
        safety: {
          title: "Sicherheit & Vorsichtsmaßnahmen",
          p1: "Der Umgang mit Pflanzen erfordert Strenge. Halten Sie sich immer an die angegebenen Dosierungen und prüfen Sie Gegenanzeigen.",
          p2: "Das BloomLab ist ein Präzisionsinstrument. Lassen Sie das Gerät während des Betriebs oder im angeschlossenen Zustand niemals unbeaufsichtigt."
        },
        maintenance: {
          title: "Wartung Ihres BloomLab",
          p1: "Reinigen Sie den Tank nach jeder Extraktion mit heißem Wasser. Edelstahl 304 ist widerstandsfähig, aber empfindlich gegenüber plötzlichen Temperaturschocks.",
          p2: "Entkalken Sie regelmäßig mit weißem Essig, um die Präzision des Thermofühlers zu erhalten."
        }
      }
    },
    activation: {
      badge: "Garantie & Handbuch",
      title: "Garantie-Registrierung & Handbuch-Bereich",
      subtitle: "Registrieren Sie Ihre BloomLab®, um Ihre Garantie zu vermerken und Ihr kostenloses PDF-Handbuch sowie detaillierte Anwendungsblätter herunterzuladen.",
      form: {
        serial: "Seriennummer",
        serial_placeholder: "Ex: BL-2026-XXXX",
        date: "Kaufdatum",
        submit: "Garantie registrieren & Handbuch öffnen",
        invoice: "Kaufbeleg hier ablegen",
        invoice_sub: "oder klicken, um Ihre Dateien zu durchsuchen",
        invoice_limit: "PDF, JPG, PNG · Max 10MB",
        change_file: "Datei ändern",
        loading: "Überprüfung läuft..."
      },
      success: {
        title: "Garantie registriert!",
        description: "Ihre BloomLab® wurde erfolgreich registriert! Ihr kostenloses PDF-Handbuch und Ihre Anwendungsblätter stehen bereit."
      },
      error: {
        connection: "Verbindungsfehler zum Server.",
        generic: "Bei der Registrierung ist ein Fehler aufgetreten."
      },
      faq: {
        title: "Häufig gestellte Fragen",
        q1: {
          q: "Was enthält das kostenlose PDF-Handbuch?",
          a: "Es enthält die Inbetriebnahme-Anleitung, vollständige Sicherheitshinweise, Programmtemperaturen und Schritt-für-Schritt-Anwendungsblätter für Ihre BloomLab®."
        },
        q2: {
          q: "Ist die Garantie-Registrierung kostenlos?",
          a: "Ja. Der Download des Handbuchs, der Zugang zu den Anwendungsblättern und die Garantie-Registrierung sind völlig kostenlos."
        }
      }
    },
    phytotherapyReset: {
      badge: "Botanische Autonomie",
      title: "Phytotherapie & Homöostatischer Reset",
      title_accent: "\"Engineering im Dienste des Lebens.\"",
      subtitle: "Protokoll zur tiefen Regulierung durch Pflanzen",
      quote: "Regulierungssysteme zurücksetzen, nicht 'nur' entgiften.",
      intro_editorial: "Der Bloom Systemic Protocols ist eine 90-tägige botanische Reise, die darauf ausgelegt ist, Ihre natürlichen Funktionen sanft zu unterstützen und eine nachhaltige Wellness-Routine zu etablieren. Phase für Phase lädt er Sie ein, sich um Ihre Ausscheidungswege und Verdauung zu kümmern, Gefühle von Leichtigkeit, körperlichem Wohlbefinden und Vitalität wiederzuentdecken und dabei die eigenen Rhythmen Ihres Organismus zu respektieren.\n\nGeleitet von unserer botanischen Ingenieurskunst und der Chronobiologie der Organe durchlaufen Sie einen strukturierten Pfad: Öffnung der Emunktorien, Phasen der Drainage und Verdauungsunterstützung, Zeiten der inneren Reinigung im Sinne des Empfindens (Klarheit, Energie, Schlafqualität), dann Stabilisierung und Stärkung der Ressourcen, unterbrochen von integrativen Pausen, in denen Sie Ihren Körper die Veränderungen integrieren lassen.\n\nDieses Protokoll ist Teil eines globalen Lebensstil- und Wohlbefindensansatzes und ersetzt keine ärztliche Beratung oder Behandlung; es bietet einen botanischen Rahmen, um besser auf Ihr Terrain zu hören und Ihre täglichen Regulationsgefühle zu unterstützen.",
      journey: {
        subtitle: "Eine 90-Tage-Reise in 5 Schritten",
        text: "Der Homöostatische Reset entfaltet sich in aufeinanderfolgenden Phasen, jede mit einer präzisen Absicht und gezielten Pflanzen:",
        step0: { title: "Schritt 0 – Systemische Anamnese", desc: "Die ALMA-Intelligenz kartiert Ihr biologisches Terrain (T1–T10), um das Protokoll zu personalisieren: Wir starten keinen Reset, ohne zu wissen, wo Ihr Körper zuerst Hilfe benötigt." },
        phase0: { title: "Phase 0 – Vorbereitung der Emunktoren", desc: "Sanfte Öffnung der Ausscheidungswege (Nieren, Lymphe, Darm, Haut), damit der Körper ohne Schwächung entwässern kann. Dies ist das Fundament, auf dem die folgenden Phasen in der Tiefe wirken können." },
        phase1: { title: "Phase 1 – Hepatischer Neustart", desc: "Gezielte Arbeit an Leber und Galle, um Toxine zu mobilisieren, die Filtration wieder anzukurbeln und Ausgänge zu verflüssigen. Das Terrain wird gereinigt, Flüsse werden neu organisiert." },
        phase2: { title: "Phase 2 – Terrain-Balance", desc: "Pädagogische Kräuterroutinen mit traditionellen Pflanzen im Rahmen eines ausgewogenen Lebensstils, ohne medizinische Heilversprechen." },
        phase3: { title: "Phase 3 – Stabilisierung & Routinen", desc: "Festigung der täglichen Kräuter- und Ernährungsgewohnheiten im Einklang mit dem eigenen biologischen Rhythmus." },
        pauses: { title: "Integrative Pausen", desc: "Zwischen jeder Phase ermöglichen 7-tägige Pausen der enzymatischen Maschinerie, die geleistete Arbeit zu integrieren. Dies sind keine Stopps, sondern Zeiten, in denen Ihr Körper stabilisiert, anpasst und speichert: Hier wird der Reset nachhaltig." },
        footer: "Indem Sie diese Phasen in der richtigen Reihenfolge befolgen, machen Sie keine 'Pflanzenkur': Sie begleiten Ihre Biologie in einem echten Regulierungsprozess und respektieren dabei ihre Rhythmen, Schwellenwerte und Selbstreparaturkapazitäten."
      },
      description: "Gewinnen Sie Ihre Autonomie mit der Präzisions-Botanik-Extraktion zurück. Das Bloom-Protokoll, um Ihre tiefen Regulierungssysteme neu ausbalancieren.",
      cta_primary: "Bloom Complet starten (59€/Monat)",
      cta_secondary: "Bloom Lab entdecken",
      phases: {
        activation: "Aktivierung",
        metabolism: "Stoffwechsel",
        preparation: "Vorbereitung",
        regeneration: "Regeneration"
      },
      chronobiology: {
        title: "Chronobiologie des Lebendigen",
        description: "Respektieren Sie die zirkadianen Rhythmen für eine maximale Wirksamkeit des Totums."
      }
    },
    alma_recommendation: {
      badge: "Personalisierte Orientierung",
      title: "Wo beginnt",
      title_accent: "Ihre Reise?",
      description: "Wir empfehlen, mit einer persönlichen Bewertung durch ALMA zu beginnen, um Ihre vordringlichen Bedürfnisse zu ermitteln, oder in die Wissenschaft des Totum einzutauchen, um unsere Vision zu verstehen.",
      cta_primary: "Meine Bewertung machen",
      cta_secondary: "Wissenschaft des Totum",
      quote: "Gewinnen Sie Ihre botanische Autonomie zurück, indem Sie Ihr biologisches Terrain verstehen."
    },
    newsletter: {
      title: "Werden Sie Teil der Bloom-Community",
      subtitle: "Erhalten Sie unsere saisonalen Protokolle, Terrain-Ratschläge und botanischen Exklusivitäten.",
      placeholder: "ihre@email.com",
      button: "Abonnieren",
      success: "Willkommen im Bloom-Ökosystem.",
      privacy: "Ihre Daten sind geschützt und werden niemals weitergegeben."
    },
    admin_newsletter: {
      title: "Newsletter-Verwaltung",
      generate: "Nächste Ausgabe generieren",
      approve: "Genehmigen & Senden",
      history: "Versandverlauf",
      preview: "Vorschau der Ausgabe",
      status_draft: "Entwurf",
      status_sent: "Gesendet",
      status_scheduled: "Geplant"
    },
    christmasOffer: {
      banner: "🎄 Weihnachtsangebot: BloomLab® Solo für {offerPrice} € statt {regularPrice} €, bis 18. Dezember",
      badge: "Weihnachtsangebot",
      lowestPrice30d: "Niedrigster Preis der letzten 30 Tage: {regularPrice} €",
      validity: "Angebot gültig vom 3. bis 18. Dezember 2026",
      installment3x: "3 × {installment} € zinsfrei",
      orderCta: "BloomLab Solo bestellen — {offerPrice} €",
      deliveryBeforeChristmas: "Bestellen Sie bis zum 19. Dezember für eine Lieferung vor Weihnachten (Frankreich, Festland)."
    }
  }
};