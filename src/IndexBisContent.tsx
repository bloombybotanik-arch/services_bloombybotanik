import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Minus,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import SeoHead from './components/SeoHead';
import { PaymentBadges } from './components/PaymentBadges';
import { translations } from './translations';
import { formatPrice } from './lib/formatPrice';
import './styles/offer-card.css';
import {
  formatChristmasTemplate,
  isChristmasOfferActive,
} from './config/christmasOffer';
import { getPaymentTrustBadgeText } from './config/paymentLinks';
import {
  HERO_GALLERY_MEDIA,
  HOME_COFFRET_INCLUDES,
  HOME_COMPARISON_ROWS,
  HOME_ENGINEERING_BLOCKS,
  HOME_FAQ_ITEMS,
  HOME_OFFERS,
  HOME_PILLARS,
  HOME_PRODUCT_SCHEMA,
  HOME_REFILL_PRODUCTS,
  HOME_SEO_DESCRIPTION,
  HOME_SEO_TITLE,
  HOME_UNIVERSES,
  HomeOfferOption,
  HomeUniverseId,
  RefillProductCard,
  getHomeOffers,
} from './data/homeCoffretContent';

export interface CartItemInput {
  id: string;
  name: string;
  price: number;
  quantity?: number;
  image?: string;
  category?: string;
  isSubscription?: boolean;
}

interface IndexBisContentProps {
  onNavigate: (view: any, id?: string) => void;
  lang?: string;
  scrollToId?: string;
  cart?: CartItemInput[];
  onAddToCart?: (product: CartItemInput, quantity?: number) => void;
  onUpdateCartQuantity?: (id: string, delta: number) => void;
  onRemoveFromCart?: (id: string) => void;
}

const HEADING_FONT: React.CSSProperties = {
  fontFamily: "'Cormorant Garamond', Georgia, serif",
};

const BODY_FONT: React.CSSProperties = {
  fontFamily: "'Plus Jakarta Sans', 'Manrope', system-ui, sans-serif",
};

const formatEuro = (amount: number, lang: string = 'fr'): string => formatPrice(amount, lang);
/** Espaces insécables : « : 229 € » et « 2026 inclus » ne se retrouvent jamais seuls en début de ligne. */
const keepTogether = (text: string): string =>
  text
    .replace(/ ([:;!?])/g, '\u00A0$1')
    .replace(/(\d) €/g, '$1\u00A0€')
    .replace(/(\d) %/g, '$1\u00A0%')
    .replace(/ (\d{4}) inclus/g, '\u00A0$1\u00A0inclus');

