export const CHRISTMAS_OFFER = {
  sku: 'BloomLab Solo',
  regularPrice: 229,
  offerPrice: 209,
  start: '2026-12-03T00:00:00+01:00',
  end: '2026-12-18T23:59:59+01:00',
} as const;

export function isChristmasOfferActive(now: Date = new Date()): boolean {
  const t = now.getTime();
  return (
    t >= new Date(CHRISTMAS_OFFER.start).getTime() &&
    t <= new Date(CHRISTMAS_OFFER.end).getTime()
  );
}

export function getBloomLabSoloPrice(now: Date = new Date()): number {
  return isChristmasOfferActive(now) ? CHRISTMAS_OFFER.offerPrice : CHRISTMAS_OFFER.regularPrice;
}

export function getBloomLabSoloPriceHT(now: Date = new Date()): number {
  return Number((getBloomLabSoloPrice(now) / 1.2).toFixed(2));
}

export function getBloomLabSoloInstallment(now: Date = new Date()): number {
  return Number((getBloomLabSoloPrice(now) / 3).toFixed(2));
}

export function isBloomLabSoloItemId(id?: string | null): boolean {
  if (!id) return false;
  const normalized = id.trim().toLowerCase();
  return normalized === 'bloomlab' || normalized === 'bloomlab-solo';
}

export function formatSoloDecimal(value: number, lang: 'fr' | 'en' | 'de' = 'fr'): string {
  const fixed = value.toFixed(2);
  return lang === 'en' ? fixed : fixed.replace('.', ',');
}

export { formatPrice } from '../lib/formatPrice';

export function formatChristmasTemplate(
  template: string,
  lang: 'fr' | 'en' | 'de' = 'fr',
  now: Date = new Date()
): string {
  const offerPrice = getBloomLabSoloPrice(now);
  const regularPrice = CHRISTMAS_OFFER.regularPrice;
  const installment = formatSoloDecimal(getBloomLabSoloInstallment(now), lang);
  return template
    .replace(/\{offerPrice\}/g, String(offerPrice))
    .replace(/\{regularPrice\}/g, String(regularPrice))
    .replace(/\{installment\}/g, installment);
}
