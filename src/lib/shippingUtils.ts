export type ShippingMethod = 'mondialrelay' | 'colissimo' | 'laposte' | 'express';

export interface PickupPoint {
  carrier: 'mondialrelay' | 'laposte';
  id: string;
  name: string;
  address: string;
  postalCode: string;
  city: string;
  country: string;
}

export interface ShippingCarrierMeta {
  id: ShippingMethod;
  requiresPickupPoint: boolean;
  label: {
    fr: string;
    en: string;
    de: string;
  };
  description: {
    fr: string;
    en: string;
    de: string;
  };
}

export const SHIPPING_CARRIERS: ShippingCarrierMeta[] = [
  {
    id: 'mondialrelay',
    requiresPickupPoint: true,
    label: {
      fr: 'Point Relais® / Locker Mondial Relay',
      en: 'Mondial Relay Pick-up Point',
      de: 'Mondial Relay Paketshop',
    },
    description: {
      fr: 'Livraison suivie en Point Relais® ou Locker (3 à 5 jours ouvrés)',
      en: 'Tracked Pick-up Point delivery in France (3–5 business days)',
      de: 'Sendungsverfolgte Abholung im Paketshop (3–5 Werktage)',
    },
  },
  {
    id: 'colissimo',
    requiresPickupPoint: false,
    label: {
      fr: 'Colissimo à domicile',
      en: 'Colissimo Home Delivery',
      de: 'Colissimo Hauslieferung',
    },
    description: {
      fr: 'Livraison suivie à domicile La Poste (48 h ouvrées)',
      en: 'Tracked home delivery via La Poste (48h business days)',
      de: 'Sendungsverfolgte Hauslieferung über La Poste (48 Std.)',
    },
  },
  {
    id: 'laposte',
    requiresPickupPoint: true,
    label: {
      fr: 'Colissimo Point de retrait / Bureau de poste',
      en: 'Colissimo Pick-up / Post Office',
      de: 'Colissimo Abholpunkt / Postfiliale',
    },
    description: {
      fr: 'Retrait en bureau de poste, relais Pickup ou consigne (48 h ouvrées)',
      en: 'Pick-up at a Post Office, Pickup relay, or locker (48h)',
      de: 'Abholung in Postfiliale oder Abholstation (48 Std.)',
    },
  },
  {
    id: 'express',
    requiresPickupPoint: false,
    label: {
      fr: 'Livraison Express 24 h (Chronopost)',
      en: '24h Express Delivery (Chronopost)',
      de: '24h-Expressversand (Chronopost)',
    },
    description: {
      fr: 'Acheminement express suivi prioritaire à domicile (24 h ouvrées)',
      en: 'Priority tracked 24h express home delivery',
      de: 'Prioritäts-Expressversand nach Hause (24 Std.)',
    },
  },
];

/**
 * Poids unitaires TTC (emballage inclus, en grammes) pour calcul transporteur.
 */
export const PRODUCT_WEIGHT_GRAMS: Record<string, number> = {
  bloomlab: 4500,
  'bloomlab-solo': 4500,
  'coffret-decouverte-bloomlab': 4800,
  'kit-souverainete': 4580,
  'kit-demarrage': 4580,
  'pack-signature': 5200,
  'bundle-apothicaire': 250,
  'herbier-complet-rentree-2026': 250,
  'kits-botaniques-reassort': 250,
  'kits-botaniques-reassort-abo': 250,
  'duo-argiles': 450,
  'kit-reset': 450,
  'complexe-mineral-trio-action': 450,
  'kit-starter': 80,
  'seve-fondamentale': 80,
  'kit-nuit': 80,
  'nuit-profonde': 80,
  'kit-digestion': 80,
  'confort-digestif': 80,
  digestion: 80,
  'kit-articulaire': 80,
  'feu-articulaire': 80,
  'kit-hiver': 80,
  'kit-bouclier-hiver': 80,
  'bouclier-hiver': 80,
  'algue-sea-moss': 80,
  chondrus: 80,
  'bloom-complet': 250,
  'premium-access': 0,
  'abonnement-precision': 0,
  'abonnement-decouverte': 0,
  'abonnement-integral': 0,
  'freemium-access': 0,
};

