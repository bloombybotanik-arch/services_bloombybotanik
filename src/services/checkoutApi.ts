import { PickupPoint, ShippingMethod } from '../lib/shippingUtils';

export interface CheckoutClientItem {
  id: string;
  quantity?: number;
}

export interface StartStripeCheckoutParams {
  items: CheckoutClientItem[];
  shippingMethod: ShippingMethod;
  pickupPoint?: PickupPoint | null;
  lang?: 'fr' | 'en' | 'de';
  userId?: string | null;
  customerEmail?: string | null;
}

export function redirectToExternalCheckout(url: string): void {
  if (typeof window === 'undefined' || !url) return;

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
      // Cross-origin opener restriction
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

export async function startStripeCheckout(
  params: StartStripeCheckoutParams
): Promise<{ url: string; sessionId: string }> {
  const sanitizedItems = (Array.isArray(params.items) ? params.items : [])
    .filter((item) => item && typeof item.id === 'string' && item.id.trim().length > 0)
    .map((item) => ({
      id: item.id.trim(),
      quantity: Math.min(10, Math.max(1, Math.round(Number(item.quantity ?? 1)))),
    }));

  const response = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: sanitizedItems,
      shippingMethod: params.shippingMethod,
      pickupPoint: params.pickupPoint || null,
      lang: params.lang || 'fr',
      ...(params.userId ? { userId: params.userId } : {}),
      ...(params.customerEmail ? { customerEmail: params.customerEmail } : {}),
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      data?.error ||
        (params.lang === 'de'
          ? 'Die Stripe-Zahlungssitzung konnte nicht gestartet werden.'
          : params.lang === 'en'
          ? 'Unable to start Stripe Checkout session.'
          : "Impossible d'initialiser la session de paiement Stripe.")
    );
  }

  if (!data?.url) {
    throw new Error('URL Stripe Checkout manquante dans la réponse serveur.');
  }

  redirectToExternalCheckout(data.url);
  return { url: data.url, sessionId: data.sessionId };
}