export default function IndexBisContent({
  onNavigate,
  lang = 'fr',
  scrollToId,
  cart = [],
  onAddToCart,
  onUpdateCartQuantity,
  onRemoveFromCart,
}: IndexBisContentProps) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const [heroVideoPaused, setHeroVideoPaused] = useState(true);
  // Barre d'achat mobile : visible quand le bouton d'achat principal est sorti de l'écran (vers le bas).
  const [showStickyBuyBar, setShowStickyBuyBar] = useState(false);
  useEffect(() => {
    const cta = document.querySelector('[data-primary-cta]');
    if (!cta || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => {
      setShowStickyBuyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(cta);
    return () => io.disconnect();
  }, []);
  // Lecture automatique seulement sur grand écran et sans « économiseur de données » :
  // sur mobile, la vidéo démarre au toucher (forfait et vitesse préservés).
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    const saveData = (navigator as any).connection?.saveData === true;
    if (window.matchMedia('(min-width: 1024px)').matches && !saveData) {
      void video.play().catch(() => {});
    }
  }, [selectedImageIdx]);
  const toggleHeroVideo = () => {
    const video = heroVideoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
    } else {
      video.pause();
    }
  };
  const [selectedOfferId, setSelectedOfferId] = useState<HomeOfferOption['id']>(
    'coffret-decouverte-bloomlab'
  );
  const [activeUniverseId, setActiveUniverseId] = useState<HomeUniverseId>('cosmetique');
  const [kitsPurchaseMode, setKitsPurchaseMode] = useState<'oneshot' | 'subscription'>('oneshot');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Fallback local cart state if parent props were omitted
  const [localCart, setLocalCart] = useState<CartItemInput[]>([]);
  const activeCart = onAddToCart ? cart : localCart;

  // Lead magnet booklet form state
  const [bookletEmail, setBookletEmail] = useState('');
  const [bookletConsent, setBookletConsent] = useState(false);
  const [bookletLoading, setBookletLoading] = useState(false);
  const [bookletSuccess, setBookletSuccess] = useState(false);
  const [bookletError, setBookletError] = useState<string | null>(null);

  useEffect(() => {
    if (!scrollToId) return;
    const el = document.getElementById(scrollToId);
    if (el) {
      setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }
  }, [scrollToId]);

  const resolvedLang: 'fr' | 'en' | 'de' = lang === 'en' ? 'en' : lang === 'de' ? 'de' : 'fr';
  const christmasActive = isChristmasOfferActive();
  const christmasT = translations[resolvedLang].christmasOffer;
  const homeOffers = useMemo(() => getHomeOffers(), [christmasActive]);

  const selectedOffer = useMemo(
    () => homeOffers.find((o) => o.id === selectedOfferId) || homeOffers[0],
    [homeOffers, selectedOfferId]
  );

  const activeUniverse = useMemo(
    () => HOME_UNIVERSES.find((u) => u.id === activeUniverseId) || HOME_UNIVERSES[0],
    [activeUniverseId]
  );

  const activeGalleryMedia = HERO_GALLERY_MEDIA[selectedImageIdx] || HERO_GALLERY_MEDIA[0];

  const cartItemCount = useMemo(
    () => activeCart.reduce((acc, item) => acc + (item.quantity || 1), 0),
    [activeCart]
  );

  const cartTotalTTC = useMemo(
    () =>
      activeCart.reduce(
        (acc, item) => acc + Number(item.price || 0) * Number(item.quantity || 1),
        0
      ),
    [activeCart]
  );

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddItemToCart = (item: CartItemInput) => {
    if (onAddToCart) {
      onAddToCart(item, 1);
    } else {
      setLocalCart((prev) => {
        const existing = prev.find((p) => p.id === item.id);
        if (existing) {
          return prev.map((p) =>
            p.id === item.id ? { ...p, quantity: Math.min(10, (p.quantity || 1) + 1) } : p
          );
        }
        return [...prev, { ...item, quantity: 1 }];
      });
    }
    setIsCartOpen(true);
  };

  const handleStepQuantity = (id: string, delta: number) => {
    if (onUpdateCartQuantity) {
      onUpdateCartQuantity(id, delta);
      return;
    }
    setLocalCart((prev) =>
      prev
        .map((p) => (p.id === id ? { ...p, quantity: Math.min(10, (p.quantity || 1) + delta) } : p))
        .filter((p) => (p.quantity || 1) > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    if (onRemoveFromCart) {
      onRemoveFromCart(id);
      return;
    }
    setLocalCart((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAddSelectedOffer = () => {
    const item: CartItemInput = {
      id: selectedOffer.id,
      name: selectedOffer.title,
      price: selectedOffer.priceTTC,
      image: selectedOffer.image || '/img/produit/bloomlab-face-1200x1200.jpg',
      category: 'hardware',
    };
    if (onAddToCart) {
      onAddToCart(item, 1);
      onNavigate('cart');
      return;
    }
    handleAddItemToCart(item);
  };

  const resolveRefillImage = (card: RefillProductCard): string => {
    if (card.imageKey === 'seaMoss') return '/images/Chondrus_rouge.webp';
    return card.imageUrl || '/img/produit/trio-pouches-1200x1200.jpg';
  };

  const handleAddRefillCard = (card: RefillProductCard) => {
    const isSub = Boolean(card.subscriptionId && kitsPurchaseMode === 'subscription');
    handleAddItemToCart({
      id: isSub && card.subscriptionId ? card.subscriptionId : card.id,
      name: isSub ? `${card.title} — Abonnement (-10 %)` : card.title,
      price: isSub && card.subscriptionPriceTTC ? card.subscriptionPriceTTC : card.priceTTC,
      image: resolveRefillImage(card),
      category: 'botanical_refill',
      isSubscription: isSub,
    });
  };

  const handleBookletSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = bookletEmail.trim();
    if (!cleanEmail) return;
    if (!bookletConsent) {
      setBookletError('Veuillez accepter de recevoir le livret et nos informations botaniques.');
      return;
    }
    setBookletLoading(true);
    setBookletError(null);
    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          source: 'livret_aube_nouveaux_paradigmes',
        }),
      });
      if (!response.ok) {
        throw new Error('Subscription request failed');
      }
      setBookletSuccess(true);
      setBookletEmail('');
    } catch {
      setBookletError(
        'Enregistrement momentanément indisponible. Vous pouvez écrire à contact@bloombybotanik.com.'
      );
    } finally {
      setBookletLoading(false);
    }
  };

  return (
    <div style={BODY_FONT} className="min-h-screen bg-[#FAF7F2] text-[#1E2420] antialiased">
      <SeoHead
        title={HOME_SEO_TITLE}
        description={HOME_SEO_DESCRIPTION}
        canonical="https://bloombybotanik.com/"
        ogType="website"
        ogImage="https://bloombybotanik.com/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg"
        lang={resolvedLang}
        schemas={[HOME_PRODUCT_SCHEMA]}
      />

      {/* Bandeau d'annonce supérieur vert profond (#0F261E) */}
      <div className="bg-[#0F261E] text-[#FAF7F2] px-4 py-2 text-center text-[11px] sm:text-xs font-medium tracking-wide border-b border-white/10">
        <span>
          {christmasActive
            ? formatChristmasTemplate(christmasT.banner, resolvedLang)
            : 'Bloom by BotaniK (Paris) · Expédition 24/48 h · Essai 30 jours · Garantie légale 2 ans'}
        </span>
      </div>

      {/* =================================================================== */}
      {/* BLOC 1 — HEADER STICKY MINIMALISTE (Desktop ≥ 1024 px uniquement)   */}
      {/* =================================================================== */}
      <header className="hidden lg:block sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            aria-label="Bloom by BotaniK®"
            className="inline-flex items-center shrink-0 hover:opacity-85 transition-opacity"
          >
            <span
              aria-hidden="true"
              className="inline-block h-10 w-10 sm:h-11 sm:w-11 bg-[#0F261E] shrink-0"
              style={{
                WebkitMaskImage: "url('/images/bloom_logo_final_1784886077159.png')",
                maskImage: "url('/images/bloom_logo_final_1784886077159.png')",
                WebkitMaskSize: 'contain',
                maskSize: 'contain',
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
                maskPosition: 'center',
              }}
            />
            <span className="sr-only">Bloom by BotaniK®</span>
          </a>

          <nav
            aria-label="Navigation page d'accueil"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#1E2420]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('la-bloomlab')}
              className="hover:text-[#1B3B2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              La BloomLab®
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('univers-usage')}
              className="hover:text-[#1B3B2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              3 Univers d&apos;Usage
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('kits-reassort')}
              className="hover:text-[#1B3B2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Kits &amp; Réassort
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faq')}
              className="hover:text-[#1B3B2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              FAQ
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Ouvrir le panier (${cartItemCount} articles)`}
              className="relative inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#D8CEC0] bg-white text-[#1E2420] hover:border-[#1B3B2B] transition-colors text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#1B3B2B]" aria-hidden="true" />
              <span className="hidden sm:inline">Panier</span>
              <span className="tabular-nums font-bold text-[#1B3B2B]">({cartItemCount})</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('offre-coffret')}
              className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 rounded-lg bg-[#1B3B2B] hover:bg-[#142D20] text-[#FAF7F2] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Commander le Coffret
            </button>
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* BLOC 2 — HERO SECTION (CONVERSION & CHOIX DE OFFRE)                 */}
      {/* =================================================================== */}
      <section className="py-10 sm:py-14 lg:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Colonne gauche : Galerie interactive + Preuve vérifiée */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#0F261E] border border-[#E5DDD0]">
              {activeGalleryMedia.type === 'video' ? (
                <>
                  {/* Sans `controls` natifs : ils ajoutaient un voile sombre sur la vidéo à l'ouverture */}
                  <video
                    key={activeGalleryMedia.src}
                    ref={heroVideoRef}
                    className="w-full h-full object-cover"
                    onClick={toggleHeroVideo}
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    poster={activeGalleryMedia.poster}
                    aria-label={activeGalleryMedia.alt}
                    onPlay={() => setHeroVideoPaused(false)}
                    onPause={() => setHeroVideoPaused(true)}
                  >
                    <source src={activeGalleryMedia.src} type="video/mp4" />
                  </video>
                  {heroVideoPaused && (
                    <button
                      type="button"
                      onClick={toggleHeroVideo}
                      aria-label="Lire la vidéo de démonstration"
                      className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-white/90 text-[#1B3B2B] flex items-center justify-center shadow-md cursor-pointer lg:hidden"
                    >
                      <Play className="w-7 h-7 fill-current ml-1" />
                    </button>
                  )}
                  {/* Pause discrète (WCAG 2.2.2 : vidéo en lecture automatique > 5 s) */}
                  <button
                    type="button"
                    onClick={toggleHeroVideo}
                    aria-label={heroVideoPaused ? 'Lire la vidéo' : 'Mettre la vidéo en pause'}
                    className="absolute bottom-3 right-3 w-11 h-11 rounded-full bg-white/80 text-[#1B3B2B] flex items-center justify-center shadow-sm opacity-70 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white transition-opacity cursor-pointer"
                  >
                    {heroVideoPaused ? (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    ) : (
                      <Pause className="w-4 h-4 fill-current" />
                    )}
                  </button>
                </>
              ) : (
                <img
                  src={activeGalleryMedia.src}
                  alt={activeGalleryMedia.alt}
                  width={1200}
                  height={1200}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover object-center transition-opacity duration-300"
                />
              )}
            </div>

            <div className="grid grid-cols-4 gap-3" data-keep-clear-of-chat>
              {HERO_GALLERY_MEDIA.map((media, idx) => {
                const isActive = idx === selectedImageIdx;
                return (
                  <button
                    key={media.src}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    aria-label={media.label}
                    className={`group text-left rounded-xl overflow-hidden border transition-all cursor-pointer bg-[#F0EAE0] ${
                      isActive
                        ? 'border-[#1B3B2B] ring-2 ring-[#1B3B2B]/20'
                        : 'border-[#E5DDD0] hover:border-[#5E806A]'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0F261E]">
                      {media.type === 'video' ? (
                        <>
                          <video
                            src={media.src}
                            poster={media.poster}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover pointer-events-none"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/15 transition-colors"
                          >
                            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 text-[#1B3B2B] flex items-center justify-center shadow-sm">
                              <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />
                            </span>
                          </span>
                        </>
                      ) : (
                        <img
                          src={media.src}
                          alt={media.alt}
                          width={320}
                          height={240}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs sm:text-sm text-[#1E2420]/85 border-t border-[#E5DDD0]">
              <a
                href="https://www.amazon.fr/dp/B0F7GGTMNR"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#1B3B2B] hover:underline underline-offset-2"
              >
                <Star className="w-4 h-4 fill-[#E8772E] text-[#E8772E]" aria-hidden="true" />
                <span><span className="whitespace-nowrap shrink-0">4,3/5</span> · 7 avis sur Amazon.fr</span>
              </a>
              <span className="text-[#5E806A] font-medium">
                Cuve Inox 304 sans PTFE/PFAS · Garantie légale 2 ans
              </span>
            </div>
          </div>

          {/* Colonne droite : Proposition de valeur + Sélecteur Coffret vs Appareil seul */}
          <div id="offre-coffret" className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
                Atelier de Précision Botanique
              </p>

              <h1
                style={HEADING_FONT}
                className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1B3B2B] leading-[1.08]"
              >
                BloomLab® : L&apos;Extracteur Botanique de Précision pour Vos Soins &amp; Infusions Maison
              </h1>

              <p className="text-base sm:text-lg text-[#1E2420]/85 leading-relaxed">
                Vos huiles, macérats et infusions de plantes en quelques heures au lieu de plusieurs semaines.
                Température (0 à 121 °C), durée (jusqu&apos;à 12 h) et agitation réglées pour vous :
                vous choisissez les plantes, la BloomLab tient la précision.
              </p>
            </div>

            {/* Sélecteur interactif de l'offre */}
            <div className="offer-group space-y-3" role="radiogroup" aria-label="Choisir votre formule BloomLab">
              {homeOffers.map((offer) => {
                const isSelected = offer.id === selectedOfferId;
                const showChristmasSolo = offer.id === 'bloomlab' && Boolean(offer.isChristmasOffer);
                return (
                  <button
                    key={offer.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedOfferId(offer.id)}
                    data-offer-card={offer.id}
                    data-keep-clear-of-chat
                    /* Mise en page : src/styles/offer-card.css (selon la largeur de la carte) */
                    className={`offer-card w-full text-left rounded-2xl border-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-white border-[#1B3B2B] shadow-sm'
                        : 'bg-[#F0EAE0]/70 border-[#E5DDD0] hover:border-[#5E806A]'
                    }`}
                  >
                    {/* Bouton radio */}
                    <span
                      aria-hidden="true"
                      className={`offer-radio w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        isSelected
                          ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white'
                          : 'border-[#8D8477] bg-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                    </span>

                    {/* 1. Titre */}
                    <span className="offer-title font-bold text-base sm:text-lg leading-snug text-[#1B3B2B]">
                      {offer.title}
                    </span>

                    {/* 2. Prix : barré + actuel + TTC sur une même ligne de base */}
                    <span className="offer-price tabular-nums">
                      <span className="offer-price-main flex items-baseline gap-x-2">
                        {showChristmasSolo && offer.regularPriceTTC && (
                          <s className="text-base font-medium text-[#6B6B6B]">
                            <span className="sr-only">Prix normal : </span>
                            {formatEuro(offer.regularPriceTTC, resolvedLang)}
                          </s>
                        )}
                        <strong className="text-[1.75rem] font-extrabold leading-[1.1] text-[#1B3B2B]">
                          {formatEuro(offer.priceTTC, resolvedLang)}
                        </strong>
                      </span>
                      <span className="text-[13px] font-medium text-[#1E2420]/75">TTC</span>
                    </span>

                    {/* 3. Badge, sur une seule ligne */}
                    {(showChristmasSolo || offer.badgeText) && (
                      <span
                        className={`offer-badge inline-flex items-center px-2 py-0.5 rounded bg-[#F5E6D8] text-xs uppercase tracking-wider text-[#4A5D4A] ${
                          showChristmasSolo ? 'border border-[#D4956A]/50 font-bold' : 'font-semibold'
                        }`}
                      >
                        {showChristmasSolo ? christmasT.badge : offer.badgeText}
                      </span>
                    )}

                    {/* 4. Description, toute la largeur */}
                    <span className="offer-desc block text-sm text-[#1E2420]/80 leading-relaxed">
                      {keepTogether(offer.description)}
                    </span>

                    {/* 5. Mention Omnibus (obligation légale) */}
                    {showChristmasSolo && (
                      <span className="offer-legal block">
                        <span className="block">
                          {keepTogether(formatChristmasTemplate(christmasT.lowestPrice30d, resolvedLang))}
                        </span>
                        <span className="block">{keepTogether(christmasT.validity)}</span>
                      </span>
                    )}

                    {/* 6. Pied de carte identique pour les deux offres */}
                    <span className="offer-footer mt-1 pt-2.5 border-t border-[#E5DDD0] text-[#4A6B55] font-medium tabular-nums">
                      <span>
                        {resolvedLang === 'en'
                          ? 'In stock · France'
                          : resolvedLang === 'de'
                          ? 'Auf Lager · Frankreich'
                          : 'En stock · France'}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* CTA Principal Dynamique */}
            <div className="space-y-3 pt-1">
              {(() => {
                const coffretCtaText =
                  resolvedLang === 'de'
                    ? `Coffret bestellen — ${formatPrice(269, resolvedLang)}`
                    : resolvedLang === 'en'
                    ? `Order the Coffret — ${formatPrice(269, resolvedLang)}`
                    : `Je commande mon Coffret — ${formatPrice(269, resolvedLang)}`;
                const soloRegularCtaText =
                  resolvedLang === 'de'
                    ? `BloomLab bestellen — ${formatPrice(selectedOffer.priceTTC, resolvedLang)}`
                    : resolvedLang === 'en'
                    ? `Order BloomLab — ${formatPrice(selectedOffer.priceTTC, resolvedLang)}`
                    : `Je commande ma BloomLab — ${formatPrice(selectedOffer.priceTTC, resolvedLang)}`;
                const offerCtaLabel =
                  selectedOffer.id === 'bloomlab'
                    ? christmasActive
                      ? formatChristmasTemplate(christmasT.orderCta, resolvedLang)
                      : soloRegularCtaText
                    : coffretCtaText;

                return (
                  <button
                    type="button"
                    onClick={handleAddSelectedOffer}
                    aria-label={offerCtaLabel}
                    data-primary-cta
                    data-keep-clear-of-chat
                    className="w-full py-4 px-6 rounded-xl bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] font-bold text-base sm:text-lg transition-colors flex items-center justify-center gap-3 shadow-sm cursor-pointer tabular-nums"
                  >
                    <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                    <span>{offerCtaLabel}</span>
                  </button>
                );
              })()}

              {selectedOffer.id === 'bloomlab' && christmasActive && (
                <p className="text-xs sm:text-sm text-center text-[#1B3B2B] font-medium">
                  {christmasT.deliveryBeforeChristmas}
                </p>
              )}

              <p className="text-xs sm:text-sm text-center text-[#1E2420]/75 font-medium">
                Expédition sous 24/48 h · Essai 30 jours · Garantie 2 ans · {getPaymentTrustBadgeText(resolvedLang)} · SAV français (Paris)
              </p>

              <div className="pt-1">
                <PaymentBadges />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Barre d'achat collante (mobile uniquement) */}
      {showStickyBuyBar && (
        <div
          className="lg:hidden fixed inset-x-0 bottom-0 z-50 bg-[#0F261E] text-[#FAF7F2] border-t border-white/15 px-4 pt-3 shadow-[0_-4px_16px_rgba(0,0,0,0.18)]"
          style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
          data-keep-clear-of-chat
        >
          <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
            <span className="text-sm font-semibold tabular-nums leading-tight">
              {homeOffers
                .map((o) => `${o.id === 'bloomlab' ? 'BloomLab' : 'Coffret'} ${formatEuro(o.priceTTC, resolvedLang)}`)
                .join(' · ')}
            </span>
            <button
              type="button"
              onClick={() => document.getElementById('offre-coffret')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="shrink-0 min-h-[44px] px-5 rounded-xl bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] font-bold text-sm cursor-pointer"
            >
              {resolvedLang === 'en' ? 'Choose' : resolvedLang === 'de' ? 'Wählen' : 'Choisir'}
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* BLOC 4 — TABLEAU COMPARATIF                                         */}
      {/* =================================================================== */}
      <section className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[#F0EAE0]/50 border-b border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
              Bocal, bain-marie ou BloomLab ?
            </p>
            <h2
              style={HEADING_FONT}
              className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
            >
              Les mêmes macérats, sans attendre six semaines
            </h2>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E5DDD0] bg-white">
            <table className="w-full min-w-[720px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5DDD0] bg-[#FAF7F2]">
                  <th className="py-4 px-5 text-xs font-semibold uppercase tracking-wider text-[#1E2420]/70">
                    Critère
                  </th>
                  <th className="py-4 px-5 text-xs font-semibold uppercase tracking-wider text-[#1E2420]/70">
                    Bocal (macération à froid)
                  </th>
                  <th className="py-4 px-5 text-xs font-semibold uppercase tracking-wider text-[#1E2420]/70">
                    Bain-marie
                  </th>
                  <th className="py-4 px-5 text-xs font-bold uppercase tracking-wider text-[#FAF7F2] bg-[#1B3B2B]">
                    BloomLab®
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DDD0] text-sm">
                {HOME_COMPARISON_ROWS.map((row) => (
                  <tr key={row.criterion}>
                    <td className="py-4 px-5 font-semibold text-[#1B3B2B]">{row.criterion}</td>
                    <td className="py-4 px-5 text-[#1E2420]/75">{row.traditional}</td>
                    <td className="py-4 px-5 text-[#1E2420]/75">{row.blender}</td>
                    <td className="py-4 px-5 font-semibold text-[#1B3B2B] bg-[#1B3B2B]/[0.04]">
                      {row.bloomlab}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BLOC 3 — LES 5 PILIERS DE LA BLOOMLAB®                              */}
      {/* =================================================================== */}
      <section id="la-bloomlab" className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
              La BloomLab®
            </p>
            <h2
              style={HEADING_FONT}
              className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
            >
              Cinq piliers d&apos;extraction pour vos préparations botaniques maison
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
            {HOME_PILLARS.map((pillar) => (
              <article
                key={pillar.index}
                className="p-5 rounded-2xl bg-[#F0EAE0]/65 border border-[#E5DDD0] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <span className="text-xs font-semibold tracking-widest text-[#B58428] tabular-nums">
                    {pillar.index}
                  </span>
                  <h3
                    style={HEADING_FONT}
                    className="text-xl font-bold text-[#1B3B2B] leading-snug"
                  >
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#1E2420]/80 leading-relaxed">{pillar.summary}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BLOC 5 — INGÉNIERIE & MATÉRIAUX                                     */}
      {/* =================================================================== */}
      <section className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
              Ingénierie &amp; Matériaux
            </p>
            <h2
              style={HEADING_FONT}
              className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
            >
              Maîtrise thermique, agitation douce et pureté de l&apos;Inox 304
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {HOME_ENGINEERING_BLOCKS.map((block) => (
              <div
                key={block.title}
                className="p-6 sm:p-7 rounded-2xl bg-white border border-[#E5DDD0] flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div
                    style={HEADING_FONT}
                    className="text-3xl sm:text-4xl font-bold text-[#B58428] tabular-nums"
                  >
                    {block.metric}
                  </div>
                  <h3 style={HEADING_FONT} className="text-2xl font-bold text-[#1B3B2B]">
                    {block.title}
                  </h3>
                  <p className="text-sm text-[#1E2420]/80 leading-relaxed">{block.description}</p>
                </div>
                <p className="pt-3 border-t border-[#E5DDD0] text-xs font-medium text-[#5E806A]">
                  {block.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BLOC 6 — TROIS UNIVERS D'USAGE QUOTIDIENS (ONGLETS INTERACTIFS)     */}
      {/* =================================================================== */}
      <section
        id="univers-usage"
        className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[#F0EAE0]/60 border-b border-[#E5DDD0]"
      >
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
              3 Univers d&apos;Usage
            </p>
            <h2
              style={HEADING_FONT}
              className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
            >
              Un seul extracteur pour vos soins frais, votre table et vos rituels
            </h2>
          </div>

          {/* Onglets interactifs */}
          <div
            role="tablist"
            aria-label="Univers d'usage BloomLab"
            className="flex flex-wrap gap-2 border-b border-[#D8CEC0] pb-4"
          >
            {HOME_UNIVERSES.map((universe) => {
              const isSelected = universe.id === activeUniverseId;
              return (
                <button
                  key={universe.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveUniverseId(universe.id)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#1B3B2B] text-[#FAF7F2]'
                      : 'bg-white text-[#1E2420] border border-[#E5DDD0] hover:border-[#1B3B2B]'
                  }`}
                >
                  {universe.label}
                </button>
              );
            })}
          </div>

          {/* Contenu de l'onglet actif */}
          <div
            role="tabpanel"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white rounded-2xl border border-[#E5DDD0] p-6 sm:p-8"
          >
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F0EAE0]">
                <img
                  src={activeUniverse.image}
                  alt={activeUniverse.imageAlt}
                  width={1200}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B58428]">
                  {activeUniverse.kicker}
                </p>
                <h3
                  style={HEADING_FONT}
                  className="text-2xl sm:text-3xl font-bold text-[#1B3B2B] leading-snug"
                >
                  {activeUniverse.title}
                </h3>
                <p className="text-sm sm:text-base text-[#1E2420]/80 leading-relaxed">
                  {activeUniverse.description}
                </p>
              </div>

              <ul className="space-y-2.5">
                {activeUniverse.preparations.map((prep) => (
                  <li key={prep} className="flex items-start gap-2.5 text-sm text-[#1E2420]">
                    <Check
                      className="w-4 h-4 text-[#5E806A] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{prep}</span>
                  </li>
                ))}
              </ul>

              {activeUniverse.cautionNotice && (
                <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E5DDD0] text-xs text-[#1E2420]/80 leading-relaxed">
                  {activeUniverse.cautionNotice}
                </div>
              )}

              <div>
                <button
                  type="button"
                  onClick={() => onNavigate(activeUniverse.targetView)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1B3B2B] hover:bg-[#142D20] text-[#FAF7F2] text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>{activeUniverse.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BLOC 7 — CONTENU DU COFFRET & KITS DE RÉASSORT                      */}
      {/* =================================================================== */}
      <section id="kits-reassort" className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E5DDD0]">
        <div className="max-w-7xl mx-auto space-y-14">
          {/* Sous-bloc A : Contenu du Coffret Découverte */}
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4A5D4A]">
                  Sous-bloc A · Contenu du Coffret (269,00 € TTC)
                </p>
                <h2
                  style={HEADING_FONT}
                  className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
                >
                  Tout ce qui est inclus dans votre Coffret Découverte BloomLab®
                </h2>
              </div>
              <button
                type="button"
                onClick={() => scrollToSection('offre-coffret')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B3B2B] text-[#FAF7F2] text-sm font-semibold hover:bg-[#142D20] transition-colors shrink-0 cursor-pointer"
              >
                <span>Commander le Coffret</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {HOME_COFFRET_INCLUDES.map((item) => (
                <div
                  key={item.number}
                  className="p-5 rounded-2xl bg-[#F0EAE0]/65 border border-[#E5DDD0] space-y-2.5"
                >
                  <span className="text-xs font-bold tracking-widest text-[#B58428] tabular-nums">
                    {item.number}
                  </span>
                  <h3 style={HEADING_FONT} className="text-xl font-bold text-[#1B3B2B]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#1E2420]/80 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Sous-bloc B : Kits de Réassort & Compléments */}
          <div className="space-y-6 pt-4 border-t border-[#E5DDD0]">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
                  Sous-bloc B · Kits de Réassort &amp; Ingrédients
                </p>
                <h2
                  style={HEADING_FONT}
                  className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
                >
                  Prolongez vos cycles avec nos recharges botaniques et minérales
                </h2>
              </div>

              <div className="inline-flex items-center rounded-lg border border-[#D8CEC0] bg-white p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setKitsPurchaseMode('oneshot')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    kitsPurchaseMode === 'oneshot'
                      ? 'bg-[#1B3B2B] text-white'
                      : 'text-[#1E2420]/75 hover:text-[#1B3B2B]'
                  }`}
                >
                  Achat unique
                </button>
                <button
                  type="button"
                  onClick={() => setKitsPurchaseMode('subscription')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    kitsPurchaseMode === 'subscription'
                      ? 'bg-[#1B3B2B] text-white'
                      : 'text-[#1E2420]/75 hover:text-[#1B3B2B]'
                  }`}
                >
                  Abonnement (-10 %)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOME_REFILL_PRODUCTS.map((card) => {
                const isSubCard = Boolean(
                  card.subscriptionId && kitsPurchaseMode === 'subscription'
                );
                const shownTTC =
                  isSubCard && card.subscriptionPriceTTC
                    ? card.subscriptionPriceTTC
                    : card.priceTTC;

                return (
                  <article
                    key={card.id}
                    className="rounded-2xl bg-white border border-[#E5DDD0] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#F0EAE0]">
                        <img
                          src={resolveRefillImage(card)}
                          alt={card.imageAlt}
                          width={800}
                          height={600}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      <div className="p-5 sm:p-6 space-y-3">
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-[#4A5D4A]">{card.subtitle}</p>
                          <h3 style={HEADING_FONT} className="text-2xl font-bold text-[#1B3B2B]">
                            {card.title}
                          </h3>
                        </div>

                        <div className="flex items-baseline gap-2 tabular-nums">
                          <span className="text-2xl font-bold text-[#1B3B2B]">
                            {formatEuro(shownTTC)}
                          </span>
                          <span className="text-[13px] font-medium text-[#1E2420]/75">
                            TTC
                          </span>
                        </div>

                        <ul className="space-y-1.5 text-xs sm:text-sm text-[#1E2420]/80">
                          {card.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-2">
                              <Check
                                className="w-3.5 h-3.5 text-[#5E806A] mt-1 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 pt-0 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddRefillCard(card)}
                        className="w-full py-3 px-4 rounded-xl bg-[#1B3B2B] hover:bg-[#142D20] text-[#FAF7F2] text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                        <span>Ajouter au panier</span>
                      </button>

                      {card.targetView && (
                        <button
                          type="button"
                          onClick={() => onNavigate(card.targetView, card.targetParam)}
                          className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-[#1B3B2B] hover:bg-[#F0EAE0] transition-colors cursor-pointer"
                        >
                          Voir la fiche détaillée
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BLOC 8 — AIMANT À PROSPECTS ÉDUCATIF (LIVRET PDF GRATUIT)           */}
      {/* =================================================================== */}
      <section className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E5DDD0]">
        <div className="max-w-5xl mx-auto rounded-3xl bg-[#F0EAE0] border border-[#E5DDD0] p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
                <BookOpen className="w-4 h-4 text-[#B58428]" aria-hidden="true" />
                <span>Livret Éducatif Gratuit · Format PDF</span>
              </div>

              <h2
                style={HEADING_FONT}
                className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
              >
                « À l&apos;Aube de Nouveaux Paradigmes »
              </h2>

              <p className="text-sm sm:text-base text-[#1E2420]/85 leading-relaxed">
                Découvrez les bases de l&apos;extraction botanique domestique, la différence entre
                solvants naturels (eau, huiles végétales, glycérine) et l&apos;approche du Totum
                végétal à travers ce livret pédagogique introductif offert par Bloom by BotaniK®.
              </p>
            </div>

            <div className="lg:col-span-5">
              {bookletSuccess ? (
                <div className="p-5 rounded-2xl bg-white border border-[#5E806A]/40 space-y-2">
                  <p className="font-bold text-sm text-[#1B3B2B] flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#5E806A]" aria-hidden="true" />
                    <span>Inscription enregistrée avec succès.</span>
                  </p>
                  <p className="text-xs text-[#1E2420]/80 leading-relaxed">
                    Votre demande pour le livret « À l&apos;Aube de Nouveaux Paradigmes » a bien
                    été prise en compte.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleBookletSubmit} className="space-y-3">
                  <label htmlFor="booklet-email" className="sr-only">
                    Votre adresse e-mail
                  </label>
                  <input
                    id="booklet-email"
                    type="email"
                    required
                    value={bookletEmail}
                    onChange={(e) => setBookletEmail(e.target.value)}
                    placeholder="votre@email.fr"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8CEC0] text-sm text-[#1E2420] placeholder:text-[#1E2420]/45 focus:outline-none focus:border-[#1B3B2B]"
                  />

                  <label className="flex items-start gap-2.5 text-xs text-[#1E2420]/80 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bookletConsent}
                      onChange={(e) => setBookletConsent(e.target.checked)}
                      className="mt-0.5 rounded border-[#D8CEC0] text-[#1B3B2B] focus:ring-[#1B3B2B]"
                    />
                    <span>
                      J&apos;accepte de recevoir le livret PDF gratuit et les contenus éducatifs
                      Bloom by BotaniK® (désinscription à tout moment, conforme RGPD).
                    </span>
                  </label>

                  {bookletError && (
                    <p className="text-xs font-medium text-rose-700">{bookletError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={bookletLoading}
                    className="w-full py-3.5 px-5 rounded-xl bg-[#1B3B2B] hover:bg-[#142D20] disabled:opacity-60 text-[#FAF7F2] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {bookletLoading ? 'Enregistrement...' : 'Recevoir le livret PDF gratuit'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* BLOC 9 — FAQ ACCORDÉON (10 QUESTIONS / RÉPONSES)                    */}
      {/* =================================================================== */}
      <section id="faq" className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5E806A]">
              Questions Fréquentes
            </p>
            <h2
              style={HEADING_FONT}
              className="text-3xl sm:text-4xl font-bold text-[#1B3B2B] tracking-tight"
            >
              Tout savoir avant de commander votre Coffret Découverte
            </h2>
          </div>

          <div className="divide-y divide-[#E5DDD0] border-y border-[#E5DDD0] bg-white rounded-2xl px-5 sm:px-7">
            {HOME_FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.question} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left py-1.5 cursor-pointer"
                  >
                    <span className="font-semibold text-sm sm:text-base text-[#1B3B2B]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#5E806A] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 pb-1 text-sm text-[#1E2420]/80 leading-relaxed">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* TIROIR PANIER LATÉRAL INTERACTIF (TTC)                               */}
      {/* =================================================================== */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true" aria-label="Panier Bloom by BotaniK">
          <div
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-black/45 backdrop-blur-xs"
          />

          <aside className="relative w-full max-w-md bg-[#FAF7F2] h-full flex flex-col justify-between shadow-2xl border-l border-[#E5DDD0]">
            {/* En-tête tiroir */}
            <div className="px-6 py-5 bg-white border-b border-[#E5DDD0] flex items-center justify-between">
              <div>
                <h2 style={HEADING_FONT} className="text-2xl font-bold text-[#1B3B2B]">
                  Votre Panier
                </h2>
                <p className="text-xs text-[#1E2420]/65 tabular-nums">
                  {cartItemCount} article{cartItemCount > 1 ? 's' : ''} · Expédition 24/48 h
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Fermer le panier"
                className="p-2 rounded-lg text-[#1E2420]/65 hover:text-[#1B3B2B] hover:bg-[#F0EAE0] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Liste articles */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {activeCart.length === 0 ? (
                <div className="py-12 text-center space-y-4">
                  <p className="text-sm text-[#1E2420]/75">
                    Votre panier est actuellement vide.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const coffretItem: CartItemInput = {
                        id: 'coffret-decouverte-bloomlab',
                        name: 'Coffret Découverte BloomLab® — Extracteur + 2 Kits & Guide',
                        price: 269,
                        image: '/img/produit/bloomlab-face-1200x1200.jpg',
                        category: 'hardware',
                      };
                      setIsCartOpen(false);
                      if (onAddToCart) {
                        onAddToCart(coffretItem, 1);
                        onNavigate('cart');
                        return;
                      }
                      handleAddItemToCart(coffretItem);
                    }}
                    className="px-5 py-3 rounded-xl bg-[#1B3B2B] text-[#FAF7F2] text-sm font-semibold hover:bg-[#142D20] transition-colors cursor-pointer"
                  >
                    {resolvedLang === 'de'
                      ? 'Coffret bestellen — 269 €'
                      : resolvedLang === 'en'
                      ? 'Order the Coffret — €269'
                      : 'Je commande mon Coffret — 269 €'}
                  </button>
                </div>
              ) : (
                activeCart.map((item) => {
                  const qty = item.quantity || 1;
                  const unitPrice = Number(item.price || 0);
                  const lineTotal = unitPrice * qty;
                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-2xl bg-white border border-[#E5DDD0] flex items-start justify-between gap-3"
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F9F6F0] border border-[#1B3022]/10 p-0 sm:p-1 shrink-0">
                        <img
                          src={item.image || `/img/produit/${item.id}-1200x1200.jpg`}
                          alt={item.name}
                          width={120}
                          height={120}
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            const target = e.currentTarget;
                            if (!target.dataset.triedFallback) {
                              target.dataset.triedFallback = '1';
                              target.src = `/img/produit/${item.id}-1200x1200.jpg`;
                            } else if (target.dataset.triedFallback === '1') {
                              target.dataset.triedFallback = '2';
                              target.src = '/img/produit/bloomlab-1200x1200.jpg';
                            }
                          }}
                          className="w-full h-full object-cover rounded-xl sm:rounded-lg"
                        />
                      </div>
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="font-semibold text-sm text-[#1B3B2B] leading-snug">
                          {item.name}
                        </div>
                        <div className="text-[13px] text-[#1E2420]/75 tabular-nums">
                          {formatEuro(unitPrice)} TTC / unité
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <div className="inline-flex items-center border border-[#D8CEC0] rounded-lg bg-[#FAF7F2]">
                            <button
                              type="button"
                              aria-label="Diminuer la quantité"
                              onClick={() => handleStepQuantity(item.id, -1)}
                              className="p-1.5 text-[#1B3B2B] hover:bg-[#F0EAE0] rounded-l-lg cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="px-2.5 text-xs font-bold tabular-nums">{qty}</span>
                            <button
                              type="button"
                              aria-label="Augmenter la quantité"
                              disabled={qty >= 10}
                              onClick={() => handleStepQuantity(item.id, 1)}
                              className="p-1.5 text-[#1B3B2B] hover:bg-[#F0EAE0] rounded-r-lg cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-label="Retirer du panier"
                            onClick={() => handleRemoveItem(item.id)}
                            className="p-1.5 text-[#1E2420]/50 hover:text-rose-700 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="text-right font-bold text-sm text-[#1B3B2B] tabular-nums shrink-0">
                        {formatEuro(lineTotal)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Récapitulatif TTC + Actions */}
            {activeCart.length > 0 && (
              <div className="p-6 bg-white border-t border-[#E5DDD0] space-y-4">
                <div className="space-y-1.5 text-sm tabular-nums">
                  <div className="flex justify-between text-xs text-[#1E2420]/75">
                    <span>
                      {resolvedLang === 'en'
                        ? 'Shipping'
                        : resolvedLang === 'de'
                        ? 'Versand'
                        : 'Livraison'}
                    </span>
                    <span className="font-semibold text-[#1B3B2B]">
                      {resolvedLang === 'en'
                        ? 'From €7.90 (chosen at checkout)'
                        : resolvedLang === 'de'
                        ? 'Ab 7,90 € (Auswahl bei der Zahlung)'
                        : 'À partir de 7,90 € (choix au paiement)'}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#1B3B2B] pt-1">
                    <span>
                      {resolvedLang === 'en'
                        ? 'Total excl. shipping'
                        : resolvedLang === 'de'
                        ? 'Gesamt ohne Versand'
                        : 'Total hors livraison'}
                    </span>
                    <span>{formatPrice(cartTotalTTC, resolvedLang)}</span>
                  </div>
                  <p className="text-[11px] text-[#1E2420]/65 text-right">
                    {resolvedLang === 'en'
                      ? 'Mondial Relay €7.90 · Colissimo €12.90 · Express €21.90'
                      : 'Mondial Relay 7,90 € · Colissimo 12,90 € · Express 21,90 €'}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#1E2420]/75">
                  <Truck className="w-4 h-4 text-[#5E806A] shrink-0" aria-hidden="true" />
                  <span>Expédition 24/48 h · Essai 30 jours · Garantie légale 2 ans</span>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#1E2420]/75">
                  <ShieldCheck className="w-4 h-4 text-[#5E806A] shrink-0" aria-hidden="true" />
                  <span>SAV France — SAS GLOBSELL</span>
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      onNavigate('cart');
                    }}
                    className="w-full py-3.5 px-5 rounded-xl bg-[#1B3B2B] hover:bg-[#142D20] text-[#FAF7F2] font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Finaliser la commande
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      onNavigate('cart');
                    }}
                    className="w-full py-2.5 px-4 rounded-xl border border-[#D8CEC0] text-[#1B3B2B] font-semibold text-xs hover:bg-[#F0EAE0] transition-colors cursor-pointer"
                  >
                    Voir le récapitulatif complet du panier
                  </button>
                </div>

                <PaymentBadges />
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