export const DEFAULT_PHYSICAL_WEIGHT_GRAMS = 250;

export const isSubscriptionProduct = (item: any): boolean => {
  if (!item) return false;
  const id = String(item.id || '').trim().toLowerCase();
  return (
    id === 'bloom-complet' ||
    id === 'kits-botaniques-reassort-abo' ||
    id === 'premium-access' ||
    id === 'abonnement-precision' ||
    id === 'abonnement-decouverte' ||
    id === 'abonnement-integral' ||
    item.isSubscription === true
  );
};

export const isDigitalProduct = (item: any): boolean => {
  if (!item) return false;
  const id = String(item.id || '').trim().toLowerCase();
  if (
    id === 'bloom-complet' ||
    id === 'kits-botaniques-reassort-abo' ||
    id === 'pack-signature' ||
    id === 'bloomlab' ||
    id === 'coffret-decouverte-bloomlab' ||
    id === 'kit-souverainete'
  ) {
    return false;
  }
  if (item.isDigital === true) return true;
  if (item.type === 'digital' || item.category === 'digital') return true;
  const name = String(item.name || '').toLowerCase();
  if (
    id.includes('abonnement-precision') ||
    id.includes('abonnement-decouverte') ||
    id.includes('abonnement-integral') ||
    id === 'bloom-digital' ||
    id === 'essentiel' ||
    id === 'freemium-access'
  ) {
    return true;
  }
  if (
    name.includes('e-book') ||
    name.includes('guide pdf')
  ) {
    return true;
  }
  return false;
};

export const requiresShipping = (cart: any[]): boolean => {
  if (!Array.isArray(cart) || cart.length === 0) return false;
  return cart.some((item) => !isDigitalProduct(item));
};

export const getItemWeightGrams = (item: any): number => {
  if (!item || isDigitalProduct(item)) return 0;
  if (typeof item.weightGrams === 'number' && item.weightGrams >= 0) {
    return item.weightGrams;
  }
  const normalizedId = String(item.id || '').trim().toLowerCase();
  if (normalizedId in PRODUCT_WEIGHT_GRAMS) {
    return PRODUCT_WEIGHT_GRAMS[normalizedId];
  }
  return DEFAULT_PHYSICAL_WEIGHT_GRAMS;
};

export const getCartTotalWeightGrams = (cart: any[]): number => {
  if (!Array.isArray(cart) || cart.length === 0) return 0;
  return cart.reduce((sum, item) => {
    const qty = Math.max(1, Number(item?.quantity || 1));
    return sum + getItemWeightGrams(item) * qty;
  }, 0);
};

export const formatWeightLabel = (grams: number, lang: 'fr' | 'en' | 'de' = 'fr'): string => {
  if (grams <= 0) return '0 g';
  if (grams >= 1000) {
    const kg = (grams / 1000).toFixed(2).replace(/\.?0+$/, '');
    return `${lang === 'en' ? kg : kg.replace('.', ',')} kg`;
  }
  return `${Math.round(grams)} g`;
};

/**
 * Grilles tarifaires publiques France métropolitaine 2026 TTC par poids :
 * - Mondial Relay (Point Relais® / Locker) :
 *   <=500g: 4,15 € | <=1kg: 5,99 € | <=3kg: 7,99 € | <=5kg: 15,99 € | <=10kg: 21,99 € | >10kg: 26,99 €
 * - Colissimo Domicile France (La Poste 2026) :
 *   <=250g: 5,49 € | <=500g: 7,59 € | <=1kg: 9,59 € | <=2kg: 11,19 € | <=5kg: 17,39 € | <=10kg: 25,29 € | >10kg: 31,99 €
 * - Colissimo Point de Retrait / Bureau de poste (La Poste 2026) :
 *   <=250g: 4,79 € | <=500g: 6,89 € | <=1kg: 8,89 € | <=2kg: 10,49 € | <=5kg: 16,69 € | <=10kg: 24,59 € | >10kg: 31,29 €
 * - Express 24 h (Chronopost) :
 *   <=1kg: 23,40 € | <=3kg: 25,20 € | <=10kg (3–10 kg): 28,80 € | <=20kg: 40,80 € | >20kg: 54,00 €
 */
