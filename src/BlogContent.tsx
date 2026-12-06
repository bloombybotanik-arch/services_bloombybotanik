import React from 'react';
import { translations, Language } from './translations';
import { Calendar, User, Tag, ChevronRight, ArrowLeft, Clock, ExternalLink, Sparkles } from 'lucide-react';
import { blogPosts } from './data/blogPosts';

export default function BlogContent({ lang, onNavigate, initialSlug }: { lang: Language, onNavigate: (view: any, productId?: string) => void, initialSlug?: string }) {
  const [selectedPost, setSelectedPost] = React.useState<any | null>(null);

  React.useEffect(() => {
    if (initialSlug) {
      const match = blogPosts.find(p => p.slug === initialSlug);
      if (match) {
        setSelectedPost(match);
      } else {
        setSelectedPost(null);
      }
    } else {
      setSelectedPost(null);
    }
  }, [initialSlug]);

  const t = translations[lang];

  if (selectedPost) {
    const relatedPosts = blogPosts.filter(p => p.slug !== selectedPost.slug).slice(0, 2);

    return (
      <div className="bg-[#F9F9F7] min-h-screen">
        {/* Progress Bar */}
        <div className="fixed top-0 left-0 right-0 h-1 bg-botanik-orange/10 z-[100]">
          <div className="h-full bg-botanik-orange transition-all duration-300" style={{ width: '0%' }} id="reading-progress" />
        </div>

        <div className="max-w-4xl mx-auto px-6 py-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {/* Breadcrumbs */}
          <nav aria-label={lang === 'fr' ? "Fil d'Ariane" : lang === 'de' ? "Brotkrumennavigation" : "Breadcrumb"} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-botanik-green/40 mb-12">
            <a
              href="/"
              onClick={(e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); onNavigate('home'); } }}
              className="hover:text-botanik-green transition-colors uppercase"
            >
              {lang === 'fr' ? 'Accueil' : lang === 'de' ? 'Startseite' : 'Home'}
            </a>
            <ChevronRight className="w-3 h-3" />
            <a
              href="/blog/"
              onClick={(e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); setSelectedPost(null); onNavigate('blog'); } }}
              className="hover:text-botanik-green transition-colors uppercase"
            >
              {lang === 'fr' ? 'Journal' : lang === 'de' ? 'Journal' : 'Journal'}
            </a>
            <ChevronRight className="w-3 h-3" />
            <span className="text-botanik-orange truncate max-w-[200px]">{selectedPost.title[lang]}</span>
          </nav>

          <button 
            onClick={() => {
              setSelectedPost(null);
              onNavigate('blog');
            }}
            className="flex items-center gap-2 text-botanik-green/60 hover:text-botanik-green mb-12 transition-colors group text-sm font-bold"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
            {lang === 'fr' ? 'Retour au Journal Botanique' : lang === 'en' ? 'Back to Botanical Journal' : 'Zurück zum Journal'}
          </button>
          
          <header className="mb-16">
            <div className="flex items-center gap-4 text-xs font-black uppercase tracking-widest text-botanik-orange mb-8">
              <span className="bg-botanik-orange/10 px-3 py-1 rounded-full">{selectedPost.category}</span>
              <span className="w-1 h-1 rounded-full bg-botanik-orange/20" />
              <span>{new Date(selectedPost.date).toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              <span className="w-1 h-1 rounded-full bg-botanik-orange/20" />
              <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {selectedPost.readTime}</span>
            </div>
            <h1 className="text-4xl md:text-7xl font-bold text-botanik-green mb-10 leading-[1.1] tracking-tight">
              {selectedPost.title[lang]}
            </h1>
            <div className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-botanik-green/5 inline-flex">
              <div className="w-12 h-12 bg-botanik-green/5 rounded-full flex items-center justify-center border border-botanik-green/10">
                <User className="w-6 h-6 text-botanik-green" />
              </div>
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-botanik-green/40 mb-0.5">
                  {lang === 'fr' ? 'Rédigé par' : lang === 'de' ? 'Verfasst von' : 'Written by'}
                </div>
                <div className="font-bold text-botanik-green text-base">{selectedPost.author}</div>
              </div>
            </div>
          </header>

          {selectedPost.image && (
            <div className="relative group mb-16">
              <img src={selectedPost.image} alt={selectedPost.title[lang]} width={1200} height={514} loading="eager" decoding="async" fetchPriority="high" className="w-full aspect-[21/9] object-cover rounded-[40px] shadow-2xl transition-transform duration-700 group-hover:scale-[1.01]" />
              <div className="absolute inset-0 rounded-[40px] ring-1 ring-inset ring-black/10" />
            </div>
          )}

          <article 
            onClick={(e) => {
              const target = (e.target as HTMLElement).closest('a');
              if (target && target.getAttribute('href')?.startsWith('/')) {
                e.preventDefault();
                const path = target.getAttribute('href')!;
                const view = path.replace(/^\//, '').replace(/\/$/, '');
                onNavigate(view);
              }
            }}
            className="prose prose-xl prose-botanik max-w-none 
            prose-headings:text-botanik-green prose-headings:font-bold prose-headings:tracking-tight
            prose-p:text-botanik-green/80 prose-p:leading-relaxed
            prose-strong:text-botanik-green prose-strong:font-black
            prose-ul:text-botanik-green/70
            prose-a:text-botanik-orange prose-a:font-bold prose-a:no-underline hover:prose-a:underline
            prose-img:rounded-[32px] prose-img:shadow-lg">
            <div dangerouslySetInnerHTML={{ __html: selectedPost.content[lang] }} />
          </article>

          {/* Internal linking pillar banner */}
          <div className="mt-12 p-8 bg-white rounded-3xl border border-botanik-green/10 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-xs font-black uppercase tracking-widest text-[#4A5D4A]">
                {lang === 'fr' ? 'Pilier Central du Cocoon' : lang === 'de' ? 'Zentraler Leitfaden' : 'Core Pillar Guide'}
              </span>
              <h4 className="text-xl font-bold text-botanik-green">
                {lang === 'fr' ? "Extraction Botanique : Le Guide Pilier Fondateur" : lang === 'de' ? "Botanische Extraktion: Der Grundlagen-Leitfaden" : "Botanical Extraction: Foundational Guide"}
              </h4>
              <p className="text-sm text-botanik-green/70">
                {lang === 'fr' ? "Approfondissez les méthodes, la thermodynamique et les solvants de la méthode A/B séquentielle." : lang === 'de' ? "Vertiefen Sie Ihr Wissen über Methoden, Thermodynamik und Lösungsmittel der sequentiellen A/B-Methode." : "Explore methods, thermodynamics, and solvents of the sequential A/B method."}
              </p>
            </div>
            <button
              onClick={() => onNavigate('extraction-botanique')}
              className="px-6 py-3 bg-botanik-green text-white text-xs font-bold rounded-xl hover:bg-[#E8772E] hover:text-[#1E2E25] transition-colors cursor-pointer flex-shrink-0"
            >
              {lang === 'fr' ? "Consulter le Guide" : lang === 'de' ? "Leitfaden ansehen" : "Explore Guide"}
            </button>
          </div>

          {/* CTA Section */}
          <div className="mt-24 p-12 bg-botanik-green rounded-[48px] text-center relative overflow-hidden shadow-2xl group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl group-hover:bg-white/10 transition-colors" />
            <div className="relative z-10">
              <span className="inline-block px-4 py-1.5 bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-full mb-8">
                {lang === 'fr' ? 'Autonomie Botanique' : lang === 'de' ? 'Botanische Autonomie' : 'Botanical Autonomy'}
              </span>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
                {lang === 'fr' ? "Passez de la tisane à l'extraction de précision." : lang === 'de' ? "Wechseln Sie vom Kräutertee zur Präzisionsextraktion." : "Switch from tea to precision extraction."}
              </h2>
              <p className="text-xl text-white/70 mb-10 max-w-2xl mx-auto leading-relaxed">
                {lang === 'fr' 
                  ? "Rejoignez les milliers de passionnés qui utilisent BloomLab® pour libérer le plein potentiel de leurs plantes médicinales." 
                  : lang === 'de'
                  ? "Schließen Sie sich Tausenden von Begeisterten an, die BloomLab® nutzen, um das volle Potenzial ihrer Heilpflanzen zu entfalten."
                  : "Join thousands of enthusiasts using BloomLab® to unlock the full potential of their medicinal plants."}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button 
                  onClick={() => onNavigate('machine')}
                  className="px-10 py-5 bg-[#E8772E] text-[#1E2E25] rounded-2xl font-bold hover:bg-[#EE8A48] transition-all shadow-xl hover:scale-105 active:scale-95 cursor-pointer"
                >
                  {lang === 'fr' ? 'Découvrir BloomLab®' : lang === 'de' ? 'BloomLab® entdecken' : 'Discover BloomLab®'}
                </button>
                <button 
                  onClick={() => onNavigate('boutique')}
                  className="px-10 py-5 bg-[#0F261E] text-white rounded-2xl font-bold hover:bg-[#1C3F34] transition-all border border-white/20"
                >
                  {lang === 'fr' ? 'Voir la Boutique' : lang === 'de' ? 'Zum Shop' : 'Visit Shop'}
                </button>
              </div>
            </div>
          </div>

          {/* Related Posts */}
          <div className="mt-32 border-t border-botanik-green/10 pt-24">
            <h3 className="text-2xl font-bold text-botanik-green mb-12 flex items-center gap-3">
              <Tag className="w-6 h-6 text-botanik-orange" />
              {lang === 'fr' ? 'Articles Similaires' : lang === 'de' ? 'Ähnliche Artikel' : 'Related Articles'}
            </h3>
            <div className="grid md:grid-cols-2 gap-8">
              {relatedPosts.map((post) => (
                <a
                  key={post.slug}
                  href={`/articles/${post.slug}/`}
                  onClick={(e) => {
                    if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                      e.preventDefault();
                      setSelectedPost(post);
                      onNavigate('articles', post.slug);
                      window.scrollTo(0, 0);
                    }
                  }}
                  className="group cursor-pointer bg-white p-6 rounded-[32px] border border-botanik-green/5 shadow-sm hover:shadow-xl transition-all duration-500 block"
                >
                  <div className="text-[10px] font-black uppercase tracking-widest text-botanik-orange mb-3">{post.category}</div>
                  <h4 className="text-xl font-bold text-botanik-green mb-4 group-hover:text-botanik-orange transition-colors leading-tight">{post.title[lang]}</h4>
                  <div className="flex items-center justify-between text-xs font-bold text-botanik-green/40">
                    <span>{new Date(post.date).toLocaleDateString(lang)}</span>
                    <div className="flex items-center gap-1 group-hover:text-botanik-orange transition-colors">
                      {lang === 'fr' ? 'Lire la suite' : lang === 'de' ? 'Weiterlesen' : 'Read more'} <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-24 animate-in fade-in duration-700">
      <div className="text-center mb-24">
        <h1 className="text-4xl md:text-7xl font-bold text-botanik-green mb-8">
          {(t.seo.blog as any).h1}
        </h1>
        <p className="text-xl text-botanik-green/60 max-w-2xl mx-auto leading-relaxed">
          {(t.seo.blog as any).intro}
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
        {blogPosts.map((post) => (
          <a
            key={post.slug}
            href={`/articles/${post.slug}/`}
            className="group cursor-pointer bg-white rounded-[40px] border border-botanik-green/5 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col"
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault();
                onNavigate('articles', post.slug);
                window.scrollTo(0, 0);
              }
            }}
          >
            {post.image && (
              <div className="aspect-[4/3] overflow-hidden">
                <img src={post.image} alt={post.title[lang]} width={960} height={960} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
            )}
            <div className="p-8 flex flex-col flex-1">
              <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-botanik-orange mb-4">
                <Tag className="w-3 h-3" />
                <span>{post.category}</span>
              </div>
              <h3 className="text-xl font-bold text-botanik-green mb-4 leading-tight group-hover:text-botanik-orange transition-colors">
                {post.title[lang]}
              </h3>
              <p className="text-sm text-botanik-green/60 mb-6 line-clamp-3">
                {post.excerpt[lang]}
              </p>
              <div className="flex items-center justify-between mt-auto pt-6 border-t border-botanik-green/5">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3 h-3 text-botanik-green/40" />
                  <span className="text-[10px] font-bold text-botanik-green/40 uppercase tracking-widest">{new Date(post.date).toLocaleDateString(lang)}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-botanik-orange group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </a>
        ))}

        {/* Dernière carte : Blog Officiel traitant l'ensemble des sujets */}
        <a 
          href="https://blog.bloombybotanik.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="group cursor-pointer bg-gradient-to-br from-[#0F261E] via-[#1C3F34] to-[#0F261E] text-white rounded-[40px] border border-[#E8772E]/40 overflow-hidden shadow-sm hover:shadow-2xl hover:border-[#E8772E] transition-all duration-500 flex flex-col justify-between"
        >
          <div className="aspect-[4/3] overflow-hidden relative bg-[#0F261E]">
            <img 
              src="/assets/images/modern_herbalist_shelves_1786699793560.jpg" 
              alt="Blog Officiel Bloom by BotaniK - Tous les sujets traités" 
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover opacity-50 group-hover:scale-105 group-hover:opacity-60 transition-all duration-700" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F261E] via-transparent to-black/30" />
            <div className="absolute top-6 left-6">
              <span className="inline-flex items-center gap-1.5 bg-[#D4956A] text-[#1E2E25] px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest shadow-md">
                <Sparkles className="w-3 h-3" />
                <span>{lang === 'fr' ? "Plateforme Complète" : lang === 'de' ? "Komplette Plattform" : "Full Platform"}</span>
              </span>
            </div>
          </div>
          <div className="p-8 flex flex-col flex-1 justify-between">
            <div>
              <div className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-[#E8772E] mb-4">
                <Tag className="w-3 h-3" />
                <span>blog.bloombybotanik.com</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-4 leading-tight group-hover:text-[#EE8A48] transition-colors">
                {lang === 'fr' 
                  ? "Explorez tous nos sujets & dossiers sur blog.bloombybotanik.com" 
                  : lang === 'de' 
                  ? "Entdecken Sie alle Themen & Dossiers auf blog.bloombybotanik.com" 
                  : "Explore all topics & dossiers on blog.bloombybotanik.com"}
              </h3>
              <p className="text-sm text-white/80 mb-6 line-clamp-3 leading-relaxed">
                {lang === 'fr' 
                  ? "Santé intégrative, pharmacie du vivant, protocoles d'extraction approfondis, retours d'expérience et analyses cliniques : tous les sujets y sont traités sans compromis." 
                  : lang === 'de' 
                  ? "Integrative Gesundheit, lebendige Pharmazie, tiefgehende Extraktionsprotokolle und klinische Analysen: alle Themen werden ausführlich behandelt." 
                  : "Integrative health, plant pharmacy, advanced extraction protocols and clinical analyses: all topics are thoroughly explored on our official blog."}
              </p>
            </div>
            <div className="flex items-center justify-between mt-auto pt-6 border-t border-white/15 text-[#EE8A48] group-hover:text-white transition-colors">
              <span className="text-xs font-bold">{lang === 'fr' ? "Accéder à blog.bloombybotanik.com" : lang === 'de' ? "Zu blog.bloombybotanik.com" : "Visit blog.bloombybotanik.com"}</span>
              <ExternalLink className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>
        </a>
      </div>
    </div>
  );
}