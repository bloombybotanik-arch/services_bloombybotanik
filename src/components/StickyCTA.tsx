import React, { useState, useEffect } from 'react';
import { ShoppingBag, ArrowRight, Zap, Sparkles } from 'lucide-react';
import { getBloomLabSoloPrice } from '../config/christmasOffer';
import { getBloomLabSoloLink, openStripePaymentLink } from '../config/paymentLinks';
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
    openStripePaymentLink(getBloomLabSoloLink());
  };

  if (!isVisible || isInsideOffers) {
    return null;
  }

  const soloPrice = getBloomLabSoloPrice();
  const text = {
    desktopTitle: "BloomLab® v2",
    desktopPrice: isFR ? `Dès ${soloPrice}€ • En stock 24/48h` : isDE ? `Ab ${soloPrice}€ • Auf Lager 24/48h` : `From €${soloPrice} • In Stock 24/48h`,
    cta: isFR ? "Acheter" : isDE ? "Kaufen" : "Order Now",
    mobileTitle: "BloomLab®",
    mobileStarting: isFR ? `Dès ${soloPrice}€` : isDE ? `Ab ${soloPrice}€` : `From €${soloPrice}`,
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
          aria-label={isFR ? "Accéder aux offres BloomLab" : isDE ? "Zu den BloomLab-Angeboten" : "View BloomLab offers"}
        >
          <div className={styles.pillIconWrapper}>
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div className={styles.pillTextGroup}>
            <span className={styles.pillTitle}>{text.desktopTitle}</span>
            <span className={styles.pillMeta}>{text.desktopPrice}</span>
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
            <span className={styles.mobileStock}>{text.stock}</span>
          </div>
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
