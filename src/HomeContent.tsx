import React, { useState, useEffect } from 'react';
import { Sparkles, Leaf, ShieldCheck, Award, User, ChevronRight, FlaskConical, BookOpen, ShoppingBag, ChefHat, Star, Wind, Waves, Moon, Utensils, X, ArrowRight, Activity, Settings, Check, HelpCircle, Mail } from 'lucide-react';
import bloomImg from './assets/images/bloomlab_main_1784887530345.jpeg';
import { motion, AnimatePresence } from 'motion/react';
import { VIEW_PATHS } from './types';

import img1 from './assets/images/BloomLab_rosemary_infusion.webp';
import img3 from './assets/images/lab_detail_cleaned_1786616788618.jpg';
import img6 from './assets/images/extraction_precision_cleaned_1786616821723.jpg';
import img8 from './assets/images/8.webp';
import img9 from './assets/images/home_lab_vibe_cleaned_1786616854146.jpg';

import { translations, Language } from './translations';
import { OptimizedImage } from './components/OptimizedImage';
import AmazonSocialProof from './components/AmazonSocialProof';
import {
  CHRISTMAS_OFFER,
  formatChristmasTemplate,
  getBloomLabSoloPrice,
  isChristmasOfferActive,
} from './config/christmasOffer';

interface HomeContentProps {
  onNavigate: (view: any, id?: string) => void;
  lang: Language;
}

