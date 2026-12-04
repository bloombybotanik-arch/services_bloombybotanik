import { isChristmasOfferActive } from './christmasOffer';

export const STRIPE_PAYMENT_LINKS = {
  coffretDecouverte: 'https://buy.stripe.com/9B6eVda3GeJ01vI1WW4ko02',
  bloomLabSoloChristmas: 'https://buy.stripe.com/8x29ATcbO9oG4HU3104ko00',
  bloomLabSoloRegular: 'https://buy.stripe.com/5kQaEX7VydEW1vI5984ko01',
} as const;

export function isCoffretDecouverteItemId(id?: string): boolean {
  const normalized = (id || '').trim().toLowerCase();
  return normalized === 'coffret-decouverte-bloomlab';
}

export function isSingleCoffretOrBloomLab(items: any[]): boolean {
  if (!Array.isArray(items) || items.length !== 1) return false;
  const item = items[0];
  const qty = Number(item?.quantity || 1);
  if (qty !== 1) return false;
  const id = String(item?.id || '').trim().toLowerCase();
  return id === 'coffret-decouverte-bloomlab' || id === 'bloomlab' || id === 'bloomlab-solo';
}

export function getStripePaymentLinkUrl(itemId?: string, now: Date = new Date()): string | null {
  const id = String(itemId || '').trim().toLowerCase();
  if (id === 'coffret-decouverte-bloomlab') {
    return STRIPE_PAYMENT_LINKS.coffretDecouverte;
  }
  if (id === 'bloomlab' || id === 'bloomlab-solo') {
    return isChristmasOfferActive(now)
      ? STRIPE_PAYMENT_LINKS.bloomLabSoloChristmas
      : STRIPE_PAYMENT_LINKS.bloomLabSoloRegular;
  }
  return null;
}

export function openStripePaymentLink(itemId?: string, now: Date = new Date()): void {
  const url = getStripePaymentLinkUrl(itemId, now);
  if (!url) return;
  let inIframe = false;
  try {
    inIframe = window.self !== window.top;
  } catch {
    inIframe = true;
  }
  if (inIframe) {
    window.open(url, '_blank', 'noopener');
  } else {
    window.location.href = url;
  }
}

export function getCartFallbackMessage(items: any[], lang: string = 'fr'): string {
  const itemList = items.map(i => `${i.quantity || 1}x ${i.name || i.id}`).join(', ');
  if (lang === 'de') {
    return `Hallo, ich möchte folgende Artikel bestellen: ${itemList}. Bitte senden Sie mir die Zahlungsdetails.`;
  }
  if (lang === 'en') {
    return `Hello, I would like to order the following items: ${itemList}. Please send me the payment details.`;
  }
  return `Bonjour, je souhaite commander les articles suivants : ${itemList}. Merci de m'indiquer les modalités de règlement.`;
}

export function getPaymentTrustBadgeText(lang: string = 'fr'): string {
  if (lang === 'de') {
    return 'Sichere Zahlung mit Stripe · Karte, PayPal';
  }
  if (lang === 'en') {
    return 'Secure payment by Stripe · Card, PayPal';
  }
  return 'Paiement sécurisé Stripe · Carte, PayPal';
}
