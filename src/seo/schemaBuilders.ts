import { getBloomLabSoloPrice, isChristmasOfferActive } from '../config/christmasOffer';
import { getShippingPrice, isDigitalProduct } from '../lib/shippingUtils';

export const BLOOM_DOMAIN = 'https://bloombybotanik.com';
export const BLOOM_LOGO_URL = `${BLOOM_DOMAIN}/assets/img/logo-bloom-square-512.png`;
export const BLOOM_DEFAULT_OG_IMAGE = `${BLOOM_DOMAIN}/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg`;

export const ALLOWED_SCHEMA_TYPES = new Set([
  'Organization',
  'WebSite',
  'BreadcrumbList',
  'Product',
  'Article',
]);

export function buildOrganizationSchema() {
  return {
    '@type': 'Organization',
    '@id': `${BLOOM_DOMAIN}/#organization`,
    name: 'Bloom by BotaniK',
    legalName: 'SAS GLOBSELL',
    alternateName: ['Bloom by Botanik', 'BloomBotanik', 'BloomLab'],
    url: BLOOM_DOMAIN,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '58 rue Monceau',
      postalCode: '75008',
      addressLocality: 'Paris',
      addressCountry: 'FR',
    },
    logo: {
      '@type': 'ImageObject',
      url: BLOOM_LOGO_URL,
      width: 512,
      height: 512,
    },
    image: [
      `${BLOOM_DOMAIN}/images/og/bloom-extracteur-infuseur-botanique-1200x630.jpg`,
      `${BLOOM_DOMAIN}/images/og/bloom-extracteur-infuseur-botanique-1080x1080.jpg`,
    ],
    description:
      "Atelier de précision botanique à domicile par extraction thermique contrôlée, pour réaliser soins cutanés frais sur mesure, gastronomie botanique et rituels d'équilibre quotidien.",
    sameAs: [
      'https://www.instagram.com/bloombybotanik/',
      'https://www.tiktok.com/@bloombybotanik',
      'https://www.youtube.com/@BloomByBotanik',
      'https://fr.pinterest.com/bloombybotanik',
      'https://www.facebook.com/profile.php?id=61577892110122',
      'https://www.amazon.fr/dp/B0F7GGTMNR',
    ],
  };
}

