import { CHRISTMAS_OFFER, isChristmasOfferActive } from '../config/christmasOffer';
import {
  PickupPoint,
  SHIPPING_CARRIERS,
  ShippingMethod,
  getCarrierRateByWeight,
} from '../lib/shippingUtils';

export interface CatalogPromo {
  priceTTC: number;
  start: string;
  end: string;
}

export interface CatalogProduct {
  id: string;
  name: string;
  regularPriceTTC: number;
  weightGrams: number;
  promo?: CatalogPromo;
  isDigital: boolean;
  isSubscription: boolean;
  subscriptionInterval?: 'month' | 'year';
  taux_tva: 20 | 5.5;
  shippingIncludedStandard?: boolean;
}

const CATALOG_LIST: CatalogProduct[] = [
  {
    id: 'coffret-decouverte-bloomlab',
    name: 'Coffret Découverte BloomLab® — Extracteur + 2 Kits & Guide',
    regularPriceTTC: 269.0,
    weightGrams: 4800,
    isDigital: false,
    isSubscription: false,
    taux_tva: 20,
  },
  {
    id: 'bloomlab',
    name: 'BloomLab® — Extracteur Botanique de Précision',
    regularPriceTTC: CHRISTMAS_OFFER.regularPrice,
    promo: {
      priceTTC: CHRISTMAS_OFFER.offerPrice,
      start: CHRISTMAS_OFFER.start,
      end: CHRISTMAS_OFFER.end,
    },
    weightGrams: 4500,
    isDigital: false,
    isSubscription: false,
    taux_tva: 20,
  },
  {
    id: 'pack-signature',
    name: 'Pack Signature — BloomLab® + Duo Argiles + Herbier',
    regularPriceTTC: 269.0,
    weightGrams: 5200,
    isDigital: false,
    isSubscription: false,
    taux_tva: 20,
  },
  {
    id: 'kit-souverainete',
    name: 'Kit Démarrage Autonomie Botanique — BloomLab® + 1 Kit Plantes',
    regularPriceTTC: 269.0,
    weightGrams: 4580,
    isDigital: false,
    isSubscription: false,
    taux_tva: 20,
  },
  {
    id: 'bundle-apothicaire',
    name: "L'Herbier Complet — Trio Apothicaire",
    regularPriceTTC: 49.0,
    weightGrams: 250,
    isDigital: false,
    isSubscription: false,
    taux_tva: 20,
  },
  {
    id: 'kits-botaniques-reassort',
    name: 'Kits Botaniques Réassort (50 g)',
    regularPriceTTC: 49.0,
    weightGrams: 250,
    isDigital: false,
    isSubscription: false,
    taux_tva: 20,
  },
  {
    id: 'kits-botaniques-reassort-abo',
    name: 'Kits Botaniques Réassort (50 g) — Abonnement (-10 %)',
    regularPriceTTC: 44.1,
    weightGrams: 250,
    isDigital: false,
    isSubscription: true,
    subscriptionInterval: 'month',
    taux_tva: 20,
  },
  {
    id: 'duo-argiles',
    name: 'Duo Argiles Bloom — Zéolithe & Bentonite 6 µm',
    regularPriceTTC: 34.0,
    weightGrams: 450,
    isDigital: false,
    isSubscription: false,
    taux_tva: 20,
  },
  {
    id: 'complexe-mineral-trio-action',
    name: 'Complexe Minéral Trio-Action',
    regularPriceTTC: 34.0,
    weightGrams: 450,
    isDigital: false,
    isSubscription: false,
    taux_tva: 20,
  },
  {
    id: 'kit-starter',
    name: 'Sève Fondamentale — Synergie Revitalisante',
    regularPriceTTC: 12.9,
    weightGrams: 80,
    isDigital: false,
    isSubscription: false,
    taux_tva: 5.5,
  },
  {
    id: 'kit-nuit',
    name: 'Infusion Douceur du Soir (Valériane & Passiflore)',
    regularPriceTTC: 9.9,
    weightGrams: 80,
    isDigital: false,
    isSubscription: false,
    taux_tva: 5.5,
  },
  {
    id: 'kit-digestion',
    name: 'Infusion Fraîcheur & Légèreté (Aromates & Plantes)',
    regularPriceTTC: 9.9,
    weightGrams: 80,
    isDigital: false,
    isSubscription: false,
    taux_tva: 5.5,
  },
  {
    id: 'kit-articulaire',
    name: 'Infusion Souplesse & Détente (Reine-des-Prés & Boswellia)',
    regularPriceTTC: 9.9,
    weightGrams: 80,
    isDigital: false,
    isSubscription: false,
    taux_tva: 5.5,
  },
  {
    id: 'kit-hiver',
    name: "Infusion Épicée d'Hiver",
    regularPriceTTC: 9.9,
    weightGrams: 80,
    isDigital: false,
    isSubscription: false,
    taux_tva: 5.5,
  },
  {
    id: 'algue-sea-moss',
    name: 'Chondrus — Mousse de Bretagne (50 g)',
    regularPriceTTC: 9.9,
    weightGrams: 80,
    isDigital: false,
    isSubscription: false,
    taux_tva: 5.5,
  },
  {
    id: 'bloom-complet',
    name: "Bloom Complet — L'accompagnement botanique mensuel",
    regularPriceTTC: 59.0,
    weightGrams: 250,
    isDigital: false,
    isSubscription: true,
    subscriptionInterval: 'month',
    taux_tva: 20,
    shippingIncludedStandard: true,
  },
  {
    id: 'premium-access',
    name: 'Accès Numérique Académie Bloom',
    regularPriceTTC: 9.0,
    weightGrams: 0,
    isDigital: true,
    isSubscription: true,
    subscriptionInterval: 'month',
    taux_tva: 20,
  },
  {
    id: 'abonnement-precision',
    name: 'Abonnement Précision',
    regularPriceTTC: 9.0,
    weightGrams: 0,
    isDigital: true,
    isSubscription: true,
    subscriptionInterval: 'month',
    taux_tva: 20,
  },
  {
    id: 'abonnement-decouverte',
    name: 'Abonnement Découverte',
    regularPriceTTC: 4.9,
    weightGrams: 0,
    isDigital: true,
    isSubscription: true,
    subscriptionInterval: 'month',
    taux_tva: 20,
  },
  {
    id: 'abonnement-integral',
    name: 'Abonnement Intégral',
    regularPriceTTC: 79.0,
    weightGrams: 0,
    isDigital: true,
    isSubscription: true,
    subscriptionInterval: 'year',
    taux_tva: 20,
  },
];

