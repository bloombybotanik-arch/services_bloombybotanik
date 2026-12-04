import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, Truck, CreditCard, ArrowLeft } from 'lucide-react';
import { PaymentBadges } from './PaymentBadges';
import { PickupPointSelector } from './PickupPointSelector';
import { getPaymentTrustBadgeText } from '../config/paymentLinks';
import {
  SHIPPING_CARRIERS,
  ShippingMethod,
  PickupPoint,
  getShippingPrice,
  isDigitalProduct,
} from '../lib/shippingUtils';
import { startStripeCheckout } from '../services/checkoutApi';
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
  user,
  onCancel,
  lang = 'fr',
}) => {
  const isDE = lang === 'de';
  const isFR = lang === 'fr';
  const resolvedLang: 'fr' | 'en' | 'de' = isFR ? 'fr' : isDE ? 'de' : 'en';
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

  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('mondialrelay');
  const [pickupPoint, setPickupPoint] = useState<PickupPoint | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('bloom_checkout_info', JSON.stringify(formData));
    } catch {}
  }, [formData]);

  const allDigital = cart.length > 0 && cart.every((item) => isDigitalProduct(item));
  const shippingPrice = allDigital ? 0 : getShippingPrice(shippingMethod, cart);
  const rawSubtotal = cart.reduce((acc, item) => acc + item.price * (item.quantity || 1), 0);
  const finalTotal = Math.max(0, rawSubtotal + shippingPrice);
  const activePickupForMethod =
    pickupPoint && pickupPoint.carrier === shippingMethod ? pickupPoint : null;

  const handleInputChange = (field: string, value: string) => {
    if (validationError) setValidationError(null);
    setFormData((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleCompleteOrder = async () => {
    setValidationError(null);
    if (
      !allDigital &&
      (shippingMethod === 'mondialrelay' || shippingMethod === 'laposte') &&
      !activePickupForMethod
    ) {
      setValidationError(
        shippingMethod === 'mondialrelay'
          ? tr(
              'Veuillez sélectionner un Point Relais® Mondial Relay avant de procéder au paiement.',
              'Please select a Mondial Relay pick-up point before checkout.',
              'Bitte wählen Sie einen Mondial Relay Paketshop aus.'
            )
          : tr(
              'Veuillez sélectionner un Point de retrait Colissimo avant de procéder au paiement.',
              'Please select a Colissimo pick-up point before checkout.',
              'Bitte wählen Sie einen Colissimo-Abholpunkt aus.'
            )
      );
      return;
    }

    setIsProcessing(true);
    try {
      await startStripeCheckout({
        items: cart.map((item) => ({ id: item.id, quantity: item.quantity || 1 })),
        shippingMethod,
        pickupPoint: activePickupForMethod,
        lang: resolvedLang,
        userId: user?.uid || null,
        customerEmail: formData.email || user?.email || null,
      });
    } catch (err: any) {
      setValidationError(
        err?.message ||
          tr(
            "Impossible d'ouvrir le paiement sécurisé Stripe.",
            'Unable to open Stripe Checkout.',
            'Stripe-Zahlung konnte nicht gestartet werden.'
          )
      );
    } finally {
      setIsProcessing(false);
    }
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
            </div>

            {/* Shipping Mode Selector */}
            {!allDigital && (
              <div className="mt-6 pt-6 border-t border-slate-100">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 block">
                  {tr("Mode d'expédition :", "Shipping method:", "Versandart:")}
                </label>

                {SHIPPING_CARRIERS.map((carrier) => {
                  const optionPrice = getShippingPrice(carrier.id, cart);
                  const label = isFR ? carrier.label.fr : isDE ? carrier.label.de : carrier.label.en;
                  const desc = isFR ? carrier.description.fr : isDE ? carrier.description.de : carrier.description.en;
                  return (
                    <div
                      key={carrier.id}
                      onClick={() => {
                        setShippingMethod(carrier.id);
                        setValidationError(null);
                        if (pickupPoint && pickupPoint.carrier !== carrier.id) {
                          setPickupPoint(null);
                        }
                      }}
                      className={`${styles.shippingOption} ${shippingMethod === carrier.id ? styles.shippingOptionActive : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="shipping"
                          checked={shippingMethod === carrier.id}
                          onChange={() => setShippingMethod(carrier.id)}
                          className="accent-[#C8AB8A]"
                        />
                        <div>
                          <div className="font-bold text-sm text-[#0F261E]">{label}</div>
                          <div className="text-xs text-slate-500">{desc}</div>
                        </div>
                      </div>
                      <div className="font-bold text-sm text-[#0F261E] tabular-nums">
                        {optionPrice === 0 ? tr("Inclus", "Included", "Inklusive") : `${optionPrice.toFixed(2).replace('.', ',')} €`}
                      </div>
                    </div>
                  );
                })}

                {(shippingMethod === 'mondialrelay' || shippingMethod === 'laposte') && (
                  <PickupPointSelector
                    carrier={shippingMethod}
                    selectedPoint={activePickupForMethod}
                    onSelectPoint={(pt) => {
                      setPickupPoint(pt);
                      setValidationError(null);
                    }}
                    lang={resolvedLang}
                  />
                )}
              </div>
            )}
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
                    {(item.price * (item.quantity || 1)).toFixed(2).replace('.', ',')} €
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex justify-between">
                <span>{tr("Sous-total articles", "Items subtotal", "Zwischensumme")}</span>
                <span className="font-semibold text-slate-800">{rawSubtotal.toFixed(2).replace('.', ',')} €</span>
              </div>

              <div className="flex justify-between">
                <span>{tr("Frais de livraison", "Shipping", "Versandkosten")}</span>
                <span className="font-semibold text-slate-800">
                  {allDigital
                    ? tr("Inclus", "Included", "Inklusive")
                    : shippingPrice === 0
                    ? tr("À partir de 7,90 € (choix au paiement)", "From €7.90 (chosen at checkout)", "Ab 7,90 € (Auswahl bei der Zahlung)")
                    : `${shippingPrice.toFixed(2).replace('.', ',')} €`}
                </span>
              </div>
            </div>

            <div className={styles.totalRow}>
              <span>
                {shippingPrice === 0 && !allDigital
                  ? tr("Total hors livraison", "Total excl. shipping", "Gesamt ohne Versand")
                  : tr("Total à régler", "Total", "Gesamtbetrag")}
              </span>
              <span className="text-2xl font-black text-[#C8AB8A]">
                {(shippingPrice === 0 && !allDigital ? rawSubtotal : finalTotal).toFixed(2).replace('.', ',')} €
              </span>
            </div>
            {!allDigital && (
              <p className="text-[11px] text-slate-500 text-right -mt-2 mb-3">
                {tr(
                  "Mondial Relay 7,90 € · Colissimo 12,90 € · Express 21,90 €",
                  "Mondial Relay €7.90 · Colissimo €12.90 · Express €21.90",
                  "Mondial Relay 7,90 € · Colissimo 12,90 € · Express 21,90 €"
                )}
              </p>
            )}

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
                  ? tr("Redirection vers Stripe...", "Redirecting to Stripe...", "Weiterleitung zu Stripe...")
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
