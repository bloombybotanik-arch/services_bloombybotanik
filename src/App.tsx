/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useMemo } from 'react';
import {
  ShoppingBag,
  Menu,
  X,
  User,
  Calculator
} from 'lucide-react';
import { translations, Language } from './translations';
import Footer from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { PremiumModal } from './components/PremiumModal';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, User as FirebaseUser, signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { CookieBanner } from './components/CookieBanner';
import { FloatingChat } from './components/FloatingChat';
import { LanguageSelector } from './components/LanguageSelector';
import { View, VIEW_PATHS } from './types';
import { BloomLogo } from './components/ui/BloomLogo';
import { NavigationSidebar } from './components/NavigationSidebar';
import { NavigationMenuTree } from './components/NavigationMenuTree';
import { ShippingMethod } from './lib/shippingUtils';
import { getBloomLabSoloPrice, isBloomLabSoloItemId } from './config/christmasOffer';
import { observeColonTypography } from './utils/typographyGuard';
import { formatPrice } from './lib/formatPrice';
import { lazyPage } from './utils/lazyPage';

import HomeContent from './HomeContent';
const HerbariumContent = lazyPage(() => import('./HerbariumContent'));
const StoreContent = lazyPage(() => import('./StoreContent'));
const GuideContent = lazyPage(() => import('./GuideContent'));
import CartContent from './CartContent';
import CheckoutFlow from './CheckoutFlow';
const ProductDetail = lazyPage(() => import('./ProductDetail'));
const CulinarySection = lazyPage(() => import('./CulinarySection'));
const TremellaBeautySoupRecipe = lazyPage(() => import('./TremellaBeautySoupRecipe'));
const CosmeticsContent = lazyPage(() => import('./CosmeticsContent'));
const LibraryLanding = lazyPage(() => import('./LibraryLanding'));
const ActivationPage = lazyPage(() => import('./ActivationPage'));
const LegalPages = lazyPage(() => import('./LegalPages'));
import ThankYouPage from './ThankYouPage';
const ChatContent = lazyPage(() => import('./ChatContent'));
const AccountContent = lazyPage(() => import('./AccountContent'));
const RecipesContent = lazyPage(() => import('./RecipesContent'));
const PublicRecipeCatalog = lazyPage(() => import('./components/recipes/PublicRecipeCatalog'));
const AdminDashboard = lazyPage(() => import('./components/AdminDashboard'));
const ManifesteContent = lazyPage(() => import('./ManifesteContent'));
const MachineLanding = lazyPage(() => import('./MachineLanding'));
const InfuseurBotaniqueGuide = lazyPage(() => import('./InfuseurBotaniqueGuide'));
const PhytotherapyResetPage = lazyPage(() => import('./PhytotherapyResetPage'));
const PhycocyanineResetRecipe = lazyPage(() => import('./PhycocyanineResetRecipe'));
const PillarExtraction = lazyPage(() => import('./PillarExtraction'));
const PillarInfusion = lazyPage(() => import('./PillarInfusion'));
const PillarOil = lazyPage(() => import('./PillarOil'));
const PillarAdaptogens = lazyPage(() => import('./PillarAdaptogens'));
const SolventsGuide = lazyPage(() => import('./SolventsGuide'));
import PendingContent from './PendingContent';
import IndexBisContent from './IndexBisContent';
import * as SEOArticlesExports from './SEOArticlesContent';
import { NewsletterPreferences } from './NewsletterPreferences';
import { AdminNewsletter } from './components/AdminNewsletter';
const BlogContent = lazyPage(() => import('./BlogContent'));
const FaqContent = lazyPage(() => import('./FaqContent'));
const ContactContent = lazyPage(() => import('./ContactContent'));
const ArticlesContent = lazyPage(() => import('./ArticlesContent'));
const PremiumInfoContent = lazyPage(() => import('./PremiumInfoContent'));
const LexiqueContent = lazyPage(() => import('./LexiqueContent'));
const TerrainPillar = lazyPage(() => import('./TerrainPillar'));
const ExtractionCalculator = lazyPage(() => import('./components/ExtractionCalculator'));
const ProtocolePsoriasisContent = lazyPage(() => import('./ProtocolePsoriasisContent'));
const ProtocoleSiboContent = lazyPage(() => import('./ProtocoleSiboContent'));
const ProtocoleMyelineContent = lazyPage(() => import('./ProtocoleMyelineContent'));
const ProtocoleDecalcificationPinealeContent = lazyPage(() => import('./ProtocoleDecalcificationPinealeContent'));
const BlogVieillissementMyelineContent = lazyPage(() => import('./BlogVieillissementMyelineContent'));
const BloomAcademiePage = lazyPage(() => import('./BloomAcademiePage'));
const Les4ArchitecturesContent = lazyPage(() => import('./Les4ArchitecturesContent'));
const CommentLireModeleBloomContent = lazyPage(() => import('./CommentLireModeleBloomContent'));
const WomenAcademy = lazyPage(() => import('./WomenAcademy'));
const NeufAxesHistoriquesContent = lazyPage(() => import('./NeufAxesHistoriquesContent'));
const ChargeAllostatiqueContent = lazyPage(() => import('./ChargeAllostatiqueContent'));
const MetabolismeInsulineContent = lazyPage(() => import('./MetabolismeInsulineContent'));
const ProtocolesSystemiquesContent = lazyPage(() => import('./ProtocolesSystemiquesContent'));
const Module0ChocParadigmeContent = lazyPage(() => import('./academie/Module0ChocParadigmeContent'));
const AxeA1EmonctoiresContent = lazyPage(() => import('./academie/AxeA1EmonctoiresContent'));
const PillarPagesContent = lazyPage(() => import('./PillarPagesContent'));
const MicronutritionHub = lazyPage(() => import('./pages/MicronutritionHub'));
const MicronutritionGuideAchat = lazyPage(() => import('./pages/MicronutritionGuideAchat'));
const MicronutritionPrecautions = lazyPage(() => import('./pages/MicronutritionPrecautions'));
import { usePageSeo } from './hooks/usePageSeo';
import { trackAddToCart } from './utils/analytics';
import { getProductSheets } from './data/productDetailsData';
import { blogPosts } from './data/blogPosts';
import { plantsDatabase } from './data/therapeuticData';
import { unifiedBotanicalDatabase } from './data/unifiedBotanicalData';
import { updateDocumentSEO } from './utils/seoManager';