const ALIAS_MAP: Record<string, string> = {
  'bloomlab-solo': 'bloomlab',
  'kit-demarrage': 'kit-souverainete',
  'herbier-complet-rentree-2026': 'bundle-apothicaire',
  'kit-reset': 'duo-argiles',
  'seve-fondamentale': 'kit-starter',
  'nuit-profonde': 'kit-nuit',
  'confort-digestif': 'kit-digestion',
  digestion: 'kit-digestion',
  'feu-articulaire': 'kit-articulaire',
  'kit-bouclier-hiver': 'kit-hiver',
  'bouclier-hiver': 'kit-hiver',
  chondrus: 'algue-sea-moss',
};

export const SERVER_CATALOG: Record<string, CatalogProduct> = Object.fromEntries(
  CATALOG_LIST.map((p) => [p.id, p])
);

export function resolveCatalogProduct(rawId: unknown): CatalogProduct | null {
  if (typeof rawId !== 'string') return null;
  const normalized = rawId.trim().toLowerCase();
  if (!normalized) return null;
  const canonicalId = ALIAS_MAP[normalized] || normalized;
  return SERVER_CATALOG[canonicalId] || null;
}

export function isPromoActiveForProduct(product: CatalogProduct, now: Date = new Date()): boolean {
  if (!product.promo) return false;
  if (product.id === 'bloomlab') {
    return isChristmasOfferActive(now);
  }
  const t = now.getTime();
  return t >= new Date(product.promo.start).getTime() && t <= new Date(product.promo.end).getTime();
}

export function getCatalogUnitPriceTTC(product: CatalogProduct, now: Date = new Date()): number {
  if (isPromoActiveForProduct(product, now) && product.promo) {
    return product.promo.priceTTC;
  }
  return product.regularPriceTTC;
}

export interface CheckoutItemRequest {
  id: string;
  quantity: number;
}

export interface ValidatedCheckoutItem {
  id: string;
  name: string;
  quantity: number;
  unitPriceTTC: number;
  unitPriceCents: number;
  lineTotalTTC: number;
  lineTotalCents: number;
  weightGrams: number;
  lineWeightGrams: number;
  isDigital: boolean;
  isSubscription: boolean;
  subscriptionInterval?: 'month' | 'year';
  taux_tva: 20 | 5.5;
  shippingIncludedStandard: boolean;
  promoApplied: boolean;
}

