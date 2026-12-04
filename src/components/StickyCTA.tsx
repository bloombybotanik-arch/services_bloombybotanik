import React, { useState, useEffect } from 'react';
import { formatPrice } from '../lib/formatPrice';
import { ShoppingBag } from 'lucide-react';
import {
  CHRISTMAS_OFFER,
  formatChristmasTemplate,
  getBloomLabSoloPrice,
  isChristmasOfferActive,
} from '../config/christmasOffer';
import { translations } from '../translations';
import styles from './StickyCTA.module.css';

interface StickyCTAProps {
  targetSectionId?: string;
  onAction?: () => void;
  lang?: string;
}

export const StickyCTA: React.FC<StickyCTAProps> = ({
  targetSectionId = 'offres',
  onAction,
  lang = 'fr',
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isInsideOffers, setIsInsideOffers] = useState(false);

  const isDE = lang === 'de';
  const isFR = lang === 'fr';
  const resolvedLang: 'fr' | 'en' | 'de' = isDE ? 'de' : isFR ? 'fr' : 'en';

  useEffect(() => {
    const scrollContainer = document.getElementById('main-scroll-container');
    const handleScroll = () => {
      const scrollY = scrollContainer ? scrollContainer.scrollTop : window.scrollY;
      setIsVisible(scrollY > 380);

      // Check if user is already inside the offers section
      const offersEl = document.getElementById(targetSectionId);
      if (offersEl) {
        const rect = offersEl.getBoundingClientRect();
        const isInView = rect.top <= window.innerHeight * 0.4 && rect.bottom >= window.innerHeight * 0.2;
        setIsInsideOffers(isInView);
      }
    };

    const target: EventTarget = scrollContainer || window;
    target.addEventListener('scroll', handleScroll, { passive: true } as AddEventListenerOptions);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      target.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [targetSectionId]);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onAction) {
      onAction();
      return;
    }
    try {
      const existing = JSON.parse(localStorage.getItem('bloom-cart') || '[]');
      const items = Array.isArray(existing) ? existing : [];
      const idx = items.findIndex((item: any) => item?.id === 'bloomlab');
      const soloUnit = getBloomLabSoloPrice();
      if (idx >= 0) {
        items[idx] = {
          ...items[idx],
          price: soloUnit,
          quantity: Math.min(10, (Number(items[idx].quantity) || 1) + 1),
        };
      } else {
        items.push({
          id: 'bloomlab',
          name: 'BloomLab® — Extracteur Botanique de Précision',
          subtitle: 'Extraction Totum & Thermorégulation',
          price: soloUnit,
          image: '/img/produit/bloomlab-face-1200x1200.jpg',
          quantity: 1,
        });
      }
      localStorage.setItem('bloom-cart', JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
    window.location.assign('/panier/');
  };

  if (!isVisible || isInsideOffers) {
    return null;
  }

  const soloPrice = getBloomLabSoloPrice();
  const christmasActive = isChristmasOfferActive();
  const christmasT = translations[resolvedLang].christmasOffer;
  const omnibusLine = christmasActive
    ? formatChristmasTemplate(christmasT.lowestPrice30d, resolvedLang)
    : '';

  const text = {
    desktopTitle: "BloomLab®",
    desktopPrice: isFR
      ? `${formatPrice(soloPrice)} • En stock 24/48h`
      : isDE
      ? `${formatPrice(soloPrice, "de")} • Auf Lager 24/48h`
      : `${formatPrice(soloPrice, "en")} • In Stock 24/48h`,
    cta: isFR ? "Commander" : isDE ? "Bestellen" : "Order Now",
    mobileTitle: "BloomLab®",
    mobileStarting: formatPrice(soloPrice, isFR ? "fr" : isDE ? "de" : "en"),
    stock: isFR ? "• Expédition 24/48h" : isDE ? "• Versand 24/48h" : "• 24/48h Shipping"
  };

  return (
    <>
      {/* Desktop Floating Pill */}
      <div className={styles.desktopFloating}>
        <button
          type="button"
          onClick={handleClick}
          className={styles.desktopPill}
          aria-label={isFR ? "Commander BloomLab" : isDE ? "BloomLab bestellen" : "Order BloomLab"}
        >
          <div className={styles.pillIconWrapper}>
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div className={styles.pillTextGroup}>
            <span className={styles.pillTitle}>{text.desktopTitle}</span>
            <span className={styles.pillMeta}>
              {text.desktopPrice}
              {christmasActive && ` · ex ${formatPrice(CHRISTMAS_OFFER.regularPrice, isFR ? "fr" : isDE ? "de" : "en")}`}
            </span>
            {christmasActive && (
              <span className="text-[13px] text-[#FAF7F2] font-normal">
                {omnibusLine}
              </span>
            )}
          </div>
          <span className={styles.pillActionBtn}>
            {text.cta}
          </span>
        </button>
      </div>

      {/* Mobile Fixed Bottom Bar */}
      <div className={styles.mobileStickyBar}>
        <div className={styles.mobileInfo}>
          <span className={styles.mobileTitle}>{text.mobileTitle}</span>
          <div className={styles.mobilePricing}>
            <span className={styles.mobilePrice}>{text.mobileStarting}</span>
            {christmasActive && (
              <span className="text-[13px] line-through text-white/75">
                {formatPrice(CHRISTMAS_OFFER.regularPrice, isFR ? "fr" : isDE ? "de" : "en")}
              </span>
            )}
            <span className={styles.mobileStock}>{text.stock}</span>
          </div>
          {christmasActive && (
            <span className="text-[13px] text-[#FAF7F2] leading-tight">
              {omnibusLine}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleClick}
          className={styles.mobileButton}
          aria-label={isFR ? "Commander BloomLab" : isDE ? "BloomLab bestellen" : "Order BloomLab"}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{isFR ? "Je commande" : text.cta}</span>
        </button>
      </div>
    </>
  );
};

export default StickyCTA;