const PATH_VIEWS: Record<string, View> = {
  ...Object.fromEntries(
    Object.entries(VIEW_PATHS).flatMap(([view, path]) => {
      const withSlash = path.endsWith('/') ? path : `${path}/`;
      const withoutSlash = path.endsWith('/') ? path.slice(0, -1) : path;
      return [
        [path, view as View],
        [withSlash, view as View],
        [withoutSlash, view as View]
      ];
    })
  ),
  '/': 'indexbis',
  '/merci': 'merci',
  '/merci/': 'merci',
  '/academie/axes/a1-emonctoires': 'axe-a1',
  '/academie/axes/a1-emonctoires/': 'axe-a1',
  '/academie/axes/a1': 'axe-a1',
  '/academie/axes/a1/': 'axe-a1',
  '/academie': 'academie',
  '/academie/': 'academie',
  '/academie/herbier': 'herbier',
  '/academie/herbier/': 'herbier',
  '/academie/bibliotheque': 'bibliotheque',
  '/academie/bibliotheque/': 'bibliotheque',
  '/remedes-naturels': 'remedes-naturels-maison-guide',
  '/remedes-naturels/': 'remedes-naturels-maison-guide',
  '/extraction-botanique': 'pillar-extraction',
  '/extraction-botanique/': 'pillar-extraction',
  '/totum-vegetal': 'totum-vegetal',
  '/totum-vegetal/': 'totum-vegetal',
  '/cosmetiques-naturels-diy': 'cosmetiques',
  '/cosmetiques-naturels-diy/': 'cosmetiques',
  '/cosmetique-maison': 'cosmetiques',
  '/cosmetique-maison/': 'cosmetiques',
  '/teintures-solvants': 'guide-solvants',
  '/teintures-solvants/': 'guide-solvants',
  '/academie/comprendre-le-corps': '4-architectures',
  '/academie/comprendre-le-corps/': '4-architectures',
  '/academie/comprendre-le-modele-bloom': 'comment-lire-modele-bloom',
  '/academie/comprendre-le-modele-bloom/': 'comment-lire-modele-bloom',
  '/comprendre-le-modele-bloom': 'comment-lire-modele-bloom',
  '/comprendre-le-modele-bloom/': 'comment-lire-modele-bloom',
  '/academie/comprendre-le-corps/comment-lire-le-modele-bloom': 'comment-lire-modele-bloom',
  '/academie/comprendre-le-corps/comment-lire-le-modele-bloom/': 'comment-lire-modele-bloom',
  '/comprendre-le-corps/comment-lire-le-modele-bloom': 'comment-lire-modele-bloom',
  '/comprendre-le-corps/comment-lire-le-modele-bloom/': 'comment-lire-modele-bloom',
  '/academie/comprendre-le-corps/4-architectures': '4-architectures',
  '/academie/comprendre-le-corps/4-architectures/': '4-architectures',
  '/comprendre-le-corps/4-architectures': '4-architectures',
  '/comprendre-le-corps/4-architectures/': '4-architectures',
  '/academie/comprendre-le-corps/7-terrains': 'terrain',
  '/academie/comprendre-le-corps/7-terrains/': 'terrain',
  '/comprendre-le-corps/7-terrains': 'terrain',
  '/comprendre-le-corps/7-terrains/': 'terrain',
  '/terrains': 'terrain',
  '/terrains/': 'terrain',
  '/academie/comprendre-le-corps/9-axes-historiques': '9-axes',
  '/academie/comprendre-le-corps/9-axes-historiques/': '9-axes',
  '/comprendre-le-corps/9-axes-historiques': '9-axes',
  '/comprendre-le-corps/9-axes-historiques/': '9-axes',
  '/academie/comprendre-le-corps/charge-allostatique': 'charge-allostatique',
  '/academie/comprendre-le-corps/charge-allostatique/': 'charge-allostatique',
  '/comprendre-le-corps/charge-allostatique': 'charge-allostatique',
  '/comprendre-le-corps/charge-allostatique/': 'charge-allostatique',
  '/academie/comprendre-le-corps/reset-homeostasique': 'phytotherapie-reset',
  '/academie/comprendre-le-corps/reset-homeostasique/': 'phytotherapie-reset',
  '/comprendre-le-corps/reset-homeostasique': 'phytotherapie-reset',
  '/comprendre-le-corps/reset-homeostasique/': 'phytotherapie-reset',
  '/academie/comprendre-le-corps/metabolisme-glucidique-insuline': 'metabolisme-insuline',
  '/academie/comprendre-le-corps/metabolisme-glucidique-insuline/': 'metabolisme-insuline',
  '/comprendre-le-corps/metabolisme-glucidique-insuline': 'metabolisme-insuline',
  '/comprendre-le-corps/metabolisme-glucidique-insuline/': 'metabolisme-insuline',
  '/protocoles': 'protocoles',
  '/protocoles/': 'protocoles',
  '/protocoles/psoriasis': 'protocole-psoriasis',
  '/protocoles/psoriasis/': 'protocole-psoriasis',
  '/protocoles/sibo': 'protocole-sibo',
  '/protocoles/sibo/': 'protocole-sibo',
  '/protocoles/clarte-mentale': 'protocole-myeline',
  '/protocoles/clarte-mentale/': 'protocole-myeline',
  '/protocoles/decalcification-pineale': 'protocole-decalcification-pineale',
  '/protocoles/decalcification-pineale/': 'protocole-decalcification-pineale',
  '/academie/protocoles': 'protocoles',
  '/academie/protocoles/': 'protocoles',
  '/academie/protocoles/psoriasis': 'protocole-psoriasis',
  '/academie/protocoles/psoriasis/': 'protocole-psoriasis',
  '/academie/protocoles/sibo': 'protocole-sibo',
  '/academie/protocoles/sibo/': 'protocole-sibo',
  '/academie/protocoles/clarte-mentale': 'protocole-myeline',
  '/academie/protocoles/clarte-mentale/': 'protocole-myeline',
  '/academie/protocoles/decalcification-pineale': 'protocole-decalcification-pineale',
  '/academie/protocoles/decalcification-pineale/': 'protocole-decalcification-pineale',
  '/bloomlab': 'machine',
  '/bloomlab/': 'machine',
  '/boutique/kits': 'boutique-kits',
  '/boutique/kits/': 'boutique-kits',
  '/abonnement': 'abonnement',
  '/abonnement/': 'abonnement',
  '/boutique/abonnements-numeriques': 'abonnement',
  '/boutique/abonnements-numeriques/': 'abonnement',
  '/abonnements-numeriques': 'abonnement',
  '/abonnements-numeriques/': 'abonnement',
  '/infusion-botanique': 'infusion-botanique',
  '/infusion-botanique/': 'infusion-botanique',
  '/infusion-botanique-maison-comment-ca-marche': 'infusion-botanique',
  '/infusion-botanique-maison-comment-ca-marche/': 'infusion-botanique',
  '/reset-homeostasique': 'reset-homeostasique',
  '/reset-homeostasique/': 'reset-homeostasique',
  '/lexique': 'lexique',
  '/lexique/': 'lexique',
  '/boutique/bloomlab': 'machine',
  '/boutique/bloomlab/': 'machine',
  '/boutique/bundle-apothicaire': 'product-detail',
  '/boutique/bundle-apothicaire/': 'product-detail',
  '/boutique/pack-signature': 'product-detail',
  '/boutique/pack-signature/': 'product-detail',
  '/boutique/kit-starter': 'product-detail',
  '/boutique/kit-starter/': 'product-detail',
  '/boutique/kit-nuit': 'product-detail',
  '/boutique/kit-nuit/': 'product-detail',
  '/boutique/kit-digestion': 'product-detail',
  '/boutique/kit-digestion/': 'product-detail',
  '/boutique/kit-articulaire': 'product-detail',
  '/boutique/kit-articulaire/': 'product-detail',
  '/boutique/kit-hiver': 'product-detail',
  '/boutique/kit-hiver/': 'product-detail',
  '/boutique/duo-argiles': 'product-detail',
  '/boutique/duo-argiles/': 'product-detail',
  '/boutique/coffret-decouverte-bloomlab': 'product-detail',
  '/boutique/coffret-decouverte-bloomlab/': 'product-detail',
  '/boutique/kits-botaniques-reassort': 'product-detail',
  '/boutique/kits-botaniques-reassort/': 'product-detail',
  '/boutique/complexe-mineral-trio-action': 'product-detail',
  '/boutique/complexe-mineral-trio-action/': 'product-detail',
  '/boutique/algue-sea-moss': 'product-detail',
  '/boutique/algue-sea-moss/': 'product-detail',
  '/boutique/chondrus': 'product-detail',
  '/boutique/chondrus/': 'product-detail',
  '/confidentialite': 'privacy',
  '/confidentialite/': 'privacy',
  '/phytotherapie-reset/protocole-psoriasis': 'protocole-psoriasis',
  '/phytotherapie-reset/protocole-psoriasis/': 'protocole-psoriasis',
  '/phytotherapie-reset/protocole-sibo': 'protocole-sibo',
  '/phytotherapie-reset/protocole-sibo/': 'protocole-sibo',
  '/protocoles-systemiques/protocole-sibo': 'protocole-sibo',
  '/protocoles-systemiques/protocole-sibo/': 'protocole-sibo',
  '/protocoles/myeline': 'protocole-myeline',
  '/protocoles/myeline/': 'protocole-myeline',
  '/phytotherapie-reset/protocole-clarte-mentale': 'protocole-myeline',
  '/phytotherapie-reset/protocole-clarte-mentale/': 'protocole-myeline',
  '/protocoles-systemiques/protocole-myeline': 'protocole-myeline',
  '/protocoles-systemiques/protocole-myeline/': 'protocole-myeline',
  '/blog/vieillissement-myeline-fgf17': 'blog-vieillissement-myeline',
  '/blog/vieillissement-myeline-fgf17/': 'blog-vieillissement-myeline',
  '/blog/vieillissement-myeline-fgf17-clarte-mentale': 'blog-vieillissement-myeline',
  '/blog/vieillissement-myeline-fgf17-clarte-mentale/': 'blog-vieillissement-myeline',
  '/blog/le-vieillissement-n-est-pas-une-fatalite': 'blog-vieillissement-myeline',
  '/blog/le-vieillissement-n-est-pas-une-fatalite/': 'blog-vieillissement-myeline',
};