export default function HomeContent({ onNavigate, lang }: HomeContentProps) {
  const t = translations[lang];
  const h = t.home2026;
  const isFR = lang === 'fr';
  const isDE = lang === 'de';
  const tr = (fr: string, en: string, de: string) => (isFR ? fr : isDE ? de : en);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'ok' | 'error'>('idle');

  const handleHomeNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail, source: 'home_content' }),
      });
      setNewsletterStatus(res.ok ? 'ok' : 'error');
      if (res.ok) setNewsletterEmail('');
    } catch {
      setNewsletterStatus('error');
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 animate-in fade-in slide-in-from-bottom-4 duration-1000 overflow-x-clip">
      
      {/* 1. HERO - BENEFIT ORIENTED */}
      <section className="mb-24 md:mb-32 text-center max-w-4xl mx-auto px-4 relative">
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-botanik-orange/5 rounded-full blur-3xl -z-10" />
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-botanik-green/5 rounded-full blur-3xl -z-10" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-botanik-green/5 rounded-full mb-8 border border-botanik-green/10"
        >
          <Sparkles className="w-4 h-4 text-botanik-orange" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-botanik-green/60">
            {tr("L'Expertise de l'Extraction 2026", "2026 Extraction Expertise", "Extraktionsexpertise 2026")}
          </span>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-4xl md:text-6xl font-extrabold text-botanik-green mb-8 leading-[1.1] tracking-tight"
        >
          {h.hero.h1}
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-lg md:text-xl text-botanik-green/80 font-light leading-relaxed max-w-2xl mx-auto mb-10"
        >
          {h.hero.subtitle}
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button 
            onClick={() => onNavigate('machine')}
            className="w-full sm:w-auto px-8 py-4 bg-[#E8772E] hover:bg-[#EE8A48] active:bg-[#EE8A48] text-[#1E2E25] rounded-2xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-900/15 cursor-pointer"
          >
            {h.hero.cta_primary} <ArrowRight className="w-4 h-4" />
          </button>
          <button 
            onClick={() => onNavigate('boutique')}
            className="w-full sm:w-auto px-8 py-4 bg-white text-botanik-green border border-botanik-green/10 rounded-2xl font-bold hover:bg-botanik-green/5 transition-all flex items-center justify-center gap-2"
          >
            {h.hero.cta_secondary}
          </button>
        </motion.div>
      </section>

      {/* 2. PROBLEM - THE WASTE */}
      <section className="mb-24 md:mb-32">
        <div className="bg-botanik-orange/5 rounded-[40px] md:rounded-[60px] p-8 md:p-16 border border-botanik-orange/10 relative overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative order-2 lg:order-1">
              <div className="rounded-[32px] overflow-hidden shadow-2xl">
                <img 
                  src="/img/produit/bloomlab-cuisine-1200x630.jpg" 
                  className="w-full aspect-[4/3] object-cover" 
                  alt={tr("BloomLab® en situation de cuisine d'apothicaire", "BloomLab® in botanical kitchen setting", "BloomLab® in der botanischen Küche")} 
                  width={1200}
                  height={900}
                  loading="eager"
                  fetchPriority="high"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white rounded-3xl shadow-xl flex items-center justify-center p-6 border border-botanik-orange/10">
                <X className="w-12 h-12 text-botanik-orange" />
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <h2 className="text-3xl md:text-5xl font-bold text-botanik-green mb-6 leading-tight">
                {h.problem.title}
              </h2>
              <p className="text-lg text-botanik-green/70 mb-8 font-light leading-relaxed">
                {h.problem.content}
              </p>
              <button 
                onClick={() => {
                  const el = document.getElementById('solution-section');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-botanik-orange font-bold flex items-center gap-2 hover:gap-3 transition-all"
              >
                {h.problem.cta} <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SOLUTION - THE PRECISION */}
      <section id="solution-section" className="mb-24 md:mb-32">
        <div className="bg-botanik-green rounded-[40px] md:rounded-[60px] p-8 md:p-16 text-white relative overflow-hidden">
          <div className="absolute inset-0 z-0">
            <OptimizedImage 
              src={img3} 
              className="w-full h-full object-cover opacity-10" 
              alt="BloomLab detail" 
            />
          </div>
          <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">
                {h.solution.title}
              </h2>
              <p className="text-lg text-white/70 mb-8 font-light leading-relaxed">
                {h.solution.content}
              </p>
              <div className="grid grid-cols-2 gap-6 mb-10">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 text-botanik-orange" />
                  </div>
                  <span className="text-sm font-medium text-white/90">{tr("Inox 304 Certifié", "Certified 304 Stainless", "Zertifizierter Edelstahl 304")}</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 text-botanik-orange" />
                  </div>
                  <span className="text-sm font-medium text-white/90">{tr("Chauffe régulée (spéc. fabricant)", "Regulated heating (mfr. spec)", "Geregelte Heizung (Herstellerangabe)")}</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 text-botanik-orange" />
                  </div>
                  <span className="text-sm font-medium text-white/90">{tr("Programmes Guidés", "Guided Programs", "Geführte Programme")}</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 text-botanik-orange" />
                  </div>
                  <span className="text-sm font-medium text-white/90">{tr("Auto-Nettoyage", "Self-Cleaning", "Selbstreinigung")}</span>
                </div>
              </div>
              <button 
                onClick={() => onNavigate('guide')}
                className="px-8 py-4 bg-white text-botanik-green rounded-2xl font-bold hover:bg-[#16382C] hover:text-white transition-all shadow-xl shadow-black/10 flex items-center gap-2 cursor-pointer"
              >
                {h.solution.cta} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="relative">
              <div className="rounded-[40px] overflow-hidden shadow-2xl border-4 border-white/10">
                <img 
                  src="/img/produit/bloomlab-face-1200x1200.jpg" 
                  className="w-full aspect-square object-cover" 
                  alt={tr("Extracteur Botanique BloomLab® face fond clair", "BloomLab® botanical extractor front view", "Botanischer Extraktor BloomLab® Frontalansicht")} 
                  width={1200}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="absolute -top-6 -left-6 bg-botanik-orange text-[#0F261E] px-6 py-3 rounded-2xl font-bold shadow-xl rotate-[-5deg]">
                {tr("Totum végétal révélé", "Plant Totum revealed", "Pflanzen-Totum bewahrt")}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. UNIVERSES - THE 3 DIMENSIONS */}
      <section className="mb-24 md:mb-32">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-botanik-green mb-6">
            {h.universes.title}
          </h2>
          <div className="h-px w-24 bg-botanik-orange/20 mx-auto" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              id: 'culinaire',
              title: h.universes.culinaire.title,
              desc: h.universes.culinaire.desc,
              cta: h.universes.culinaire.cta,
              icon: ChefHat,
              image: img1,
              color: "bg-[#F9F9F7]"
            },
            {
              id: 'cosmetique',
              title: h.universes.cosmetique.title,
              desc: h.universes.cosmetique.desc,
              cta: h.universes.cosmetique.cta,
              icon: Sparkles,
              image: img6,
              color: "bg-[#F7FBF7]"
            },
            {
              id: 'phytotherapie',
              title: h.universes.phytotherapie.title,
              desc: h.universes.phytotherapie.desc,
              cta: h.universes.phytotherapie.cta,
              icon: FlaskConical,
              image: img3,
              color: "bg-[#FFF9F2]"
            }
          ].map((universe) => (
            <motion.div 
              key={universe.id}
              whileHover={{ y: -8 }}
              className={`${universe.color} rounded-[40px] p-8 border border-botanik-green/5 shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden flex flex-col h-full`}
            >
              <div className="relative h-48 mb-8 rounded-3xl overflow-hidden shadow-sm">
                <OptimizedImage 
                  src={universe.image} 
                  className="w-full h-full object-cover transition-transform duration-700" 
                  alt={universe.title} 
                />
                <div className="absolute top-4 left-4">
                  <div className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg">
                    <universe.icon className="w-5 h-5 text-botanik-green" />
                  </div>
                </div>
              </div>
              
              <h3 className="text-2xl font-bold text-botanik-green mb-4">{universe.title}</h3>
              <p className="text-botanik-green/60 mb-8 font-light leading-relaxed flex-grow">
                {universe.desc}
              </p>
              
              <button 
                onClick={() => {
                  const viewMap: any = { culinaire: 'culinaire', cosmetique: 'cosmetiques', phytotherapie: 'phytotherapie-reset' };
                  onNavigate(viewMap[universe.id]);
                }}
                className="w-full py-4 bg-[#0F261E] hover:bg-[#0F261E] text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 group cursor-pointer shadow-md"
              >
                {universe.cta} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. COMPARISON - THE TABLE */}
      <section className="mb-24 md:mb-32">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl md:text-5xl font-bold text-botanik-green">
            {h.comparison.title}
          </h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full bg-white rounded-[32px] overflow-hidden border border-botanik-green/5 shadow-xl">
            <thead>
              <tr className="bg-botanik-green text-white">
                <th className="px-6 py-6 text-left font-bold">{h.comparison.headers[0]}</th>
                <th className="px-6 py-6 text-center font-bold">{h.comparison.headers[1]}</th>
                <th className="px-6 py-6 text-center font-bold bg-botanik-orange">{h.comparison.headers[2]}</th>
              </tr>
            </thead>
            <tbody>
              {h.comparison.rows.map((row: string[], idx: number) => (
                <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-botanik-green/5'}>
                  <td className="px-6 py-6 font-bold text-botanik-green">{row[0]}</td>
                  <td className="px-6 py-6 text-center text-botanik-green/60">{row[1]}</td>
                  <td className="px-6 py-6 text-center text-botanik-green font-bold border-x border-botanik-orange/10">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. TESTIMONIALS - VERIFIED AMAZON SOCIAL PROOF */}
      <section className="mb-24 md:mb-32">
        <AmazonSocialProof lang={lang} onNavigate={onNavigate} />
      </section>

      {/* 7. OFFERS - THE PRICING */}
      <section className="mb-24 md:mb-32">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-botanik-green mb-6">
            {h.offers.title}
          </h2>
          <p className="text-lg text-botanik-green/60 font-light italic">
            {h.offers.mention}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Offer 1: Solo */}
          <div className="bg-white rounded-[40px] p-10 border-2 border-botanik-green/5 flex flex-col group hover:border-botanik-green transition-all duration-500">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h3 className="text-2xl font-bold text-botanik-green mb-2">{h.offers.solo.title}</h3>
                <span className="inline-block px-3 py-1 bg-botanik-green/5 text-botanik-green text-[10px] font-black uppercase tracking-widest rounded-full">
                  {isChristmasOfferActive() ? t.christmasOffer.badge : h.offers.solo.tag}
                </span>
              </div>
              <div className="text-right">
                {isChristmasOfferActive() && (
                  <div className="text-sm line-through text-botanik-green/45 font-bold">{CHRISTMAS_OFFER.regularPrice} €</div>
                )}
                <div className="text-3xl font-black text-botanik-green">{getBloomLabSoloPrice()} €</div>
              </div>
            </div>
            <p className="text-botanik-green/60 mb-4 flex-grow">
              {h.offers.solo.desc}
            </p>
            {isChristmasOfferActive() && (
              <div className="text-xs text-botanik-green/75 space-y-0.5 mb-6">
                <p>{formatChristmasTemplate(t.christmasOffer.lowestPrice30d, lang)} · {formatChristmasTemplate(t.christmasOffer.installment3x, lang)}</p>
                <p className="font-semibold text-botanik-green">{t.christmasOffer.validity}</p>
              </div>
            )}
            <button 
              onClick={() => onNavigate('product-detail', 'bloomlab')}
              className="w-full py-4 bg-[#0F261E] hover:bg-[#0F261E] text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <ShoppingBag className="w-5 h-5" /> {isChristmasOfferActive() ? formatChristmasTemplate(t.christmasOffer.orderCta, lang) : h.offers.solo.cta}
            </button>
            {isChristmasOfferActive() && (
              <p className="text-xs text-botanik-green/75 text-center mt-2">
                {t.christmasOffer.deliveryBeforeChristmas}
              </p>
            )}
          </div>
          
          {/* Offer 2: Signature */}
          <div className="bg-white rounded-[40px] p-10 border-2 border-[#E8772E] flex flex-col relative group hover:shadow-2xl transition-all duration-500">
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-[#D4956A] text-[#1E2E25] px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest shadow-lg shadow-orange-900/15">
              {tr("Recommandé", "Recommended", "Empfohlen")}
            </div>
            <div className="flex justify-between items-start mb-8">
              <div>
                <h3 className="text-2xl font-bold text-botanik-green mb-2">{h.offers.signature.title}</h3>
                <span className="inline-block px-3 py-1 bg-[#F5E6D8] text-[#4A5D4A] border border-[#D4956A] text-xs font-black uppercase tracking-widest rounded-full">{h.offers.signature.tag}</span>
              </div>
              <div className="text-3xl font-black text-botanik-green">{h.offers.signature.price}</div>
            </div>
            <p className="text-botanik-green/60 mb-8 flex-grow">
              {h.offers.signature.desc}
            </p>
            <button 
              onClick={() => onNavigate('product-detail', 'pack_signature')}
              className="w-full py-4 bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] rounded-2xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-900/15 cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" /> {h.offers.signature.cta}
            </button>
          </div>
        </div>
      </section>

      {/* 8. GUARANTEE & FAQ */}
      <section className="mb-24 md:mb-32">
        <div className="grid lg:grid-cols-2 gap-16">
          <div>
            <div className="bg-botanik-green/5 p-10 rounded-[40px] border border-botanik-green/10 mb-12 relative overflow-hidden">
              <Award className="w-24 h-24 text-botanik-green/5 absolute -top-4 -right-4 rotate-12" />
              <h2 className="text-3xl font-bold text-botanik-green mb-4">{h.guarantee_faq.title}</h2>
              <p className="text-xl text-botanik-green font-medium mb-6">{h.guarantee_faq.guarantee}</p>
              <div className="flex items-center gap-4 text-botanik-green/60">
                <ShieldCheck className="w-6 h-6 text-botanik-orange" />
                <span>{isFR ? "Garantie légale de conformité 2 ans (UE)" : (lang === 'de' ? "2 Jahre gesetzliche Gewährleistung (EU)" : "2-year EU legal conformity warranty")}</span>
              </div>
            </div>
            
            <div className="rounded-[40px] overflow-hidden shadow-2xl grayscale hover:grayscale-0 transition-all duration-700">
              <OptimizedImage src={img8} className="w-full aspect-video object-cover" alt={isFR ? "Autonomie Botanique" : lang === 'de' ? "Botanische Autonomie" : "Botanical Autonomy"} />
            </div>
          </div>
          
          <div className="space-y-6">
            {h.guarantee_faq.faq.map((item: any, idx: number) => (
              <details key={idx} className="group bg-white rounded-3xl border border-botanik-green/5 shadow-sm overflow-hidden">
                <summary className="flex items-center justify-between p-8 cursor-pointer list-none">
                  <span className="text-lg font-bold text-botanik-green flex items-center gap-4">
                    <HelpCircle className="w-6 h-6 text-botanik-orange" />
                    {item.q}
                  </span>
                  <ChevronRight className="w-5 h-5 text-botanik-green/30 group-open:rotate-90 transition-transform" />
                </summary>
                <div className="px-8 pb-8 text-botanik-green/70 leading-relaxed font-light">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 9. NEWSLETTER - OPT-IN */}
      <section className="mb-12">
        <div className="bg-botanik-green rounded-[40px] md:rounded-[60px] p-8 md:p-20 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-botanik-orange/10 mix-blend-overlay opacity-20" />
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          
          <div className="relative z-10 max-w-2xl mx-auto">
            <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-10 shadow-inner">
              <Mail className="w-10 h-10 text-botanik-orange" />
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              {h.newsletter.title}
            </h2>
            <p className="text-lg text-white/70 mb-10 font-light leading-relaxed">
              {h.newsletter.desc}
            </p>
            <form className="flex flex-col sm:flex-row gap-4" onSubmit={handleHomeNewsletter}>
              <input 
                type="email" 
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder={tr("Votre email...", "Your email...", "Ihre E-Mail...")} 
                className="flex-grow px-8 py-5 bg-white/10 border border-white/20 rounded-2xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-botanik-orange transition-all"
                required
              />
              <button type="submit" className="px-10 py-5 bg-white text-[#0F261E] rounded-2xl font-bold hover:bg-[#F9F6F0] transition-all shadow-xl shadow-black/20 cursor-pointer">
                {h.newsletter.cta}
              </button>
            </form>
            {newsletterStatus === 'ok' && (
              <p className="mt-4 text-xs text-emerald-300 font-semibold">
                {tr(
                  "✓ Inscription enregistrée sur le serveur (aucun e-mail automatique envoyé sans passerelle SMTP configurée).",
                  "✓ Registration saved on the server (no automated email sent without configured SMTP).",
                  "✓ Anmeldung auf dem Server gespeichert (kein automatischer E-Mail-Versand ohne SMTP-Konfiguration)."
                )}
              </p>
            )}
            {newsletterStatus === 'error' && (
              <p className="mt-4 text-xs text-rose-300 font-semibold">
                {tr("Erreur d'enregistrement. Veuillez réessayer.", "Registration failed. Please try again.", "Fehler bei der Speicherung. Bitte erneut versuchen.")}
              </p>
            )}
            <p className="mt-6 text-[10px] text-white/40 uppercase tracking-[0.2em] font-medium">
              {tr("Pas de spam. Désinscription en un clic.", "No spam. One-click unsubscribe.", "Kein Spam. Abmeldung mit einem Klick.")}
            </p>
          </div>
        </div>
      </section>
      
    </div>
  );
}