import React, { useState, useEffect, useMemo } from 'react';
import { ResearchData, Language } from '../types';
import { ArrowLeft, BookOpen, Clapperboard, MapPin, Sparkles, Users, History, Check, Plus, Globe, ScanEye, Calendar, Newspaper, ExternalLink } from 'lucide-react';
import { generateUniverseImage } from '../services/ai';
import { getContrastColor } from '../utils/color';
import { TRANSLATIONS } from '../utils/translations';
import { isSafeHttpUrl, openSafeUrl } from '../utils/urls';

interface ResearchResultProps {
  data: ResearchData;
  onClone: (customConstraints?: string) => void;
  onBack: () => void;
  language: Language;
}

const UNIVERSE_STYLES = [
  { id: 'cyber', label: 'Cybernetic', desc: 'Neon, Tech, Dystopian', gradient: 'from-cyan-900 to-blue-950', border: 'border-cyan-500/50', icon: '🦾' },
  { id: 'arcane', label: 'Arcane', desc: 'Magic, Myth, Ancient', gradient: 'from-purple-900 to-slate-950', border: 'border-purple-500/50', icon: '🔮' },
  { id: 'noir', label: 'Neo Noir', desc: 'Shadows, Mystery, Grit', gradient: 'from-slate-800 to-black', border: 'border-white/20', icon: '🕵️' },
  { id: 'utopia', label: 'Solar Utopia', desc: 'Nature, Glass, Light', gradient: 'from-emerald-900 to-teal-950', border: 'border-emerald-500/50', icon: '🌿' },
];

