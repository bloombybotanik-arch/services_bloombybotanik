import React from 'react';

export interface PageIntroHeaderProps {
  badge: string;       // ex: "PROTOCOLES SYSTÉMIQUES" ou "ACADÉMIE BLOOM"
  title: string;       // ex: "Le Reset Homéostasique"
  subtitle: string;    // ex: "Relancer la pharmacie intérieure"
  context?: string;    // ex: "Vous êtes ici dans l'espace dédié au rééquilibrage du terrain..."
  breadcrumb?: string; // ex: "Accueil / Votre Pratique / Atelier Culinaire"
  className?: string;
  actions?: React.ReactNode;
  media?: React.ReactNode;
  belowContext?: React.ReactNode;
  theme?: 'dark' | 'light' | 'sage';
  compact?: boolean;
}

export const PageIntroHeader: React.FC<PageIntroHeaderProps> = ({ 
  badge, 
  title, 
  subtitle, 
  context,
  breadcrumb,
  className = '',
  actions,
  media,
  belowContext,
  compact = false
}) => {
  return (
    <header className={`w-full bg-[#0F261E] text-white relative overflow-hidden border-b border-white/15 ${className}`}>
      {/* 1. Barre de fil d'Ariane tout en haut : Vert Profond #0F261E */}
      {breadcrumb && (
        <div className="w-full bg-[#0F261E] border-b border-white/15 px-3 sm:px-4 md:px-8 py-2.5 sm:py-3 text-left">
          <nav aria-label="Fil d'Ariane" className="max-w-7xl mx-auto">
            <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] sm:text-xs">
              {breadcrumb.split(/\s*\/\s*/).map((part, index, arr) => {
                const isLast = index === arr.length - 1;
                return (
                  <React.Fragment key={index}>
                    {index > 0 && <span className="text-white/40">/</span>}
                    {isLast ? (
                      <li className="text-white font-bold" aria-current="page">
                        {part}
                      </li>
                    ) : (
                      <li className="text-white/80">
                        {part}
                      </li>
                    )}
                  </React.Fragment>
                );
              })}
            </ol>
          </nav>
        </div>
      )}

      {/* Lueur subtile en arrière-plan */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-80 sm:w-96 md:w-[600px] h-64 sm:h-80 bg-[#E8772E]/10 rounded-full blur-3xl pointer-events-none" 
        aria-hidden="true"
      />

      {/* 2. Section de contenu */}
      {media ? (
        <div className="px-4 md:px-8 py-10 md:py-16 max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              {badge && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 text-[11px] sm:text-xs font-bold tracking-widest rounded-full mb-3.5 uppercase shadow-xs border bg-white/10 border-white/20 text-white">
                  {badge}
                </span>
              )}

              <h1 className="text-2xl sm:text-3xl md:text-5xl font-black mb-3 tracking-tight leading-tight text-white">
                {title}
              </h1>

              <h2 className="text-sm sm:text-lg md:text-xl font-semibold mb-5 sm:mb-6 leading-snug text-white/85 max-w-2xl">
                {subtitle}
              </h2>

              {context && (
                <div className="bg-white/5 border border-white/10 text-white/80 p-5 sm:p-6 rounded-2xl w-full max-w-2xl mt-2 text-left shadow-xs">
                  <div className="flex items-center justify-start gap-1.5 mb-1.5">
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-wider font-bold font-mono text-[#E8772E]">
                      Où suis-je ?
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm md:text-base leading-relaxed italic text-white/80">
                    {context}
                  </p>
                </div>
              )}

              {actions && (
                <div className="mt-6 flex flex-wrap items-center justify-start gap-4">
                  {actions}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              {media}
            </div>
          </div>
        </div>
      ) : (
        <div className={`px-4 md:px-8 ${compact ? 'py-6 md:py-9' : 'py-12 md:py-20'} max-w-7xl mx-auto flex flex-col items-center text-center relative z-10`}>
          {/* Badge écosystème */}
          {badge && (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 text-[11px] sm:text-xs font-bold tracking-widest rounded-full mb-3.5 uppercase shadow-xs border bg-white/10 border-white/20 text-white">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E8772E] animate-pulse" />
              {badge}
            </span>
          )}

          {/* Titre principal */}
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-black mb-3 tracking-tight leading-tight text-white">
            {title}
          </h1>

          {/* Sous-titre objectif */}
          <h2 className={`text-sm sm:text-lg md:text-xl font-semibold ${compact ? 'mb-3 sm:mb-4' : 'mb-5 sm:mb-6'} leading-snug text-white/80 max-w-3xl`}>
            {subtitle}
          </h2>

          {/* Section explicative "Où suis-je ?" */}
          {context && (
            <div className={`bg-white/5 border border-white/10 text-white/80 ${compact ? 'p-4 sm:p-5 mt-3' : 'p-6 mt-6'} rounded-2xl max-w-2xl mx-auto text-left shadow-xs`}>
              <div className="flex items-center justify-start gap-1.5 mb-1.5">
                <span className="text-[10px] sm:text-[11px] uppercase tracking-wider font-bold font-mono text-[#E8772E]">
                  Où suis-je ?
                </span>
              </div>
              <p className="text-xs sm:text-sm md:text-base leading-relaxed italic text-white/80">
                {context}
              </p>
            </div>
          )}

          {belowContext && (
            <div className={`w-full ${compact ? 'mt-5' : 'mt-8'} text-left`}>
              {belowContext}
            </div>
          )}

          {/* Actions optionnelles (boutons, filtres, liens) */}
          {actions && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              {actions}
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default PageIntroHeader;