export const getCarrierRateByWeight = (
  method: ShippingMethod,
  totalWeightGrams: number
): number => {
  if (totalWeightGrams <= 0) return 0;

  switch (method) {
    case 'mondialrelay':
      if (totalWeightGrams <= 500) return 4.15;
      if (totalWeightGrams <= 1000) return 5.99;
      if (totalWeightGrams <= 3000) return 7.99;
      if (totalWeightGrams <= 5000) return 15.99;
      if (totalWeightGrams <= 10000) return 21.99;
      return 26.99;

    case 'colissimo':
      if (totalWeightGrams <= 250) return 5.49;
      if (totalWeightGrams <= 500) return 7.59;
      if (totalWeightGrams <= 1000) return 9.59;
      if (totalWeightGrams <= 2000) return 11.19;
      if (totalWeightGrams <= 5000) return 17.39;
      if (totalWeightGrams <= 10000) return 25.29;
      return 31.99;

    case 'laposte':
      if (totalWeightGrams <= 250) return 4.79;
      if (totalWeightGrams <= 500) return 6.89;
      if (totalWeightGrams <= 1000) return 8.89;
      if (totalWeightGrams <= 2000) return 10.49;
      if (totalWeightGrams <= 5000) return 16.69;
      if (totalWeightGrams <= 10000) return 24.59;
      return 31.29;

    case 'express':
      if (totalWeightGrams <= 1000) return 23.4;
      if (totalWeightGrams <= 3000) return 25.2;
      if (totalWeightGrams <= 10000) return 28.8;
      if (totalWeightGrams <= 20000) return 40.8;
      return 54.0;

    default:
      return getCarrierRateByWeight('colissimo', totalWeightGrams);
  }
};

export const SHIPPING_CUSTOMER_SHARE = 0.5;

export const applyShippingCustomerShare = (publicRate: number): number => {
  if (publicRate <= 0) return 0;
  const publicCents = Math.round(publicRate * 100);
  return Math.ceil(Number((publicCents * SHIPPING_CUSTOMER_SHARE).toFixed(6))) / 100;
};

export const getShippingPrice = (
  method: ShippingMethod,
  cart: any[]
): number => {
  if (!Array.isArray(cart) || cart.length === 0) return 0;

  const physicalItems = cart.filter((item) => !isDigitalProduct(item));
  if (physicalItems.length === 0) {
    return 0;
  }

  const normalizedId = (item: any) => String(item?.id || '').trim().toLowerCase();
  const onlyBloomComplet =
    physicalItems.length === 1 && normalizedId(physicalItems[0]) === 'bloom-complet';

  if (onlyBloomComplet) {
    if (method === 'express') {
      return applyShippingCustomerShare(
        getCarrierRateByWeight('express', getCartTotalWeightGrams(physicalItems))
      );
    }
    // Standard monthly preparation shipping for Bloom Complet (59 €/mois)
    return 0;
  }

  // If mixed cart with Bloom Complet + one-time physical products:
  // standard shipping covers Bloom Complet; extra physical items are billed by weight (or full weight in Express)
  const billableItems =
    method === 'express'
      ? physicalItems
      : physicalItems.filter((item) => normalizedId(item) !== 'bloom-complet');

  const billableWeightGrams = getCartTotalWeightGrams(billableItems);
  return applyShippingCustomerShare(getCarrierRateByWeight(method, billableWeightGrams));
};
