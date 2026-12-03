import React from 'react';
import { X, Check, ShoppingBag, Lock } from 'lucide-react';
import { PaymentBadges } from './PaymentBadges';
import { AmazonRatingBadge } from './AmazonSocialProof';
import { isBloomLabSoloItemId } from '../config/christmasOffer';
import {
  COFFRET_DECOUVERTE_LINK,
  buildOrderMailtoHref,
  getBloomLabSoloLink,
  getCartFallbackMessage,
  getEmailOrderButtonLabel,
  getPaymentTrustBadgeText,
  isCoffretDecouverteItemId,
  openStripePaymentLink,
} from '../config/paymentLinks';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
  cartItem?: {
    title: string;
    price: number;
    id?: string;
  };
  lang?: string;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onCheckout,
  cartItem = {
    title: "Kit Démarrage Autonomie Botanique — BloomLab® + 1 Kit Plantes",
    price: 269,
  },
  lang = 'fr',
}) => {
  const isFR = lang === 'fr';
  const isDE = lang === 'de';

  if (!isOpen) return null;

  const directStripeLink = isBloomLabSoloItemId(cartItem?.id)
    ? getBloomLabSoloLink()
    : isCoffretDecouverteItemId(cartItem?.id)
    ? COFFRET_DECOUVERTE_LINK
    : null;

  const handleDrawerCheckout = () => {
    if (directStripeLink) {
      openStripePaymentLink(directStripeLink);
      return;
    }
    onCheckout();
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end animate-in fade-in duration-200">
      {/* Backdrop */}
      <div 
        onClick={onClose} 
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity cursor-pointer" 
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-white h-full p-8 shadow-2xl flex flex-col justify-between z-10 overflow-y-auto">
        <div className="space-y-6">
          <div className="flex justify-between items-center border-b pb-4">
            <h3 className="text-xl font-black uppercase tracking-tight text-[#0F261E]">
              {isFR ? "Mon Panier" : isDE ? "Mein Warenkorb" : "My Cart"}
            </h3>
            <button 
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-800 transition-colors cursor-pointer rounded-full hover:bg-slate-100"
              aria-label={isFR ? "Fermer le panier" : isDE ? "Warenkorb schließen" : "Close cart"}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="bg-[#FAF7F2] p-6 rounded-3xl border border-[#E7DFD3] flex justify-between items-center">
            <div className="space-y-1 pr-4">
              <div className="font-bold text-sm text-[#0F261E]">{cartItem.title}</div>
              <div className="text-xs text-slate-500">
                {isFR ? "Extracteur de Précision BloomLab®" : isDE ? "BloomLab® Präzisionsextraktor" : "BloomLab® Precision Extractor"}
              </div>
            </div>
            <div className="font-black text-2xl text-[#C8AB8A] shrink-0">{cartItem.price}€</div>
          </div>

          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-xs text-emerald-800 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>
                {isFR
                  ? "Expédition prioritaire sous 24/48h incluse"
                  : isDE
                  ? "Bevorzugter Versand innerhalb von 24/48h inklusive"
                  : "Priority 24/48h shipping included"}
              </span>
            </div>
            <div className="text-emerald-700/80">
              {isFR 
                ? "Garantie légale de conformité 2 ans & Essai satisfait ou remboursé 30 jours." 
                : isDE
                ? "2 Jahre gesetzliche Gewährleistung & 30 Tage Zufriedenheits-Test."
                : "2-year legal conformity warranty & 30-day satisfaction trial."}
            </div>
          </div>

          <div className="flex justify-center pt-1">
            <AmazonRatingBadge lang={isDE ? 'de' : isFR ? 'fr' : 'en'} variant="reassurance" />
          </div>
        </div>

        <div className="space-y-4 pt-6 border-t border-slate-100">
          {directStripeLink ? (
            <button 
              type="button"
              onClick={handleDrawerCheckout} 
              className="w-full bg-[#D97706] hover:bg-[#B45309] active:bg-[#B45309] text-white py-4 sm:py-5 rounded-full font-black text-base sm:text-lg transition-all cursor-pointer shadow-lg shadow-orange-900/20 flex items-center justify-center gap-3"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>{isFR ? "Commander maintenant" : isDE ? "Jetzt bestellen" : "Proceed to Checkout"}</span>
            </button>
          ) : (
            <>
              <a
                href={buildOrderMailtoHref([{ title: cartItem.title, quantity: 1 }])}
                className="w-full bg-[#D97706] hover:bg-[#B45309] active:bg-[#B45309] text-white py-4 sm:py-5 px-4 rounded-full font-black text-base sm:text-lg transition-all cursor-pointer shadow-lg shadow-orange-900/20 flex items-center justify-center gap-3 text-center"
              >
                <ShoppingBag className="w-5 h-5 shrink-0" />
                <span>{getEmailOrderButtonLabel(lang)}</span>
              </a>
              <div role="status" className="p-4 rounded-2xl bg-[#FFF8EB] border border-[#C8AB8A] text-xs text-[#0F261E] leading-relaxed">
                <p>{getCartFallbackMessage(lang)}</p>
                <a href="mailto:contact@bloombybotanik.com" className="inline-block mt-1.5 font-bold underline text-[#0F261E]">
                  contact@bloombybotanik.com
                </a>
              </div>
            </>
          )}

          <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#0F261E]/75 text-center">
            <Lock className="w-3.5 h-3.5 text-[#0F261E] shrink-0" />
            <span>{getPaymentTrustBadgeText(lang)}</span>
          </div>
          <div className="flex justify-center">
            <PaymentBadges />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartDrawer;
