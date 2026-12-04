import React, { useState } from 'react';
import { Check, ShoppingBag, ArrowRight, ShieldCheck, Truck, Sparkles, Flame, Heart } from 'lucide-react';
import { PaymentBadges } from './PaymentBadges';
import { translations } from '../translations';
import {
  CHRISTMAS_OFFER,
  formatChristmasTemplate,
  getBloomLabSoloInstallment,
  getBloomLabSoloPrice,
  isChristmasOfferActive,
} from '../config/christmasOffer';
import { getPaymentTrustBadgeText } from '../config/paymentLinks';
import styles from './OfferSection.module.css';

export interface SelectedOfferData {
  id: string;
  name: string;
  price: number;
  selectedKitOption?: string;
}

interface OfferSectionProps {
  onSelectOffer: (offer: SelectedOfferData) => void;
  lang?: string;
}

export const OfferSection: React.FC<OfferSectionProps> = ({
  onSelectOffer,
  lang = 'fr',
}) => {
  const isDE = lang === 'de';
  const isFR = lang === 'fr';
  const resolvedLang: 'fr' | 'en' | 'de' = isDE ? 'de' : isFR ? 'fr' : 'en';
  const christmasActive = isChristmasOfferActive();
  const christmasT = translations[resolvedLang].christmasOffer;
  const soloPrice = getBloomLabSoloPrice();
  const soloInstallment = getBloomLabSoloInstallment().toFixed(2).replace('.', ',');

  const [selectedPlantOption, setSelectedPlantOption] = useState<string>(
    isFR ? "Infusion Douceur du Soir (Valériane & Passiflore)" : isDE ? "Sanfter Abendaufguss (Baldrian & Passionsblume)" : "Evening Calm Infusion (Valerian & Passionflower)"
  );

  const plantOptions = [
    {
      id: 'nuit',
      label: isFR ? "Infusion Douceur du Soir (Valériane & Passiflore)" : isDE ? "Sanfter Abendaufguss (Baldrian & Passionsblume)" : "Evening Calm Infusion (Valerian & Passionflower)",
      benefit: isFR ? "Rituel du soir" : isDE ? "Abendritual" : "Evening Ritual"
    },
    {
      id: 'digestion',
      label: isFR ? "Infusion Fraîcheur & Légèreté (Aromates & Plantes Bio)" : isDE ? "Frische- & Leichtigkeit-Aufguss (Aromaten & Bio-Kräuter)" : "Freshness & Lightness Infusion (Organic Herbs)",
      benefit: isFR ? "Rituel d'après-repas" : isDE ? "Nach-dem-Essen-Ritual" : "After-Meal Ritual"
    },
    {
      id: 'articulaire',
      label: isFR ? "Infusion Souplesse & Détente (Reine-des-Prés & Boswellia)" : isDE ? "Geschmeidigkeits-Aufguss (Mädesüß & Boswellia)" : "Suppleness & Relaxation Infusion (Meadowsweet & Boswellia)",
      benefit: isFR ? "Synergie résine & plantes" : isDE ? "Harz & Kräuter" : "Resin & Herbs"
    }
  ];

  const microCopyText = isFR
    ? "Paiement 3x sans frais • Essai 30 jours satisfait ou remboursé • Expédition sous 24/48h"
    : isDE
    ? "3x zinsfreie Raten • 30 Tage Zufriedenheits-Test • Versand in 24/48h"
    : "3x fee-free installments • 30-day satisfaction trial • 24/48h shipping";

  return (
    <section id="offres" className={styles.offerSection} aria-label="Configurations et offres BloomLab">
      <div className={styles.container}>
        
        {/* Section Header */}
        <div className={styles.header}>
          <div className={styles.categoryBadge}>
            <Sparkles className="w-3.5 h-3.5 text-[#C8AB8A]" />
            <span>{isFR ? 'Configurations & Tarifs Transparents' : isDE ? 'Transparente Konfigurationen' : 'Transparent Configurations & Pricing'}</span>
          </div>
          <h2 className={styles.title}>
            {isFR 
              ? "Choisissez votre configuration BloomLab®" 
              : isDE 
              ? "Wählen Sie Ihre BloomLab®-Konfiguration" 
              : "Choose your BloomLab® configuration"}
          </h2>
          <p className={styles.subtitle}>
            {isFR
              ? "Équipez votre cuisine d'un laboratoire botanique personnel. Cuve Inox 304 inerte, thermorégulation ±0,5°C et extraction du Totum sans cuisson dégradante."
              : isDE
              ? "Statten Sie Ihre Küche mit einem persönlichen botanischen Labor aus. Inerter 304-Edelstahltank und Totum-Extraktion."
              : "Equip your home with a personal botanical laboratory. Inert 304 stainless steel and non-degrading Totum extraction."}
          </p>
        </div>

        {/* 3 Configurations Grid */}
        <div className={styles.grid}>
          
          {/* 1. BloomLab Solo */}
          <div className={styles.card}>
            <div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className={styles.tag}>
                  {isFR ? "L'essentiel pour débuter" : isDE ? "Das Wesentliche" : "Essential Starter"}
                </span>
                {christmasActive && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F5E6D8] border border-[#D4956A] text-[#4A5D4A] text-xs font-black uppercase tracking-wider">
                    {christmasT.badge}
                  </span>
                )}
              </div>
              <h3 className={styles.offerTitle}>BloomLab® Solo</h3>
              <p className={styles.offerDescription}>
                {isFR 
                  ? "L'extracteur de précision avec son guide pratique digital de 100 recettes pour vos propres plantes." 
                  : isDE 
                  ? "Der Präzisionsextraktor mit digitalem 100-Rezepte-Praxisleitfaden für Ihre eigenen Kräuter." 
                  : "Precision extractor with digital 100-recipe practical guide for your own plants."}
              </p>

              <div className={styles.pricingBlock}>
                <span className={styles.currentPrice}>{soloPrice}€</span>
                {christmasActive && (
                  <span className="text-lg line-through opacity-50 font-semibold ml-2">
                    {CHRISTMAS_OFFER.regularPrice} €
                  </span>
                )}
                <span className={styles.discountBadge}>
                  {isFR ? "5 accessoires & bibliothèque inclus" : isDE ? "Inkl. 5 Zubehör & Bibliothek" : "5 accessories & library incl."}
                </span>
              </div>
              <div className={styles.installment}>
                {christmasActive
                  ? formatChristmasTemplate(christmasT.installment3x, resolvedLang)
                  : isFR
                  ? `ou 3x ${soloInstallment}€ sans frais`
                  : isDE
                  ? `oder 3x ${soloInstallment}€ zinsfrei`
                  : `or 3x €${getBloomLabSoloInstallment().toFixed(2)} fee-free`}
              </div>
              {christmasActive && (
                <div className="text-[13px] leading-snug space-y-0.5 mt-1.5 mb-2">
                  <p>{formatChristmasTemplate(christmasT.lowestPrice30d, resolvedLang)}</p>
                  <p className="font-semibold">{christmasT.validity}</p>
                </div>
              )}

              <ul className={styles.featureList}>
                <li className={styles.featureItem}>
                  <Check className={styles.checkIcon} />
                  <span>{isFR ? "Machine BloomLab® v2 (Cuve Inox 304 Alimentaire)" : isDE ? "BloomLab® v2 Gerät (304-Edelstahlkammer)" : "BloomLab® v2 Machine (Food-grade 304 Steel)"}</span>
                </li>
                <li className={styles.featureItem}>
                  <Check className={styles.checkIcon} />
                  <span>{isFR ? "Panier d'extraction fine & joint d'étanchéité hermétique" : isDE ? "Feiner Extraktionskorb & hermetische Dichtung" : "Fine extraction basket & airtight seal"}</span>
                </li>
                <li className={styles.featureItem}>
                  <Check className={styles.checkIcon} />
                  <span>{isFR ? "Guide Digital 100 recettes pas-à-pas (PDF & Web)" : isDE ? "Digitaler 100-Rezepte-Leitfaden (PDF & Web)" : "Digital 100-recipe practical guide (PDF & Web)"}</span>
                </li>
                <li className={styles.featureItem}>
                  <Check className={styles.checkIcon} />
                  <span>{isFR ? "Garantie légale de conformité 2 ans" : isDE ? "2 Jahre gesetzliche Gewährleistung" : "2-Year Legal Conformity Warranty"}</span>
                </li>
                <li className={styles.featureItem}>
                  <Check className={styles.checkIcon} />
                  <span>{isFR ? "Support client réactif basé en France" : isDE ? "Reaktiver Kundenservice aus Frankreich" : "Responsive French customer support"}</span>
                </li>
              </ul>
            </div>

            <div>
              <button
                type="button"
                onClick={() => onSelectOffer({
                  id: 'bloomlab',
                  name: 'BloomLab® Solo',
                  price: soloPrice,
                })}
                className={`${styles.orderButton} ${styles.orderButtonDefault}`}
                aria-label={
                  christmasActive
                    ? formatChristmasTemplate(christmasT.orderCta, resolvedLang)
                    : isFR
                    ? `Commander BloomLab Solo à ${soloPrice}€`
                    : isDE
                    ? `BloomLab Solo für ${soloPrice}€ bestellen`
                    : `Order BloomLab Solo for €${soloPrice}`
                }
              >
                <ShoppingBag className="w-5 h-5" />
                <span>
                  {christmasActive
                    ? formatChristmasTemplate(christmasT.orderCta, resolvedLang)
                    : isFR
                    ? `Je commande ma BloomLab — ${soloPrice}€`
                    : isDE
                    ? `BloomLab Solo bestellen — ${soloPrice}€`
                    : `Order BloomLab Solo — €${soloPrice}`}
                </span>
              </button>
              {christmasActive && (
                <p className={`${styles.microCopy} font-semibold`}>
                  {christmasT.deliveryBeforeChristmas}
                </p>
              )}
              <p className={styles.microCopy}>{microCopyText}</p>
            </div>
          </div>

          {/* 2. Kit Démarrage Autonomie Botanique (299€ au lieu de 350€) - FEATURED */}
          <div className={`${styles.card} ${styles.cardFeatured}`}>
            <div className={styles.popularRibbon}>
              {isFR ? "★ OFFRE PRINCIPALE · MEILLEURE VENTE" : isDE ? "★ EMPFOHLEN · BESTSELLER" : "★ BEST VALUE · MOST POPULAR"}
            </div>

            <div>
              <span className={`${styles.tag} ${styles.tagFeatured}`}>
                {isFR ? "Autonomie Immédiate" : isDE ? "Sofortige Autonomie" : "Instant Herbal Autonomy"}
              </span>
              <h3 className={`${styles.offerTitle} ${styles.offerTitleFeatured}`}>
                {isFR ? "Kit Démarrage Autonomie Botanique" : isDE ? "Starterset Botanische Autonomie" : "Botanical Autonomy Starter Kit"}
              </h3>
              <p className={`${styles.offerDescription} ${styles.offerDescriptionFeatured}`}>
                {isFR 
                  ? "BloomLab® v2 + 1 kit de plantes médicinales au choix prêt à l'emploi. Démarrez dès réception." 
                  : isDE 
                  ? "BloomLab® v2 + 1 Heilpflanzen-Set Ihrer Wahl. Sofort startklar nach Erhalt." 
                  : "BloomLab® v2 + 1 medicinal botanical blend of your choice. Ready to extract day one."}
              </p>

              <div className={styles.pricingBlock}>
                <span className={`${styles.currentPrice} ${styles.currentPriceFeatured}`}>269€</span>
                <span className={`${styles.discountBadge} ${styles.discountBadgeFeatured}`}>
                  {isFR ? "Pack complet + Plantes Bio" : isDE ? "Komplettset + Bio-Kräuter" : "Full Kit + Organic Herbs"}
                </span>
              </div>
              <div className={`${styles.installment} ${styles.installmentFeatured}`}>
                {isFR ? "ou 3x 89,67€ sans frais" : isDE ? "oder 3x 89,67€ zinsfrei" : "or 3x 89.67€ fee-free"}
              </div>

              {/* Plant selection interactive chips */}
              <div className={styles.plantSelector}>
                <div className={styles.plantSelectorTitle}>
                  <Flame className="w-3.5 h-3.5" />
                  <span>
                    {isFR
                      ? "Votre sachet de plantes inclus (au choix) :"
                      : isDE
                      ? "Ihr enthaltenes Kräuter-Set (zur Wahl):"
                      : "Included herbal blend of choice:"}
                  </span>
                </div>
                <div className={styles.plantChips}>
                  {plantOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedPlantOption(opt.label)}
                      className={`${styles.plantChip} ${selectedPlantOption === opt.label ? styles.plantChipActive : ''}`}
                    >
                      <span>{opt.label}</span>
                      <span className="text-[10px] opacity-75 font-normal">({opt.benefit})</span>
                    </button>
                  ))}
                </div>
              </div>

              <ul className={styles.featureList}>
                <li className={`${styles.featureItem} ${styles.featureItemFeatured}`}>
                  <Check className={`${styles.checkIcon} ${styles.checkIconFeatured}`} />
                  <span className="font-bold">{isFR ? "Machine BloomLab® v2 complète" : isDE ? "Komplettes BloomLab® v2 Gerät" : "BloomLab® v2 full machine"}</span>
                </li>
                <li className={`${styles.featureItem} ${styles.featureItemFeatured}`}>
                  <Check className={`${styles.checkIcon} ${styles.checkIconFeatured}`} />
                  <span className="font-bold text-amber-300">
                    {isFR ? "1 Kit Plantes Médicinales Bio Sélectionnées" : isDE ? "1 Bio-Heilpflanzen-Set nach Wahl" : "1 Selected Organic Medicinal Plants Kit"}
                  </span>
                </li>
                <li className={`${styles.featureItem} ${styles.featureItemFeatured}`}>
                  <Check className={`${styles.checkIcon} ${styles.checkIconFeatured}`} />
                  <span>{isFR ? "Guide Digital 100 recettes pas-à-pas" : isDE ? "Digitaler 100-Rezepte-Leitfaden" : "100-recipe Digital Guide"}</span>
                </li>
                <li className={`${styles.featureItem} ${styles.featureItemFeatured}`}>
                  <Check className={`${styles.checkIcon} ${styles.checkIconFeatured}`} />
                  <span>{isFR ? "Accès prioritaire à l'Académie Bloom (1 mois)" : isDE ? "VIP-Zugang zur Bloom Academy (1 Monat)" : "Bloom Academy VIP access (1 month)"}</span>
                </li>
                <li className={`${styles.featureItem} ${styles.featureItemFeatured}`}>
                  <Check className={`${styles.checkIcon} ${styles.checkIconFeatured}`} />
                  <span>{isFR ? "Garantie légale de conformité 2 ans + Expédition prioritaire 24h" : isDE ? "2 Jahre gesetzliche Gewährleistung & 24h Prioritätsversand" : "2-Year Legal Conformity Warranty & Priority 24h shipping"}</span>
                </li>
              </ul>
            </div>

            <div>
              <button
                type="button"
                onClick={() => onSelectOffer({
                  id: 'kit-souverainete',
                  name: isFR ? "Kit Démarrage Autonomie Botanique — BloomLab® + 1 Kit Plantes" : isDE ? "Starterset Botanische Autonomie — BloomLab® + 1 Pflanzen-Set" : "Botanical Autonomy Starter Kit — BloomLab® + 1 Herbal Blend",
                  price: 269,
                  selectedKitOption: selectedPlantOption
                })}
                className={`${styles.orderButton} ${styles.orderButtonFeatured}`}
                aria-label={isFR ? "Commander le Kit Démarrage Autonomie Botanique à 269€" : isDE ? "Starterset Botanische Autonomie für 269€ bestellen" : "Order Botanical Autonomy Starter Kit for 269€"}
              >
                <ShoppingBag className="w-5 h-5 text-[#1E2E25]" />
                <span>{isFR ? "Choisir ce kit — 269€" : isDE ? "Dieses Set wählen — 269€" : "Choose this kit — 269€"}</span>
                <ArrowRight className="w-5 h-5 text-[#1E2E25]" />
              </button>
              <p className={`${styles.microCopy} ${styles.microCopyFeatured}`}>{microCopyText}</p>
            </div>
          </div>

          {/* 3. Pack Signature (269€ au lieu de 349€) */}
          <div className={styles.card}>
            <div>
              <span className={styles.tag}>
                {isFR ? "Minéraux & Synergie" : isDE ? "Mineralien & Synergie" : "Minerals & Synergy"}
              </span>
              <h3 className={styles.offerTitle}>{isFR ? "Pack Signature" : isDE ? "Signature-Paket" : "Signature Pack"}</h3>
              <p className={styles.offerDescription}>
                {isFR 
                  ? "BloomLab® v2 + Duo Argiles Minérales Bloom (Zéolithe & Bentonite) pour vos préparations minérales et botaniques maison." 
                  : isDE 
                  ? "BloomLab® v2 + Bloom Erden-Duo (Zeolith & Bentonit) für Ihre hausgemachten Mineral- und Pflanzenzubereitungen." 
                  : "BloomLab® v2 + Bloom Clay Duo (Zeolite & Bentonite) for homemade mineral and botanical preparations."}
              </p>

              <div className={styles.pricingBlock}>
                <span className={styles.currentPrice}>269€</span>
                <span className={styles.discountBadge}>
                  {isFR ? "Machine + Duo Argiles + Guide" : isDE ? "Gerät + Erden-Duo + Guide" : "Machine + Clay Duo + Guide"}
                </span>
              </div>
              <div className={styles.installment}>
                {isFR ? "ou 3x 89,67€ sans frais" : isDE ? "oder 3x 89,67€ zinsfrei" : "or 3x 89.67€ fee-free"}
              </div>

              <ul className={styles.featureList}>
                <li className={styles.featureItem}>
                  <Check className={styles.checkIcon} />
                  <span>{isFR ? "Machine BloomLab® v2 (Cuve Inox 304)" : isDE ? "BloomLab® v2 Gerät (304-Edelstahl)" : "BloomLab® v2 Machine (304 Steel)"}</span>
                </li>
                <li className={styles.featureItem}>
                  <Check className={styles.checkIcon} />
                  <span className="font-semibold text-[#4A5D4A]">
                    {isFR ? "Duo Argiles Bloom — Zéolithe & Bentonite 6 µm" : isDE ? "Bloom Erden-Duo — Zeolith & Bentonit 6 µm" : "Bloom Clay Duo — Zeolite & Bentonite 6 µm"}
                  </span>
                </li>
                <li className={styles.featureItem}>
                  <Check className={styles.checkIcon} />
                  <span>{isFR ? "Guide Digital 100 recettes pas-à-pas" : isDE ? "Digitaler 100-Rezepte-Leitfaden" : "100-recipe Digital Guide"}</span>
                </li>
                <li className={styles.featureItem}>
                  <Check className={styles.checkIcon} />
                  <span>{isFR ? "Protocole d'accompagnement terrain 84 jours" : isDE ? "84-Tage-Terrain-Begleitprotokoll" : "84-day systemic terrain protocol"}</span>
                </li>
                <li className={styles.featureItem}>
                  <Check className={styles.checkIcon} />
                  <span>{isFR ? "Garantie légale de conformité 2 ans" : isDE ? "2 Jahre gesetzliche Gewährleistung" : "2-Year Legal Conformity Warranty"}</span>
                </li>
              </ul>
            </div>

            <div>
              <button
                type="button"
                onClick={() => onSelectOffer({
                  id: 'pack-signature',
                  name: isFR ? "Pack Signature — BloomLab® + Duo Argiles Bloom" : isDE ? "Signature-Paket — BloomLab® + Erden-Duo" : "Signature Pack — BloomLab® + Clay Duo",
                  price: 269
                })}
                className={`${styles.orderButton} ${styles.orderButtonSecondary}`}
                aria-label={isFR ? "Commander le Pack Signature à 269€" : isDE ? "Signature-Paket für 269€ bestellen" : "Order Signature Pack for 269€"}
              >
                <ShoppingBag className="w-5 h-5" />
                <span>{isFR ? "Commander le Pack Signature — 269€" : isDE ? "Signature-Paket bestellen — 269€" : "Order Signature Pack — 269€"}</span>
              </button>
              <p className={styles.microCopy}>{microCopyText}</p>
            </div>
          </div>

        </div>

        {/* Global Reassurance & Payment Badges footer */}
        <div className={styles.guaranteeFooter}>
          <div className={styles.guaranteeBadges}>
            <div className={styles.guaranteeItem}>
              <Truck className="w-5 h-5 text-[#C8AB8A]" />
              <span>{isFR ? "Expédition prioritaire 24/48h avec suivi" : isDE ? "24/48h Prioritätsversand mit Sendungsverfolgung" : "Priority 24/48h tracked shipping"}</span>
            </div>
            <div className={styles.guaranteeItem}>
              <ShieldCheck className="w-5 h-5 text-[#C8AB8A]" />
              <span>{isFR ? "Essai 30 jours satisfait ou remboursé" : isDE ? "30 Tage Zufriedenheits-Test" : "30-day satisfaction trial"}</span>
            </div>
            <div className={styles.guaranteeItem}>
              <Sparkles className="w-5 h-5 text-[#C8AB8A]" />
              <span>{isFR ? "Facilité de paiement en 3x sans frais" : isDE ? "Bequeme 3x zinsfreie Ratenzahlung" : "3x fee-free installment payment"}</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 pt-2">
            <span className="text-xs uppercase tracking-widest font-bold text-slate-500">
              {getPaymentTrustBadgeText(resolvedLang)}
            </span>
            <PaymentBadges />
          </div>
        </div>

      </div>
    </section>
  );
};

export default OfferSection;
