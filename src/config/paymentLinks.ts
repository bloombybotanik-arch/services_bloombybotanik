export function isCoffretDecouverteItemId(id?: string): boolean {
  const normalized = (id || '').trim().toLowerCase();
  return normalized === 'coffret-decouverte-bloomlab';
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