export interface CalculatedCheckoutOrder {
  mode: 'payment' | 'subscription';
  items: ValidatedCheckoutItem[];
  subtotalTTC: number;
  subtotalCents: number;
  totalWeightGrams: number;
  billableShippingWeightGrams: number;
  allDigital: boolean;
  requiresShipping: boolean;
  shippingMethod: ShippingMethod | 'digital';
  shippingLabel: string;
  shippingTTC: number;
  shippingCents: number;
  totalTTC: number;
  totalCents: number;
  pickupPoint: PickupPoint | null;
}

export class CheckoutValidationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = 'CheckoutValidationError';
    this.status = status;
  }
}

const VALID_CARRIER_SET = new Set<ShippingMethod>([
  'mondialrelay',
  'colissimo',
  'laposte',
  'express',
]);

export function sanitizePickupPoint(
  raw: unknown,
  shippingMethod: ShippingMethod | 'digital'
): PickupPoint | null {
  if (shippingMethod !== 'mondialrelay' && shippingMethod !== 'laposte') {
    return null;
  }
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === 'string' ? obj.id.trim().slice(0, 80) : '';
  const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 140) : '';
  const address = typeof obj.address === 'string' ? obj.address.trim().slice(0, 180) : '';
  const postalCode = typeof obj.postalCode === 'string' ? obj.postalCode.trim().slice(0, 20) : '';
  const city = typeof obj.city === 'string' ? obj.city.trim().slice(0, 100) : '';
  const country = typeof obj.country === 'string' && obj.country.trim()
    ? obj.country.trim().slice(0, 10).toUpperCase()
    : 'FR';

  if (!id || !name || !postalCode || !city) {
    return null;
  }
  return {
    carrier: shippingMethod,
    id,
    name,
    address,
    postalCode,
    city,
    country,
  };
}

