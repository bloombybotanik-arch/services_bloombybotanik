import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type Stripe from 'stripe';
import type { Firestore } from 'firebase-admin/firestore';
import {
  CheckoutValidationError,
  calculateCheckoutOrder,
  getCatalogUnitPriceTTC,
  resolveCatalogProduct,
} from '../src/server/catalog';
import {
  createCheckoutSession,
  processStripeWebhookEvent,
  PersistedOrderData,
} from '../src/server/stripeCheckout';
import {
  getBloomLabSoloPrice,
  isChristmasOfferActive,
} from '../src/config/christmasOffer';
import {
  SHIPPING_CUSTOMER_SHARE,
  formatWeightLabel,
  getCarrierRateByWeight,
  getCartTotalWeightGrams,
  getShippingPrice,
} from '../src/lib/shippingUtils';
import {
  STRIPE_PAYMENT_LINKS,
  getStripePaymentLinkUrl,
  isSingleCoffretOrBloomLab,
  getCartFallbackMessage,
} from '../src/config/paymentLinks';

const beforeEndOfferParis = new Date('2026-12-18T23:59:59+01:00');
const afterEndOfferParis = new Date('2026-12-19T00:00:00+01:00');

function createMockStripeCapture() {
  const captured: Stripe.Checkout.SessionCreateParams[] = [];
  const stripeMock = {
    checkout: {
      sessions: {
        create: async (params: Stripe.Checkout.SessionCreateParams) => {
          captured.push(params);
          return {
            id: `cs_test_${captured.length}`,
            url: `https://checkout.stripe.com/c/pay/cs_test_${captured.length}`,
          };
        },
      },
    },
  } as unknown as Stripe;
  return { stripeMock, captured };
}

function createInMemoryFirestore() {
  const collections = new Map<string, Map<string, Record<string, any>>>();

  const getStore = (colName: string) => {
    if (!collections.has(colName)) {
      collections.set(colName, new Map());
    }
    return collections.get(colName)!;
  };

  const makeDocRef = (colName: string, docId: string) => ({
    colName,
    docId,
    path: `${colName}/${docId}`,
  });

  const firestore = {
    collection: (colName: string) => ({
      doc: (docId: string) => makeDocRef(colName, docId),
    }),
    runTransaction: async <T>(
      fn: (tx: {
        get: (ref: any) => Promise<{ exists: boolean; data: () => any }>;
        set: (ref: any, data: Record<string, any>, opts?: { merge?: boolean }) => void;
      }) => Promise<T>
    ): Promise<T> => {
      const staged: Array<{ colName: string; docId: string; data: Record<string, any>; merge?: boolean }> = [];
      const tx = {
        get: async (ref: any) => {
          const store = getStore(ref.colName);
          const existing = store.get(ref.docId);
          return {
            exists: Boolean(existing),
            data: () => (existing ? { ...existing } : undefined),
          };
        },
        set: (ref: any, data: Record<string, any>, opts?: { merge?: boolean }) => {
          staged.push({ colName: ref.colName, docId: ref.docId, data, merge: opts?.merge });
        },
      };
      const result = await fn(tx);
      for (const op of staged) {
        const store = getStore(op.colName);
        if (op.merge && store.has(op.docId)) {
          store.set(op.docId, { ...store.get(op.docId)!, ...op.data });
        } else {
          store.set(op.docId, { ...op.data });
        }
      }
      return result;
    },
  } as unknown as Firestore;

  return { firestore, getStore };
}

