import React, { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, Check, ShieldCheck, Thermometer, Timer, RefreshCw, ShoppingBag, FlaskConical, Beaker, Leaf, ChefHat, X, Star, Heart, Share2, Info, Award } from 'lucide-react';
import { translations, Language } from './translations';
import {
  CHRISTMAS_OFFER,
  formatChristmasTemplate,
  getBloomLabSoloPrice,
  isChristmasOfferActive,
} from './config/christmasOffer';
import { getPaymentTrustBadgeText } from './config/paymentLinks';
import { getCarrierRateByWeight, getItemWeightGrams } from './lib/shippingUtils';
import { getProductSheets } from './data/productDetailsData';
import { AmazonRatingBadge } from './components/AmazonSocialProof';
import SeoHead from './components/SeoHead';
import { trackViewItem } from './utils/analytics';

interface ProductDetailProps {
  onBack: () => void;
  onAddToCart: (product: any) => void;
  onNavigate: (view: any, productId?: string, type?: any) => void;
  productId?: string;
  lang: Language;
}

export default function ProductDetail({ onBack, onAddToCart, onNavigate, productId = 'bloomlab', lang }: ProductDetailProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [bloomlabOption, setBloomlabOption] = useState<'solo' | 'signature'>('solo');
  const t = translations[lang].product_detail;
  const christmasT = translations[lang].christmasOffer;
  const christmasActive = isChristmasOfferActive();
  const soloPrice = getBloomLabSoloPrice();
  const productSheets = useMemo(() => getProductSheets(lang), [lang]);
  const sheet = productSheets[productId] || productSheets['bloomlab'];
  const isBloomLab = productId === 'bloomlab';
  const isArgiles = productId === 'duo-argiles' || productId === 'kit-reset';
  const isChondrus = productId === 'algue-sea-moss' || productId === 'chondrus';
  const isEditorialCard = isArgiles || isChondrus;
  const packSignatureSheet = productSheets['pack-signature'];
  const gallery = sheet.images.map((img: string, i: number) => ({ 
    src: img, 
    alt: `${sheet.name} - ${sheet.subtitle || 'Herboristerie de précision'} - Vue ${i + 1} - Extracteur botanique Bloom by BotaniK`
  }));

  useEffect(() => {
    trackViewItem({
      id: productId,
      name: sheet.name,
      price: Number(sheet.price || 0),
      quantity: 1,
      category: 'botanical_extraction',
    });
  }, [productId, sheet.name, sheet.price]);

  const seoTitle = isBloomLab
    ? (lang === 'fr'
        ? "BloomLab® — Extracteur Botanique Inox 304 & Recettes Maison"
        : lang === 'de'
        ? "BloomLab® — Botanischer Extraktor Edelstahl 304 & Hausrezepte"
        : "BloomLab® — 304 Stainless Botanical Extractor & Home Recipes")
    : `${sheet.name} | Bloom by BotaniK`;

  const seoDescription = isBloomLab
    ? (lang === 'fr'
        ? "Préparez sérums capillaires, huiles de soin et infusions maison en quelques heures avec la BloomLab® (cuve Inox 304, consigne nominale ±0,5 °C)."
        : lang === 'de'
        ? "Bereiten Sie Haarseren, Pflegeöle und Aufgüsse in wenigen Stunden mit der BloomLab® zu (304-Edelstahl, Nennwert ±0,5 °C)."
        : "Craft homemade hair serums, care oils, and infusions in hours with BloomLab® (304 stainless steel, nominal ±0.5°C setting).")
    : (sheet.description || '');

  const productSchema: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `https://bloombybotanik.com/boutique/${productId}/#product`,
    "name": isBloomLab ? "BloomLab®" : sheet.name,
    "description": sheet.description,
    "image": gallery.map((g: any) => `https://bloombybotanik.com${g.src}`),
    "sku": productId,
    "mpn": `BLOOM-${productId.toUpperCase()}`,
    "brand": {
      "@type": "Brand",
      "name": "Bloom by BotaniK"
    },
    "offers": {
      "@type": "Offer",
      "url": `https://bloombybotanik.com/boutique/${productId}/`,
      "priceCurrency": "EUR",
      "price": (isBloomLab ? soloPrice : Number(sheet.price || 0)).toFixed(2),
      "priceValidUntil": isBloomLab && christmasActive ? "2026-12-18" : "2026-12-31",
      "itemCondition": "https://schema.org/NewCondition",
      "availability": "https://schema.org/InStock",
      "seller": {
        "@type": "Organization",
        "name": "Bloom by BotaniK"
      },
      "shippingDetails": {
        "@type": "OfferShippingDetails",
        "shippingRate": {
          "@type": "MonetaryAmount",
          "value": getCarrierRateByWeight('mondialrelay', getItemWeightGrams({ id: productId })).toFixed(2),
          "currency": "EUR"
        },
        "shippingDestination": {
          "@type": "DefinedRegion",
          "addressCountry": "FR"
        },
        "deliveryTime": {
          "@type": "ShippingDeliveryTime",
          "handlingTime": {
            "@type": "QuantitativeValue",
            "minValue": 1,
            "maxValue": 2,
            "unitCode": "DAY"
          },
          "transitTime": {
            "@type": "QuantitativeValue",
            "minValue": 2,
            "maxValue": 4,
            "unitCode": "DAY"
          }
        }
      },
      "hasMerchantReturnPolicy": {
        "@type": "MerchantReturnPolicy",
        "applicableCountry": "FR",
        "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
        "merchantReturnDays": 30,
        "returnMethod": "https://schema.org/ReturnByMail",
        "returnFees": "https://schema.org/ReturnShippingFees"
      }
    }
  };

  /* schema.org AggregateRating volontairement omis pour les évaluations externes hébergées sur Amazon.fr (voir AmazonSocialProof.tsx) */

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": lang === 'fr' ? "Accueil" : lang === 'de' ? "Startseite" : "Home",
        "item": "https://bloombybotanik.com/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": lang === 'fr' ? "Boutique" : lang === 'de' ? "Shop" : "Shop",
        "item": "https://bloombybotanik.com/boutique/"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": sheet.name,
        "item": `https://bloombybotanik.com/boutique/${productId}/`
      }
    ]
  };

  const handleAddSelectedBloomLab = () => {
    if (isBloomLab && bloomlabOption === 'signature' && packSignatureSheet) {
      onAddToCart({
        id: 'pack-signature',
        name: packSignatureSheet.name,
        subtitle: packSignatureSheet.subtitle,
        price: 269.00,
        image: packSignatureSheet.images[0] || sheet.images[0]
      });
      return;
    }
    if (isBloomLab && bloomlabOption === 'solo') {
      onAddToCart({
        id: 'bloomlab',
        name: sheet.name,
        subtitle: sheet.subtitle,
        price: soloPrice,
        image: sheet.images[0]
      });
      onNavigate('cart');
      return;
    }
    onAddToCart({
      id: productId,
      name: sheet.name,
      subtitle: sheet.subtitle,
      price: sheet.price,
      image: sheet.images[0]
    });
    if (productId === 'coffret-decouverte-bloomlab') {
      onNavigate('cart');
    }
  };

  return (
    <>
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        canonical={
          isBloomLab
            ? 'https://bloombybotanik.com/bloomlab/'
            : `https://bloombybotanik.com/boutique/${productId}/`
        }
        ogType={isBloomLab ? "product" : "website"}
        lang={lang}
        schemas={isBloomLab ? [productSchema, breadcrumbSchema] : [breadcrumbSchema]}
      />
      {/* Promotional Banner */}
      <div className={christmasActive && isBloomLab
        ? "bg-[#0F261E] text-[#FAF7F2] border-b border-white/15 text-center py-2.5 px-4 text-xs font-semibold tracking-wide"
        : "bg-[#F5E6D8] text-[#1E2E25] border-b border-[#D4956A] text-center py-2.5 px-4 text-xs font-black uppercase tracking-[0.18em]"
      }>
        {christmasActive && isBloomLab
          ? formatChristmasTemplate(christmasT.banner, lang)
          : lang === 'fr' 
          ? "🇫🇷 Conception française des protocoles • Expédition 24/48h • Garantie légale de conformité 2 ans" 
          : lang === 'de'
          ? "🇫🇷 Französische Protokoll-Entwicklung • Versand 24/48h • 2 Jahre gesetzliche Gewährleistung"
          : "🇫🇷 Protocols crafted in France • 24/48h Shipping • 2-Year Legal Conformity Warranty"}
      </div>

      <article data-product-page="true" className="product-detail w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] sm:text-xs text-[#1B3022]/60">
          <a 
            href="/" 
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault();
                onNavigate('home');
              }
            }}
            className="hover:text-[#1B3022] hover:underline"
          >
            {lang === 'fr' ? 'Accueil' : lang === 'de' ? 'Startseite' : 'Home'}
          </a>
          <span>/</span>
          <a 
            href="/boutique/" 
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault();
                onNavigate('boutique');
              }
            }}
            className="hover:text-[#1B3022] hover:underline"
          >
            {lang === 'fr' ? 'Boutique' : lang === 'de' ? 'Shop' : 'Store'}
          </a>
          <span>/</span>
          <span className="text-[#1B3022] font-semibold truncate max-w-[200px] sm:max-w-none">{sheet.name}</span>
        </nav>

        {!isBloomLab && (
          <a 
            href="/boutique/"
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault();
                onBack();
              }
            }}
            className="inline-flex items-center gap-2 text-[#1B3022]/60 hover:text-[#1B3022] transition-colors group py-1 text-xs sm:text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            {t.back}
          </a>
        )}
      </div>

      <div className="flex flex-col lg:flex-row items-stretch bg-white border border-[#1B3022]/5 rounded-3xl sm:rounded-[48px] overflow-hidden shadow-2xl mb-16 sm:mb-24 min-h-0 lg:min-h-[580px]">
        {/* Left Side: Visual Showcase & Gallery */}
        <div 
          className={`lg:w-1/2 flex flex-col justify-between transition-all ${
            isEditorialCard 
              ? 'bg-[#FAF8F5] relative overflow-hidden min-h-[380px] sm:min-h-[480px] lg:min-h-full border-b lg:border-b-0 lg:border-r border-[#1B3022]/10' 
              : 'bg-[#F9F9F7] relative overflow-hidden min-h-[300px] sm:min-h-[400px] lg:min-h-[560px] items-stretch'
          }`}
        >
          {/* Main Visual Display */}
          <div 
            className="relative flex-1 w-full h-full min-h-[380px] sm:min-h-[480px] lg:min-h-full flex items-center justify-center cursor-zoom-in overflow-hidden"
            onClick={() => setIsZoomed(true)}
          >
            {isEditorialCard ? (
              <img 
                src={gallery[activeImage].src} 
                alt={gallery[activeImage].alt} 
                width={1200}
                height={1200}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                srcSet={`${gallery[activeImage].src} 600w, ${gallery[activeImage].src} 1200w`}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className={`w-full h-full min-h-full object-cover object-center transition-transform duration-700 ${isChondrus ? 'scale-105 hover:scale-110' : 'scale-120 sm:scale-125 hover:scale-130'}`}
              />
            ) : (
              <img 
                src={gallery[activeImage].src} 
                alt={gallery[activeImage].alt} 
                width={1200}
                height={1200}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                srcSet={`${gallery[activeImage].src} 600w, ${gallery[activeImage].src} 1200w`}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="w-full h-full object-cover transition-all duration-500 scale-105 sm:scale-110 hover:scale-125"
              />
            )}
            {isEditorialCard && (
              <div className="absolute top-4 left-4 sm:top-6 sm:left-6 bg-[#0F261E]/90 backdrop-blur-md text-[#C8AB8A] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] border border-[#C8AB8A]/30 shadow-lg z-20 whitespace-nowrap flex items-center gap-1.5">
                <Leaf className="w-3.5 h-3.5 text-[#C8AB8A]" />
                <span>
                  {isChondrus
                    ? (lang === 'fr' ? 'Algues & Matières Premières' : lang === 'de' ? 'Algen & Rohstoffe' : 'Seaweeds & Raw Botanicals')
                    : (lang === 'fr' ? 'Argiles & Matières Premières' : lang === 'de' ? 'Heilerden & Mineralien' : 'Clays & Raw Minerals')}
                </span>
              </div>
            )}
            {productId === 'bloomlab' && (
              <div className="absolute top-4 left-4 sm:top-6 sm:left-6 bg-[#C8AB8A] text-[#0F261E] px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] border border-white/20 shadow-xl z-20 whitespace-nowrap">
                {sheet.subtitle}
              </div>
            )}
          </div>

          {/* Vignettes photos bien proportionnées & élégantes (pas trop petites) */}
          {gallery.length > 1 && (
            <div className={`${isEditorialCard ? 'mt-6 pt-4 border-t border-[#1B3022]/10' : 'absolute bottom-4 left-4 right-4 sm:bottom-8 sm:left-8 sm:right-8 z-20'}`}>
              <div className={`flex items-center gap-3 sm:gap-4 overflow-x-auto p-1.5 ${isEditorialCard ? 'justify-center flex-wrap' : 'bg-white/20 backdrop-blur-md rounded-2xl border border-white/20 w-fit max-w-full'}`}>
                {gallery.map((img: any, i: number) => (
                  <button 
                    key={i} 
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setActiveImage(i); }}
                    className={`relative rounded-2xl overflow-hidden border-2 transition-all p-1.5 bg-white cursor-pointer shadow-sm ${
                      isEditorialCard ? 'w-20 h-20 sm:w-24 sm:h-24 md:w-26 md:h-26' : 'w-12 h-12 sm:w-14 sm:h-14'
                    } ${
                      activeImage === i 
                        ? 'border-[#C8AB8A] ring-2 ring-[#C8AB8A]/40 shadow-md scale-105' 
                        : 'border-[#1B3022]/15 hover:border-[#C8AB8A]/50 opacity-80 hover:opacity-100 hover:scale-102'
                    }`}
                    title={img.alt}
                  >
                    <img 
                      src={img.src} 
                      alt={img.alt} 
                      width={120} 
                      height={120} 
                      loading="lazy" 
                      decoding="async" 
                      className="w-full h-full object-contain rounded-xl" 
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Info & Buy */}
        <div className={`lg:w-1/2 flex flex-col justify-center ${
          isEditorialCard ? 'p-6 sm:p-8 lg:p-10' : isBloomLab ? 'p-6 sm:p-8 lg:p-12' : 'p-5 sm:p-8 md:p-16 lg:p-20'
        }`}>
          <div className="flex items-center gap-2 text-[#4A5D4A] font-bold uppercase tracking-widest text-xs mb-2 sm:mb-2.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#4A5D4A]" /> 
            <span>
              {isChondrus && sheet.eyebrow
                ? sheet.eyebrow
                : (lang === 'fr' ? 'Extraction Botanique de Précision • Inox 304' : lang === 'de' ? 'Botanische Präzisionsextraktion • Edelstahl 304' : 'Precision Botanical Extraction • 304 Steel')}
            </span>
          </div>
          
          {isEditorialCard ? (
            <div className="mb-3">
              <div className="text-[#C9922B] text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] mb-1.5">
                {isChondrus && sheet.keywordLabel ? sheet.keywordLabel : sheet.subtitle}
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#0F261E] tracking-tight leading-snug">
                {isChondrus ? sheet.name : (lang === 'fr' ? 'Duo Argiles' : lang === 'de' ? 'Erden-Duo' : 'Clay Duo')}
              </h1>
              <p className="text-xs sm:text-sm font-medium text-[#1B3022]/70 mt-1">
                {isChondrus
                  ? sheet.subtitle
                  : (lang === 'fr' ? 'Zéolithe & Bentonite micronisées (6 μm)' : lang === 'de' ? 'Mikronisiertes Zeolith-Bentonit (6 μm)' : 'Micronized Zeolite-Bentonite (6 μm)')}
              </p>
            </div>
          ) : isBloomLab ? (
            <>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3022] mb-3 tracking-tight leading-tight">
                {lang === 'fr'
                  ? "BloomLab® — L'Extracteur Botanique de Précision pour vos Soins Maison"
                  : lang === 'de'
                  ? "BloomLab® — Der Botanische Präzisionsextraktor für Ihre Hauspflege"
                  : "BloomLab® — The Precision Botanical Extractor for Your Home Care"}
              </h1>
              <div className="mb-4">
                <AmazonRatingBadge lang={lang} />
              </div>
              <div className="text-base sm:text-lg font-extrabold text-[#1B3022] mb-2">
                {lang === 'fr'
                  ? "Ne devinez plus. Extrayez avec régularité."
                  : lang === 'de'
                  ? "Schluss mit Raten. Gleichmäßig extrahieren."
                  : "Stop guessing. Extract with consistency."}
              </div>
              <p className="text-sm sm:text-base text-[#1B3022]/80 font-medium mb-6 leading-relaxed">
                {lang === 'fr'
                  ? "Préparez vos sérums capillaires, huiles de soin et infusions maison en quelques heures. La BloomLab® remplace l'approximation du bain-marie par une régulation thermique guidée pour préserver les fractions délicates du Totum végétal."
                  : lang === 'de'
                  ? "Bereiten Sie Haarseren, Pflegeöle und Aufgüsse in wenigen Stunden zu. Die BloomLab® ersetzt das improvisierte Wasserbad durch eine geführte Temperaturregelung zum Schutz des Pflanzen-Totums."
                  : "Craft hair serums, skincare oils, and infusions in hours. BloomLab® replaces stovetop guesswork with guided thermal regulation to protect delicate fractions of the plant Totum."}
              </p>
            </>
          ) : (
            <>
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold text-[#1B3022] mb-3 sm:mb-4 md:mb-6 tracking-tight leading-tight">
                {sheet.name}
              </h1>
              <div className="text-[#C8AB8A] text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] mb-4">
                {sheet.subtitle}
              </div>
              {productId === 'pack-signature' && (
                <div className="mb-4">
                  <AmazonRatingBadge lang={lang} />
                </div>
              )}
              <p className="text-sm sm:text-base md:text-xl text-[#1B3022]/80 font-medium mb-6 md:mb-8 leading-relaxed">
                {sheet.description}
              </p>
            </>
          )}

          {isEditorialCard && (
            <p className="text-xs sm:text-sm text-[#1B3022]/75 font-normal mb-4 leading-relaxed max-w-xl">
              {sheet.description}
            </p>
          )}

          <div className={`rounded-2xl sm:rounded-3xl border border-[#1B3022]/10 ${
            isEditorialCard ? 'bg-[#FAF8F5] p-4 sm:p-5 mb-5 shadow-xs' : 'bg-[#F9F9F7] p-5 sm:p-7 mb-7'
          }`}>
            {isBloomLab ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setBloomlabOption('solo')}
                    className={`w-full p-3.5 sm:p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      bloomlabOption === 'solo'
                        ? 'bg-white border-[#E8772E] ring-2 ring-[#E8772E]/30 shadow-sm'
                        : 'bg-white/60 border-[#1B3022]/10 hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-black text-[#1B3022] flex flex-wrap items-center gap-2">
                        <span>{lang === 'fr' ? "OPTION 1 : BloomLab® Solo" : lang === 'de' ? "OPTION 1: BloomLab® Solo" : "OPTION 1: BloomLab® Solo"}</span>
                        {christmasActive && (
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#F5E6D8] border border-[#D4956A] text-[#4A5D4A] font-black uppercase tracking-wider">
                            {christmasT.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#1B3022]/75">
                        {lang === 'fr'
                          ? "5 accessoires inclus + Accès complet Bibliothèque numérique & 100 recettes inclus"
                          : lang === 'de'
                          ? "5 Zubehörteile inklusive + Voller Zugang zur digitalen Bibliothek & 100 Rezepte inklusive"
                          : "5 accessories included + Full Digital Library & 100 recipes included"}
                      </div>
                      {christmasActive && (
                        <div className="text-[13px] text-[#1B3022] mt-1.5 space-y-0.5 leading-snug">
                          <div>{formatChristmasTemplate(christmasT.lowestPrice30d, lang)} · {formatChristmasTemplate(christmasT.installment3x, lang)}</div>
                          <div className="font-semibold text-[#1B3022]">{christmasT.validity}</div>
                        </div>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      {christmasActive && (
                        <div className="text-xs line-through text-[#1B3022]/60 font-bold">{CHRISTMAS_OFFER.regularPrice} €</div>
                      )}
                      <div className="text-xl font-black text-[#1B3022]">{soloPrice} €</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBloomlabOption('signature')}
                    className={`w-full p-3.5 sm:p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      bloomlabOption === 'signature'
                        ? 'bg-white border-[#E8772E] ring-2 ring-[#E8772E]/30 shadow-sm'
                        : 'bg-white/60 border-[#1B3022]/10 hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-black text-[#1B3022] flex flex-wrap items-center gap-2">
                        <span>{lang === 'fr' ? "OPTION 2 : Pack Signature" : lang === 'de' ? "OPTION 2: Signature-Paket" : "OPTION 2: Signature Pack"}</span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#D4956A] text-[#1E2E25] font-black uppercase tracking-wider">
                          {lang === 'fr' ? "Recommandé • Coffret complet" : lang === 'de' ? "Empfohlen • Komplettpaket" : "Recommended • Full Kit"}
                        </span>
                      </div>
                      <div className="text-xs text-[#1B3022]/75">
                        {lang === 'fr' ? "Le coffret complet + Bibliothèque numérique & 100 recettes incluses" : lang === 'de' ? "Komplettpaket + Digitale Bibliothek & 100 Rezepte inklusive" : "Complete kit + Digital Library & 100 recipes included"}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xl font-black text-[#1B3022]">269 €</div>
                    </div>
                  </button>
                </div>

                <button 
                  type="button"
                  onClick={handleAddSelectedBloomLab}
                  aria-label={
                    bloomlabOption === 'solo' && christmasActive
                      ? formatChristmasTemplate(christmasT.orderCta, lang)
                      : undefined
                  }
                  className="w-full bg-[#E8772E] hover:bg-[#EE8A48] active:bg-[#EE8A48] text-[#1E2E25] rounded-xl font-black tracking-wide transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-orange-900/15 transform hover:-translate-y-0.5 cursor-pointer px-6 py-4 text-sm sm:text-base min-h-[48px]"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>
                    {bloomlabOption === 'signature'
                      ? (lang === 'fr' ? "Commander le Pack Signature — Expédition 24/48h" : lang === 'de' ? "Signature-Paket bestellen — Versand 24/48h" : "Order Signature Pack — Ships 24/48h")
                      : christmasActive
                      ? formatChristmasTemplate(christmasT.orderCta, lang)
                      : (lang === 'fr' ? "Ajouter au panier — Expédition 24/48h" : lang === 'de' ? "In den Warenkorb — Versand 24/48h" : "Add to Cart — Ships 24/48h")}
                  </span>
                </button>
                {bloomlabOption === 'solo' && christmasActive && (
                  <p className="text-center text-xs text-[#1B3022] font-medium">
                    {christmasT.deliveryBeforeChristmas}
                  </p>
                )}
                <p className="text-center text-[11px] text-[#1B3022]/65 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#1B3022]/60" />
                  <span>
                    {lang === 'fr'
                      ? `Rétractation légale 14 j • Essai 30 jours satisfait ou remboursé • Garantie légale de conformité 2 ans • ${getPaymentTrustBadgeText('fr')}`
                      : lang === 'de'
                      ? `14 Tage gesetzl. Widerruf • 30 Tage Test • 2 Jahre gesetzliche Gewährleistung • ${getPaymentTrustBadgeText('de')}`
                      : `14-day legal withdrawal • 30-day trial • 2-Year Legal Conformity Warranty • ${getPaymentTrustBadgeText('en')}`}
                  </span>
                </p>
              </div>
            ) : (
              <>
                {productId === 'pack-signature' && (
                  <div className="mb-3">
                    <AmazonRatingBadge lang={lang} variant="minimal" />
                  </div>
                )}
                <div className="flex items-baseline gap-3 mb-2 flex-wrap">
                  <span className={`${
                    isEditorialCard ? 'text-2xl sm:text-3xl font-bold text-[#0F261E]' : 'text-2xl sm:text-3xl md:text-5xl font-bold text-[#1B3022]'
                  }`}>{sheet.price.toFixed(2).replace('.', ',')} €</span>
                  <span className="text-xs font-bold uppercase tracking-wider bg-[#F5E6D8] text-[#4A5D4A] border border-[#D4956A] px-2.5 py-0.5 rounded-full whitespace-nowrap">
                    {lang === 'fr' ? 'Édition 2026' : lang === 'de' ? 'Edition 2026' : '2026 Edition'}
                  </span>
                </div>
                {isChondrus && sheet.formatInfo && (
                  <p className="text-xs font-medium text-[#1B3022]/75 mb-3">
                    {sheet.formatInfo}
                  </p>
                )}
                
                <button 
                  onClick={() => {
                    onAddToCart({
                      id: productId,
                      name: sheet.name,
                      subtitle: sheet.subtitle,
                      price: productId === 'bloomlab' ? soloPrice : sheet.price,
                      image: sheet.images[0]
                    });
                    if (productId === 'coffret-decouverte-bloomlab' || productId === 'bloomlab') {
                      onNavigate('cart');
                    }
                  }}
                  className={`w-full bg-[#E8772E] hover:bg-[#EE8A48] active:bg-[#EE8A48] text-[#1E2E25] rounded-xl font-bold tracking-wide transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-orange-900/15 transform hover:-translate-y-0.5 cursor-pointer ${
                    isEditorialCard ? 'px-4 py-3 text-sm min-h-[44px]' : 'px-6 py-4 md:py-5 text-base sm:text-lg md:text-xl min-h-[48px]'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" /> {t.add_to_cart}
                </button>
                <p className="text-center text-[11px] text-[#1B3022]/55 mt-2.5 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#1B3022]/50" /> {t.shipping_info}
                </p>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
            {sheet.specs.map((spec: any, i: number) => (
              <div key={i} className="bg-[#FAF8F5] border border-[#1B3022]/5 p-2.5 sm:p-3 rounded-xl flex items-center gap-2.5 group hover:bg-white hover:border-[#1B3022]/10 transition-colors">
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-white border border-[#1B3022]/10 rounded-lg flex items-center justify-center shadow-2xs shrink-0">
                  <spec.icon className="w-3.5 h-3.5 text-[#1B3022]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[9px] uppercase font-bold text-[#1B3022]/45 tracking-wider truncate">{spec.label}</div>
                  <div className="text-xs font-semibold text-[#0F261E] truncate sm:whitespace-normal">{spec.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        {isBloomLab ? (
          <div className="space-y-16">
            {/* Section 1 : Pourquoi la BloomLab® change la donne ? */}
            <section className="space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-black text-[#1B3022] tracking-tight">
                  {lang === 'fr'
                    ? "🧬 Pourquoi la BloomLab® change la donne ?"
                    : lang === 'de'
                    ? "🧬 Warum die BloomLab® den Unterschied macht"
                    : "🧬 Why BloomLab® Changes Everything"}
                </h2>
                <p className="text-base sm:text-lg text-[#1B3022]/80 leading-relaxed">
                  {lang === 'fr'
                    ? "Contrairement aux méthodes traditionnelles qui dénaturent les actifs ou laissent des résidus, la BloomLab® maîtrise les 3 piliers de l'extraction botanique :"
                    : lang === 'de'
                    ? "Im Gegensatz zu herkömmlichen Methoden, die Wirkstoffe zerstören oder Rückstände hinterlassen, beherrscht die BloomLab® die 3 Säulen der botanischen Extraktion:"
                    : "Unlike traditional methods that degrade active compounds or leave residues, BloomLab® masters the 3 pillars of botanical extraction:"}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white border border-[#1B3022]/10 rounded-3xl p-6 shadow-xs space-y-3">
                  <h3 className="text-lg font-bold text-[#1B3022]">
                    {lang === 'fr' ? "🌡️ Thermorégulation guidée (spéc. nominale ±0,5 °C)" : lang === 'de' ? "🌡️ Geführte Thermoregulation (Nennwert ±0,5 °C)" : "🌡️ Guided Thermoregulation (nominal ±0.5°C)"}
                  </h3>
                  <p className="text-sm text-[#1B3022]/80 leading-relaxed">
                    {lang === 'fr'
                      ? "Limite les pics de chaleur : qu'il s'agisse d'une extraction douce à 50 °C (notes volatiles et huiles essentielles) ou d'un cycle jusqu'à 121 °C (résines denses), la consigne reste encadrée (spécification nominale fabricant non certifiée par laboratoire tiers)."
                      : lang === 'de'
                      ? "Begrenzt Hitzespitzen: Ob sanfte Extraktion bei 50 °C oder Zyklus bis 121 °C für dichte Harze – die Zieltemperatur bleibt geregelt (Hersteller-Nennwert ohne externe Laborkalibrierung)."
                      : "Limits heat spikes: whether extracting gently at 50°C or running cycles up to 121°C for dense resins, the setpoint stays regulated (nominal manufacturer rating, not externally lab-certified)."}
                  </p>
                  <div className="pt-1 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                    {lang === 'fr'
                      ? "Repère fabricant : conçue pour protéger les fractions thermosensibles."
                      : lang === 'de'
                      ? "Herstellerangabe: konzipiert zum Schutz hitzeempfindlicher Fraktionen."
                      : "Manufacturer spec: designed to help protect heat-sensitive fractions."}
                  </div>
                </div>

                <div className="bg-white border border-[#1B3022]/10 rounded-3xl p-6 shadow-xs space-y-3">
                  <h3 className="text-lg font-bold text-[#1B3022]">
                    {lang === 'fr' ? "🔄 Agitation Cyclique Douce" : lang === 'de' ? "🔄 Sanfte Zyklische Bewegung" : "🔄 Gentle Cyclic Agitation"}
                  </h3>
                  <p className="text-sm text-[#1B3022]/80 leading-relaxed">
                    {lang === 'fr'
                      ? "Pas de lames broyeuses qui oxydent la plante. Un brassage régulier brise la \"couche limite\" du solvant, maximisant le transfert des principes actifs sans amertume."
                      : lang === 'de'
                      ? "Keine Schneidmesser, die die Pflanze oxidieren. Regelmäßiges Rühren durchbricht die Grenzschicht des Lösungsmittels und maximiert die Wirkstoffausbeute ohne Bitterkeit."
                      : "No shredding blades that oxidize herbs. Steady gentle agitation breaks the solvent boundary layer, maximizing active transfer without bitterness."}
                  </p>
                </div>

                <div className="bg-white border border-[#1B3022]/10 rounded-3xl p-6 shadow-xs space-y-3">
                  <h3 className="text-lg font-bold text-[#1B3022]">
                    {lang === 'fr' ? "🌡️ Cuve Hermétique en Inox 304 Alimentaire" : lang === 'de' ? "🌡️ Hermetischer Behälter aus Edelstahl 304" : "🌡️ Hermetic 304 Food-Grade Steel Tank"}
                  </h3>
                  <p className="text-sm text-[#1B3022]/80 leading-relaxed">
                    {lang === 'fr'
                      ? "Contrairement aux méthodes à l'air libre, notre enceinte close capture et condense les molécules thermolabiles (terpènes, huiles essentielles). Vos actifs ne s'évaporent plus, ils s'infusent."
                      : lang === 'de'
                      ? "Im Gegensatz zu offenen Methoden fängt unser geschlossener Behälter thermolabile Moleküle (Terpene, ätherische Öle) ein und kondensiert sie. Ihre Wirkstoffe verdampfen nicht mehr, sie ziehen ein."
                      : "Unlike open-air methods, our sealed chamber captures and condenses heat-sensitive molecules (terpenes, essential oils). Your actives no longer evaporate—they infuse."}
                  </p>
                </div>
              </div>
            </section>

            {/* Section 2 : Deux exemples de ce que vous pouvez créer dès ce soir */}
            <section className="bg-[#1B3022]/5 border border-[#1B3022]/10 rounded-3xl p-6 sm:p-10 space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-[#1B3022] tracking-tight">
                  {lang === 'fr'
                    ? "🌿 Deux exemples de ce que vous pouvez créer dès ce soir :"
                    : lang === 'de'
                    ? "🌿 Zwei Beispiele, die Sie heute Abend zubereiten können:"
                    : "🌿 Two creations you can make tonight:"}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-[#1B3022]/70">
                  {lang === 'fr'
                    ? "Repère des phases : Phase A = Hydrosoluble (eau & infusions) • Phase B = Liposoluble (huiles végétales & macérats)"
                    : lang === 'de'
                    ? "Phasen-Hinweis: Phase A = Wasserlöslich (Wasser & Aufgüsse) • Phase B = Fettlöslich (Pflanzenöle & Mazerate)"
                    : "Phase guide: Phase A = Water-soluble (water & infusions) • Phase B = Fat-soluble (plant oils & macerates)"}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl p-6 border border-[#1B3022]/10 shadow-xs space-y-3">
                  <h3 className="text-lg font-extrabold text-[#1B3022]">
                    {lang === 'fr' ? "Sérum Capillaire Fortifiant" : lang === 'de' ? "Kräftigendes Haarserum" : "Fortifying Hair Serum"}
                  </h3>
                  <div className="flex flex-wrap gap-2 text-xs font-bold">
                    <span className="px-2.5 py-1 rounded-md bg-[#F5E6D8] text-[#4A5D4A] border border-[#D4956A]/60">
                      {lang === 'fr' ? "Phase : Phase B (Liposoluble)" : lang === 'de' ? "Phase: Phase B (Fettlöslich)" : "Phase: Phase B (Fat-soluble)"}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#1B3022]/5 text-[#1B3022] border border-[#1B3022]/10">
                      {lang === 'fr' ? "Paramètres : 45°C / 2h" : lang === 'de' ? "Parameter: 45°C / 2 Std." : "Parameters: 45°C / 2h"}
                    </span>
                  </div>
                  <p className="text-sm text-[#1B3022]/85 leading-relaxed">
                    {lang === 'fr'
                      ? "Extraction des actifs du romarin et du gingembre dans l'huile de jojoba. Une synergie qui fortifie le cuir chevelu tout en préservant la légèreté de l'huile, sans résidus brûlés."
                      : lang === 'de'
                      ? "Extraktion der Wirkstoffe von Rosmarin und Ingwer in Jojobaöl. Eine Synergie, die die Kopfhaut stärkt und gleichzeitig die Leichtigkeit des Öls ohne verbrannte Rückstände bewahrt."
                      : "Extraction of rosemary and ginger actives in jojoba oil. A synergy that strengthens the scalp while preserving the lightness of the oil, with zero burnt residue."}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-[#1B3022]/10 shadow-xs space-y-3">
                  <h3 className="text-lg font-extrabold text-[#1B3022]">
                    {lang === 'fr' ? "Baume Apaisant au Calendula" : lang === 'de' ? "Beruhigender Calendula-Balsam" : "Soothing Calendula Balm"}
                  </h3>
                  <div className="flex flex-wrap gap-2 text-xs font-bold">
                    <span className="px-2.5 py-1 rounded-md bg-[#F5E6D8] text-[#4A5D4A] border border-[#D4956A]/60">
                      {lang === 'fr' ? "Phase : Phase B (Liposoluble)" : lang === 'de' ? "Phase: Phase B (Fettlöslich)" : "Phase: Phase B (Fat-soluble)"}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#1B3022]/5 text-[#1B3022] border border-[#1B3022]/10">
                      {lang === 'fr' ? "Paramètres : 40°C / 3h" : lang === 'de' ? "Parameter: 40°C / 3 Std." : "Parameters: 40°C / 3h"}
                    </span>
                  </div>
                  <p className="text-sm text-[#1B3022]/85 leading-relaxed">
                    {lang === 'fr'
                      ? "Macérat de fleurs de calendula dans l'huile d'olive. Une extraction douce qui capture tous les principes apaisants et les pigments de la fleur, pour un baume riche et réparateur."
                      : lang === 'de'
                      ? "Mazerat aus Ringelblumenblüten in Olivenöl. Eine sanfte Extraktion, die alle beruhigenden Wirkstoffe und Pigmente der Blüte für einen reichhaltigen, regenerierenden Balsam einfängt."
                      : "Maceration of calendula flowers in olive oil. A gentle extraction that captures all soothing actives and floral pigments for a rich, restorative balm."}
                  </p>
                </div>
              </div>
            </section>

            {/* Section 3 : Choisissez votre niveau d'autonomie */}
            <section className="space-y-6">
              <h2 className="text-2xl sm:text-3xl font-black text-[#1B3022] tracking-tight">
                {lang === 'fr'
                  ? "📦 Choisissez votre niveau d'autonomie"
                  : lang === 'de'
                  ? "📦 Wählen Sie Ihr Autonomie-Level"
                  : "📦 Choose Your Level of Autonomy"}
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                {/* OPTION 1 : BloomLab® Solo */}
                <div className="bg-white border border-[#1B3022]/15 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-black uppercase tracking-widest text-[#4A5D4A] mb-1">
                        {lang === 'fr' ? "OPTION 1" : "OPTION 1"}
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-[#1B3022]">
                        {lang === 'fr'
                          ? "BloomLab® Solo — L'essentiel pour débuter"
                          : lang === 'de'
                          ? "BloomLab® Solo — Das Wesentliche für den Start"
                          : "BloomLab® Solo — Essentials to Begin"}
                      </h3>
                      <p className="text-sm text-[#1B3022]/70 mt-1 italic">
                        {lang === 'fr'
                          ? "Idéal si vous avez déjà vos plantes et solvants."
                          : lang === 'de'
                          ? "Ideal, wenn Sie bereits eigene Pflanzen und Lösungsmittel besitzen."
                          : "Ideal if you already have your own herbs and solvents."}
                      </p>
                    </div>

                    <ul className="space-y-2.5 text-sm text-[#1B3022]/85">
                      <li className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#4A5D4A] shrink-0 mt-0.5" />
                        <span>{lang === 'fr' ? "Extracteur BloomLab® v2 (Cuve Inox 304 + Couvercle hermétique)" : lang === 'de' ? "Extraktor BloomLab® v2 (Edelstahl 304 + hermetischer Deckel)" : "BloomLab® v2 Extractor (304 Steel Tank + Airtight Lid)"}</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#4A5D4A] shrink-0 mt-0.5" />
                        <span>{lang === 'fr' ? "Sac de filtration en maille fine (90 µm)" : lang === 'de' ? "Feinmaschiger Filterbeutel (90 µm)" : "Fine mesh filtration bag (90 µm)"}</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#4A5D4A] shrink-0 mt-0.5" />
                        <span>
                          {lang === 'fr'
                            ? "5 Accessoires Offerts pour bien débuter : 1 flacon pipette 100 ml en verre opaque capuchon en bambou, 1 pot crème 50 g verre opaque couvercle en bambou, 1 distributeur de sérum pour cuir chevelu, 1 sac de filtration 90 microns, 1 gant silicone anti-brûlure"
                            : lang === 'de'
                            ? "5 Gratis-Zubehörteile für den Start: 1 Pipettenflasche 100 ml aus blickdichtem Glas mit Bambusverschluss, 1 Cremetiegel 50 g aus blickdichtem Glas mit Bambusdeckel, 1 Kopfhaut-Serumspender, 1 Filterbeutel 90 Mikron, 1 Hitzeschutz-Silikonhandschuh"
                            : "5 Free Starter Accessories: 1× 100ml opaque glass dropper bottle with bamboo cap, 1× 50g opaque glass cream jar with bamboo lid, 1× scalp serum dispenser, 1× 90-micron filtration bag, 1× heat-resistant silicone glove"}
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#4A5D4A] shrink-0 mt-0.5" />
                        <span>
                          {lang === 'fr'
                            ? "Accès complet à la Bibliothèque numérique et aux 100 recettes inclus avec votre BloomLab®"
                            : lang === 'de'
                            ? "Vollständiger Zugang zur digitalen Bibliothek und zu den 100 Rezepten in Ihrer BloomLab® enthalten"
                            : "Full access to the Digital Library and 100 recipes included with your BloomLab®"}
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#4A5D4A] shrink-0 mt-0.5" />
                        <span>{lang === 'fr' ? "Manuel d'utilisation & Accès au Guide Digital \"100 Recettes Pas-à-Pas\"" : lang === 'de' ? "Bedienungsanleitung & Zugang zum digitalen Rezeptbuch \"100 Schritt-für-Schritt-Rezepte\"" : "User manual & access to the \"100 Step-by-Step Recipes\" Digital Guide"}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#1B3022]/10 space-y-4">
                    <div className="space-y-1">
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <span className="text-xs font-black uppercase tracking-wider text-[#4A5D4A]">
                          {lang === 'fr' ? "Tarif net accessoires & bibliothèque inclus :" : lang === 'de' ? "Komplettpreis inkl. Zubehör & Bibliothek:" : "Net price with accessories & library included:"}
                        </span>
                        <span className="text-3xl font-black text-[#1B3022]">{soloPrice} €</span>
                        {christmasActive && (
                          <>
                            <span className="text-lg line-through text-[#1B3022]/60 font-bold">{CHRISTMAS_OFFER.regularPrice} €</span>
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#F5E6D8] border border-[#D4956A] text-[#4A5D4A] font-black uppercase tracking-wider">
                              {christmasT.badge}
                            </span>
                          </>
                        )}
                      </div>
                      {christmasActive && (
                        <div className="text-[13px] text-[#1B3022] space-y-0.5 leading-snug">
                          <p>{formatChristmasTemplate(christmasT.lowestPrice30d, lang)} · {formatChristmasTemplate(christmasT.installment3x, lang)}</p>
                          <p className="font-semibold text-[#1B3022]">{christmasT.validity}</p>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart({
                          id: 'bloomlab',
                          name: sheet.name,
                          subtitle: sheet.subtitle,
                          price: soloPrice,
                          image: sheet.images[0]
                        });
                        onNavigate('cart');
                      }}
                      aria-label={
                        christmasActive
                          ? formatChristmasTemplate(christmasT.orderCta, lang)
                          : undefined
                      }
                      className="w-full py-3.5 px-5 bg-[#1B3022] hover:bg-[#132218] text-white rounded-xl font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                    >
                      <span>
                        {christmasActive
                          ? formatChristmasTemplate(christmasT.orderCta, lang)
                          : (lang === 'fr' ? "👉 Ajouter au panier — Expédition 24/48h" : lang === 'de' ? "👉 In den Warenkorb — Versand 24/48h" : "👉 Add to Cart — Ships 24/48h")}
                      </span>
                    </button>
                    {christmasActive && (
                      <p className="text-xs text-[#1B3022]/75 text-center">
                        {christmasT.deliveryBeforeChristmas}
                      </p>
                    )}
                  </div>
                </div>

                {/* OPTION 2 : Pack Signature */}
                <div className="bg-[#1B3022] text-white border-2 border-[#E8772E] rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between space-y-6 relative">
                  <div className="space-y-4">
                    <div>
                      <div className="inline-block px-3 py-1 rounded-full bg-[#D4956A] text-[#1E2E25] text-xs font-black uppercase tracking-widest mb-2">
                        {lang === 'fr' ? "OPTION 2 • RECOMMANDÉ" : lang === 'de' ? "OPTION 2 • EMPFOHLEN" : "OPTION 2 • RECOMMENDED"}
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-white !text-white">
                        {lang === 'fr'
                          ? "Pack Signature — Le protocole complet"
                          : lang === 'de'
                          ? "Signature-Paket — Das Komplettprotokoll"
                          : "Signature Pack — Complete Protocol"}
                      </h3>
                      <p className="text-sm text-white !text-white mt-1">
                        {lang === 'fr'
                          ? "Démarrez avec le coffret complet, le Duo Argiles et la Bibliothèque numérique incluse."
                          : lang === 'de'
                          ? "Starten Sie mit dem Komplettpaket, dem Tonerde-Duo und inklusive digitaler Bibliothek."
                          : "Start with the complete kit, Clay Duo, and Digital Library included."}
                      </p>
                    </div>

                    <ul className="space-y-2.5 text-sm text-white !text-white">
                      <li className="flex items-start gap-2.5 text-white !text-white">
                        <Check className="w-4 h-4 text-[#E8772E] shrink-0 mt-0.5" />
                        <span className="text-white !text-white">{lang === 'fr' ? "Tout le contenu de l'offre Solo" : lang === 'de' ? "Der gesamte Inhalt des Solo-Angebots" : "Everything included in the Solo offer"}</span>
                      </li>
                      <li className="flex items-start gap-2.5 text-white !text-white">
                        <Check className="w-4 h-4 text-[#E8772E] shrink-0 mt-0.5" />
                        <span className="text-white !text-white">{lang === 'fr' ? "+ Kit Apothicaire de Démarrage (Plantes bio sélectionnées pour 5 protocoles phares)" : lang === 'de' ? "+ Apotheker-Starter-Set (Bio-Pflanzen für 5 Hauptprotokolle)" : "+ Apothecary Starter Kit (Organic herbs selected for 5 signature protocols)"}</span>
                      </li>
                      <li className="flex items-start gap-2.5 text-white !text-white">
                        <Check className="w-4 h-4 text-[#E8772E] shrink-0 mt-0.5" />
                        <span className="text-white !text-white">{lang === 'fr' ? "+ Duo Argiles Bloom (Zéolithe & Bentonite micronisées 6 µm)" : lang === 'de' ? "+ Bloom Tonerde-Duo (Zeolith & Bentonit 6 µm)" : "+ Bloom Clay Duo (Micronized Zeolite & Bentonite 6 µm)"}</span>
                      </li>
                      <li className="flex items-start gap-2.5 text-white !text-white">
                        <Check className="w-4 h-4 text-[#E8772E] shrink-0 mt-0.5" />
                        <span className="text-white !text-white">{lang === 'fr' ? "+ Accès complet à la Bibliothèque numérique et aux 100 recettes inclus avec votre BloomLab®" : lang === 'de' ? "+ Vollständiger Zugang zur digitalen Bibliothek & 100 Rezepten inklusive" : "+ Full access to the Digital Library and 100 recipes included with your BloomLab®"}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-white/15 space-y-4">
                    <div className="flex items-baseline gap-3 flex-wrap">
                      <span className="text-xs font-black uppercase tracking-wider text-[#E8772E]">
                        {lang === 'fr' ? "Coffret complet :" : lang === 'de' ? "Komplettpaket:" : "Complete pack:"}
                      </span>
                      <span className="text-3xl font-black text-white">269 €</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddToCart({
                        id: 'pack-signature',
                        name: packSignatureSheet?.name || 'Pack Signature — BloomLab®',
                        subtitle: packSignatureSheet?.subtitle || sheet.subtitle,
                        price: 269.00,
                        image: packSignatureSheet?.images?.[0] || sheet.images[0]
                      })}
                      className="w-full py-3.5 px-5 bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] rounded-xl font-black text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                    >
                      <span>👉 {lang === 'fr' ? "Commander le Pack Signature — Expédition 24/48h" : lang === 'de' ? "Signature-Paket bestellen — Versand 24/48h" : "Order Signature Pack — Ships 24/48h"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 4 : Votre sérénité est notre priorité */}
            <section className="bg-[#FAF8F5] border border-[#1B3022]/10 rounded-3xl p-6 sm:p-10 space-y-6">
              <h2 className="text-2xl sm:text-3xl font-black text-[#1B3022] tracking-tight">
                {lang === 'fr'
                  ? "🛡️ Votre sérénité est notre priorité"
                  : lang === 'de'
                  ? "🛡️ Ihre Sicherheit steht an erster Stelle"
                  : "🛡️ Your Peace of Mind Comes First"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl p-5 border border-[#1B3022]/10 space-y-1">
                  <div className="font-bold text-[#1B3022]">
                    {lang === 'fr' ? "🚚 Expédition Prioritaire" : lang === 'de' ? "🚚 Prioritätsversand" : "🚚 Priority Shipping"}
                  </div>
                  <p className="text-sm text-[#1B3022]/75">
                    {lang === 'fr' ? "Sous 24/48h depuis notre entrepôt." : lang === 'de' ? "Innerhalb von 24/48h aus unserem Lager." : "Within 24/48h from our warehouse."}
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-[#1B3022]/10 space-y-1">
                  <div className="font-bold text-[#1B3022]">
                    {lang === 'fr' ? "🔄 Rétractation & Essai" : lang === 'de' ? "🔄 Widerruf & Testphase" : "🔄 Withdrawal & Trial"}
                  </div>
                  <p className="text-sm text-[#1B3022]/75">
                    {lang === 'fr'
                      ? "Droit légal de rétractation de 14 jours + fenêtre d'essai commerciale de 30 jours selon les conditions de la page Livraison & Retours."
                      : lang === 'de'
                      ? "14 Tage gesetzliches Widerrufsrecht + 30 Tage kommerzielles Rückgabefenster gemäß unserer Versand- & Rückgabeseite."
                      : "14-day statutory EU withdrawal right + 30-day commercial return window per our Shipping & Returns policy."}
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-[#1B3022]/10 space-y-1">
                  <div className="font-bold text-[#1B3022]">
                    {lang === 'fr' ? "⚡ Garantie Légale" : lang === 'de' ? "⚡ Gesetzliche Gewährleistung" : "⚡ Legal Warranty"}
                  </div>
                  <p className="text-sm text-[#1B3022]/75">
                    {lang === 'fr'
                      ? "Garantie légale de conformité 2 ans sur l'électronique et la cuve."
                      : lang === 'de'
                      ? "2 Jahre gesetzliche Gewährleistung auf Elektronik und Behälter."
                      : "2-Year Legal Conformity Warranty on electronics and tank."}
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-[#1B3022]/10 space-y-1">
                  <div className="font-bold text-[#1B3022]">
                    {lang === 'fr' ? "💳 Paiement Sécurisé" : lang === 'de' ? "💳 Sichere Zahlung" : "💳 Secure Payment"}
                  </div>
                  <p className="text-sm text-[#1B3022]/75">
                    {getPaymentTrustBadgeText(lang)}
                  </p>
                </div>
              </div>
            </section>
          </div>
        ) : (
          <div dangerouslySetInnerHTML={{ __html: sheet.fullDescription }} />
        )}

        {/* SEO Linking: Guides & Recettes associés */}
        <div className="mt-16 pt-10 border-t border-[#1B3022]/10">
          <h3 className="text-xl font-bold text-[#1B3022] mb-6">
            {lang === 'fr' ? 'Guides d’extraction & Protocoles associés' : lang === 'de' ? 'Verwandte Extraktions-Leitfäden & Protokolle' : 'Related Extraction Guides & Protocols'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <a 
              href="/extraction-botanique/"
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault();
                  onNavigate('pillar-extraction');
                }
              }}
              className="p-4 rounded-2xl bg-[#F9F9F7] border border-[#1B3022]/5 hover:border-[#C8AB8A]/30 transition-all group flex flex-col justify-between"
            >
              <div className="text-[10px] uppercase font-bold text-[#C8AB8A] mb-1">
                {lang === 'fr' ? 'Guide Pratique' : lang === 'de' ? 'Praxisleitfaden' : 'Practical Guide'}
              </div>
              <div className="text-sm font-bold text-[#1B3022] group-hover:text-[#C8AB8A] transition-colors mb-2">
                {lang === 'fr' ? "L'Art de l'Extraction Botanique de Précision" : lang === 'de' ? "Die Kunst der botanischen Präzisionsextraktion" : "Botanical Precision Extraction"}
              </div>
              <span className="text-xs text-[#1B3022]/50">
                {lang === 'fr' ? 'Consulter le dossier' : lang === 'de' ? 'Dossier lesen' : 'Read the guide'} &rarr;
              </span>
            </a>

            <a 
              href={isChondrus ? "/gastronomie-botanique/" : "/recettes/"}
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault();
                  onNavigate(isChondrus ? 'culinaire' : 'recettes');
                }
              }}
              className="p-4 rounded-2xl bg-[#F9F9F7] border border-[#1B3022]/5 hover:border-[#C8AB8A]/30 transition-all group flex flex-col justify-between"
            >
              <div className="text-[10px] uppercase font-bold text-[#C8AB8A] mb-1">
                {isChondrus
                  ? (lang === 'fr' ? 'Gastronomie' : lang === 'de' ? 'Kulinarik' : 'Gastronomy')
                  : (lang === 'fr' ? 'Protocoles' : lang === 'de' ? 'Protokolle' : 'Protocols')}
              </div>
              <div className="text-sm font-bold text-[#1B3022] group-hover:text-[#C8AB8A] transition-colors mb-2">
                {isChondrus
                  ? (lang === 'fr' ? 'Cuisine botanique' : lang === 'de' ? 'Botanische Küche' : 'Botanical Cuisine')
                  : (lang === 'fr' ? "Recettes & Formules d'Herboristerie" : lang === 'de' ? "Kräuterrezepte & Rezepturen" : "Herbal Recipes & Formulas")}
              </div>
              <span className="text-xs text-[#1B3022]/50">
                {isChondrus
                  ? (lang === 'fr' ? 'Découvrir la cuisine botanique' : lang === 'de' ? 'Entdecken' : 'Explore')
                  : (lang === 'fr' ? 'Explorer les recettes' : lang === 'de' ? 'Rezepte entdecken' : 'Explore recipes')} &rarr;
              </span>
            </a>

            <a 
              href="/bloomlab/"
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault();
                  onNavigate('machine');
                }
              }}
              className="p-4 rounded-2xl bg-[#F9F9F7] border border-[#1B3022]/5 hover:border-[#C8AB8A]/30 transition-all group flex flex-col justify-between"
            >
              <div className="text-[10px] uppercase font-bold text-[#C8AB8A] mb-1">
                {lang === 'fr' ? 'Technologie' : lang === 'de' ? 'Technologie' : 'Technology'}
              </div>
              <div className="text-sm font-bold text-[#1B3022] group-hover:text-[#C8AB8A] transition-colors mb-2">
                {lang === 'fr' ? "Principe de l'Infusion Séquentielle A/B" : lang === 'de' ? "Prinzip des sequenziellen A/B-Aufgusses" : "Sequential A/B Infusion"}
              </div>
              <span className="text-xs text-[#1B3022]/50">
                {lang === 'fr' ? 'Découvrir la méthode' : lang === 'de' ? 'Methode entdecken' : 'Discover the method'} &rarr;
              </span>
            </a>
          </div>
        </div>
      </div>
      
      <footer className="mt-20 border-t border-[#1B3022]/10 pt-10 text-center">
        <div className="flex flex-wrap justify-center gap-6 mb-8 text-xs font-bold uppercase tracking-widest text-[#1B3022]/40">
          <a 
            href="/mentions-legales/"
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault();
                onNavigate('legal', undefined, 'mentions');
              }
            }}
            className="hover:text-botanik-orange transition-colors"
          >
            {lang === 'fr' ? 'Mentions Légales' : lang === 'de' ? 'Impressum' : 'Legal Notice'}
          </a>
          <a 
            href="/conditions-generales-de-vente/"
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault();
                onNavigate('legal', undefined, 'cgv');
              }
            }}
            className="hover:text-botanik-orange transition-colors"
          >
            {lang === 'fr' ? 'CGV' : lang === 'de' ? 'AGB' : 'Terms of Sale'}
          </a>
          <a 
            href="/termes-et-conditions/"
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault();
                onNavigate('legal', undefined, 'cgu');
              }
            }}
            className="hover:text-botanik-orange transition-colors"
          >
            {lang === 'fr' ? 'CGU' : lang === 'de' ? 'Nutzungsbedingungen' : 'Terms of Use'}
          </a>
        </div>
        <p className="text-sm text-[#1B3022]/40 italic max-w-2xl mx-auto">
          {isChondrus
            ? (lang === 'fr'
                ? "Chondrus est une denrée alimentaire. Elle n'est pas un médicament et n'est pas destinée à diagnostiquer, traiter ou prévenir une maladie."
                : lang === 'de'
                ? "Chondrus ist ein Lebensmittel und kein Arzneimittel zur Diagnose, Behandlung oder Vorbeugung von Krankheiten."
                : "Chondrus is a food product. It is not a medicine and is not intended to diagnose, treat, or prevent any disease.")
            : `${sheet.name} ${t.disclaimer}`}
        </p>
      </footer>

      {/* Zoom Modal */}
      {isZoomed && (
        <div 
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300 cursor-zoom-out"
          onClick={() => setIsZoomed(false)}
        >
          <button 
            className="absolute top-6 right-6 p-3 bg-[#0F261E] hover:bg-[#16382C] rounded-full text-white transition-colors border border-white/20"
            onClick={() => setIsZoomed(false)}
          >
            <X className="w-8 h-8" />
          </button>
          <img 
            src={gallery[activeImage].src} 
            alt={gallery[activeImage].alt} 
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className={`max-w-full max-h-full object-contain ${isEditorialCard ? 'max-w-[420px] max-h-[420px] bg-white p-6 rounded-3xl shadow-2xl' : ''} animate-in zoom-in-95 duration-300`}
          />
        </div>
      )}
    </article>
  </>
);
}