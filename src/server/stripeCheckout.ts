import type Stripe from 'stripe';
import type { Firestore } from 'firebase-admin/firestore';
import {
  CalculatedCheckoutOrder,
  CheckoutValidationError,
  SERVER_CATALOG,
  calculateCheckoutOrder,
  resolveCatalogProduct,
} from './catalog';
import { PickupPoint, formatWeightLabel } from '../lib/shippingUtils';

export interface CreateCheckoutSessionParams {
  body: unknown;
  origin?: string;
  getStripe: () => Promise<Stripe>;
  now?: Date;
}

export interface CreateCheckoutSessionResult {
  url: string;
  sessionId: string;
  orderSummary: CalculatedCheckoutOrder;
}

function resolveBaseUrl(origin?: string): string {
  const envUrl = (process.env.APP_URL || '').trim();
  if (envUrl && envUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  const cleanOrigin = (origin || '').trim();
  if (cleanOrigin && /^https?:\/\//i.test(cleanOrigin)) {
    return cleanOrigin.replace(/\/+$/, '');
  }
  return 'https://bloombybotanik.com';
}

function resolveLang(raw: unknown): 'fr' | 'en' | 'de' {
  if (raw === 'en') return 'en';
  if (raw === 'de') return 'de';
  return 'fr';
}

function serializeCompactItems(order: CalculatedCheckoutOrder): string {
  const compact = order.items.map((item) => ({
    id: item.id,
    q: item.quantity,
    p: item.unitPriceTTC,
  }));
  const json = JSON.stringify(compact);
  if (json.length <= 490) return json;
  return JSON.stringify(
    order.items.slice(0, 12).map((item) => ({ id: item.id, q: item.quantity }))
  ).slice(0, 490);
}

export async function createCheckoutSession(
  params: CreateCheckoutSessionParams
): Promise<CreateCheckoutSessionResult> {
  const { body, origin, getStripe, now = new Date() } = params;
  const payload = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  const lang = resolveLang(payload.lang);

  const order = calculateCheckoutOrder({
    items: payload.items,
    shippingMethod: payload.shippingMethod,
    pickupPoint: payload.pickupPoint,
    lang,
    now,
    requirePickupPoint: true,
  });

  const stripe = await getStripe();
  const baseUrl = resolveBaseUrl(origin);
  const langPrefix = lang === 'en' ? '/en' : lang === 'de' ? '/de' : '';
  const successUrl = `${baseUrl}${langPrefix}/merci/?session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = `${baseUrl}${langPrefix}/panier/`;

  const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = order.items.map((item) => ({
    price_data: {
      currency: 'eur',
      unit_amount: item.unitPriceCents,
      product_data: {
        name: item.name,
        metadata: {
          catalogId: item.id,
          weightGrams: String(item.weightGrams),
          tauxTva: String(item.taux_tva),
        },
      },
      ...(item.isSubscription
        ? {
            recurring: {
              interval: item.subscriptionInterval || 'month',
            },
          }
        : {}),
    },
    quantity: item.quantity,
  }));

  // Stripe Checkout forbids `shipping_options` in `mode: 'subscription'`.
  // In subscription mode with a billable shipping cost, add a one-time shipping line item.
  if (order.mode === 'subscription' && order.requiresShipping && order.shippingCents > 0) {
    line_items.push({
      price_data: {
        currency: 'eur',
        unit_amount: order.shippingCents,
        product_data: {
          name: `Livraison — ${order.shippingLabel}`,
        },
      },
      quantity: 1,
    });
  }

  const metadata: Record<string, string> = {
    source: 'web_checkout',
    lang,
    mode: order.mode,
    shippingMethod: order.shippingMethod,
    shippingLabel: order.shippingLabel.slice(0, 120),
    shippingPrice: order.shippingTTC.toFixed(2),
    subtotal: order.subtotalTTC.toFixed(2),
    total: order.totalTTC.toFixed(2),
    totalWeightGrams: String(order.totalWeightGrams),
    items: serializeCompactItems(order),
  };

  if (typeof payload.userId === 'string' && payload.userId.trim()) {
    metadata.userId = payload.userId.trim().slice(0, 120);
  }

  if (order.pickupPoint) {
    metadata.pickupPointCarrier = order.pickupPoint.carrier;
    metadata.pickupPointId = order.pickupPoint.id.slice(0, 80);
    metadata.pickupPointName = order.pickupPoint.name.slice(0, 140);
    metadata.pickupPointAddress = order.pickupPoint.address.slice(0, 180);
    metadata.pickupPointPostalCode = order.pickupPoint.postalCode.slice(0, 20);
    metadata.pickupPointCity = order.pickupPoint.city.slice(0, 100);
    metadata.pickupPointCountry = order.pickupPoint.country.slice(0, 10);
  }

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: order.mode,
    line_items,
    success_url: successUrl,
    cancel_url: cancelUrl,
    locale: lang,
    allow_promotion_codes: false,
    metadata,
  };

  if (typeof payload.customerEmail === 'string' && payload.customerEmail.includes('@')) {
    sessionParams.customer_email = payload.customerEmail.trim().slice(0, 180);
  }

  if (order.requiresShipping) {
    sessionParams.shipping_address_collection = {
      allowed_countries: ['FR', 'BE', 'LU', 'MC', 'CH', 'DE'],
    };
    sessionParams.phone_number_collection = { enabled: true };

    if (order.mode === 'payment') {
      const weightLabel = formatWeightLabel(order.totalWeightGrams, lang);
      sessionParams.shipping_options = [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: {
              amount: order.shippingCents,
              currency: 'eur',
            },
            display_name: `${order.shippingLabel} (${weightLabel})`,
          },
        },
      ];
    }
  }

  const session = await stripe.checkout.sessions.create(sessionParams);
  if (!session.url) {
    throw new CheckoutValidationError('Impossible de créer la session de paiement Stripe.', 502);
  }

  return {
    url: session.url,
    sessionId: session.id,
    orderSummary: order,
  };
}

export interface OrderRecordItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  weightGrams?: number;
  taux_tva?: 20 | 5.5;
}

export interface PersistedOrderData {
  orderId: string;
  stripeSessionId?: string;
  stripePaymentIntentId?: string | null;
  stripeSubscriptionId?: string | null;
  mode?: string;
  userId: string | null;
  email: string;
  customerName: string;
  phone?: string;
  address: string;
  items: OrderRecordItem[];
  shippingMethod: string;
  shippingLabel?: string;
  shippingPrice: number;
  subtotal: number;
  total: number;
  totalWeightGrams: number;
  pickupPoint: PickupPoint | null;
  lang: string;
  status: 'pending' | 'paid' | 'shipped' | 'canceled';
  createdAt: string;
  updatedAt: string;
}

export interface WebhookDeps {
  getDb: () => Promise<Firestore>;
  handleSuccessfulOrder: (orderData: PersistedOrderData, orderId: string) => Promise<void>;
}

function parsePickupPointFromMetadata(metadata: Record<string, string | undefined>): PickupPoint | null {
  const id = metadata.pickupPointId?.trim();
  const name = metadata.pickupPointName?.trim();
  const postalCode = metadata.pickupPointPostalCode?.trim();
  const city = metadata.pickupPointCity?.trim();
  if (!id || !name || !postalCode || !city) return null;
  const carrier = metadata.pickupPointCarrier === 'laposte' ? 'laposte' : 'mondialrelay';
  return {
    carrier,
    id,
    name,
    address: metadata.pickupPointAddress?.trim() || '',
    postalCode,
    city,
    country: metadata.pickupPointCountry?.trim() || 'FR',
  };
}

function parseItemsFromMetadata(metadata: Record<string, string | undefined>): OrderRecordItem[] {
  if (!metadata.items) return [];
  try {
    const parsed = JSON.parse(metadata.items);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((entry: any) => {
      const id = String(entry.id || '');
      const catalogProd = resolveCatalogProduct(id) || SERVER_CATALOG[id];
      const quantity = Math.max(1, Number(entry.q || entry.quantity || 1));
      const price = Number(entry.p ?? entry.price ?? catalogProd?.regularPriceTTC ?? 0);
      return {
        id: catalogProd?.id || id,
        name: catalogProd?.name || id,
        price,
        quantity,
        weightGrams: catalogProd?.weightGrams,
        taux_tva: catalogProd?.taux_tva,
      };
    });
  } catch {
    return [];
  }
}

function formatStripeAddress(addr: any): string {
  if (!addr) return '';
  const parts = [
    addr.line1,
    addr.line2,
    [addr.postal_code, addr.city].filter(Boolean).join(' '),
    addr.country,
  ].filter(Boolean);
  return parts.join(', ');
}

export async function processStripeWebhookEvent(
  event: Stripe.Event,
  deps: WebhookDeps
): Promise<{
  received: boolean;
  ignored?: boolean;
  duplicate?: boolean;
  orderId?: string;
}> {
  if (event.type !== 'checkout.session.completed' && event.type !== 'payment_intent.succeeded') {
    return { received: true, ignored: true };
  }

  const firestore = await deps.getDb();
  const nowIso = new Date().toISOString();

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session & {
      shipping_details?: { name?: string | null; address?: any } | null;
    };
    const metadata = (session.metadata || {}) as Record<string, string | undefined>;
    const orderId = metadata.orderId || session.id;
    if (!orderId) {
      return { received: true, ignored: true };
    }

    const eventRef = firestore.collection('processed_stripe_events').doc(event.id);
    const orderRef = firestore.collection('orders').doc(orderId);

    const txResult = await firestore.runTransaction(async (tx) => {
      const eventSnap = await tx.get(eventRef);
      if (eventSnap.exists) {
        return { duplicate: true as const };
      }

      const orderSnap = await tx.get(orderRef);
      const existingData = orderSnap.exists ? (orderSnap.data() as any) : null;
      if (existingData?.status === 'paid') {
        tx.set(eventRef, {
          eventId: event.id,
          eventType: event.type,
          orderId,
          sessionId: session.id,
          duplicateOrderGuard: true,
          processedAt: nowIso,
        });
        return { duplicate: true as const };
      }

      const items =
        Array.isArray(existingData?.items) && existingData.items.length > 0
          ? existingData.items
          : parseItemsFromMetadata(metadata);

      const pickupPoint = existingData?.pickupPoint || parsePickupPointFromMetadata(metadata);
      const shippingMethod = existingData?.shippingMethod || metadata.shippingMethod || 'colissimo';
      const shippingLabel = existingData?.shippingLabel || metadata.shippingLabel || shippingMethod;
      const shippingPrice = Number(
        existingData?.shippingPrice ??
          metadata.shippingPrice ??
          (session.total_details?.amount_shipping ? session.total_details.amount_shipping / 100 : 0)
      );
      const total =
        session.amount_total != null
          ? Number((session.amount_total / 100).toFixed(2))
          : Number(existingData?.total ?? metadata.total ?? 0);
      const subtotal = Number(
        existingData?.subtotal ??
          metadata.subtotal ??
          Math.max(0, Number((total - shippingPrice).toFixed(2)))
      );

      const customerEmail =
        session.customer_details?.email ||
        session.customer_email ||
        existingData?.email ||
        '';
      const customerName =
        session.shipping_details?.name ||
        session.customer_details?.name ||
        existingData?.customerName ||
        'Client Bloom';

      const formattedAddress =
        formatStripeAddress(session.shipping_details?.address) ||
        formatStripeAddress(session.customer_details?.address) ||
        (pickupPoint
          ? `${pickupPoint.name}, ${pickupPoint.address}, ${pickupPoint.postalCode} ${pickupPoint.city}`
          : existingData?.address || '');

      const persisted: PersistedOrderData = {
        orderId,
        stripeSessionId: session.id,
        stripePaymentIntentId:
          typeof session.payment_intent === 'string' ? session.payment_intent : null,
        stripeSubscriptionId:
          typeof session.subscription === 'string' ? session.subscription : null,
        mode: metadata.mode || session.mode || 'payment',
        userId: metadata.userId || existingData?.userId || null,
        email: customerEmail,
        customerName,
        phone: session.customer_details?.phone || existingData?.phone || '',
        address: formattedAddress,
        items,
        shippingMethod,
        shippingLabel,
        shippingPrice,
        subtotal,
        total,
        totalWeightGrams: Number(existingData?.totalWeightGrams ?? metadata.totalWeightGrams ?? 0),
        pickupPoint,
        lang: metadata.lang || existingData?.lang || 'fr',
        status: 'paid',
        createdAt: existingData?.createdAt || nowIso,
        updatedAt: nowIso,
      };

      tx.set(eventRef, {
        eventId: event.id,
        eventType: event.type,
        orderId,
        sessionId: session.id,
        processedAt: nowIso,
      });
      tx.set(orderRef, persisted, { merge: true });

      return { duplicate: false as const, orderId, orderData: persisted };
    });

    if (txResult.duplicate) {
      return { received: true, duplicate: true, orderId };
    }

    await deps.handleSuccessfulOrder(txResult.orderData, txResult.orderId);
    return { received: true, duplicate: false, orderId: txResult.orderId };
  }

  // Backward compatibility: legacy PaymentIntent flow if an order already exists
  const paymentIntent = event.data.object as Stripe.PaymentIntent;
  const legacyOrderId = paymentIntent.metadata?.orderId;
  if (!legacyOrderId) {
    return { received: true, ignored: true };
  }

  const eventRef = firestore.collection('processed_stripe_events').doc(event.id);
  const orderRef = firestore.collection('orders').doc(legacyOrderId);

  const txResult = await firestore.runTransaction(async (tx) => {
    const eventSnap = await tx.get(eventRef);
    if (eventSnap.exists) return { duplicate: true as const };

    const orderSnap = await tx.get(orderRef);
    if (!orderSnap.exists) return { notFound: true as const };

    const existing = orderSnap.data() as PersistedOrderData;
    if (existing.status === 'paid') {
      tx.set(eventRef, {
        eventId: event.id,
        eventType: event.type,
        orderId: legacyOrderId,
        processedAt: nowIso,
      });
      return { duplicate: true as const };
    }

    const updatedOrder: PersistedOrderData = {
      ...existing,
      orderId: legacyOrderId,
      stripePaymentIntentId: paymentIntent.id,
      status: 'paid',
      updatedAt: nowIso,
    };

    tx.set(eventRef, {
      eventId: event.id,
      eventType: event.type,
      orderId: legacyOrderId,
      processedAt: nowIso,
    });
    tx.set(orderRef, { status: 'paid', updatedAt: nowIso }, { merge: true });

    return { duplicate: false as const, orderId: legacyOrderId, orderData: updatedOrder };
  });

  if ('notFound' in txResult && txResult.notFound) {
    return { received: true, ignored: true };
  }
  if ('duplicate' in txResult && txResult.duplicate) {
    return { received: true, duplicate: true, orderId: legacyOrderId };
  }

  await deps.handleSuccessfulOrder(txResult.orderData, txResult.orderId);
  return { received: true, duplicate: false, orderId: txResult.orderId };
}