export function calculateCheckoutOrder(params: {
  items: unknown;
  shippingMethod?: unknown;
  pickupPoint?: unknown;
  lang?: 'fr' | 'en' | 'de';
  now?: Date;
  requirePickupPoint?: boolean;
}): CalculatedCheckoutOrder {
  const {
    items: rawItems,
    shippingMethod: rawShippingMethod,
    pickupPoint: rawPickupPoint,
    lang = 'fr',
    now = new Date(),
    requirePickupPoint = true,
  } = params;

  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new CheckoutValidationError('Le panier est vide.');
  }
  if (rawItems.length > 30) {
    throw new CheckoutValidationError('Trop de lignes dans le panier.');
  }

  // Merge duplicates by canonical ID while enforcing quantity 1..10 per SKU
  const merged = new Map<string, { product: CatalogProduct; quantity: number }>();

  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') {
      throw new CheckoutValidationError('Format de ligne panier invalide.');
    }
    const { id, quantity } = entry as Record<string, unknown>;
    const product = resolveCatalogProduct(id);
    if (!product) {
      throw new CheckoutValidationError(`Produit inconnu dans le catalogue : ${String(id ?? '')}`);
    }
    if (product.regularPriceTTC <= 0) {
      throw new CheckoutValidationError(`Produit gratuit non éligible au paiement : ${product.id}`);
    }
    const qtyNum = Number(quantity);
    if (!Number.isInteger(qtyNum) || qtyNum < 1 || qtyNum > 10) {
      throw new CheckoutValidationError(
        `Quantité invalide pour ${product.name} (entre 1 et 10 autorisés).`
      );
    }

    const existing = merged.get(product.id);
    const totalQty = (existing?.quantity ?? 0) + qtyNum;
    if (totalQty > 10) {
      throw new CheckoutValidationError(
        `Quantité maximale dépassée pour ${product.name} (maximum 10 par commande).`
      );
    }
    merged.set(product.id, { product, quantity: totalQty });
  }

  const items: ValidatedCheckoutItem[] = [];
  let subtotalCents = 0;
  let totalWeightGrams = 0;
  let hasSubscription = false;

  for (const { product, quantity } of merged.values()) {
    const promoApplied = isPromoActiveForProduct(product, now);
    const unitPriceTTC = getCatalogUnitPriceTTC(product, now);
    const unitPriceCents = Math.round(unitPriceTTC * 100);
    const lineTotalCents = unitPriceCents * quantity;
    const lineTotalTTC = Number((lineTotalCents / 100).toFixed(2));
    const lineWeightGrams = product.isDigital ? 0 : product.weightGrams * quantity;

    subtotalCents += lineTotalCents;
    totalWeightGrams += lineWeightGrams;
    if (product.isSubscription) {
      hasSubscription = true;
    }

    items.push({
      id: product.id,
      name: product.name,
      quantity,
      unitPriceTTC,
      unitPriceCents,
      lineTotalTTC,
      lineTotalCents,
      weightGrams: product.weightGrams,
      lineWeightGrams,
      isDigital: product.isDigital,
      isSubscription: product.isSubscription,
      subscriptionInterval: product.subscriptionInterval,
      taux_tva: product.taux_tva,
      shippingIncludedStandard: Boolean(product.shippingIncludedStandard),
      promoApplied,
    });
  }

  // Stripe refuse une session d'abonnement mêlant des périodicités différentes
  // (ex. Bloom Complet mensuel + Abonnement Intégral annuel) : on bloque avec un message clair.
  const subscriptionIntervals = new Set(
    items.filter((item) => item.isSubscription).map((item) => item.subscriptionInterval || 'month')
  );
  if (subscriptionIntervals.size > 1) {
    throw new CheckoutValidationError(
      'Un abonnement mensuel et un abonnement annuel ne peuvent pas être réglés dans la même commande. Merci de les commander séparément.'
    );
  }

  const physicalItems = items.filter((item) => !item.isDigital);
  const allDigital = physicalItems.length === 0;
  const requiresPhysicalShipping = !allDigital;

  let resolvedMethod: ShippingMethod | 'digital' = 'digital';
  let shippingTTC = 0;
  let billableShippingWeightGrams = 0;
  let shippingLabel =
    lang === 'de'
      ? 'Digitaler Zugang (kein Versand)'
      : lang === 'en'
      ? 'Digital access (no shipping)'
      : 'Accès numérique (sans livraison)';

  if (requiresPhysicalShipping) {
    const candidate = String(rawShippingMethod || '').trim().toLowerCase() as ShippingMethod;
    if (!VALID_CARRIER_SET.has(candidate)) {
      throw new CheckoutValidationError(
        `Mode de livraison invalide : ${String(rawShippingMethod || '')}`
      );
    }
    resolvedMethod = candidate;

    const onlyStandardIncludedSub =
      physicalItems.length === 1 && physicalItems[0].shippingIncludedStandard;

    if (onlyStandardIncludedSub && candidate !== 'express') {
      billableShippingWeightGrams = 0;
      shippingTTC = 0;
    } else if (candidate === 'express') {
      billableShippingWeightGrams = totalWeightGrams;
      shippingTTC = getCarrierRateByWeight('express', billableShippingWeightGrams);
    } else {
      billableShippingWeightGrams = physicalItems
        .filter((item) => !item.shippingIncludedStandard)
        .reduce((sum, item) => sum + item.lineWeightGrams, 0);
      shippingTTC = getCarrierRateByWeight(candidate, billableShippingWeightGrams);
    }

    const carrierMeta = SHIPPING_CARRIERS.find((c) => c.id === candidate);
    shippingLabel = carrierMeta ? carrierMeta.label[lang] : candidate;
  }

  const pickupPoint = sanitizePickupPoint(rawPickupPoint, resolvedMethod);
  if (
    requirePickupPoint &&
    requiresPhysicalShipping &&
    (resolvedMethod === 'mondialrelay' || resolvedMethod === 'laposte') &&
    !pickupPoint
  ) {
    throw new CheckoutValidationError(
      resolvedMethod === 'mondialrelay'
        ? 'Veuillez sélectionner un Point Relais® Mondial Relay avant de procéder au paiement.'
        : 'Veuillez sélectionner un Point de retrait Colissimo avant de procéder au paiement.'
    );
  }

  const shippingCents = Math.round(shippingTTC * 100);
  const totalCents = subtotalCents + shippingCents;

  return {
    mode: hasSubscription ? 'subscription' : 'payment',
    items,
    subtotalTTC: Number((subtotalCents / 100).toFixed(2)),
    subtotalCents,
    totalWeightGrams,
    billableShippingWeightGrams,
    allDigital,
    requiresShipping: requiresPhysicalShipping,
    shippingMethod: resolvedMethod,
    shippingLabel,
    shippingTTC: Number((shippingCents / 100).toFixed(2)),
    shippingCents,
    totalTTC: Number((totalCents / 100).toFixed(2)),
    totalCents,
    pickupPoint,
  };
}
