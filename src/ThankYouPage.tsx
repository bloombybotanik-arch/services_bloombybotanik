import React, { useEffect } from 'react';
import { CheckCircle2, Mail, ArrowRight, PackageCheck } from 'lucide-react';
import SeoHead from './components/SeoHead';
import { Language } from './translations';
import { View } from './types';

interface ThankYouPageProps {
  lang?: Language;
  onNavigate: (view: View, id?: string) => void;
  onClearCart?: () => void;
}

const COPY: Record<
  Language,
  {
    seoTitle: string;
    seoDescription: string;
    badge: string;
    heading: string;
    body: string;
    emailPrompt: string;
    homeCta: string;
    shopCta: string;
  }
> = {
  fr: {
    seoTitle: 'Merci pour votre commande | Bloom by BotaniK',
    seoDescription: 'Confirmation de commande Bloom by BotaniK.',
    badge: 'Commande confirmée',
    heading: 'Merci pour votre commande',
    body: "Merci pour votre commande. Vous recevez un reçu par e-mail. Nous préparons votre colis sous 24 h ouvrées et vous envoyons le suivi dès l'expédition. Une question : contact@bloombybotanik.com.",
    emailPrompt: 'Contacter le service client',
    homeCta: "Retour à l'accueil",
    shopCta: 'Découvrir la boutique',
  },
  en: {
    seoTitle: 'Thank you for your order | Bloom by BotaniK',
    seoDescription: 'Order confirmation — Bloom by BotaniK.',
    badge: 'Order confirmed',
    heading: 'Thank you for your order',
    body: 'Thank you for your order. You will receive a receipt by email. We prepare your parcel within 24 business hours and send your tracking details as soon as it ships. Questions: contact@bloombybotanik.com.',
    emailPrompt: 'Contact customer support',
    homeCta: 'Back to home',
    shopCta: 'Browse the shop',
  },
  de: {
    seoTitle: 'Vielen Dank für Ihre Bestellung | Bloom by BotaniK',
    seoDescription: 'Bestellbestätigung — Bloom by BotaniK.',
    badge: 'Bestellung bestätigt',
    heading: 'Vielen Dank für Ihre Bestellung',
    body: 'Vielen Dank für Ihre Bestellung. Sie erhalten eine Quittung per E-Mail. Wir bereiten Ihr Paket innerhalb von 24 Werktagsstunden vor und senden Ihnen die Sendungsverfolgung direkt nach dem Versand. Bei Fragen: contact@bloombybotanik.com.',
    emailPrompt: 'Kundenservice kontaktieren',
    homeCta: 'Zur Startseite',
    shopCta: 'Zum Shop',
  },
};

export default function ThankYouPage({ lang = 'fr', onNavigate, onClearCart }: ThankYouPageProps) {
  const resolvedLang: Language = lang === 'de' ? 'de' : lang === 'en' ? 'en' : 'fr';
  const copy = COPY[resolvedLang];
  const canonicalPath =
    resolvedLang === 'en' ? '/en/merci/' : resolvedLang === 'de' ? '/de/merci/' : '/merci/';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('session_id')) {
      try {
        localStorage.removeItem('bloom-cart');
      } catch {
        // Ignore storage errors
      }
      onClearCart?.();
    }
  }, [onClearCart]);

  return (
    <>
      <SeoHead
        title={copy.seoTitle}
        description={copy.seoDescription}
        canonical={`https://bloombybotanik.com${canonicalPath}`}
        ogType="website"
        lang={resolvedLang}
        noindex={true}
        nofollow={true}
      />

      <section className="w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 animate-in fade-in duration-500">
        <div className="bg-white rounded-3xl sm:rounded-[40px] border border-[#E7DFD3] shadow-xl p-8 sm:p-12 text-center space-y-6">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9 sm:w-11 sm:h-11 text-emerald-700" aria-hidden="true" />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0F261E]/5 border border-[#0F261E]/10 text-[#0F261E] text-xs font-bold uppercase tracking-widest">
            <PackageCheck className="w-3.5 h-3.5 text-[#C8AB8A]" aria-hidden="true" />
            <span>{copy.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#0F261E] tracking-tight">
            {copy.heading}
          </h1>

          <p className="text-base sm:text-lg text-[#1E2420]/85 leading-relaxed max-w-2xl mx-auto">
            {copy.body}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="mailto:contact@bloombybotanik.com"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FAF7F2] border border-[#D8CEC0] text-[#0F261E] font-semibold text-sm hover:border-[#0F261E] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#C8AB8A]" aria-hidden="true" />
              <span>{copy.emailPrompt}</span>
            </a>

            <a
              href={resolvedLang === 'fr' ? '/' : `/${resolvedLang}/`}
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault();
                  onNavigate('indexbis');
                }
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#0F261E] hover:bg-[#16382C] text-white font-bold text-sm transition-colors shadow-md"
            >
              <span>{copy.homeCta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <a
              href="/boutique/"
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault();
                  onNavigate('boutique');
                }
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-[#0F261E]/20 text-[#0F261E] font-semibold text-sm hover:bg-[#FAF7F2] transition-colors"
            >
              <span>{copy.shopCta}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
