import React from 'react';
import { Package } from 'lucide-react';

interface AmazonActivationBannerProps {
  onActivate?: () => void;
  lang?: string;
}

export const AmazonActivationBanner: React.FC<AmazonActivationBannerProps> = ({ onActivate, lang = 'fr' }) => {
  const isFR = lang === 'fr';
  const isDE = lang === 'de';

  return (
    <section className="bg-[#0F261E] border-y border-white/15 py-3.5 px-4">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-white">
          <div className="w-9 h-9 rounded-full bg-[#E8772E] flex items-center justify-center shrink-0">
            <Package className="w-4 h-4 text-[#1E2E25]" />
          </div>
          <p className="text-xs sm:text-sm font-medium text-white">
            <span className="font-bold text-[#E8772E]">
              {isFR ? "Espace Enregistrement Garantie & Manuel Français :" : isDE ? "Garantie-Registrierung & Handbuch-Bereich:" : "Warranty Registration & Digital Manual Portal:"}
            </span>{' '}
            {isFR 
              ? "Téléchargez gratuitement votre livret PDF en français, les fiches d'usage détaillées et l'accès à la Bibliothèque Bloom incluse avec votre appareil." 
              : isDE
              ? "Laden Sie kostenlos Ihr digitales Handbuch, detaillierte Anwendungsblätter und den enthaltenen Zugang zur Bloom-Bibliothek herunter."
              : "Download your free French PDF booklet, detailed usage sheets, and included Bloom Library access for your device."}
          </p>
        </div>
        {onActivate && (
          <button 
            type="button"
            onClick={onActivate} 
            className="px-5 py-2 bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] text-xs font-black uppercase tracking-wider rounded-lg transition-all shadow-md whitespace-nowrap cursor-pointer shrink-0"
          >
            {isFR ? "Enregistrer & Télécharger le manuel" : isDE ? "Garantie & Handbuch öffnen" : "Register & Download Manual"}
          </button>
        )}
      </div>
    </section>
  );
};

export default AmazonActivationBanner;
