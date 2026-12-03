import React from 'react';
import { translations } from '../translations';
import { formatChristmasTemplate, isChristmasOfferActive } from '../config/christmasOffer';

interface MarqueeBannerProps {
  lang?: string;
  items?: string[];
}

export const MarqueeBanner: React.FC<MarqueeBannerProps> = ({ lang = 'fr', items }) => {
  const isFR = lang === 'fr';
  const isDE = lang === 'de';
  const resolvedLang: 'fr' | 'en' | 'de' = isDE ? 'de' : isFR ? 'fr' : 'en';
  const christmasBannerItem = isChristmasOfferActive()
    ? formatChristmasTemplate(translations[resolvedLang].christmasOffer.banner, resolvedLang)
    : null;

  const baseItems = isFR
    ? [
        "🇫🇷 Marque Botanique Française",
        "🚚 Expédition Prioritaire sous 24/48h",
        "🛡️ Essai Satisfait ou Remboursé 30 Jours",
        "⚡ Garantie Légale de Conformité 2 Ans",
        "🔒 Paiement 3x Sans Frais Sécurisé"
      ]
    : isDE
    ? [
        "🇫🇷 Französische botanische Marke",
        "🚚 Prioritärer Versand in 24/48h",
        "🛡️ 30-Tage-Zufriedenheits-Test",
        "⚡ 2 Jahre gesetzliche Gewährleistung",
        "🔒 Sichere 3x Ratenzahlung"
      ]
    : [
        "🇫🇷 French Botanical Brand",
        "🚚 Priority Shipping in 24/48h",
        "🛡️ 30-Day Satisfaction Trial",
        "⚡ 2-Year Legal Conformity Warranty",
        "🔒 Secure 3x Fee-Free Payment"
      ];

  const defaultItems = items || (christmasBannerItem ? [christmasBannerItem, ...baseItems] : baseItems);

  return (
    <div className="bg-[#0F261E] text-[#FAF7F2] py-2 overflow-hidden border-b border-white/15 shadow-xs relative z-30 select-none">
      <div className="flex w-max animate-marquee whitespace-nowrap items-center hover:pause">
        {[...defaultItems, ...defaultItems, ...defaultItems, ...defaultItems].map((item, i) => (
          <div key={i} className="flex items-center gap-10 px-6 shrink-0">
            <span className="text-[11px] md:text-xs font-black uppercase tracking-[0.2em] whitespace-nowrap text-[#FAF7F2]">
              {item}
            </span>
            <span className="opacity-40 text-sm select-none">•</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarqueeBanner;
