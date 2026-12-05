import React, { useState } from 'react';
import { Mail, Clock, ShieldCheck, MapPin, Send, CheckCircle2, Sparkles, HelpCircle, ArrowRight } from 'lucide-react';
import { PageIntroHeader } from './components/ui/PageIntroHeader';

interface ContactContentProps {
  onNavigate: (view: any, id?: string) => void;
  lang?: string;
}

export default function ContactContent({ onNavigate, lang = 'fr' }: ContactContentProps) {
  const isFR = lang === 'fr';
  const isDE = lang === 'de';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'question_bloomlab',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const [mailtoHref, setMailtoHref] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subjectMap: Record<string, string> = {
      question_bloomlab: isFR ? 'Question BloomLab' : isDE ? 'Frage zu BloomLab' : 'BloomLab Question',
      recettes_protocoles: isFR ? 'Conseil recette / protocole' : isDE ? 'Rezept / Protokoll' : 'Recipe / Protocol Inquiry',
      commande_livraison: isFR ? 'Commande / livraison' : isDE ? 'Bestellung / Versand' : 'Order / Delivery',
      sav_garantie: isFR ? 'SAV & Garantie' : isDE ? 'Kundenservice & Garantie' : 'Support & Warranty',
      partenariat_presse: isFR ? 'Partenariat / Presse' : isDE ? 'Partnerschaft / Presse' : 'Partnership / Press',
      autre: isFR ? 'Demande générale' : isDE ? 'Allgemeine Anfrage' : 'General Inquiry',
    };
    const subject = encodeURIComponent(`[Bloom Contact] ${subjectMap[formData.subject] || formData.subject} - ${formData.name}`);
    const body = encodeURIComponent(
      `Nom : ${formData.name}\nEmail : ${formData.email}\nTéléphone : ${formData.phone || 'Non renseigné'}\n\nMessage :\n${formData.message}`
    );
    const href = `mailto:contact@bloombybotanik.com?subject=${subject}&body=${body}`;
    setMailtoHref(href);
    setLoading(true);
    window.location.href = href;
    setLoading(false);
    setSubmitted(true);
  };

  return (
    <div className="animate-in fade-in duration-500 bg-[#F9F9F7] min-h-screen">
      <PageIntroHeader
        badge={isFR ? "ÉCOUTE & SERVICE BOTANIQUE" : isDE ? "KUNDENSERVICE & BOTANIK" : "CUSTOMER & BOTANICAL SUPPORT"}
        title={isFR ? "Nous Contacter" : isDE ? "Kontaktieren Sie uns" : "Contact Us"}
        subtitle={
          isFR
            ? "Une équipe d'experts à votre écoute pour vos extractions et vos commandes"
            : isDE
            ? "Ein Expertenteam für Ihre Fragen zu Extraktionen und Bestellungen"
            : "A dedicated team here to support your extractions and orders"
        }
        context={
          isFR
            ? "Vous êtes sur l'espace d'échange direct de Bloom by BotaniK. Que vous ayez besoin d'un conseil d'extraction sur BloomLab®, d'un suivi de colis ou d'un accompagnement personnalisé, notre équipe vous répond avec soin."
            : isDE
            ? "Willkommen im direkten Kontaktbereich von Bloom by BotaniK. Ob Sie Unterstützung bei einer BloomLab®-Extraktion, eine Sendungsverfolgung oder eine Frage zu Ihrem Abonnement benötigen – unser Team antwortet Ihnen schnell und präzise."
            : "Welcome to Bloom by BotaniK's direct support space. Whether you need extraction tips for your BloomLab®, order tracking, or guidance on your subscription, our team is ready to assist."
        }
      />

      <section className="py-12 md:py-20 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-5 sm:p-8 border border-[#D8CBB7]/50 shadow-sm">
              <div className="flex items-center gap-3 text-[#A8B8A0] font-bold text-lg mb-6">
                <div className="w-10 h-10 rounded-2xl bg-[#E8F1EE] text-[#A8B8A0] flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0F261E]">
                    {isFR ? "Horaires d'Ouverture" : isDE ? "Öffnungszeiten" : "Opening Hours"}
                  </h3>
                  <span className="text-xs text-slate-500 font-normal">
                    {isFR ? "Fuseau horaire Europe / Paris" : isDE ? "Zeitzone Europa / Berlin & Paris" : "Europe / Paris Time"}
                  </span>
                </div>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="font-semibold text-[#0F261E]">
                    {isFR ? "Lundi – Vendredi" : isDE ? "Montag – Freitag" : "Monday – Friday"}
                  </span>
                  <span className="font-bold text-[#A8B8A0] bg-[#E8F1EE] px-3 py-1 rounded-full text-xs">
                    09:00 – 18:00
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">
                    {isFR ? "Samedi & Dimanche" : isDE ? "Samstag & Sonntag" : "Saturday & Sunday"}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {isFR ? "Fermé (traitement dès lundi)" : isDE ? "Geschlossen (Bearbeitung ab Montag)" : "Closed (handled Monday)"}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-500">
                    {isFR ? "Jours fériés" : isDE ? "Feiertage" : "Public Holidays"}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {isFR ? "Fermé" : isDE ? "Geschlossen" : "Closed"}
                  </span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
                <strong className="text-[#0F261E]">
                  {isFR ? "Délai moyen de réponse :" : isDE ? "Durchschnittliche Antwortzeit:" : "Average response time:"}
                </strong>{" "}
                {isFR
                  ? "Sous 24 à 48 heures ouvrées. Toutes les demandes reçues pendant le week-end sont prises en charge en priorité le lundi matin."
                  : isDE
                  ? "Innerhalb von 24 bis 48 Geschäftsstunden. Wochenendanfragen werden Montagmorgen vorrangig bearbeitet."
                  : "Within 24 to 48 business hours. Weekend inquiries are prioritized Monday morning."}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 sm:p-8 border border-[#D8CBB7]/50 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-[#0F261E] mb-4">
                {isFR ? "Coordonnées Directes" : isDE ? "Direktkontakt" : "Direct Contacts"}
              </h3>

              <div className="space-y-4">
                <a
                  href="mailto:contact@bloombybotanik.com"
                  className="flex items-start gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-2xl bg-[#FAF7F2] hover:bg-[#E8F1EE] border border-[#D8CBB7]/40 transition-colors group"
                >
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white text-[#A8B8A0] flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                    <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-[#C8AB8A]" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs text-slate-500 block font-medium">
                      {isFR ? "Email officiel principal" : isDE ? "Offizielle Haupt-E-Mail" : "Primary Official Email"}
                    </span>
                    <span className="text-[12px] sm:text-sm font-bold text-[#0F261E] group-hover:text-[#A8B8A0] whitespace-nowrap block">
                      contact@bloombybotanik.com
                    </span>
                  </div>
                </a>

                <a
                  href="mailto:contact@bloombybotanik.com"
                  className="flex items-start gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-2xl bg-[#FAF7F2] hover:bg-[#E8F1EE] border border-[#D8CBB7]/40 transition-colors group"
                >
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white text-[#A8B8A0] flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                    <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-[#A8B8A0]" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs text-slate-500 block font-medium">
                      {isFR ? "Assistance & Commandes" : isDE ? "Support & Bestellungen" : "Support & Orders"}
                    </span>
                    <span className="text-[12px] sm:text-sm font-bold text-[#0F261E] group-hover:text-[#A8B8A0] whitespace-nowrap block">
                      contact@bloombybotanik.com
                    </span>
                  </div>
                </a>

                <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#FAF7F2] border border-[#D8CBB7]/40">
                  <div className="w-10 h-10 rounded-xl bg-white text-[#A8B8A0] flex items-center justify-center shrink-0 shadow-xs">
                    <MapPin className="w-5 h-5 text-[#A8B8A0]" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block font-medium">
                      {isFR ? "Siège & Expéditions" : isDE ? "Hauptsitz & Versand" : "Headquarters & Shipping"}
                    </span>
                    <span className="text-sm font-bold text-[#0F261E]">
                      {isFR ? "France · Expédition Europe" : isDE ? "Frankreich · Europaweiter Versand" : "France · Europe-wide Shipping"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#0F261E] rounded-3xl p-8 text-white space-y-4">
              <h4 className="font-bold text-base text-white">
                {isFR ? "Accès Rapides" : isDE ? "Schnellzugriff" : "Quick Links"}
              </h4>
              <div className="space-y-2">
                <button
                  onClick={() => onNavigate('faq')}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold transition-all text-left text-[#E8F1EE]"
                >
                  <span className="flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-[#C8AB8A]" />
                    {isFR ? "Consulter les Questions Fréquentes" : isDE ? "Häufige Fragen ansehen" : "View FAQs"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigate('boutique-kits')}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold transition-all text-left text-[#E8F1EE]"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#C8AB8A]" />
                    {isFR
                      ? "Soins Botaniques & Boutique"
                      : isDE
                      ? "Botanische Pflege & Shop"
                      : "Botanical Care & Shop"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-3xl p-8 md:p-12 border border-[#D8CBB7]/50 shadow-sm">
            {submitted ? (
              <div className="text-center py-16 space-y-6 animate-in fade-in duration-500">
                <div className="w-16 h-16 rounded-full bg-[#E8F1EE] text-[#A8B8A0] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10 text-[#A8B8A0]" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-[#0F261E]">
                  {isFR ? "E-mail prêt dans votre messagerie" : isDE ? "E-Mail-Entwurf vorbereitet" : "Email draft prepared"}
                </h3>
                <p className="text-slate-600 max-w-md mx-auto text-sm md:text-base leading-relaxed">
                  {isFR ? (
                    <>Ce formulaire ne transmet pas encore automatiquement via un serveur : votre client e-mail a été sollicité pour envoyer votre message directement à <span className="whitespace-nowrap">contact@bloombybotanik.com</span>.</>
                  ) : isDE ? (
                    <>Dieses Formular sendet noch nicht automatisch über einen Server: Ihr E-Mail-Programm wurde vorbereitet, um Ihre Nachricht direkt an <span className="whitespace-nowrap">contact@bloombybotanik.com</span> zu senden.</>
                  ) : (
                    <>This form does not send automatically via a server yet: your email client has been prepared to send your message directly to <span className="whitespace-nowrap">contact@bloombybotanik.com</span>.</>
                  )}
                </p>
                {mailtoHref && (
                  <div>
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0F261E] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#16382C] transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                      <span>{isFR ? "Ouvrir le message dans mon client e-mail" : isDE ? "Im E-Mail-Programm öffnen" : "Open in email client"}</span>
                    </a>
                  </div>
                )}
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        name: '',
                        email: '',
                        phone: '',
                        subject: 'question_bloomlab',
                        message: ''
                      });
                    }}
                    className="px-6 py-3 rounded-full bg-[#A8B8A0] text-[#0F261E] font-bold text-xs uppercase tracking-wider hover:bg-[#C8AB8A] transition-colors cursor-pointer"
                  >
                    {isFR ? "Préparer un autre message" : isDE ? "Weitere Nachricht vorbereiten" : "Prepare another message"}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-[#0F261E] mb-2">
                    {isFR ? "Envoyez-nous un message" : isDE ? "Senden Sie uns eine Nachricht" : "Send us a message"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500">
                    {isFR ? (
                      <>Remplissez ces champs pour préparer un e-mail pré-rempli vers <span className="whitespace-nowrap">contact@bloombybotanik.com</span> via votre messagerie.</>
                    ) : isDE ? (
                      <>Füllen Sie diese Felder aus, um eine vorausgefüllte E-Mail an <span className="whitespace-nowrap">contact@bloombybotanik.com</span> vorzubereiten.</>
                    ) : (
                      <>Fill in these fields to prepare a pre-filled email to <span className="whitespace-nowrap">contact@bloombybotanik.com</span> in your mail app.</>
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#0F261E] uppercase tracking-wider block">
                      {isFR ? "Nom & Prénom *" : isDE ? "Vor- & Nachname *" : "Full Name *"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={isFR ? "Votre nom complet" : isDE ? "Ihr vollständiger Name" : "Your full name"}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 bg-[#FAF7F2] border border-[#D8CBB7]/60 rounded-xl text-[#0F261E] placeholder-slate-400 focus:outline-hidden focus:border-[#A8B8A0] focus:bg-white transition-all text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#0F261E] uppercase tracking-wider block">
                      {isFR ? "Adresse Email *" : isDE ? "E-Mail-Adresse *" : "Email Address *"}
                    </label>
                    <input
                      type="email"
                      required
                      placeholder={isFR ? "votre@email.com" : isDE ? "ihre@email.de" : "your@email.com"}
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 bg-[#FAF7F2] border border-[#D8CBB7]/60 rounded-xl text-[#0F261E] placeholder-slate-400 focus:outline-hidden focus:border-[#A8B8A0] focus:bg-white transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#0F261E] uppercase tracking-wider block">
                      {isFR ? "Téléphone (optionnel)" : isDE ? "Telefon (optional)" : "Phone (optional)"}
                    </label>
                    <input
                      type="tel"
                      placeholder={isFR ? "+33 6 00 00 00 00" : isDE ? "+49 ..." : "+33 ..."}
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 bg-[#FAF7F2] border border-[#D8CBB7]/60 rounded-xl text-[#0F261E] placeholder-slate-400 focus:outline-hidden focus:border-[#A8B8A0] focus:bg-white transition-all text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#0F261E] uppercase tracking-wider block">
                      {isFR ? "Motif de la demande *" : isDE ? "Betreff *" : "Subject *"}
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-4 py-3 bg-[#FAF7F2] border border-[#D8CBB7]/60 rounded-xl text-[#0F261E] focus:outline-hidden focus:border-[#A8B8A0] focus:bg-white transition-all text-sm"
                    >
                      <option value="question_bloomlab">
                        {isFR ? "Question sur l'extracteur BloomLab®" : isDE ? "Frage zum BloomLab® Extraktor" : "Question about BloomLab®"}
                      </option>
                      <option value="recettes_protocoles">
                        {isFR ? "Conseil recette ou protocole d'extraction" : isDE ? "Rezept- oder Extraktionsprotokoll-Hilfe" : "Recipe or protocol advice"}
                      </option>
                      <option value="commande_livraison">
                        {isFR ? "Suivi de commande ou livraison" : isDE ? "Bestell- oder Lieferstatus" : "Order or delivery tracking"}
                      </option>
                      <option value="sav_garantie">
                        {isFR ? "Service après-vente & Garantie" : isDE ? "Kundenservice & Garantie" : "After-sales & Warranty"}
                      </option>
                      <option value="partenariat_presse">
                        {isFR ? "Partenariat, distribution ou presse" : isDE ? "Partnerschaft, Vertrieb oder Presse" : "Partnership & Press"}
                      </option>
                      <option value="autre">
                        {isFR ? "Autre demande" : isDE ? "Sonstiges Anliegen" : "Other inquiry"}
                      </option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#0F261E] uppercase tracking-wider block">
                    {isFR ? "Votre Message *" : isDE ? "Ihre Nachricht *" : "Your Message *"}
                  </label>
                  <textarea
                    required
                    rows={5}
                    placeholder={
                      isFR
                        ? "Précisez votre demande, vos questions ou vos observations..."
                        : isDE
                        ? "Schildern Sie uns Ihr Anliegen..."
                        : "Write your message here..."
                    }
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 bg-[#FAF7F2] border border-[#D8CBB7]/60 rounded-xl text-[#0F261E] placeholder-slate-400 focus:outline-hidden focus:border-[#A8B8A0] focus:bg-white transition-all text-sm leading-relaxed"
                  />
                </div>

                <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#D8CBB7]/40 text-xs text-slate-500 leading-relaxed flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#A8B8A0] shrink-0 mt-0.5" />
                  <p>
                    {isFR
                      ? "Rappel déontologique : Bloom by BotaniK propose des outils d'extraction et des contenus éducatifs sur le Totum végétal. Nos conseils portent sur le matériel et les paramètres d'extraction, et ne constituent en aucun cas une consultation médicale."
                      : isDE
                      ? "Hinweis: Bloom by BotaniK bietet Extraktionsgeräte und Bildungsinhalte rund um das pflanzliche Totum. Unsere Hinweise betreffen ausschließlich Geräte und Extraktionsparameter und ersetzen keine medizinische Beratung."
                      : "Ethical reminder: Bloom by BotaniK provides botanical extraction tools and educational content. Guidance applies strictly to hardware and extraction parameters and never constitutes medical advice."}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-2xl bg-[#0F261E] hover:bg-[#16382C] text-white font-bold text-sm tracking-wide uppercase transition-all shadow-md flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <span>{isFR ? "Préparation..." : isDE ? "Vorbereitung..." : "Preparing..."}</span>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>{isFR ? "Préparer l'e-mail vers le support" : isDE ? "E-Mail an Support vorbereiten" : "Prepare email to support"}</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