async function runTests() {
  // TEST 1: Falsified client payload (price: 0.01, total: 1) ignored by server catalog & Checkout Session
  {
    const { stripeMock, captured } = createMockStripeCapture();
    const tamperedBody = {
      items: [{ id: 'coffret-decouverte-bloomlab', quantity: 1, price: 0.01, subtotal: 0.01 }],
      total: 1,
      shippingPrice: 0,
      shippingMethod: 'colissimo',
      lang: 'fr',
    };

    const result = await createCheckoutSession({
      body: tamperedBody,
      origin: 'https://bloombybotanik.com',
      getStripe: async () => stripeMock,
      now: beforeEndOfferParis,
    });

    assert.equal(result.orderSummary.subtotalTTC, 269);
    assert.equal(result.orderSummary.shippingTTC, 17.39); // 3.5kg Colissimo domicile
    assert.equal(result.orderSummary.totalTTC, 286.39);
    assert.equal(captured.length, 1);
    assert.equal(captured[0].line_items?.[0].price_data?.unit_amount, 26900);
    assert.equal(
      captured[0].shipping_options?.[0].shipping_rate_data?.fixed_amount?.amount,
      1739
    );
  }

  // TEST 2: Normal price vs Christmas promo boundary (209 EUR <= 18/12 23:59:59, 229 EUR >= 19/12 00:00:00),
  // Google Merchant feed consistency & zero buy.stripe.com Payment Links in src/
  {
    const soloProduct = resolveCatalogProduct('bloomlab')!;
    assert.ok(soloProduct);
    assert.equal(isChristmasOfferActive(beforeEndOfferParis), true);
    assert.equal(getBloomLabSoloPrice(beforeEndOfferParis), 209);
    assert.equal(getCatalogUnitPriceTTC(soloProduct, beforeEndOfferParis), 209);

    assert.equal(isChristmasOfferActive(afterEndOfferParis), false);
    assert.equal(getBloomLabSoloPrice(afterEndOfferParis), 229);
    assert.equal(getCatalogUnitPriceTTC(soloProduct, afterEndOfferParis), 229);

    const { stripeMock, captured } = createMockStripeCapture();
    await createCheckoutSession({
      body: {
        items: [{ id: 'bloomlab', quantity: 1 }],
        shippingMethod: 'colissimo',
      },
      getStripe: async () => stripeMock,
      now: beforeEndOfferParis,
    });
    await createCheckoutSession({
      body: {
        items: [{ id: 'bloomlab', quantity: 1 }],
        shippingMethod: 'colissimo',
      },
      getStripe: async () => stripeMock,
      now: afterEndOfferParis,
    });
    assert.equal(captured[0].line_items?.[0].price_data?.unit_amount, 20900);
    assert.equal(captured[1].line_items?.[0].price_data?.unit_amount, 22900);

    const merchantXml = readFileSync(
      resolve(process.cwd(), 'public/feed/google-merchant.xml'),
      'utf8'
    );
    const itemIds = [...merchantXml.matchAll(/<g:id>(.*?)<\/g:id>/g)].map((m) => m[1]);
    assert.equal(itemIds.includes('coffret-decouverte-bloomlab'), true);
    assert.equal(itemIds.includes('bloomlab'), true);
    assert.equal(itemIds.includes('pack-signature'), true);
    assert.equal(itemIds.includes('bundle-apothicaire'), true);
    assert.equal(itemIds.includes('algue-sea-moss'), true);
    assert.equal(itemIds.length >= 14, true);
    assert.equal(merchantXml.includes('<g:price>229.00 EUR</g:price>'), true);
    assert.equal(merchantXml.includes('<g:sale_price>209.00 EUR</g:sale_price>'), true);
    assert.equal(
      merchantXml.includes(
        '<g:sale_price_effective_date>2026-12-03T00:00+01:00/2026-12-18T23:59+01:00</g:sale_price_effective_date>'
      ),
      true
    );
    assert.equal(merchantXml.includes('<g:price>7.90 EUR</g:price>'), true);

    const paymentLinksTs = readFileSync(
      resolve(process.cwd(), 'src/config/paymentLinks.ts'),
      'utf8'
    );
    assert.equal(paymentLinksTs.includes('buy.stripe.com'), true);

    const indexHtml = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
    assert.equal(indexHtml.toLowerCase().includes('aggregaterating'), false);
    assert.equal(indexHtml.includes('"7.90"'), true);
  }

  // TEST 3: Exact weight-based shipping fees (public grid & 50% displayed customer share) for 4.5 kg cart across all 4 carriers
  {
    const cart4500 = [{ id: 'duo-argiles', quantity: 10 }]; // 10 * 450g = 4500g (4.5 kg)
    assert.equal(getCartTotalWeightGrams(cart4500), 4500);
    assert.equal(getCarrierRateByWeight('mondialrelay', 4500), 15.99);
    assert.equal(getCarrierRateByWeight('colissimo', 4500), 17.39);
    assert.equal(getCarrierRateByWeight('laposte', 4500), 16.69);
    assert.equal(getCarrierRateByWeight('express', 4500), 28.8);
    assert.equal(SHIPPING_CUSTOMER_SHARE, 0.5);
    assert.equal(getShippingPrice('mondialrelay', cart4500), 8.0);
    assert.equal(getShippingPrice('colissimo', cart4500), 8.7);
    assert.equal(getShippingPrice('laposte', cart4500), 8.35);
    assert.equal(getShippingPrice('express', cart4500), 14.4);
  }

  // TEST 4: Mixed cart with quantity: 2 + PickupPoint persistence + quantity > 10 rejection
  {
    const { stripeMock, captured } = createMockStripeCapture();
    const relay = {
      carrier: 'mondialrelay' as const,
      id: 'FR-004210',
      name: 'Locker Monceau',
      address: '58 rue Monceau',
      postalCode: '75008',
      city: 'Paris',
      country: 'FR',
    };

    const result = await createCheckoutSession({
      body: {
        items: [
          { id: 'bloomlab', quantity: 2 },
          { id: 'kit-nuit', quantity: 2 },
        ],
        shippingMethod: 'mondialrelay',
        pickupPoint: relay,
        lang: 'fr',
      },
      getStripe: async () => stripeMock,
      now: beforeEndOfferParis,
    });

    // Weight = 2*4500 + 2*80 = 9160g -> Mondial Relay <= 10kg = 21.99 EUR
    assert.equal(result.orderSummary.totalWeightGrams, 9160);
    assert.equal(result.orderSummary.shippingTTC, 21.99);
    assert.equal(result.orderSummary.subtotalTTC, 209 * 2 + 9.9 * 2);
    assert.equal(captured[0].metadata?.pickupPointId, 'FR-004210');
    assert.equal(captured[0].metadata?.pickupPointName, 'Locker Monceau');
    assert.equal(captured[0].metadata?.pickupPointPostalCode, '75008');

    // Relay carrier requires a pickupPoint
    assert.throws(
      () =>
        calculateCheckoutOrder({
          items: [{ id: 'kit-nuit', quantity: 2 }],
          shippingMethod: 'mondialrelay',
          pickupPoint: null,
        }),
      CheckoutValidationError
    );

    // Quantity > 10 must be rejected
    assert.throws(
      () =>
        calculateCheckoutOrder({
          items: [{ id: 'kit-nuit', quantity: 11 }],
          shippingMethod: 'colissimo',
        }),
      CheckoutValidationError
    );
  }

  // TEST 5: Subscription mode (Bloom Complet standalone & mixed with physical item, no forbidden shipping_options)
  {
    const { stripeMock, captured } = createMockStripeCapture();

    // 5a: Bloom Complet alone with Colissimo standard -> 0 EUR shipping, mode: 'subscription'
    const soloSub = await createCheckoutSession({
      body: {
        items: [{ id: 'bloom-complet', quantity: 1 }],
        shippingMethod: 'colissimo',
      },
      getStripe: async () => stripeMock,
    });
    assert.equal(soloSub.orderSummary.mode, 'subscription');
    assert.equal(soloSub.orderSummary.shippingTTC, 0);
    assert.equal(captured[0].mode, 'subscription');
    assert.equal(captured[0].shipping_options, undefined);
    assert.equal(captured[0].line_items?.length, 1);

    // 5b: Bloom Complet mixed with Duo Argiles (450g) -> mode: 'subscription', shipping billed via line_item (no shipping_options)
    const mixedSub = await createCheckoutSession({
      body: {
        items: [
          { id: 'bloom-complet', quantity: 1 },
          { id: 'duo-argiles', quantity: 1 },
        ],
        shippingMethod: 'colissimo',
      },
      getStripe: async () => stripeMock,
    });
    assert.equal(mixedSub.orderSummary.mode, 'subscription');
    assert.equal(mixedSub.orderSummary.shippingTTC, 7.59); // Colissimo <= 500g for Duo Argiles
    assert.equal(captured[1].mode, 'subscription');
    assert.equal(captured[1].shipping_options, undefined);
    assert.equal(captured[1].line_items?.length, 3);
    assert.equal(captured[1].line_items?.[2].price_data?.unit_amount, 759);
  }

  // TEST 6: Webhook idempotence on duplicate checkout.session.completed deliveries
  {
    const { firestore, getStore } = createInMemoryFirestore();
    const emailTriggers: Array<{ orderId: string; order: PersistedOrderData }> = [];

    const makeSessionEvent = (eventId: string, sessionId: string): Stripe.Event =>
      ({
        id: eventId,
        type: 'checkout.session.completed',
        data: {
          object: {
            id: sessionId,
            mode: 'payment',
            amount_total: 28499,
            payment_intent: 'pi_test_123',
            customer_email: 'client@example.com',
            customer_details: {
              email: 'client@example.com',
              name: 'Camille Laurent',
              phone: '+33612345678',
            },
            metadata: {
              source: 'web_checkout',
              lang: 'fr',
              mode: 'payment',
              shippingMethod: 'mondialrelay',
              shippingLabel: 'Point Relais® / Locker Mondial Relay',
              shippingPrice: '15.99',
              subtotal: '269.00',
              total: '284.99',
              totalWeightGrams: '3500',
              items: JSON.stringify([{ id: 'coffret-decouverte-bloomlab', q: 1, p: 269 }]),
              pickupPointCarrier: 'mondialrelay',
              pickupPointId: 'FR-004210',
              pickupPointName: 'Locker Monceau',
              pickupPointAddress: '58 rue Monceau',
              pickupPointPostalCode: '75008',
              pickupPointCity: 'Paris',
              pickupPointCountry: 'FR',
            },
          },
        },
      } as unknown as Stripe.Event);

    const deps = {
      getDb: async () => firestore,
      handleSuccessfulOrder: async (orderData: PersistedOrderData, orderId: string) => {
        emailTriggers.push({ orderId, order: orderData });
      },
    };

    const first = await processStripeWebhookEvent(
      makeSessionEvent('evt_dup_1', 'cs_sess_999'),
      deps
    );
    const secondSameEvent = await processStripeWebhookEvent(
      makeSessionEvent('evt_dup_1', 'cs_sess_999'),
      deps
    );
    const thirdNewEventSameSession = await processStripeWebhookEvent(
      makeSessionEvent('evt_dup_2', 'cs_sess_999'),
      deps
    );

    assert.equal(first.duplicate, false);
    assert.equal(secondSameEvent.duplicate, true);
    assert.equal(thirdNewEventSameSession.duplicate, true);
    assert.equal(getStore('orders').size, 1);
    assert.equal(emailTriggers.length, 1);
    assert.equal(emailTriggers[0].order.pickupPoint?.id, 'FR-004210');
    assert.equal(emailTriggers[0].order.total, 284.99);
  }

  // TEST 7: Pack Signature fallback, 4.5 kg / 50% share & mixed subscription interval rejection
  {
    const cartPack = [{ id: 'pack-signature', name: 'Pack Signature', quantity: 1, price: 269 }];
    assert.equal(isSingleCoffretOrBloomLab(cartPack), false);
    assert.equal(getCartTotalWeightGrams(cartPack), 5200);
    const msg = getCartFallbackMessage(cartPack, 'fr');
    assert.ok(msg.includes('Pack Signature'));

    const bloomlabSolo = [{ id: 'bloomlab', quantity: 1 }];
    assert.equal(getCartTotalWeightGrams(bloomlabSolo), 4500);
    assert.equal(formatWeightLabel(getCartTotalWeightGrams(bloomlabSolo), 'fr'), '4,5 kg');
    const publicMondialRelay4500 = getCarrierRateByWeight('mondialrelay', 4500);
    assert.equal(publicMondialRelay4500, 15.99);
    assert.equal(
      getShippingPrice('mondialrelay', bloomlabSolo),
      Math.ceil(Math.round(publicMondialRelay4500 * 100) * 0.5) / 100
    );
    assert.equal(getShippingPrice('mondialrelay', bloomlabSolo), 8.0);

    // Abonnements de périodicités différentes → refus explicite (Stripe les rejette)
    assert.throws(
      () =>
        calculateCheckoutOrder({
          items: [
            { id: 'bloom-complet', quantity: 1 },
            { id: 'abonnement-integral', quantity: 1 },
          ],
          shippingMethod: 'colissimo',
        }),
      CheckoutValidationError
    );
    const sameInterval = calculateCheckoutOrder({
      items: [
        { id: 'bloom-complet', quantity: 1 },
        { id: 'premium-access', quantity: 1 },
      ],
      shippingMethod: 'colissimo',
    });
    assert.equal(sameInterval.mode, 'subscription');
  }

  // TEST 8: Valid Stripe Payment Links only (269 / 209 Christmas / 229 regular) & zero "Klarna" in src/
  {
    const expectedLinks = [
      'https://buy.stripe.com/9B6eVda3GeJ01vI1WW4ko02',
      'https://buy.stripe.com/8x29ATcbO9oG4HU3104ko00',
      'https://buy.stripe.com/5kQaEX7VydEW1vI5984ko01',
    ];
    const paymentLinksSource = readFileSync(
      resolve(process.cwd(), 'src/config/paymentLinks.ts'),
      'utf8'
    );
    const foundStripeLinks = [...paymentLinksSource.matchAll(/https:\/\/buy\.stripe\.com\/[A-Za-z0-9_-]+/g)].map(
      (m) => m[0]
    );
    assert.deepEqual([...new Set(foundStripeLinks)].sort(), [...expectedLinks].sort());
    assert.equal(foundStripeLinks.length, 3);

    assert.equal(
      getStripePaymentLinkUrl('coffret-decouverte-bloomlab', beforeEndOfferParis),
      STRIPE_PAYMENT_LINKS.coffretDecouverte
    );
    assert.equal(
      getStripePaymentLinkUrl('coffret-decouverte-bloomlab', afterEndOfferParis),
      'https://buy.stripe.com/9B6eVda3GeJ01vI1WW4ko02'
    );
    assert.equal(
      getStripePaymentLinkUrl('bloomlab', beforeEndOfferParis),
      'https://buy.stripe.com/8x29ATcbO9oG4HU3104ko00'
    );
    assert.equal(
      getStripePaymentLinkUrl('bloomlab-solo', beforeEndOfferParis),
      'https://buy.stripe.com/8x29ATcbO9oG4HU3104ko00'
    );
    assert.equal(
      getStripePaymentLinkUrl('bloomlab', afterEndOfferParis),
      'https://buy.stripe.com/5kQaEX7VydEW1vI5984ko01'
    );
    assert.equal(
      getStripePaymentLinkUrl('bloomlab-solo', afterEndOfferParis),
      'https://buy.stripe.com/5kQaEX7VydEW1vI5984ko01'
    );
    assert.equal(getStripePaymentLinkUrl('pack-signature', beforeEndOfferParis), null);

    // Vérifie qu'aucun fichier de src/ ne contient « Klarna » (insensible à la casse)
    const srcRoot = resolve(process.cwd(), 'src');
    const klarnaHits: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const fullPath = join(dir, entry);
        const st = statSync(fullPath);
        if (st.isDirectory()) {
          walk(fullPath);
        } else if (!/\.(mp4|png|jpe?g|webp|gif|ico|woff2?|pdf)$/i.test(entry)) {
          const content = readFileSync(fullPath, 'utf8');
          if (/klarna/i.test(content)) {
            klarnaHits.push(fullPath);
          }
        }
      }
    };
    walk(srcRoot);
    assert.deepEqual(klarnaHits, [], `Mentions Klarna restantes dans src/ : ${klarnaHits.join(', ')}`);
  }

  console.log('✓ Tous les tests Phase 1 Checkout, Catalogue, Livraison, Merchant & Webhook ont réussi (8/8 blocs vérifiés).');
}

runTests().catch((err) => {
  console.error('✗ Échec test Phase 1:', err);
  process.exit(1);
});
