export interface CollectedSsrSeo {
  title: string;
  description: string;
  canonical?: string;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
  lang?: 'fr' | 'en' | 'de';
  noindex?: boolean;
  nofollow?: boolean;
  schemas?: Record<string, any>[];
}

let activeCollector: CollectedSsrSeo | null = null;
let collecting = false;

export function beginSsrSeoCollection(): void {
  activeCollector = null;
  collecting = true;
}

export function registerSsrSeo(data: CollectedSsrSeo): void {
  if (!collecting) return;
  activeCollector = data;
}

export function consumeSsrSeo(): CollectedSsrSeo | null {
  const result = activeCollector;
  activeCollector = null;
  collecting = false;
  return result;
}
