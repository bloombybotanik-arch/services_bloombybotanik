import React from 'react';
import { X, Check, ShoppingBag, Lock } from 'lucide-react';
import { PaymentBadges } from './PaymentBadges';
import { AmazonRatingBadge } from './AmazonSocialProof';
import { getPaymentTrustBadgeText } from '../config/paymentLinks';
import { formatPrice } from '../lib/formatPrice';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
  cartItem?: {
    title: string;
    price: number;
    id?: string;
    image?: string;
  };
  lang?: string;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onCheckout,
  cartItem = {
    id: 'kit-demarrage',
    title: "Kit Démarrage Autonomie Botanique — BloomLab® + 1 Kit Plantes",
    price: 269,
    image: '/img/produit/bloomlab-face-1200x1200.jpg',
  },
  lang = 'fr',
}) => {
  const isFR = lang === 'fr';
  const isDE = lang === 'de';

  if (!isOpen) return null;

  const handleDrawerCheckout = () => {
    onClose();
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

          <div className="bg-[#FAF7F2] p-4 rounded-3xl border border-[#E7DFD3] flex justify-between items-center gap-3">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white border border-[#1B3022]/10 p-0 sm:p-1 shrink-0">
              <img
                src={cartItem.image || '/img/produit/bloomlab-face-1200x1200.jpg'}
                alt={cartItem.title}
                width={128}
                height={128}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover rounded-2xl sm:rounded-xl"
              />
            </div>
            <div className="space-y-1 flex-1 min-w-0">
              <div className="font-bold text-sm text-[#0F261E]">{cartItem.title}</div>
              <div className="text-xs text-slate-500">
                {isFR ? "Extracteur de Précision BloomLab®" : isDE ? "BloomLab® Präzisionsextraktor" : "BloomLab® Precision Extractor"}
              </div>
            </div>
            <div className="font-black text-xl text-[#C8AB8A] shrink-0">{formatPrice(cartItem.price, lang)}</div>
          </div>

          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-xs text-emerald-800 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>
                {isFR
                  ? "Expédition prioritaire sous 24/48h dès 7,90 €"
                  : isDE
                  ? "Bevorzugter Versand in 24/48 Std. ab 7,90 €"
                  : "Priority 24/48h dispatch from €7.90"}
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
          <div className="space-y-2 text-sm text-[#0F261E]/80 pb-2">
            <div className="flex justify-between items-center text-xs text-slate-500">
              <span>{isFR ? "Livraison" : isDE ? "Versand" : "Shipping"}</span>
              <span className="font-semibold text-[#0F261E]">
                {isFR
                  ? "À partir de 7,90 € (choix au paiement)"
                  : isDE
                  ? "Ab 7,90 € (Auswahl bei der Zahlung)"
                  : "From €7.90 (chosen at checkout)"}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-1 border-t border-slate-100">
              <span className="font-bold text-base text-[#0F261E]">
                {isFR
                  ? "Total hors livraison"
                  : isDE
                  ? "Gesamt ohne Versand"
                  : "Total excl. shipping"}
              </span>
              <span className="font-black text-2xl text-[#C8AB8A]">
                {formatPrice(cartItem.price, lang)}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 text-right">
              {isFR || isDE
                ? "Mondial Relay 7,90 € · Colissimo 12,90 € · Express 21,90 €"
                : "Mondial Relay €7.90 · Colissimo €12.90 · Express €21.90"}
            </p>
          </div>

          <button 
            type="button"
            onClick={handleDrawerCheckout} 
            className="w-full bg-[#F29B56] hover:bg-[#F6B077] active:bg-[#F6B077] text-[#1E2E25] py-4 sm:py-5 rounded-full font-black text-base sm:text-lg transition-all cursor-pointer shadow-lg shadow-orange-900/15 flex items-center justify-center gap-3"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>{isFR ? "Commander maintenant" : isDE ? "Jetzt bestellen" : "Proceed to Checkout"}</span>
          </button>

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
