import { isBloomLabSoloItemId, isChristmasOfferActive } from './christmasOffer';

export const BLOOMLAB_SOLO_OFFER_LINK = 'https://buy.stripe.com/8x29ATcbO9oG4HU3104ko00'; // 209 €
export const BLOOMLAB_SOLO_REGULAR_LINK = 'https://buy.stripe.com/5kQaEX7VydEW1vI5984ko01'; // 229 €
export const COFFRET_DECOUVERTE_LINK = 'https://buy.stripe.com/9B6eVda3GeJ01vI1WW4ko02'; // 269 €

export function getBloomLabSoloLink(now: Date = new Date()): string {
  return isChristmasOfferActive(now) ? BLOOMLAB_SOLO_OFFER_LINK : BLOOMLAB_SOLO_REGULAR_LINK;
}

export function isCoffretDecouverteItemId(id?: string): boolean {
  const normalized = (id || '').trim().toLowerCase();
  return normalized === 'coffret-decouverte-bloomlab';
}

export function getStripeLinkForProductId(
  id?: string,
  now: Date = new Date()
): string | null {
  if (isBloomLabSoloItemId(id)) {
    return getBloomLabSoloLink(now);
  }
  if (isCoffretDecouverteItemId(id)) {
    return COFFRET_DECOUVERTE_LINK;
  }
  return null;
}

export function getSingleStripePaymentLinkForCart(
  items: Array<{ id?: string; quantity?: number }>,
  now: Date = new Date()
): string | null {
  if (!Array.isArray(items) || items.length !== 1) {
    return null;
  }
  const item = items[0];
  if ((item?.quantity ?? 1) !== 1) {
    return null;
  }
  return getStripeLinkForProductId(item?.id, now);
}

export function openStripePaymentLink(url: string): void {
  if (typeof window === 'undefined' || !url) {
    return;
  }

  let inIframe = false;
  try {
    inIframe = window.self !== window.top;
  } catch {
    inIframe = true;
  }

  if (!inIframe) {
    window.location.assign(url);
    return;
  }

  const newWindow = window.open(url, '_blank');
  if (newWindow) {
    try {
      newWindow.opener = null;
    } catch {
      // Ignore if opener cannot be modified
    }
    return;
  }

  try {
    if (window.top) {
      window.top.location.href = url;
      return;
    }
  } catch {
    // Cross-origin iframe blocks top navigation
  }

  window.location.assign(url);
}

export function getCartFallbackMessage(lang: string = 'fr'): string {
  if (lang === 'de') {
    return 'Für diesen Warenkorb schreiben Sie uns bitte an contact@bloombybotanik.com: Wir senden Ihnen innerhalb von 24 Stunden einen sicheren Zahlungslink.';
  }
  if (lang === 'en') {
    return 'For this cart, please write to us at contact@bloombybotanik.com: we will send you a secure payment link within 24 hours.';
  }
  return 'Pour ce panier, écrivez-nous à contact@bloombybotanik.com : nous vous envoyons un lien de paiement sécurisé sous 24 h.';
}

export function getEmailOrderButtonLabel(lang: string = 'fr'): string {
  if (lang === 'de') {
    return 'Per E-Mail bestellen';
  }
  if (lang === 'en') {
    return 'Email us to order';
  }
  return 'Nous écrire pour commander';
}

export function buildOrderMailtoHref(
  items: Array<{ name?: string; title?: string; quantity?: number }>
): string {
  const lines = (Array.isArray(items) ? items : [])
    .filter(Boolean)
    .map((item) => {
      const label = (item.name || item.title || 'Article').trim();
      const qty = item.quantity ?? 1;
      return `- ${label} x ${qty}`;
    });
  const body = lines.join('\n');
  const params = new URLSearchParams({
    subject: 'Commande',
    body,
  });
  return `mailto:contact@bloombybotanik.com?${params.toString().replace(/\+/g, '%20')}`;
}

export function getPaymentTrustBadgeText(lang: string = 'fr'): string {
  if (lang === 'de') {
    return 'Sichere Zahlung mit Stripe · Karte, PayPal, Klarna';
  }
  if (lang === 'en') {
    return 'Secure payment by Stripe · Card, PayPal, Klarna';
  }
  return 'Paiement sécurisé Stripe · Carte, PayPal, Klarna 3x sans frais';
}
