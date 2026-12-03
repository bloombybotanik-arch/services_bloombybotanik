import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, Truck, CreditCard, ArrowLeft } from 'lucide-react';
import { PaymentBadges } from './PaymentBadges';
import {
  getCartFallbackMessage,
  getPaymentTrustBadgeText,
  getSingleStripePaymentLinkForCart,
  openStripePaymentLink,
} from '../config/paymentLinks';
import styles from './CheckoutOptimized.module.css';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  selectedKitOption?: string;
}

interface CheckoutOptimizedProps {
  cart: CartItem[];
  total: number;
  user?: any;
  onSuccess: (orderData: any) => void;
  onCancel: () => void;
  lang?: string;
}

export const CheckoutOptimized: React.FC<CheckoutOptimizedProps> = ({
  cart,
  total,
  user,
  onSuccess,
  onCancel,
  lang = 'fr',
}) => {
  const isDE = lang === 'de';
  const isFR = lang === 'fr';
  const tr = (fr: string, en: string, de: string) => (isFR ? fr : isDE ? de : en);

  const [formData, setFormData] = useState(() => {
    try {
      const saved = localStorage.getItem('bloom_checkout_info');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      email: user?.email || '',
      firstName: '',
      lastName: '',
      address: '',
      city: '',
      postalCode: '',
      phone: '',
      country: isDE ? 'Deutschland' : isFR ? 'France' : 'United Kingdom',
    };
  });

  const [shippingMethod, setShippingMethod] = useState<'colissimo' | 'express'>('colissimo');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isProcessing] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('bloom_checkout_info', JSON.stringify(formData));
    } catch {}
  }, [formData]);

  const shippingPrice = shippingMethod === 'express' ? 12.9 : total >= 200 ? 0 : 7.9;
  const rawSubtotal = cart.reduce((acc, item) => acc + item.price * (item.quantity || 1), 0);
  const finalTotal = Math.max(0, rawSubtotal + shippingPrice);

  const handleInputChange = (field: string, value: string) => {
    if (validationError) setValidationError(null);
    setFormData((prev: any) => ({ ...prev, [field]: value }));
  };

  const directStripeLink = getSingleStripePaymentLinkForCart(cart);

  const handleCompleteOrder = () => {
    if (directStripeLink) {
      openStripePaymentLink(directStripeLink);
      return;
    }
    setValidationError(getCartFallbackMessage(lang));
  };

  return (
    <div className={styles.checkoutContainer}>
      <div className={styles.checkoutLayout}>
        
        {/* Left Column: Checkout Form */}
        <div className={styles.mainColumn}>
          
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#0F261E] mb-2 cursor-pointer w-fit"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tr("Retourner à la boutique", "Back to store", "Zurück zum Shop")}</span>
          </button>

          {/* Express Checkout Options */}
          {directStripeLink && (
            <div className={styles.expressSection}>
              <div className={styles.expressTitle}>
                {tr("Paiement Express en 1 Clic", "Express 1-Click Checkout", "1-Klick-Expresszahlung")}
              </div>
              <div className={styles.expressButtons}>
                <button
                  type="button"
                  onClick={() => openStripePaymentLink(directStripeLink)}
                  className={styles.expressBtnApple}
                >
                  <span>Pay</span>
                  <span className="text-xs">Express</span>
                </button>
              </div>
            </div>
          )}

          <div className={styles.divider}>
            <span>{tr("Ou coordonnées standard", "Or standard details", "Oder Standardangaben")}</span>
          </div>

          {/* Step 1: Customer Contact & Shipping */}
          <div className={styles.box}>
            <div className={styles.stepTitle}>
              <div className="flex items-center">
                <span className={styles.stepNumber}>1</span>
                <span>{tr("Coordonnées & Livraison", "Contact & Delivery", "Kontaktdaten & Lieferung")}</span>
              </div>
              <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                <Truck className="w-3.5 h-3.5" />
                <span>{tr("Expédié sous 24/48h", "Ships in 24/48h", "Versand in 24/48 Std.")}</span>
              </span>
            </div>

            <div className={styles.formGrid}>
              <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
                <label className={styles.label}>
                  {tr("Adresse email (pour le suivi de commande)", "Email address (for order tracking)", "E-Mail-Adresse (für Sendungsverfolgung)")}
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder={tr("votre.email@exemple.com", "your.email@example.com", "ihre.email@beispiel.de")}
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.label}>{tr("Prénom", "First Name", "Vorname")}</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  placeholder={tr("Éléonore", "Eleanor", "Helena")}
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.label}>{tr("Nom", "Last Name", "Nachname")}</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  placeholder={tr("Moreau", "Miller", "Weber")}
                  className={styles.input}
                  required
                />
              </div>

              <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
                <label className={styles.label}>{tr("Adresse de livraison", "Shipping address", "Lieferadresse")}</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder={tr("12 rue des Plantes", "12 Botanical Street", "Kräuterstraße 12")}
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.label}>{tr("Code Postal", "Postal Code", "Postleitzahl")}</label>
                <input
                  type="text"
                  value={formData.postalCode}
                  onChange={(e) => handleInputChange('postalCode', e.target.value)}
                  placeholder={tr("75001", "SW1A 1AA", "10115")}
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.label}>{tr("Ville", "City", "Stadt")}</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  placeholder={tr("Paris", "London", "Berlin")}
                  className={styles.input}
                  required
                />
              </div>

              <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
                <label className={styles.label}>{tr("Téléphone (pour le livreur)", "Phone number (for carrier)", "Telefonnummer (für Zusteller)")}</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder={tr("06 12 34 56 78", "+44 7700 900077", "+49 151 23456789")}
                  className={styles.input}
                />
              </div>
            </div>

            {/* Shipping Mode Selector */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 block">
                {tr("Mode d'expédition prioritaire :", "Shipping speed:", "Versandart:")}
              </label>

              <div
                onClick={() => setShippingMethod('colissimo')}
                className={`${styles.shippingOption} ${shippingMethod === 'colissimo' ? styles.shippingOptionActive : ''}`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shipping"
                    checked={shippingMethod === 'colissimo'}
                    onChange={() => setShippingMethod('colissimo')}
                    className="accent-[#C8AB8A]"
                  />
                  <div>
                    <div className="font-bold text-sm text-[#0F261E]">
                      {tr("Colissimo Suivi Domicile (24-48h)", "Tracked Standard Delivery (48-72h)", "Standardversand mit Sendungsverfolgung (48-72 Std.)")}
                    </div>
                    <div className="text-xs text-slate-500">
                      {tr("Remise en boîte aux lettres avec numéro de suivi", "Tracked home delivery", "Haustürlieferung mit Sendungsnummer")}
                    </div>
                  </div>
                </div>
                <div className="font-bold text-sm text-[#0F261E]">
                  {total >= 200 ? (
                    <span className="text-emerald-600 uppercase font-black text-xs">{tr("Gratuit", "Free", "Kostenlos")}</span>
                  ) : (
                    "7,90 €"
                  )}
                </div>
              </div>

              <div
                onClick={() => setShippingMethod('express')}
                className={`${styles.shippingOption} ${shippingMethod === 'express' ? styles.shippingOptionActive : ''}`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shipping"
                    checked={shippingMethod === 'express'}
                    onChange={() => setShippingMethod('express')}
                    className="accent-[#C8AB8A]"
                  />
                  <div>
                    <div className="font-bold text-sm text-[#0F261E]">
                      {tr("Chronopost Express 24h Garanti", "Express 24h Delivery", "Expressversand 24 Std.")}
                    </div>
                    <div className="text-xs text-slate-500">
                      {tr("Livraison le lendemain avant 13h", "Priority next-day delivery", "Prioritätslieferung am nächsten Werktag")}
                    </div>
                  </div>
                </div>
                <div className="font-bold text-sm text-[#0F261E]">12,90 €</div>
              </div>
            </div>
          </div>

          {/* Step 2: Payment Security */}
          <div className={styles.box}>
            <div className={styles.stepTitle}>
              <div className="flex items-center">
                <span className={styles.stepNumber}>2</span>
                <span>{tr("Paiement 100% Sécurisé SSL", "100% SSL Secure Payment", "100% SSL-verschlüsselte Zahlung")}</span>
              </div>
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>

            <div className="space-y-4">
              {directStripeLink ? (
                <div className="p-4 bg-[#FAF7F2] rounded-xl border border-[#D8CBB7] space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-sm font-bold text-[#0F261E] flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#C8AB8A]" />
                      <span>{getPaymentTrustBadgeText(lang)}</span>
                    </span>
                    <span className="text-[10px] uppercase font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                      3D Secure 2.0
                    </span>
                  </div>
                  <PaymentBadges className="justify-start" />
                </div>
              ) : (
                <div role="status" className="p-4 rounded-xl bg-[#FFF8EB] border border-[#C8AB8A] text-sm text-[#0F261E] leading-relaxed">
                  <p>{getCartFallbackMessage(lang)}</p>
                  <a href="mailto:contact@bloombybotanik.com" className="inline-block mt-1.5 font-bold underline text-[#0F261E]">
                    contact@bloombybotanik.com
                  </a>
                </div>
              )}

              <div className="text-xs text-slate-500 flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {tr(
                    "Chiffrement AES-256. Paiement hébergé sur Stripe.",
                    "AES-256 bank-level encryption. Hosted checkout via Stripe.",
                    "AES-256-Verschlüsselung. Gehostete Zahlung über Stripe."
                  )}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Order Summary */}
        <div className={styles.sideColumn}>
          <div className={styles.orderSummary}>
            <h3 className={styles.summaryTitle}>
              {tr("Récapitulatif de commande", "Order Summary", "Bestellübersicht")}
            </h3>

            {/* Cart Items */}
            <div className={styles.itemsList}>
              {cart.map((item, index) => (
                <div key={`${item.id}-${index}`} className={styles.itemRow}>
                  <div className={styles.itemDetails}>
                    <span className={styles.itemName}>{item.name}</span>
                    {item.selectedKitOption && (
                      <span className="text-xs text-[#C8AB8A] font-semibold">
                        + {item.selectedKitOption}
                      </span>
                    )}
                    <span className={styles.itemSub}>{tr("Qté :", "Qty:", "Menge:")} {item.quantity || 1}</span>
                  </div>
                  <span className={styles.itemPrice}>
                    {item.price * (item.quantity || 1)} €
                  </span>
                </div>
              ))}
            </div>

            {/* Financial calculation */}
            <div className="space-y-2 text-sm text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex justify-between">
                <span>{tr("Sous-total articles", "Items subtotal", "Zwischensumme")}</span>
                <span className="font-semibold text-slate-800">{rawSubtotal} €</span>
              </div>

              <div className="flex justify-between">
                <span>{tr("Frais de livraison", "Shipping", "Versandkosten")}</span>
                <span className="font-semibold text-slate-800">
                  {shippingPrice === 0 ? tr("Offerts", "Free", "Kostenlos") : `${shippingPrice.toFixed(2)} €`}
                </span>
              </div>
            </div>

            <div className={styles.totalRow}>
              <span>{tr("Total à régler", "Total", "Gesamtbetrag")}</span>
              <span className="text-2xl font-black text-[#C8AB8A]">
                {finalTotal.toFixed(2)} €
              </span>
            </div>

            {validationError && (
              <div className="mb-3 text-xs font-semibold text-rose-700 bg-rose-50 p-3 rounded-xl border border-rose-200">
                {validationError}
              </div>
            )}

            <button
              type="button"
              onClick={handleCompleteOrder}
              disabled={isProcessing}
              className={styles.submitBtn}
            >
              <Lock className="w-4 h-4" />
              <span>
                {isProcessing
                  ? tr("Validation en cours...", "Processing...", "Wird bearbeitet...")
                  : tr("Confirmer et Payer", "Confirm and Pay", "Bestätigen & Bezahlen")}
              </span>
            </button>

            <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col items-center gap-3">
              <p className="text-[11px] font-semibold text-[#0F261E]/80 text-center">
                {getPaymentTrustBadgeText(lang)}
              </p>
              <PaymentBadges />
              <div className="text-[11px] text-slate-400 text-center space-y-1">
                <p>✓ {tr("Expédition garantie sous 24/48h", "Guaranteed dispatch within 24/48h", "Garantierter Versand in 24/48 Std.")}</p>
                <p>✓ {tr("Essai 30 jours satisfait ou remboursé", "30-day satisfaction trial", "30 Tage Zufriedenheits-Test")}</p>
                <p>✓ {tr("Support client réactif par email", "Responsive customer support via email", "Reaktiver Kundensupport per E-Mail")}</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CheckoutOptimized;
