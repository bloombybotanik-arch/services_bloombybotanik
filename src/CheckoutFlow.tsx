import React, { useState, useEffect } from 'react';
import { Lock, CreditCard, ChevronRight, Truck, Building2, User, AlertCircle } from 'lucide-react';
import { translations, Language } from './translations';
import {
  SHIPPING_CARRIERS,
  getShippingPrice,
  PickupPoint,
  ShippingMethod,
  isDigitalProduct,
} from './lib/shippingUtils';
import { PickupPointSelector } from './components/PickupPointSelector';
import { startStripeCheckout } from './services/checkoutApi';
import { trackBeginCheckout } from './utils/analytics';
import {
  getBloomLabSoloPrice,
  isBloomLabSoloItemId,
  isChristmasOfferActive,
} from './config/christmasOffer';
import { getPaymentTrustBadgeText } from './config/paymentLinks';

interface CheckoutFlowProps {
  cart: any[];
  total: number;
  shippingMethod: ShippingMethod;
  user: any;
  onSuccess: (orderData: any) => void;
  onCancel: () => void;
  lang?: Language;
}

type Step = 'information' | 'shipping' | 'payment';

export default function CheckoutFlow({
  cart,
  shippingMethod: initialShippingMethod,
  user,
  onCancel,
  lang = 'fr',
}: CheckoutFlowProps) {
  const t = translations[lang].checkout;
  const cartT = translations[lang].cart;
  const isFR = lang === 'fr';
  const isDE = lang === 'de';
  const tr = (fr: string, en: string, de: string) => (isFR ? fr : isDE ? de : en);

  const isAllDigital = cart.length > 0 && cart.every((item) => isDigitalProduct(item));
  const hasBloomComplet = cart.some((item) => item.id === 'bloom-complet');
  const hasBloomLabSolo = cart.some((item) => isBloomLabSoloItemId(item.id));
  const soloCapPrice = getBloomLabSoloPrice();

  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>(initialShippingMethod || 'mondialrelay');
  const [pickupPoint, setPickupPoint] = useState<PickupPoint | null>(null);
  const [step, setStep] = useState<Step>('information');
  const [formData, setFormData] = useState({
    email: user?.email || '',
    firstName: user?.displayName?.split(' ')[0] || '',
    lastName: user?.displayName?.split(' ')[1] || '',
    phone: '',
    type: 'individual' as 'individual' | 'professional',
    company: '',
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const shipping = isAllDigital ? 0 : getShippingPrice(shippingMethod, cart);
  const adjustedTotal = cart.reduce((sum, item) => {
    const p = isBloomLabSoloItemId(item.id) ? soloCapPrice : item.price;
    return sum + p * (item.quantity || 1);
  }, 0);
  const finalTotal = adjustedTotal + shipping;

  const activePickupForMethod =
    pickupPoint && pickupPoint.carrier === shippingMethod ? pickupPoint : null;

  useEffect(() => {
    if (cart.length > 0) {
      trackBeginCheckout(
        cart.map((item) => ({
          id: String(item.id || 'product'),
          name: String(item.name || 'Produit Bloom'),
          price: Number(item.price || 0),
          quantity: Number(item.quantity || 1),
          category: item.category || 'botanical_extraction',
        })),
        finalTotal
      );
    }
  }, []);

  const handleNext = () => {
    setCheckoutError(null);
    if (step === 'information') {
      setStep(isAllDigital ? 'payment' : 'shipping');
    } else if (step === 'shipping') {
      if (
        !isAllDigital &&
        (shippingMethod === 'mondialrelay' || shippingMethod === 'laposte') &&
        !activePickupForMethod
      ) {
        setCheckoutError(
          shippingMethod === 'mondialrelay'
            ? tr(
                'Veuillez sélectionner un Point Relais® Mondial Relay pour continuer.',
                'Please select a Mondial Relay pick-up point to continue.',
                'Bitte wählen Sie einen Mondial Relay Paketshop aus.'
              )
            : tr(
                'Veuillez sélectionner un Point de retrait Colissimo pour continuer.',
                'Please select a Colissimo pick-up point to continue.',
                'Bitte wählen Sie einen Colissimo-Abholpunkt aus.'
              )
        );
        return;
      }
      setStep('payment');
    }
  };

  const handleLaunchStripe = async () => {
    setCheckoutError(null);
    if (
      !isAllDigital &&
      (shippingMethod === 'mondialrelay' || shippingMethod === 'laposte') &&
      !activePickupForMethod
    ) {
      setStep('shipping');
      setCheckoutError(
        shippingMethod === 'mondialrelay'
          ? tr(
              'Veuillez sélectionner un Point Relais® Mondial Relay avant le paiement.',
              'Please select a Mondial Relay pick-up point before payment.',
              'Bitte wählen Sie zuerst einen Mondial Relay Paketshop.'
            )
          : tr(
              'Veuillez sélectionner un Point de retrait Colissimo avant le paiement.',
              'Please select a Colissimo pick-up point before payment.',
              'Bitte wählen Sie zuerst einen Colissimo-Abholpunkt.'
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
        lang,
        userId: user?.uid || null,
        customerEmail: formData.email || user?.email || null,
      });
    } catch (err: any) {
      setCheckoutError(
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
    <article className="w-full max-w-[1000px] mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-20 animate-in fade-in duration-700">
      <div className="flex items-center justify-between mb-8 sm:mb-12">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1B3022]">{t.header}</h1>
        {isAllDigital ? (
          <div className="flex items-center gap-2 sm:gap-4">
            <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm ${step === 'information' ? 'bg-[#F97316] text-white' : 'bg-[#1B3022]/10 text-[#1B3022]'}`}>1</div>
            <div className="w-4 sm:w-8 h-[2px] bg-[#1B3022]/10"></div>
            <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm ${step === 'payment' ? 'bg-[#F97316] text-white' : 'bg-[#1B3022]/10 text-[#1B3022]'}`}>2</div>
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-4">
            <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm ${step === 'information' ? 'bg-[#F97316] text-white' : 'bg-[#1B3022]/10 text-[#1B3022]'}`}>1</div>
            <div className="w-4 sm:w-8 h-[2px] bg-[#1B3022]/10"></div>
            <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm ${step === 'shipping' ? 'bg-[#F97316] text-white' : 'bg-[#1B3022]/10 text-[#1B3022]'}`}>2</div>
            <div className="w-4 sm:w-8 h-[2px] bg-[#1B3022]/10"></div>
            <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm ${step === 'payment' ? 'bg-[#F97316] text-white' : 'bg-[#1B3022]/10 text-[#1B3022]'}`}>3</div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12">
        <div className="space-y-6 sm:space-y-8">
          {step === 'information' && (
            <section className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-[32px] border border-[#1B3022]/10 shadow-sm animate-in slide-in-from-left-4 duration-500">
              <h2 className="text-xl sm:text-2xl font-bold text-[#1B3022] mb-6 sm:mb-8 flex items-center gap-3">
                <User className="w-5 h-5 sm:w-6 sm:h-6" /> {t.client_info.title}
              </h2>

              <div className="flex gap-3 sm:gap-4 mb-6 sm:mb-8">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'individual' })}
                  className={`flex-1 p-3 sm:p-4 rounded-2xl border-2 flex items-center justify-center gap-2 sm:gap-3 transition-all min-h-[44px] text-xs sm:text-sm ${formData.type === 'individual' ? 'border-[#F97316] bg-[#F97316]/5 font-bold' : 'border-[#1B3022]/10 hover:border-[#1B3022]/30'}`}
                >
                  <User className="w-4 h-4 sm:w-5 sm:h-5" /> {t.client_info.individual}
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'professional' })}
                  className={`flex-1 p-3 sm:p-4 rounded-2xl border-2 flex items-center justify-center gap-2 sm:gap-3 transition-all min-h-[44px] text-xs sm:text-sm ${formData.type === 'professional' ? 'border-[#F97316] bg-[#F97316]/5 font-bold' : 'border-[#1B3022]/10 hover:border-[#1B3022]/30'}`}
                >
                  <Building2 className="w-4 h-4 sm:w-5 sm:h-5" /> {t.client_info.professional}
                </button>
              </div>

              <div className="space-y-4">
                {formData.type === 'professional' && (
                  <div>
                    <label className="block text-sm font-bold text-[#1B3022] mb-2">{t.client_info.company}</label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="w-full bg-[#F9F9F7] border-none rounded-xl p-4 text-base focus:ring-2 focus:ring-[#F97316]"
                    />
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder={t.client_info.first_name}
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full bg-[#F9F9F7] border-none rounded-xl p-4 text-base focus:ring-2 focus:ring-[#F97316]"
                  />
                  <input
                    type="text"
                    placeholder={t.client_info.last_name}
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full bg-[#F9F9F7] border-none rounded-xl p-4 text-base focus:ring-2 focus:ring-[#F97316]"
                  />
                </div>
                <input
                  type="email"
                  placeholder={t.client_info.email}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#F9F9F7] border-none rounded-xl p-4 text-base focus:ring-2 focus:ring-[#F97316]"
                />
                <input
                  type="tel"
                  placeholder={t.client_info.phone}
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-[#F9F9F7] border-none rounded-xl p-4 text-base focus:ring-2 focus:ring-[#F97316]"
                />
              </div>
            </section>
          )}

          {step === 'shipping' && (
            <section className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-[32px] border border-[#1B3022]/10 shadow-sm animate-in slide-in-from-left-4 duration-500 space-y-5">
              <h2 className="text-xl sm:text-2xl font-bold text-[#1B3022] flex items-center gap-3">
                <Truck className="w-5 h-5 sm:w-6 sm:h-6" /> {t.shipping.title}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SHIPPING_CARRIERS.map((carrier) => {
                  const rate = getShippingPrice(carrier.id, cart);
                  const selected = shippingMethod === carrier.id;
                  return (
                    <button
                      key={carrier.id}
                      type="button"
                      onClick={() => {
                        setShippingMethod(carrier.id);
                        setCheckoutError(null);
                        if (pickupPoint && pickupPoint.carrier !== carrier.id) {
                          setPickupPoint(null);
                        }
                      }}
                      className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#C8AB8A] bg-[#C8AB8A]/10'
                          : 'border-[#1B3022]/10 hover:border-[#1B3022]/30'
                      }`}
                    >
                      <div className="font-bold text-sm text-[#1B3022]">
                        {isFR ? carrier.label.fr : isDE ? carrier.label.de : carrier.label.en}
                      </div>
                      <div className="text-xs text-[#1B3022]/70 mt-1">
                        {isFR ? carrier.description.fr : isDE ? carrier.description.de : carrier.description.en}
                      </div>
                      <div className="mt-2 font-bold text-sm text-[#1B3022] tabular-nums">
                        {rate === 0 ? cartT.summary.free : `${rate.toFixed(2).replace('.', ',')} €`}
                      </div>
                    </button>
                  );
                })}
              </div>

              {(shippingMethod === 'mondialrelay' || shippingMethod === 'laposte') && (
                <PickupPointSelector
                  carrier={shippingMethod}
                  selectedPoint={activePickupForMethod}
                  onSelectPoint={(pt) => {
                    setPickupPoint(pt);
                    setCheckoutError(null);
                  }}
                  lang={lang}
                />
              )}
            </section>
          )}

          {step === 'payment' && (
            <section className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-[32px] border border-[#1B3022]/10 shadow-sm animate-in slide-in-from-left-4 duration-500">
              <h2 className="text-xl sm:text-2xl font-bold text-[#1B3022] mb-6 sm:mb-8 flex items-center gap-3">
                <CreditCard className="w-5 h-5 sm:w-6 sm:h-6" /> {t.payment.title}
              </h2>

              <div className="space-y-4">
                <div className="p-4 sm:p-5 rounded-2xl border border-[#1B3022]/15 bg-[#F9F9F7] text-sm text-[#1B3022]">
                  {getPaymentTrustBadgeText(lang)}
                </div>
                <button
                  type="button"
                  onClick={handleLaunchStripe}
                  disabled={isProcessing}
                  className="w-full bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] px-10 py-4 rounded-xl font-bold flex items-center justify-center gap-3 shadow-lg transition-all cursor-pointer disabled:opacity-60"
                >
                  <span>
                    {isProcessing
                      ? tr('Redirection vers Stripe...', 'Redirecting to Stripe...', 'Weiterleitung zu Stripe...')
                      : t.actions.pay}
                  </span>
                  {!isProcessing && <ChevronRight className="w-5 h-5" />}
                </button>
              </div>

              <div className="mt-6 sm:mt-8 flex items-center gap-3 text-xs text-[#1B3022]/60">
                <Lock className="w-4 h-4 text-green-500 shrink-0" />
                <span>{getPaymentTrustBadgeText(lang)}</span>
              </div>
            </section>
          )}

          {checkoutError && (
            <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{checkoutError}</span>
            </div>
          )}

          {step !== 'payment' && (
            <div className="flex justify-between items-center pt-6 sm:pt-8 flex-wrap gap-4">
              <button type="button" onClick={onCancel} className="text-[#1B3022]/60 font-bold hover:text-[#1B3022] py-2 px-3 cursor-pointer">
                {t.actions.cancel}
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={isProcessing}
                className="bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] px-8 sm:px-10 py-3.5 sm:py-4 rounded-xl font-bold flex items-center gap-3 transition-all shadow-lg disabled:opacity-50 min-h-[48px] cursor-pointer"
              >
                {t.actions.continue} <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-[#F9F9F7] p-5 sm:p-8 rounded-2xl sm:rounded-[40px] border border-[#1B3022]/10">
            <h2 className="text-xl font-bold text-[#1B3022] mb-8">{t.summary.title}</h2>
            <div className="space-y-6 mb-8">
              {cart.map((item) => {
                const displayPrice = isBloomLabSoloItemId(item.id) ? soloCapPrice : item.price;
                return (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-white flex-shrink-0">
                      <img src={item.image} alt={item.name} width={128} height={128} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-[#1B3022] text-sm">{item.name}</div>
                      <div className="text-xs opacity-60">{t.summary.quantity} {item.quantity}</div>
                    </div>
                    <div className="font-bold text-[#1B3022]">{(displayPrice * item.quantity).toFixed(2).replace('.', ',')} €</div>
                  </div>
                );
              })}
            </div>

            <div className="pt-6 border-t border-[#1B3022]/10 space-y-3">
              <div className="flex justify-between text-sm opacity-60">
                <span>
                  {hasBloomComplet
                    ? tr('Livraison mensuelle', 'Monthly shipping', 'Monatlicher Versand')
                    : isAllDigital
                    ? tr('Livraison (Produit digital)', 'Delivery (Digital product)', 'Lieferung (Digital)')
                    : `${cartT.summary.shipping} (${shippingMethod})`}
                </span>
                <span className="font-bold text-[#1B3022]">
                  {isAllDigital
                    ? tr('Inclus', 'Included', 'Inklusive')
                    : shipping === 0
                    ? tr(
                        'À partir de 7,90 € (choix au paiement)',
                        'From €7.90 (chosen at checkout)',
                        'Ab 7,90 € (Auswahl bei der Zahlung)'
                      )
                    : `${shipping.toFixed(2).replace('.', ',')} €`}
                </span>
              </div>
              {activePickupForMethod && (
                <p className="text-xs text-[#1B3022]/75 text-right">
                  {activePickupForMethod.name} ({activePickupForMethod.postalCode})
                </p>
              )}
              <div className="flex justify-between items-center pt-2">
                <span className="text-lg font-bold text-[#1E2E25]">
                  {shipping === 0 && !isAllDigital
                    ? tr('Total hors livraison', 'Total excl. shipping', 'Gesamt ohne Versand')
                    : t.summary.total}
                </span>
                <span className="text-2xl font-bold text-[#1E2E25]">
                  {(shipping === 0 && !isAllDigital ? adjustedTotal : finalTotal).toFixed(2).replace('.', ',')} €
                  {hasBloomComplet && <span className="text-xs font-normal text-[#1B3022]/75 ml-1">/mois</span>}
                </span>
              </div>
              {!isAllDigital && (
                <p className="text-[11px] text-[#1B3022]/70 text-right">
                  {tr(
                    'Mondial Relay 7,90 € · Colissimo 12,90 € · Express 21,90 €',
                    'Mondial Relay €7.90 · Colissimo €12.90 · Express €21.90',
                    'Mondial Relay 7,90 € · Colissimo 12,90 € · Express 21,90 €'
                  )}
                </p>
              )}
              {hasBloomLabSolo && isChristmasOfferActive() && (
                <p className="text-xs text-[#1B3022]/80 font-medium pt-2">
                  {translations[lang].christmasOffer.deliveryBeforeChristmas}
                </p>
              )}
            </div>

            {hasBloomComplet && (
              <div className="mt-6 p-4 bg-[#F5E6D8] rounded-2xl border border-[#D4956A] text-xs text-[#1E2E25] space-y-2">
                <div className="font-bold text-[#4A5D4A] uppercase tracking-wider text-xs">
                  Abonnement Bloom Complet
                </div>
                <p>
                  59 €/mois sans engagement. Vous pouvez suspendre ou résilier votre formule à tout moment depuis votre espace membre.
                </p>
                <p className="text-xs text-[#1E2E25]/80 italic pt-1">
                  Bloom Complet est un accompagnement de découverte et de préparation botanique. Il ne remplace pas un médicament, un diagnostic, une consultation médicale ni les conseils d'un pharmacien.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Statutory Disclaimer */}
      <div className="mt-12 p-6 bg-white rounded-3xl border border-[#1B3022]/10 shadow-sm flex items-start gap-4 text-xs text-[#1B3022]/80 leading-relaxed">
        <AlertCircle className="w-5 h-5 text-[#4A5D4A] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-[#0F261E]">Information importante et sécurité :</p>
          <p>
            Les produits et contenus Bloom by BotaniK ne sont pas des médicaments. Les informations proposées sont destinées à la découverte des plantes et des méthodes de préparation ; elles ne remplacent pas l'avis d'un professionnel de santé. En cas de traitement, de pathologie, de grossesse, d'allaitement, d'allergie, de chirurgie programmée ou de doute, demandez conseil à un professionnel de santé qualifié avant d'utiliser une nouvelle préparation.
          </p>
        </div>
      </div>
    </article>
  );
}