export function buildWebSiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${BLOOM_DOMAIN}/#website`,
    url: BLOOM_DOMAIN,
    name: 'Bloom by BotaniK',
    alternateName: ['Bloom by Botanik', 'BloomBotanik', 'BloomLab'],
    publisher: {
      '@id': `${BLOOM_DOMAIN}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${BLOOM_DOMAIN}/academie/herbier/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export interface BreadcrumbItemInput {
  name: string;
  item: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbItemInput[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: entry.name,
      item: entry.item.startsWith('http') ? entry.item : `${BLOOM_DOMAIN}${entry.item}`,
    })),
  };
}

export function buildMerchantReturnPolicy() {
  return {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'FR',
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: 14,
    returnMethod: 'https://schema.org/ReturnByMail',
    returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
  };
}

export interface ProductSchemaInput {
  id: string;
  productId: string;
  name: string;
  description: string;
  images: string[];
  sku: string;
  mpn?: string;
  url: string;
  price?: number;
  priceValidUntil?: string;
  sellerName?: string;
}

export function buildProductSchema(input: ProductSchemaInput) {
  const isSolo =
    input.productId === 'bloomlab' || input.productId === 'bloomlab-solo';
  const resolvedPrice =
    typeof input.price === 'number'
      ? input.price
      : isSolo
      ? getBloomLabSoloPrice()
      : 269;

  const isDigital = isDigitalProduct({ id: input.productId });
  const shippingAmount = isDigital
    ? 0
    : getShippingPrice('mondialrelay', [{ id: input.productId, quantity: 1 }]);

  const offer: Record<string, any> = {
    '@type': 'Offer',
    url: input.url.startsWith('http') ? input.url : `${BLOOM_DOMAIN}${input.url}`,
    priceCurrency: 'EUR',
    price: resolvedPrice.toFixed(2),
    priceValidUntil:
      input.priceValidUntil ||
      (isSolo && isChristmasOfferActive() ? '2026-12-18' : '2026-12-31'),
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: {
      '@type': 'Organization',
      name: input.sellerName || 'SAS GLOBSELL',
    },
    hasMerchantReturnPolicy: buildMerchantReturnPolicy(),
  };

  if (!isDigital) {
    offer.shippingDetails = {
      '@type': 'OfferShippingDetails',
      shippingRate: {
        '@type': 'MonetaryAmount',
        value: shippingAmount.toFixed(2),
        currency: 'EUR',
      },
      shippingDestination: {
        '@type': 'DefinedRegion',
        addressCountry: 'FR',
      },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: {
          '@type': 'QuantitativeValue',
          minValue: 1,
          maxValue: 2,
          unitCode: 'DAY',
        },
        transitTime: {
          '@type': 'QuantitativeValue',
          minValue: 2,
          maxValue: 4,
          unitCode: 'DAY',
        },
      },
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': input.id,
    name: input.name,
    description: input.description,
    image: input.images.map((img) =>
      img.startsWith('http') ? img : `${BLOOM_DOMAIN}${img}`
    ),
    sku: input.sku,
    mpn: input.mpn || input.sku,
    brand: {
      '@type': 'Brand',
      name: 'Bloom by BotaniK',
    },
    offers: offer,
  };
}

export interface ArticleSchemaInput {
  headline: string;
  description: string;
  url: string;
  images?: string[];
  datePublished?: string;
  dateModified?: string;
  articleSection?: string;
  keywords?: string;
  isAccessibleForFree?: boolean;
  isPaywalled?: boolean;
}

export function buildArticleSchema(input: ArticleSchemaInput) {
  const canonical = input.url.startsWith('http')
    ? input.url
    : `${BLOOM_DOMAIN}${input.url}`;
  const images =
    input.images && input.images.length > 0
      ? input.images.map((img) =>
          img.startsWith('http') ? img : `${BLOOM_DOMAIN}${img}`
        )
      : [BLOOM_DEFAULT_OG_IMAGE];

  const payload: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.headline,
    description: input.description,
    image: images,
    datePublished: input.datePublished || '2026-09-01T08:00:00+02:00',
    dateModified: input.dateModified || input.datePublished || '2026-11-18T10:00:00+01:00',
    author: {
      '@type': 'Organization',
      name: 'Bloom by BotaniK',
      url: BLOOM_DOMAIN,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Bloom by BotaniK',
      logo: {
        '@type': 'ImageObject',
        url: BLOOM_LOGO_URL,
        width: 512,
        height: 512,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonical,
    },
  };

  if (input.articleSection) {
    payload.articleSection = input.articleSection;
  }
  if (input.keywords) {
    payload.keywords = input.keywords;
  }
  if (typeof input.isAccessibleForFree === 'boolean') {
    payload.isAccessibleForFree = input.isAccessibleForFree;
  }
  if (input.isPaywalled) {
    payload.isAccessibleForFree = false;
    payload.hasPart = {
      '@type': 'WebPageElement',
      isAccessibleForFree: false,
      cssSelector: '.premium-paywall-content',
    };
  }

  return payload;
}

export function filterAllowedSchemas(schemas: Record<string, any>[]): Record<string, any>[] {
  return schemas.filter((s) => {
    if (!s || typeof s !== 'object') return false;
    const type = s['@type'];
    if (typeof type === 'string') {
      return ALLOWED_SCHEMA_TYPES.has(type);
    }
    if (Array.isArray(s['@graph'])) {
      return s['@graph'].every((node: any) => ALLOWED_SCHEMA_TYPES.has(node?.['@type']));
    }
    return false;
  });
}