export const ResearchResult: React.FC<ResearchResultProps> = ({ data, onClone, onBack, language }) => {
  const [heroImage, setHeroImage] = useState<string | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const t = TRANSLATIONS[language];

  // Selection State
  const [selectedTropes, setSelectedTropes] = useState<Set<string>>(new Set(data.mythos.keyTropes));
  const [selectedPopCulture, setSelectedPopCulture] = useState<Set<string>>(new Set(data.mythos.popCulture));
  const [selectedFolklore, setSelectedFolklore] = useState<boolean>(true);

  // New Style Selection State
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);

  // -------------------------------------------------------------------------
  // 1. ADAPTIVE VIBE LOGIC
  // -------------------------------------------------------------------------

  // Font Strategy: Ancient -> Serif (Cinzel/Playfair), Modern -> Sans (Inter/Orbitron)
  const headerFontClass = useMemo(() => {
    return data.fontArchetype === 'Ancient' ? 'font-fantasy-1' : 'font-modern-1';
  }, [data.fontArchetype]);

  // Color Strategy: Use data.dominantColor
  const domColor = data.dominantColor || '#0f172a';
  const textColor = getContrastColor(domColor);

  // Load Hero Image
  useEffect(() => {
    let isMounted = true;
    const loadHero = async () => {
      const prompt = `Cinematic wide shot of ${data.subject}, ${data.synthesis.coreVibe}, atmospheric lighting, hyperrealistic, movie background, 8k`;
      const url = await generateUniverseImage(prompt, "16:9");
      if (isMounted && url) {
        setHeroImage(url);
      }
    };
    loadHero();
    return () => { isMounted = false; };
  }, [data.subject, data.synthesis.coreVibe]);

  // Toggle Handlers
  const toggleTrope = (trope: string) => {
    const next = new Set(selectedTropes);
    if (next.has(trope)) next.delete(trope);
    else next.add(trope);
    setSelectedTropes(next);
  };

  const togglePopCulture = (item: string) => {
    const next = new Set(selectedPopCulture);
    if (next.has(item)) next.delete(item);
    else next.add(item);
    setSelectedPopCulture(next);
  };

  const handleSynthesize = () => {
    const tropesList = Array.from(selectedTropes).join(", ");
    const popCultureList = Array.from(selectedPopCulture).join(", ");

    let constraints = `Subject: ${data.subject}. `;

    if (selectedStyle) {
      const style = UNIVERSE_STYLES.find(s => s.id === selectedStyle);
      if (style) {
        constraints += `AESTHETIC OVERRIDE: Re-imagine this universe through a "${style.label}" lens (${style.desc}). `;
      }
    } else {
      constraints += `Vibe: ${data.synthesis.coreVibe}. `;
    }

    if (tropesList) constraints += `Include tropes: ${tropesList}. `;
    if (popCultureList) constraints += `Inspiration: ${popCultureList}. `;
    if (selectedFolklore) constraints += `Folklore core: "${data.mythos.folklore}". `;

    onClone(constraints);
  };

  const handleNewsClick = (url: string, _headline: string) => {
    openSafeUrl(url);
  };

  return (
    <div
      className="min-h-screen pb-40 relative z-20 overflow-x-hidden animate-page-reveal text-slate-100"
      style={{
        background: `linear-gradient(to bottom, ${domColor} 0%, #020617 40%, #020617 100%)`
      }}
    >

      {/* MOBILE HEADER */}
      <div className="md:hidden pt-20 pb-12 px-6 flex flex-col items-center text-center relative z-20">
         <div className="flex items-center gap-2 mb-4 opacity-80">
           <div className="w-8 h-[1px] bg-white/50" />
           <span className="text-[10px] font-bold uppercase tracking-[0.2em]">{data.realWorld.location || "Earth"}</span>
           <div className="w-8 h-[1px] bg-white/50" />
         </div>
         <h1 className={`text-5xl font-black mb-4 capitalize leading-tight ${headerFontClass}`} style={{ color: textColor }}>
            {data.subject}
         </h1>
         <p className="text-sm font-light leading-relaxed max-w-xs mx-auto opacity-90" style={{ color: textColor }}>
            {data.synthesis.coreVibe}
         </p>
      </div>

      {/* HERO IMAGE */}
      <div className="relative w-full h-[40vh] md:h-[70vh] md:absolute md:top-0 md:left-0 md:z-0 overflow-hidden shadow-2xl md:shadow-none mb-8 md:mb-0">
         {heroImage && (
            <img
              src={heroImage}
              alt={data.subject}
              onLoad={() => setImageLoaded(true)}
              className={`w-full h-full object-cover transition-all duration-[1500ms] ease-out scale-105 ${imageLoaded ? 'opacity-100 md:opacity-60 blur-0' : 'opacity-0 blur-xl'}`}
            />
          )}
          <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-slate-950/80 via-transparent to-slate-950/80" />
          <div className="md:hidden absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent opacity-80" />
      </div>

      {/* DESKTOP HERO CONTENT */}
      <div className="hidden md:flex relative z-10 h-[70vh] flex-col justify-end items-start p-12 max-w-7xl mx-auto">
         <div className="absolute top-0 left-0 p-6 z-50 w-full flex justify-between items-start">
           <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white hover:bg-white/10 transition-colors text-xs uppercase tracking-widest"
          >
            <ArrowLeft size={14} /> {t.backToSearch}
          </button>
        </div>

        <div className="flex items-center gap-3 mb-4 animate-fade-in-up">
           <span className="px-3 py-1 bg-white/10 text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded backdrop-blur-md border border-white/20">
             {t.realityAnchor}
           </span>
        </div>

        <h1 className={`text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-slate-400 tracking-tight drop-shadow-2xl mb-4 animate-fade-in-up leading-[0.9] capitalize ${headerFontClass}`} style={{ animationDelay: '0.1s' }}>
          {data.subject}
        </h1>

        <p className="text-2xl text-purple-100/90 font-light max-w-2xl leading-relaxed drop-shadow-lg animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          {data.synthesis.coreVibe}
        </p>
      </div>

      {/* MOBILE NAVIGATION */}
      <div className="md:hidden absolute top-4 left-4 z-50">
        <button onClick={onBack} className="p-2 bg-black/30 backdrop-blur rounded-full text-white"><ArrowLeft size={20} /></button>
      </div>

      {/* MAIN GRID */}
      <div className="max-w-7xl mx-auto px-5 md:px-6 md:-mt-10 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-16">

          {/* LEFT: REALITY */}
          <div className="lg:col-span-5 space-y-8 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center justify-center md:justify-start gap-3 text-cyan-400 border-b border-cyan-500/30 pb-4">
               <Globe size={24} />
               <h2 className="text-xl md:text-2xl font-light uppercase tracking-[0.2em] text-white">{t.theReality}</h2>
            </div>

            <div className="glass-panel p-6 w-full box-border rounded-2xl border-l-4 border-cyan-500/50 bg-slate-900/40 hover:bg-slate-900/60 transition-colors">
              <div className="flex items-center gap-2 mb-3 text-cyan-200">
                <MapPin size={16} />
                <h3 className="text-xs font-bold uppercase tracking-wider">{t.geography}</h3>
              </div>
              <p className="text-slate-300 font-light leading-relaxed text-base">{data.realWorld.geography}</p>
            </div>

            <div className="glass-panel p-6 w-full box-border rounded-2xl border-l-4 border-cyan-500/50 bg-slate-900/40 hover:bg-slate-900/60 transition-colors">
              <div className="flex items-center gap-2 mb-3 text-cyan-200">
                <Users size={16} />
                <h3 className="text-xs font-bold uppercase tracking-wider">{t.demographics}</h3>
              </div>
              <p className="text-slate-300 font-light leading-relaxed text-base">{data.realWorld.demographics}</p>
            </div>

            {/* EXTENDED CULTURAL CALENDAR */}
            {data.realWorld.upcomingEvents && data.realWorld.upcomingEvents.length > 0 && (
              <div className="w-full">
                <div className="flex items-center gap-2 mb-3 text-cyan-200 pl-1">
                  <Calendar size={16} />
                  <h3 className="text-xs font-bold uppercase tracking-wider">{t.culturalCalendar}</h3>
                </div>

                {/* Vertical Scroll for extended events */}
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {data.realWorld.upcomingEvents.map((event, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-800/50 border border-white/10 hover:border-cyan-500/30 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">{event.date}</span>
                      </div>
                      <h4 className="text-white font-medium mb-1 leading-tight">{event.name}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">{event.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* In-universe chronicles (not verified real-world news) */}
            {data.news && data.news.length > 0 && (
              <div className="w-full pt-6 border-t border-white/10">
                <div className="flex items-center gap-2 mb-1 text-cyan-200 pl-1">
                  <Newspaper size={16} />
                  <h3 className="text-xs font-bold uppercase tracking-wider">{t.latestIntel}</h3>
                </div>
                <p className="text-[9px] uppercase tracking-widest text-slate-500 mb-3 pl-1">
                  In-universe chronicles — not verified news
                </p>

                <div className="space-y-3">
                  {data.news.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleNewsClick(item.url, item.headline)}
                      className={`p-3 rounded-xl bg-slate-900/30 border border-white/5 transition-all group ${isSafeHttpUrl(item.url) ? 'hover:bg-white/5 cursor-pointer' : 'cursor-default'}`}
                    >
                      <div className="flex justify-between mb-1">
                         <span className="text-[9px] text-slate-500 uppercase">{item.source} • {item.date}</span>
                         {isSafeHttpUrl(item.url) && <ExternalLink size={10} className="text-slate-600 group-hover:text-white" />}
                      </div>
                      <h4 className="text-sm text-white/90 font-medium leading-snug mb-1 group-hover:text-cyan-300">{item.headline}</h4>
                      <p className="text-[10px] text-slate-400 line-clamp-2">{item.snippet}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: MYTHOS */}
          <div className="lg:col-span-7 space-y-10 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
             <div className="flex items-center gap-3 text-purple-400 border-b border-purple-500/30 pb-4 justify-between">
               <div className="flex items-center gap-3">
                 <Sparkles size={24} />
                 <h2 className="text-xl md:text-2xl font-light uppercase tracking-[0.2em] text-white">{t.theMythos}</h2>
               </div>
               <span className="text-[10px] uppercase tracking-widest text-slate-500 bg-slate-900 px-2 py-1 rounded border border-slate-800">
                 {t.configure}
               </span>
            </div>

            <div className="space-y-6">
              <div
                onClick={() => setSelectedFolklore(!selectedFolklore)}
                className={`p-6 w-full box-border rounded-2xl border-2 cursor-pointer transition-all duration-300 group ${selectedFolklore ? 'bg-purple-900/20 border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.1)]' : 'bg-slate-900/40 border-white/5 opacity-60 hover:opacity-80'}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className={`text-sm font-bold uppercase tracking-wider flex items-center gap-2 ${selectedFolklore ? 'text-purple-300' : 'text-slate-400'}`}>
                    <BookOpen size={16} /> {t.folkloreRoot}
                  </h3>
                  {selectedFolklore ? <Check size={18} className="text-purple-400" /> : <Plus size={18} className="text-slate-500" />}
                </div>
                <p className={`font-serif italic text-lg leading-relaxed ${selectedFolklore ? 'text-white' : 'text-slate-400'}`}>"{data.mythos.folklore}"</p>
              </div>

              <div className="space-y-4">
                 <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center md:text-left">{t.culturalEchoes}</h3>
                 <div className="flex flex-wrap justify-center md:justify-start gap-2">
                   {data.mythos.popCulture.map((item, i) => (
                      <button key={i} onClick={() => togglePopCulture(item)} className={`px-4 py-2 rounded-full border text-xs font-medium transition-all ${selectedPopCulture.has(item) ? 'bg-purple-500/20 border-purple-500 text-purple-200' : 'border-white/10 text-slate-400'}`}>
                        {item}
                      </button>
                   ))}
                   {data.mythos.keyTropes.map((item, i) => (
                      <button key={i} onClick={() => toggleTrope(item)} className={`px-4 py-2 rounded-full border text-xs font-medium transition-all ${selectedTropes.has(item) ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200' : 'border-white/10 text-slate-400'}`}>
                        {item}
                      </button>
                   ))}
                 </div>
              </div>
            </div>

            {/* UNIVERSE WINDOWS */}
            <div className="pt-8 border-t border-white/10">
              <div className="flex items-center gap-3 mb-6 justify-center md:justify-start">
                 <ScanEye size={20} className="text-white" />
                 <h3 className="text-sm font-bold text-white uppercase tracking-widest">{t.selectLens}</h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {UNIVERSE_STYLES.map((style) => {
                  const isActive = selectedStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(isActive ? null : style.id)}
                      className={`relative overflow-hidden h-32 rounded-xl border-2 transition-all duration-300 group text-left p-4 flex flex-col justify-between ${isActive ? `scale-[1.02] ${style.border} shadow-lg shadow-${style.id}-500/20` : 'border-white/5 opacity-70 hover:opacity-100 hover:border-white/20'}`}
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br ${style.gradient} ${isActive ? 'opacity-80' : 'opacity-40'} transition-opacity`} />

                      <div className="relative z-10">
                        <span className="text-2xl mb-2 block filter grayscale group-hover:grayscale-0 transition-all">{style.icon}</span>
                      </div>
                      <div className="relative z-10">
                        <span className={`block text-sm font-bold uppercase tracking-wider ${isActive ? 'text-white' : 'text-slate-300'}`}>{style.label}</span>
                        <span className="block text-[10px] text-slate-400">{style.desc}</span>
                      </div>

                      {isActive && <div className="absolute top-2 right-2 bg-white text-black rounded-full p-0.5"><Check size={12} /></div>}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 md:mt-24 mb-12 text-center max-w-2xl mx-auto px-4">
           <p className="text-xs uppercase tracking-widest text-slate-500 mb-6">{t.finalDirective}</p>

           <div className="p-6 rounded-2xl bg-gradient-to-b from-white/5 to-transparent border border-white/5 backdrop-blur-sm mb-8">
             <p className="text-lg md:text-xl text-white font-serif italic leading-relaxed">
              "Forge a {selectedStyle ? UNIVERSE_STYLES.find(s => s.id === selectedStyle)?.label : data.synthesis.suggestedThemeName} universe rooted in {data.synthesis.coreVibe}"
             </p>
           </div>

           <button
            onClick={handleSynthesize}
            className="w-full md:w-auto group relative inline-flex items-center justify-center gap-4 px-8 py-5 bg-white text-black rounded-full overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] shadow-xl"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-400 via-white to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <Sparkles size={20} className="relative z-10 text-purple-700 group-hover:text-black transition-colors" />
            <div className="relative z-10 text-left">
              <span className="block text-[10px] font-bold uppercase tracking-widest opacity-60">
                 {selectedStyle ? t.applyingLens : t.usingDefault}
              </span>
              <span className="block text-xl font-bold">{t.generateUniverse}</span>
            </div>
            <ArrowLeft size={20} className="relative z-10 rotate-180 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};