const SEOArticles = ({ view, lang, t, onNavigate, isPremium, onRequireAuth }: { view: string; lang: Language; t: any; onNavigate?: (view: any, param?: string) => void; isPremium?: boolean; onRequireAuth?: () => void }) => {
  if (view === 'infusion-precision') return <SEOArticlesExports.InfusionPrecision lang={lang} t={t} onNavigate={onNavigate} />;
  if (view === 'totum-definition' || view === 'totum-vegetal') return <SEOArticlesExports.TotumDefinition lang={lang} t={t} onNavigate={onNavigate} />;
  if (view === 'solvants-extraction' || view === 'teinture-mere') return <SEOArticlesExports.SolvantsExtraction lang={lang} t={t} onNavigate={onNavigate} isPremium={isPremium} onRequireAuth={onRequireAuth} />;
  return null;
};

const CertificationCarousel = () => {
  const items = [
    { title: "Verre Borosilicate 3.3 Neutre", desc: "Zéro lixiviation, inertie totale aux solvants polaires" },
    { title: "Cuve Inox 304 Alimentaire", desc: "Eau filtrée, huiles végétales et glycérine selon les fiches" },
    { title: "Régulation Thermique 40–100°C", desc: "Spécification nominale fabricant, chauffe douce des composés sensibles" },
    { title: "Circulation Dynamique Active", desc: "Flux vortex continu, gradient d'extraction optimal" },
    { title: "Standard Totum BOTANIK", desc: "Spectre moléculaire complet non dénaturé" },
  ];
  return (
    <div className="w-full bg-[#1A2621] py-2.5 overflow-hidden border-b border-white/5">
      <div className="flex animate-marquee whitespace-nowrap gap-12 text-[11px] uppercase tracking-widest text-[#E8DCC4]/70 font-mono">
        {items.concat(items).map((item, idx) => (
          <div key={idx} className="inline-flex items-center gap-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></span>
            <span className="font-bold text-[#FAF8F5]">{item.title}</span>
            <span className="text-[#E8DCC4]/50">— {item.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const VALID_PRODUCT_IDS = new Set([
  ...Object.keys(getProductSheets('fr')),
  'duo-argiles',
  'kit-hiver',
]);

const VALID_HERBIER_SLUGS = new Set([
  'chaga_vitality',
  'urtica_dioica',
  'melissa_officinalis',
  'curcuma_longa_poivre',
  'zingiber_officinale',
  'rosmarinus_officinalis',
  'lavandula_angustifolia',
  'artichaut',
  ...plantsDatabase.map((p) => p.plant_id),
  ...unifiedBotanicalDatabase.flatMap((u) => [u.id, u.slug || ''].filter(Boolean)),
]);

function resolveRouteState(rawPathname: string, rawSearch: string = ''): {
  view: View;
  productId?: string;
  slug?: string;
} {
  const cleanRaw = (rawPathname || '/').split('?')[0].split('#')[0] || '/';
  const localeMatch = cleanRaw.match(/^\/(en|de)(\/.*)?$/);
  const path = localeMatch ? (localeMatch[2] || '/') : cleanRaw;
  const norm = path === '/' ? '/' : path.endsWith('/') ? path : `${path}/`;

  if (norm === '/boutique/kits/') {
    return { view: 'boutique-kits' };
  }
  if (norm === '/bloomlab/' || norm === '/boutique/bloomlab/' || norm === '/produit/bloomlab/') {
    return { view: 'machine', productId: 'bloomlab' };
  }
  if ((norm.startsWith('/boutique/') && norm !== '/boutique/') || (norm.startsWith('/produit/') && norm !== '/produit/')) {
    const prod = norm.replace(/^\/(?:boutique|produit)\//, '').replace(/\/$/, '');
    if (VALID_PRODUCT_IDS.has(prod)) {
      return { view: 'product-detail', productId: prod };
    }
    return { view: 'not-found' };
  }
  if (norm === '/articles/') {
    return { view: 'articles', slug: '' };
  }
  if (norm.startsWith('/articles/')) {
    const slug = norm.replace(/^\/articles\//, '').replace(/\/$/, '');
    if (blogPosts.some((p) => p.slug === slug)) {
      return { view: 'articles', slug };
    }
    return { view: 'not-found' };
  }
  if (norm === '/blog/') {
    return { view: 'blog', slug: '' };
  }
  if (norm.startsWith('/blog/')) {
    if (PATH_VIEWS[norm]) {
      return { view: PATH_VIEWS[norm] };
    }
    const slug = norm.replace(/^\/blog\//, '').replace(/\/$/, '');
    if (blogPosts.some((p) => p.slug === slug)) {
      return { view: 'blog', slug };
    }
    return { view: 'not-found' };
  }
  if (norm.startsWith('/academie/herbier/') && norm !== '/academie/herbier/') {
    const herbierSlug = norm.replace(/^\/academie\/herbier\//, '').replace(/\/$/, '');
    if (VALID_HERBIER_SLUGS.has(herbierSlug)) {
      return { view: 'herbier', slug: herbierSlug };
    }
    return { view: 'not-found' };
  }
  if (norm.startsWith('/recettes')) {
    if (norm === '/recettes/') return { view: 'recettes-hub' };
    if (norm === '/recettes/culinaires/soupe-beaute-tremella/') return { view: 'recette-soupe-tremella' };
    if (norm.startsWith('/recettes/culinaires/')) {
      if (norm === '/recettes/culinaires/' || /^\/recettes\/culinaires\/page\/\d+\/$/.test(norm)) {
        return { view: 'recettes-culinaires' };
      }
      return { view: 'recette-detail' };
    }
    if (norm.startsWith('/recettes/cosmetiques/')) {
      if (norm === '/recettes/cosmetiques/' || /^\/recettes\/cosmetiques\/page\/\d+\/$/.test(norm)) {
        return { view: 'cosmetiques' };
      }
      return { view: 'recette-detail' };
    }
    if (norm.startsWith('/recettes/parcours-botaniques/')) {
      if (norm === '/recettes/parcours-botaniques/' || /^\/recettes\/parcours-botaniques\/page\/\d+\/$/.test(norm)) {
        return { view: 'recettes-parcours' };
      }
      return { view: 'recette-detail' };
    }
    if (norm.startsWith('/recettes/phytotherapie/')) {
      if (norm === '/recettes/phytotherapie/' || /^\/recettes\/phytotherapie\/page\/\d+\/$/.test(norm)) {
        return { view: 'recettes-phytotherapie' };
      }
      return { view: 'recette-detail' };
    }
    if (norm.startsWith('/recettes/gastronomie/')) {
      if (norm === '/recettes/gastronomie/' || /^\/recettes\/gastronomie\/page\/\d+\/$/.test(norm)) {
        return { view: 'recettes-gastronomie' };
      }
      return { view: 'recette-detail' };
    }
    return { view: 'recette-detail' };
  }

  if (PATH_VIEWS[norm]) {
    return { view: PATH_VIEWS[norm] };
  }

  if (norm === '/') {
    const params = new URLSearchParams(rawSearch || '');
    const viewParam = params.get('view');
    if (viewParam && viewParam in VIEW_PATHS) {
      return { view: viewParam as View };
    }
    return { view: 'indexbis' };
  }

  return { view: 'not-found' };
}

export interface AppProps {
  initialPath?: string;
  initialSearch?: string;
}

export default function App({ initialPath, initialSearch }: AppProps = {}) {
  const resolvedSsrPathname =
    initialPath !== undefined
      ? initialPath
      : typeof window !== 'undefined'
      ? window.location.pathname
      : '/';
  const resolvedSsrSearch =
    initialSearch !== undefined
      ? initialSearch
      : typeof window !== 'undefined'
      ? window.location.search
      : '';

  const initialRoute = useMemo(
    () => resolveRouteState(resolvedSsrPathname, resolvedSsrSearch),
    [resolvedSsrPathname, resolvedSsrSearch]
  );

  const [currentView, setCurrentView] = useState<View>(initialRoute.view);
  const [currentUrlPath, setCurrentUrlPath] = useState<string>(
    `${resolvedSsrPathname}${resolvedSsrSearch}`
  );

  const [selectedLanguage, setSelectedLanguage] = useState<Language>(() => {
    const langParam = new URLSearchParams(resolvedSsrSearch).get('lang');
    if (langParam === 'en' || langParam === 'de' || langParam === 'fr') {
      return langParam;
    }
    if (resolvedSsrPathname === '/en' || resolvedSsrPathname.startsWith('/en/')) return 'en';
    if (resolvedSsrPathname === '/de' || resolvedSsrPathname.startsWith('/de/')) return 'de';
    return 'fr';
  });
  const [selectedProduct, setSelectedProduct] = useState<string>(initialRoute.productId || 'bloomlab');
  const [selectedSlug, setSelectedSlug] = useState<string>(initialRoute.slug || '');
  const [selectedTerrain, setSelectedTerrain] = useState<string>('T1');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPremiumOpen, setIsPremiumOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('colissimo');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [savedAssessment, setSavedAssessment] = useState<any>(null);
  const [cartToast, setCartToast] = useState<{ name: string; price: number; image?: string } | null>(null);
  const cartToastTimerRef = React.useRef<number | null>(null);

  // Cart state (hydrated post-mount to match SSR output identically)
  const [cart, setCart] = useState<any[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('bloom-cart');
      const parsed = saved ? JSON.parse(saved) : [];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const currentSoloPrice = getBloomLabSoloPrice();
        setCart(
          parsed.map((item) =>
            isBloomLabSoloItemId(item?.id) ? { ...item, price: currentSoloPrice } : item
          )
        );
      }
    } catch {
      // Ignore unavailable storage
    }
  }, []);

  useEffect(() => {
    const currentSoloPrice = getBloomLabSoloPrice();
    setCart((prev) => {
      const needsSync = prev.some(
        (item) => isBloomLabSoloItemId(item?.id) && Number(item?.price) !== currentSoloPrice
      );
      if (!needsSync) return prev;
      const updated = prev.map((item) =>
        isBloomLabSoloItemId(item?.id) ? { ...item, price: currentSoloPrice } : item
      );
      try {
        localStorage.setItem('bloom-cart', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, [currentView]);

  // Global French colon typography guard: keep ":" bound to preceding noun phrase via NBSP
  useEffect(() => {
    const cleanup = observeColonTypography(mainScrollRef.current);
    return cleanup;
  }, [currentView, selectedLanguage]);

  // Auth and Subscription observer
  useEffect(() => {
    let unsubscribeDoc: (() => void) | null = null;
    let unsubscribeAuth: (() => void) | null = null;

    try {
      unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        if (unsubscribeDoc) {
          unsubscribeDoc();
          unsubscribeDoc = null;
        }
        if (currentUser) {
          try {
            const userRef = doc(db, 'users', currentUser.uid);
            unsubscribeDoc = onSnapshot(
              userRef,
              (snap) => {
                if (snap.exists()) {
                  const data = snap.data();
                  const hasPaid = Boolean(data?.isPremium) && (!data?.isPremiumUntil || new Date(data.isPremiumUntil).getTime() > Date.now());
                  setIsSubscribed(hasPaid);
                } else {
                  setIsSubscribed(false);
                }
              },
              () => {
                setIsSubscribed(false);
              }
            );
          } catch (err) {
            console.warn('[Firestore user listener error]', err);
            setIsSubscribed(false);
          }
        } else {
          setIsSubscribed(false);
        }
      });
    } catch (err) {
      console.warn('[Firebase Auth listener error]', err);
      setIsSubscribed(false);
    }

    return () => {
      if (unsubscribeAuth) unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  // History sync
  useEffect(() => {
    const handlePopState = () => {
      const resolved = resolveRouteState(window.location.pathname, window.location.search);
      setCurrentView(resolved.view);
      setCurrentUrlPath(`${window.location.pathname}${window.location.search}`);
      if (resolved.productId) {
        setSelectedProduct(resolved.productId);
      }
      setSelectedSlug(resolved.slug || '');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const mainScrollRef = React.useRef<HTMLDivElement | null>(null);

  // Synchronize document SEO, Meta, OG images, Canonical & Hreflang
  usePageSeo({
    view: currentView,
    lang: selectedLanguage,
    productId: selectedProduct,
    slug: selectedSlug,
  });

  useEffect(() => {
    if (
      currentView === 'recettes' ||
      currentView === 'recettes-gratuites' ||
      currentView === 'recettes-hub' ||
      currentView === 'recettes-culinaires' ||
      currentView === 'recettes-cosmetiques' ||
      currentView === 'recettes-parcours' ||
      currentView === 'recettes-phytotherapie' ||
      currentView === 'recettes-gastronomie' ||
      currentView === 'recette-detail'
    ) {
      updateDocumentSEO(currentView, selectedLanguage);
    }
  }, [currentUrlPath, currentView, selectedLanguage]);

  // Ensure main Flexbox scroll container resets to top on view/route change
  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    window.scrollTo(0, 0);
  }, [currentView, selectedProduct, selectedSlug, currentUrlPath]);

  // Close mobile navigation drawer on Escape and restore focus to toggle button
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        mobileMenuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Scroll to top on view change
  const [selectedCosmeticId, setSelectedCosmeticId] = useState<string>('');

  const navigateTo = (view: View, param?: string) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
    if (view === 'blog' || view === 'articles') {
      setSelectedSlug(param || '');
    } else if (view === 'cosmetiques' || view === 'cosmetique-botanique' || view === 'recettes-cosmetiques') {
      setSelectedCosmeticId(param || '');
    } else if (param) {
      if (view === 'product-detail') setSelectedProduct(param);
      if (view === 'terrain') setSelectedTerrain(param);
    }
    if (view === 'chat' && (param === 'start' || param === 'new' || !param)) {
      setSavedAssessment(null);
    }
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    window.scrollTo(0, 0);
    const targetPath =
      view === 'recette-detail' && param && param.startsWith('/recettes/')
        ? param
        : view === 'product-detail' && param
        ? `/boutique/${param}/`
        : view === 'blog' && param
        ? `/blog/${param}/`
        : view === 'articles' && param
        ? `/articles/${param}/`
        : (VIEW_PATHS[view] || '/');
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ view, param }, '', targetPath);
    }
    setCurrentUrlPath(targetPath);
  };

  const addToCart = (product: any, quantity: number = 1) => {
    const clampedQty = Math.min(10, Math.max(1, Math.trunc(Number(quantity) || 1)));
    const effectiveProduct = isBloomLabSoloItemId(product?.id)
      ? { ...product, price: getBloomLabSoloPrice() }
      : product;
    trackAddToCart({
      id: effectiveProduct.id,
      name: effectiveProduct.name,
      price: Number(effectiveProduct.price || 0),
      quantity: clampedQty,
      category: effectiveProduct.category || 'botanical_extraction',
    });
    setCart((prev) => {
      const existing = prev.find((item) => item.id === effectiveProduct.id);
      let updated;
      if (existing) {
        updated = prev.map((item) =>
          item.id === effectiveProduct.id
            ? { ...item, price: effectiveProduct.price, quantity: Math.min(10, item.quantity + clampedQty) }
            : item
        );
      } else {
        updated = [...prev, { ...effectiveProduct, quantity: clampedQty }];
      }
      try {
        localStorage.setItem('bloom-cart', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
    setCartToast({
      name: effectiveProduct.name,
      price: Number(effectiveProduct.price || 0),
      image: effectiveProduct.image,
    });
    if (cartToastTimerRef.current) {
      window.clearTimeout(cartToastTimerRef.current);
    }
    cartToastTimerRef.current = window.setTimeout(() => {
      setCartToast(null);
    }, 4500);
  };

  const updateCartQuantity = (id: string, delta: number) => {
    setCart((prev) => {
      const updated = prev
        .map((item) => {
          if (item.id === id) {
            const q = Math.min(10, item.quantity + delta);
            return q > 0 ? { ...item, quantity: q } : null;
          }
          return item;
        })
        .filter(Boolean);
      try {
        localStorage.setItem('bloom-cart', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem('bloom-cart', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const clearCart = React.useCallback(() => {
    setCart([]);
    try {
      localStorage.removeItem('bloom-cart');
    } catch (e) {
      console.error(e);
    }
  }, []);

  const cartCount = useMemo(() => {
    return cart.reduce((total, item) => total + (item.quantity || 1), 0);
  }, [cart]);

  const cartTotal = useMemo(() => {
    return cart.reduce((total, item) => total + (item.price || 0) * (item.quantity || 1), 0);
  }, [cart]);

  const t = translations[selectedLanguage] || translations.fr;

  return (
    <div 
      style={{ fontFamily: "'Manrope', sans-serif" }}
      className="flex h-screen w-full overflow-hidden bg-[#F9F6F0] text-[#1B3022] font-sans selection:bg-botanik-green selection:text-white relative"
    >
      {/* 1. Left Persistent Sidebar (Desktop + Tablet >= 768px) */}
      <NavigationSidebar
        currentView={currentView}
        onNavigate={navigateTo}
        lang={selectedLanguage}
        setLang={setSelectedLanguage}
        cartCount={cartCount}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCalculator={() => setIsCalculatorOpen(true)}
      />

      {/* 2. Fluid Main Content Column inside Flexbox Shell */}
      <div
        ref={mainScrollRef}
        id="main-scroll-container"
        className="flex-1 min-w-0 w-full h-full overflow-y-auto overflow-x-hidden flex flex-col transition-all"
      >
        {/* Top Navigation Bar: Mobile Only (< 768px) */}
        <header className="md:hidden sticky top-0 z-[80] shrink-0 bg-[#0F261E] border-b border-white/15 transition-colors shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            {/* Left side: Brand Logo */}
            <a
              href="/"
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault();
                  navigateTo('indexbis');
                }
              }}
              className="flex items-center gap-2.5 text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E] group cursor-pointer shrink-0"
              id="brand-logo-btn"
              aria-label="Bloom by BotaniK - Accueil"
            >
              <BloomLogo variant="header" theme="dark" className="text-[#FAF7F2] group-hover:text-[#C8AB8A] transition-colors" />
              <div className="flex flex-col leading-tight uppercase text-[#FAF7F2] group-hover:text-[#C8AB8A] transition-colors">
                <span className="text-[9px] font-bold tracking-[0.22em] text-[#FAF7F2]/75">Bloom by</span>
                <span className="text-base font-black tracking-widest text-[#FAF7F2]">BotaniK</span>
              </div>
            </a>

            {/* Right side: Actions & Utilities */}
            <div className="flex items-center gap-2">
              <LanguageSelector
                lang={selectedLanguage}
                setLang={setSelectedLanguage}
                variant="mobile-header"
              />

              {user ? (
                <button
                  type="button"
                  onClick={() => navigateTo('account')}
                  className="p-2 text-[#FAF7F2]/85 hover:text-white hover:bg-white/10 rounded-full transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                  title={selectedLanguage === 'fr' ? 'Mon Compte' : selectedLanguage === 'de' ? 'Mein Konto' : 'My Account'}
                  aria-label={selectedLanguage === 'fr' ? 'Mon Compte' : selectedLanguage === 'de' ? 'Mein Konto' : 'My Account'}
                  id="mobile-account-btn"
                >
                  <User className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAuthOpen(true)}
                  className="p-2 text-[#FAF7F2]/85 hover:text-white hover:bg-white/10 rounded-full transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                  title={selectedLanguage === 'fr' ? 'Connexion' : selectedLanguage === 'de' ? 'Anmelden' : 'Login'}
                  aria-label={selectedLanguage === 'fr' ? 'Connexion' : selectedLanguage === 'de' ? 'Anmelden' : 'Login'}
                  id="mobile-login-btn"
                >
                  <User className="w-4 h-4 text-[#FAF7F2]" aria-hidden="true" />
                </button>
              )}

              {/* Shopping Cart Button */}
              <button
                type="button"
                onClick={() => navigateTo('cart')}
                className="relative p-2 bg-white/10 text-[#FAF7F2] hover:bg-white/20 border border-white/15 rounded-full transition-colors flex items-center justify-center shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                title={selectedLanguage === 'fr' ? 'Panier' : selectedLanguage === 'de' ? 'Warenkorb' : 'Cart'}
                aria-label={`${selectedLanguage === 'fr' ? 'Panier' : selectedLanguage === 'de' ? 'Warenkorb' : 'Cart'} (${cartCount})`}
                id="mobile-cart-btn"
              >
                <ShoppingBag className="w-4 h-4 text-[#FAF7F2]" aria-hidden="true" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#C8AB8A] text-[#0F261E] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-[#0F261E]">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Mobile Menu Hamburger */}
              <button
                ref={mobileMenuButtonRef}
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="p-2 text-[#FAF7F2] hover:bg-white/10 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                aria-label={
                  mobileMenuOpen
                    ? selectedLanguage === 'fr' ? 'Fermer le menu' : selectedLanguage === 'de' ? 'Menü schließen' : 'Close menu'
                    : selectedLanguage === 'fr' ? 'Ouvrir le menu' : selectedLanguage === 'de' ? 'Menü öffnen' : 'Open menu'
                }
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation-drawer"
                id="mobile-menu-toggle"
              >
                {mobileMenuOpen ? <X className="w-6 h-6 text-[#FAF7F2]" aria-hidden="true" /> : <Menu className="w-6 h-6 text-[#FAF7F2]" aria-hidden="true" />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <nav
              id="mobile-navigation-drawer"
              aria-label={
                selectedLanguage === 'fr'
                  ? 'Navigation mobile'
                  : selectedLanguage === 'de'
                  ? 'Mobile Navigation'
                  : 'Mobile navigation'
              }
              className="bg-[#0F261E] border-b border-white/15 px-4 pt-4 pb-24 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain animate-in slide-in-from-top-4 duration-300 shadow-2xl"
            >
              <NavigationMenuTree
                currentView={currentView}
                onNavigate={navigateTo}
                lang={selectedLanguage}
                variant="mobile"
                onItemSelect={() => setMobileMenuOpen(false)}
              />

              {/* Persistent Utility Footer inside Mobile Drawer */}
              <div className="mt-5 pt-4 border-t border-white/15 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsCalculatorOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[#FAF7F2] font-semibold text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  aria-label={
                    selectedLanguage === 'fr'
                      ? 'Calculateur de dilution (alcool 96° / eau)'
                      : selectedLanguage === 'de'
                      ? 'Verdünnungsrechner (96° Alkohol / Wasser)'
                      : 'Dilution calculator (96° alcohol / water)'
                  }
                >
                  <Calculator className="w-4 h-4 text-[#FAF7F2]" aria-hidden="true" />
                  <span>
                    {selectedLanguage === 'fr'
                      ? 'Calculatrice (dilution alcool / eau)'
                      : selectedLanguage === 'de'
                      ? 'Verdünnungsrechner'
                      : 'Dilution Calculator'}
                  </span>
                </button>

                <div className="flex items-center justify-between gap-2 pt-1">
                  {user ? (
                    <button
                      type="button"
                      onClick={() => {
                        navigateTo('account');
                        setMobileMenuOpen(false);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-medium text-white hover:text-[#E8772E] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                    >
                      <User className="w-4 h-4" aria-hidden="true" />
                      <span>{selectedLanguage === 'fr' ? 'Mon Compte' : selectedLanguage === 'de' ? 'Mein Konto' : 'My Account'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setIsAuthOpen(true);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-medium text-white hover:text-[#E8772E] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                    >
                      <User className="w-4 h-4" aria-hidden="true" />
                      <span>{selectedLanguage === 'fr' ? 'Se connecter' : selectedLanguage === 'de' ? 'Anmelden' : 'Login'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      navigateTo('cart');
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-medium text-white hover:text-[#E8772E] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8772E]"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#C8AB8A]" aria-hidden="true" />
                    <span>
                      {selectedLanguage === 'fr' ? 'Panier' : selectedLanguage === 'de' ? 'Warenkorb' : 'Cart'} ({cartCount})
                    </span>
                  </button>
                </div>
              </div>
            </nav>
          )}
        </header>

      {/* 3. Main Content Router */}
      <main className="flex-1 w-full min-w-0 transition-all">
        {currentView === 'home' || currentView === 'indexbis' ? (
          <IndexBisContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
            cart={cart}
            onAddToCart={addToCart}
            onUpdateCartQuantity={updateCartQuantity}
            onRemoveFromCart={removeFromCart}
          />
        ) : currentView === 'machine' ? (
          <MachineLanding onNavigate={navigateTo} onAddToCart={addToCart} lang={selectedLanguage} />
        ) : currentView === 'protocole-psoriasis' ? (
          <ProtocolePsoriasisContent
            isPremium={isSubscribed}
            onNavigate={navigateTo}
            onRequireAuth={() => setIsAuthOpen(true)}
            lang={selectedLanguage}
          />
        ) : currentView === 'protocole-sibo' ? (
          <ProtocoleSiboContent
            isPremium={isSubscribed}
            onNavigate={navigateTo}
            onRequireAuth={() => setIsAuthOpen(true)}
            lang={selectedLanguage}
          />
        ) : currentView === 'protocole-myeline' ? (
          <ProtocoleMyelineContent
            isPremium={isSubscribed}
            onNavigate={navigateTo}
            onRequireAuth={() => setIsAuthOpen(true)}
            lang={selectedLanguage}
          />
        ) : currentView === 'protocole-decalcification-pineale' ? (
          <ProtocoleDecalcificationPinealeContent
            isPremium={isSubscribed}
            onNavigate={navigateTo}
            onRequireAuth={() => setIsAuthOpen(true)}
            lang={selectedLanguage}
          />
        ) : currentView === 'blog-vieillissement-myeline' ? (
          <BlogVieillissementMyelineContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'academie' ? (
          <BloomAcademiePage
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'comment-lire-modele-bloom' ? (
          <CommentLireModeleBloomContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'women-academy' ? (
          <WomenAcademy
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'module-0' ? (
          <Module0ChocParadigmeContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'axe-a1' ? (
          <AxeA1EmonctoiresContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'protocoles' ? (
          <ProtocolesSystemiquesContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
            isPremium={isSubscribed}
            onRequireAuth={() => setIsAuthOpen(true)}
          />
        ) : currentView === '4-architectures' ? (
          <Les4ArchitecturesContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
            isPremium={isSubscribed}
            onRequireAuth={() => setIsAuthOpen(true)}
          />
        ) : currentView === '9-axes' || currentView === 'neuf-axes-historiques' || currentView === 'axe-a2' || currentView === 'axe-a3' || currentView === 'axe-a4' || currentView === 'axe-a5' || currentView === 'axe-a6' || currentView === 'axe-a7' || currentView === 'axe-a8' || currentView === 'axe-a9' ? (
          <NeufAxesHistoriquesContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'charge-allostatique' ? (
          <ChargeAllostatiqueContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'metabolisme-insuline' ? (
          <MetabolismeInsulineContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'reset-homeostasique' || currentView === 'phytotherapie-reset' || currentView === 'votre-pratique' || currentView === 'parcours' ? (
          <PhytotherapyResetPage
            onNavigate={navigateTo}
            lang={selectedLanguage}
            isPremium={false}
            user={user}
            onRequireAuth={() => setIsAuthOpen(true)}
          />
        ) : currentView === 'recette-phycocyanine' ? (
          <PhycocyanineResetRecipe
            lang={selectedLanguage}
            onNavigate={navigateTo}
          />
        ) : currentView === 'boutique' || currentView === 'boutique-kits' || currentView === 'kits-botaniques' ? (
          <StoreContent
            currentView={currentView}
            onNavigate={navigateTo}
            onAddToCart={addToCart}
            lang={selectedLanguage}
          />
        ) : currentView === 'product-detail' ? (
          <ProductDetail
            productId={selectedProduct}
            onBack={() => navigateTo('boutique')}
            onNavigate={navigateTo}
            onAddToCart={addToCart}
            lang={selectedLanguage}
          />
        ) : currentView === 'culinaire' || currentView === 'gastronomie-botanique' ? (
          <CulinarySection
            onNavigate={navigateTo}
            lang={selectedLanguage}
            onRequirePremium={() => setIsPremiumOpen(true)}
          />
        ) : currentView === 'recette-soupe-tremella' ? (
          <TremellaBeautySoupRecipe
            lang={selectedLanguage}
            onNavigate={navigateTo}
          />
        ) : currentView === 'cosmetiques' || currentView === 'cosmetique-botanique' || currentView === 'recettes-cosmetiques' ? (
          <CosmeticsContent
            isPremium={isSubscribed}
            initialPlantId={selectedCosmeticId}
            onNavigate={navigateTo}
            lang={selectedLanguage}
            onRequirePremium={() => setIsPremiumOpen(true)}
          />
        ) : currentView === 'herbier' || currentView === 'library' || currentView === 'herbarium' ? (
          <HerbariumContent
            onNavigate={navigateTo}
            lang={selectedLanguage}
            isPremium={isSubscribed}
            onRequirePremium={() => {
              if (!user) {
                setIsAuthOpen(true);
              } else {
                navigateTo('abonnement');
              }
            }}
          />
        ) : currentView === 'library-landing' || currentView === 'bibliotheque' ? (
          <LibraryLanding onNavigate={navigateTo} lang={selectedLanguage} />
        ) : currentView === 'nutrition-et-micronutrition' ? (
          <MicronutritionHub onNavigate={navigateTo} lang={selectedLanguage} />
        ) : currentView === 'micronutrition-guide-achat' ? (
          <MicronutritionGuideAchat onNavigate={navigateTo} lang={selectedLanguage} />
        ) : currentView === 'micronutrition-precautions' ? (
          <MicronutritionPrecautions onNavigate={navigateTo} lang={selectedLanguage} />
        ) : currentView === 'recettes' || currentView === 'recettes-gratuites' || currentView === 'recettes-hub' || currentView === 'recettes-culinaires' || currentView === 'recettes-parcours' || currentView === 'recettes-phytotherapie' || currentView === 'recettes-gastronomie' || currentView === 'recette-detail' ? (
          <PublicRecipeCatalog
            initialPath={currentUrlPath.split('?')[0] || '/recettes/'}
            initialSearch={currentUrlPath.includes('?') ? `?${currentUrlPath.split('?')[1]}` : ''}
            initialPlantId={selectedCosmeticId}
            onAppNavigate={navigateTo}
            onNavigate={(targetPath) => {
              setCurrentUrlPath(targetPath);
              const cleanOnly = targetPath.split('?')[0];
              if (cleanOnly === '/recettes/cosmetiques' || cleanOnly === '/recettes/cosmetiques/') {
                navigateTo('cosmetiques');
                return;
              }
              if (cleanOnly.startsWith('/recettes')) {
                const resolved = resolveRouteState(cleanOnly, targetPath.includes('?') ? `?${targetPath.split('?')[1]}` : '');
                if (resolved.view !== 'cosmetiques') {
                  setSelectedCosmeticId('');
                }
                setCurrentView(resolved.view);
              } else if (cleanOnly === '/') {
                navigateTo('indexbis');
              } else {
                const resolved = resolveRouteState(cleanOnly);
                if (resolved.view === 'product-detail' && resolved.productId) {
                  navigateTo('product-detail', resolved.productId);
                } else {
                  navigateTo(resolved.view);
                }
              }
            }}
            lang={selectedLanguage}
          />
        ) : currentView === 'cart' ? (
          <CartContent
            items={cart}
            onUpdateQuantity={updateCartQuantity}
            onRemove={removeFromCart}
            onBack={() => navigateTo('boutique')}
            onCheckout={() => navigateTo('checkout')}
            onNavigate={navigateTo}
            lang={selectedLanguage}
            shippingMethod={shippingMethod}
            setShippingMethod={(m: any) => setShippingMethod(m)}
            userId={user?.uid || null}
            customerEmail={user?.email || null}
          />
        ) : currentView === 'checkout' ? (
          <CheckoutFlow
            cart={cart}
            total={cartTotal}
            shippingMethod={shippingMethod}
            user={user}
            onSuccess={() => {
              setCart([]);
              localStorage.removeItem('bloom-cart');
              navigateTo('account');
            }}
            onCancel={() => navigateTo('cart')}
            lang={selectedLanguage}
          />
        ) : currentView === 'manifeste' || currentView === 'la-marque' ? (
          <ManifesteContent
            onBack={() => navigateTo('indexbis')}
            onNavigate={navigateTo}
            lang={selectedLanguage}
          />
        ) : currentView === 'activation' || currentView === 'activate-bloomlab' ? (
          <ActivationPage
            userId={user?.uid || null}
            onSuccess={() => navigateTo('account')}
            lang={selectedLanguage}
            onRequireAuth={() => setIsAuthOpen(true)}
          />
        ) : currentView === 'account' ? (
          <AccountContent
            user={user}
            onNavigate={navigateTo}
            lang={selectedLanguage}
            onLogout={() => signOut(auth)}
          />
        ) : currentView === 'chat' ? (
          <ChatContent
            isPremium={false}
            onNavigate={navigateTo}
            user={user || undefined}
            onRequireAuth={() => setIsAuthOpen(true)}
            onSaveAssessment={(results) => setSavedAssessment(results)}
            savedAssessment={savedAssessment}
            onResetAssessment={() => setSavedAssessment(null)}
            lang={selectedLanguage}
          />
        ) : currentView === 'blog' ? (
          <BlogContent
            lang={selectedLanguage}
            onNavigate={navigateTo}
            initialSlug={selectedSlug}
          />
        ) : currentView === 'articles' ? (
          <ArticlesContent
            lang={selectedLanguage}
            onNavigate={navigateTo}
            initialSlug={selectedSlug}
          />
        ) : currentView === 'faq' || currentView === 'questions-frequentes' ? (
          <FaqContent onNavigate={navigateTo} lang={selectedLanguage} />
        ) : currentView === 'contact' ? (
          <ContactContent onNavigate={navigateTo} lang={selectedLanguage} />
        ) : currentView === 'lexique' ? (
          <LexiqueContent onNavigate={navigateTo} lang={selectedLanguage} />
        ) : currentView === 'abonnement' || currentView === 'premium-info' ? (
          <PremiumInfoContent
            onNavigate={navigateTo}
            onAddToCart={addToCart}
            lang={selectedLanguage}
          />
        ) : currentView === 'totum-vegetal' || currentView === 'totum-definition' ? (
          <SEOArticlesExports.TotumDefinition lang={selectedLanguage} t={t} onNavigate={navigateTo} />
        ) : currentView === 'guide-solvants' ? (
          <SolventsGuide lang={selectedLanguage} onNavigate={navigateTo} />
        ) : currentView === 'infuseur-botanique' ? (
          <InfuseurBotaniqueGuide lang={selectedLanguage} />
        ) : currentView === 'pillar-extraction' || currentView === 'extraction-botanique' || currentView === 'guide-complet' || currentView === 'guide' || currentView === 'how_it_works' || currentView === 'comment-ca-marche' ? (
          <PillarExtraction lang={selectedLanguage} onNavigate={navigateTo} />
        ) : currentView === 'terrain' || currentView === '7-terrains' ? (
          <TerrainPillar
            terrainId={selectedTerrain}
            lang={selectedLanguage}
            onNavigate={navigateTo}
          />
        ) : currentView === 'hormese' || currentView === 'infusion-botanique' || currentView === 'infusion-botanique-maison-comment-ca-marche' || currentView === 'qu-est-ce-que-infusion' ? (
          <PillarInfusion lang={selectedLanguage} onNavigate={navigateTo} />
        ) : currentView === 'huile-infusee' || currentView === 'maceration-plantes' ? (
          <PillarOil lang={selectedLanguage} onNavigate={navigateTo} />
        ) : currentView === 'plantes-adaptogenes' ? (
          <PillarAdaptogens lang={selectedLanguage} onNavigate={navigateTo} />
        ) : currentView === 'merci' ? (
          <ThankYouPage lang={selectedLanguage} onNavigate={navigateTo} onClearCart={clearCart} />
        ) : currentView === 'pending' ? (
          <PendingContent onBack={() => navigateTo('indexbis')} lang={selectedLanguage} />
        ) : currentView === 'admin' ? (
          <AdminDashboard lang={selectedLanguage} />
        ) : currentView === 'newsletter-preferences' ? (
          <NewsletterPreferences
            subscriberId={user?.uid || 'guest'}
            lang={selectedLanguage}
          />
        ) : currentView === 'admin-newsletter' ? (
          <AdminNewsletter lang={selectedLanguage} />
        ) : currentView === 'legal' || currentView === 'cgv' || currentView === 'cgu' || currentView === 'privacy' || currentView === 'mentions' || currentView === 'returns' || currentView === 'withdrawal' ? (
          <LegalPages
            type={
              currentView === 'cgv'
                ? 'cgv'
                : currentView === 'privacy'
                ? 'privacy'
                : currentView === 'withdrawal' || currentView === 'returns'
                ? 'withdrawal'
                : currentView === 'mentions'
                ? 'mentions'
                : currentView === 'cgu'
                ? 'cgu'
                : 'mentions'
            }
            onBack={() => navigateTo('indexbis')}
            lang={selectedLanguage}
          />
        ) : currentView === 'guide-complet-extraction-botanique-maison' || currentView === 'remedes-naturels-maison-guide' || currentView === 'remedes-naturels' || currentView === 'totum-vegetal-comprendre' || currentView === 'cosmetiques-naturels-diy' || currentView === 'phytotherapie-moderne-scientifique' ? (
          <PillarPagesContent pillar={currentView === 'remedes-naturels' ? 'remedes-naturels-maison-guide' : currentView} lang={selectedLanguage} onNavigate={navigateTo} />
        ) : currentView === 'not-found' ? (
          <div className="max-w-3xl mx-auto px-6 py-24 text-center text-[#1B3022] space-y-6">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8B6F47]">Erreur 404</p>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold">Page introuvable</h1>
            <p className="text-base text-[#1B3022]/75 max-w-xl mx-auto leading-relaxed">
              La page demandée n&apos;existe pas, a été supprimée ou son adresse a évolué.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <a
                href="/"
                onClick={(e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); navigateTo('indexbis'); } }}
                className="px-6 py-3 rounded-xl bg-[#1B3022] text-white font-bold text-sm hover:opacity-90 transition-opacity"
              >
                Accueil Bloom
              </a>
              <a
                href="/bloomlab/"
                onClick={(e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); navigateTo('machine'); } }}
                className="px-6 py-3 rounded-xl bg-white border border-[#1B3022]/20 text-[#1B3022] font-bold text-sm hover:border-[#1B3022]"
              >
                Découvrir BloomLab®
              </a>
              <a
                href="/boutique/"
                onClick={(e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); navigateTo('boutique'); } }}
                className="px-6 py-3 rounded-xl bg-white border border-[#1B3022]/20 text-[#1B3022] font-bold text-sm hover:border-[#1B3022]"
              >
                Boutique
              </a>
              <a
                href="/recettes/"
                onClick={(e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); navigateTo('recettes-hub'); } }}
                className="px-6 py-3 rounded-xl bg-white border border-[#1B3022]/20 text-[#1B3022] font-bold text-sm hover:border-[#1B3022]"
              >
                Catalogue des recettes
              </a>
            </div>
          </div>
        ) : (
          <SEOArticles view={currentView} lang={selectedLanguage} t={t} onNavigate={navigateTo} isPremium={isSubscribed} onRequireAuth={() => setIsAuthOpen(true)} />
        )}
      </main>

      {/* 4. Global Footer */}
      <Footer onNavigate={navigateTo} lang={selectedLanguage} />
      </div>

      {/* 5. Floating Interactive Elements & Modals */}
      {cartToast && currentView !== 'cart' && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 z-[95] max-w-sm w-[calc(100vw-2rem)] bg-[#0F261E] text-white border border-white/15 rounded-2xl shadow-2xl p-3.5 flex items-center gap-3 animate-in fade-in slide-in-from-top-3 duration-300"
        >
          <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#F9F6F0] p-0 sm:p-0.5 shrink-0">
            <img
              src={cartToast.image || '/img/produit/bloomlab-1200x1200.jpg'}
              alt={cartToast.name}
              width={48}
              height={48}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover rounded-xl sm:rounded-lg"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#F29B56]">
              {selectedLanguage === 'de' ? 'In den Warenkorb gelegt' : selectedLanguage === 'en' ? 'Added to cart' : 'Ajouté au panier'}
            </div>
            <div className="text-xs font-bold text-white truncate">{cartToast.name}</div>
            <div className="text-xs text-white/75 tabular-nums">{formatPrice(cartToast.price, selectedLanguage)}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              setCartToast(null);
              navigateTo('cart');
            }}
            className="px-3 py-2 rounded-xl bg-[#F29B56] hover:bg-[#F6B077] text-[#1E2E25] text-xs font-black shrink-0 cursor-pointer transition-colors"
          >
            {selectedLanguage === 'de' ? 'Warenkorb' : selectedLanguage === 'en' ? 'View cart' : 'Voir le panier'}
          </button>
          <button
            type="button"
            onClick={() => setCartToast(null)}
            aria-label="Fermer"
            className="p-1 text-white/60 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <FloatingChat user={user} lang={selectedLanguage} currentView={currentView} onNavigate={navigateTo} />
      <CookieBanner lang={selectedLanguage} />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => setIsAuthOpen(false)}
      />

      <PremiumModal
        isOpen={isPremiumOpen}
        onClose={() => setIsPremiumOpen(false)}
        onUpgrade={() => {
          setIsPremiumOpen(false);
          navigateTo('abonnement');
        }}
      />

      {/* Extraction Calculator Modal */}
      {isCalculatorOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setIsCalculatorOpen(false)}
        >
          <div 
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <ExtractionCalculator onClose={() => setIsCalculatorOpen(false)} isModal />
          </div>
        </div>
      )}
    </div>
  );
}
