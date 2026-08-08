import React, { useMemo, useState } from 'react';
import { UniverseData, Language } from '../types';
import { Play, ShoppingBag, Info, ExternalLink, ArrowLeft, Newspaper, Bookmark, Check } from 'lucide-react';
import { VisualsSection } from './VisualsSection';
import { BackgroundAudio } from './BackgroundAudio';
import { getContrastColor, getReadableTextColor } from '../utils/color';
import { useSmartImage } from '../hooks/useSmartImage';
import { TRANSLATIONS } from '../utils/translations';
import { saveToFavorites } from '../services/firebaseService';
import { appSession, hasAppAccess } from '../services/session';
import { isSafeHttpUrl, openSafeUrl } from '../utils/urls';

interface UniverseViewProps {
  data: UniverseData;
  onReset: () => void;
  logoSrc: string;
  language: Language;
}

export const UniverseView: React.FC<UniverseViewProps> = ({ data, onReset, logoSrc, language }) => {
  const primaryColor = data.colors[0]?.hex || '#ffffff';
  const t = TRANSLATIONS[language];
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Use smart image hook
  const { src: currentLogoSrc, failed: logoFailed, onError: onLogoError } = useSmartImage(logoSrc);

  // Calculate specific colors for different contexts
  const buttonBgColor = primaryColor;
  const buttonTextColor = getContrastColor(primaryColor);
  const readableTextColor = getReadableTextColor(primaryColor);

  // Randomize Font based on Category
  const headerFontClass = useMemo(() => {
    const style = data.fontStyle || 'Modern';
    const fonts = {
      Fantasy: ['font-fantasy-1', 'font-fantasy-2'],
      SciFi: ['font-scifi-1', 'font-scifi-2'],
      Retro: ['font-retro-1', 'font-retro-2'],
      Elegant: ['font-elegant-1', 'font-elegant-2'],
      Modern: ['font-modern-1', 'font-modern-2'],
    };

    const options = fonts[style] || fonts.Modern;
    const index = data.themeName.length % options.length;
    return options[index];
  }, [data.fontStyle, data.themeName]);

  const handleMediaClick = (title: string, type: string) => {
    const q = encodeURIComponent(`${title} ${type}`);
    openSafeUrl(`https://www.google.com/search?q=${q}`);
  };

  const handleNewsClick = (url: string, _headline: string) => {
    // Chronicles are in-universe / unverified — only open if a safe http(s) URL exists.
    openSafeUrl(url);
  };

  const handleSave = async () => {
    if (!hasAppAccess(appSession.getSession())) {
      alert('Please sign in to save universes.');
      return;
    }
    setIsSaving(true);
    try {
      await saveToFavorites(data);
      setIsSaved(true);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 fade-in overflow-x-hidden relative">

      {/* Background Audio */}
      <BackgroundAudio
        type={data.soundscape || 'Cosmic'}
        color={buttonBgColor}
        textColor={buttonTextColor}
      />

      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 z-50 p-4 md:p-6 flex justify-between items-start pointer-events-none">
        <button
           onClick={onReset}
           className="pointer-events-auto flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md shadow-lg transition-all hover:scale-105"
           style={{
             backgroundColor: buttonBgColor,
             color: buttonTextColor,
             boxShadow: `0 0 20px ${buttonBgColor}40`
           }}
        >
          <ArrowLeft size={16} />
          <span className="text-xs font-bold tracking-widest uppercase">{t.return}</span>
        </button>

        {/* Right Actions */}
        <div className="flex items-center gap-4 pointer-events-auto">
             <button
               onClick={handleSave}
               disabled={isSaved || isSaving}
               className={`flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md shadow-lg transition-all ${isSaved ? 'bg-green-500 text-white' : 'hover:scale-105'}`}
               style={!isSaved ? { backgroundColor: 'rgba(0,0,0,0.5)', border: `1px solid ${buttonBgColor}`, color: buttonBgColor } : {}}
             >
                {isSaved ? <Check size={16} /> : <Bookmark size={16} />}
                <span className="text-xs font-bold tracking-widest uppercase hidden md:inline">
                    {isSaved ? 'Saved' : 'Save'}
                </span>
             </button>

            {!logoFailed ? (
                <img
                src={currentLogoSrc}
                onError={onLogoError}
                alt="Aether"
                className="h-8 md:h-12 w-auto opacity-80 hover:opacity-100 transition-opacity drop-shadow-lg"
                />
            ) : (
                <span className="font-cinzel font-bold text-white/80 text-xl tracking-widest">AETHER</span>
            )}
        </div>
      </div>

      {/* Hero Section */}
      <header className="relative pt-24 pb-8 md:pt-32 md:pb-12 px-6 overflow-hidden">

        <div className="max-w-4xl mx-auto text-center space-y-4 md:space-y-6">
          <div
            className="inline-block px-3 py-1 md:px-4 md:py-1.5 rounded-full border backdrop-blur-sm text-[10px] md:text-xs font-semibold tracking-[0.2em] uppercase"
            style={{
              backgroundColor: 'rgba(255,255,255,0.05)',
              borderColor: readableTextColor,
              color: readableTextColor
            }}
          >
            {t.universeGenerated}
          </div>

          <h1 className={`text-4xl md:text-7xl font-extrabold text-white tracking-tight drop-shadow-2xl leading-tight break-words ${headerFontClass}`}>
            {data.themeName}
          </h1>

          <p className="text-lg md:text-2xl text-slate-200 font-light italic font-serif px-2 drop-shadow-md">
            "{data.tagline}"
          </p>

          <p className="max-w-2xl mx-auto text-slate-100 leading-relaxed text-sm md:text-lg px-2 drop-shadow-md">
            {data.moodDescription}
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 md:px-6 space-y-12 md:space-y-16">

        {/* 1. Color Palette */}
        <section>
          <h2 className={`text-xl md:text-2xl text-white mb-4 md:mb-6 flex items-center gap-3 ${headerFontClass}`}>
            <span className="w-8 h-[1px]" style={{ backgroundColor: readableTextColor }}></span>
            {t.chromaticIdentity}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
            {data.colors.map((color, idx) => (
              <div key={idx} className="group cursor-pointer">
                <div
                  className="h-16 md:h-24 rounded-lg shadow-lg mb-2 md:mb-3 transition-transform group-hover:scale-105 border border-white/10"
                  style={{ backgroundColor: color.hex }}
                />
                <div className="text-center">
                  <p className="text-xs md:text-sm font-medium text-white shadow-sm">{color.name}</p>
                  <p className="text-[10px] md:text-xs text-slate-300/80 uppercase tracking-widest font-mono">{color.hex}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Visuals */}
        <section>
           <h2 className={`text-xl md:text-2xl text-white mb-4 md:mb-6 flex items-center gap-3 ${headerFontClass}`}>
            <span className="w-8 h-[1px]" style={{ backgroundColor: readableTextColor }}></span>
            {t.visualArtifacts}
          </h2>
          <VisualsSection prompts={data.visualPrompts} themeColor={readableTextColor} />
        </section>

        {/* 3. Media */}
        <section>
          <h2 className={`text-xl md:text-2xl text-white mb-4 md:mb-6 flex items-center gap-3 ${headerFontClass}`}>
            <span className="w-8 h-[1px]" style={{ backgroundColor: readableTextColor }}></span>
            {t.curatedMedia}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            {data.media.map((item, idx) => (
              <div
                key={idx}
                onClick={() => handleMediaClick(item.title, item.type)}
                className="glass-panel p-4 md:p-5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group"
                style={{ borderColor: 'rgba(255,255,255,0.08)' }}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-white/10 text-slate-200">
                    {item.type}
                  </span>
                  <ExternalLink size={14} className="text-slate-400 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-base md:text-lg font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors">{item.title}</h3>
                <p className="text-xs md:text-sm text-slate-300/90 leading-relaxed">{item.reason}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. In-universe chronicles (not verified real-world news) */}
        {data.news && data.news.length > 0 && (
          <section>
            <h2 className={`text-xl md:text-2xl text-white mb-2 md:mb-3 flex items-center gap-3 ${headerFontClass}`}>
              <span className="w-8 h-[1px]" style={{ backgroundColor: readableTextColor }}></span>
              {t.universeNews}
            </h2>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-4 md:mb-6">
              In-universe chronicles — not verified real-world news
            </p>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
               {data.news.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleNewsClick(item.url, item.headline)}
                    className={`p-4 rounded-xl bg-slate-900/40 border border-white/5 transition-all group flex flex-col justify-between h-full ${isSafeHttpUrl(item.url) ? 'hover:bg-white/5 cursor-pointer' : 'cursor-default'}`}
                  >
                    <div>
                      <div className="flex justify-between mb-2">
                         <div className="flex items-center gap-2">
                            <Newspaper size={12} className="text-slate-500" />
                            <span className="text-[10px] text-slate-400 uppercase tracking-wide">{item.source}</span>
                         </div>
                         <span className="text-[10px] text-slate-500">{item.date}</span>
                      </div>
                      <h4 className="text-sm md:text-base text-white font-medium leading-snug mb-2 group-hover:text-cyan-300 transition-colors">{item.headline}</h4>
                      <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">{item.snippet}</p>
                    </div>
                  </div>
               ))}
             </div>
          </section>
        )}

        {/* 5. Audio */}
        <section>
          <h2 className={`text-xl md:text-2xl text-white mb-4 md:mb-6 flex items-center gap-3 ${headerFontClass}`}>
            <span className="w-8 h-[1px]" style={{ backgroundColor: readableTextColor }}></span>
            {t.sonicLandscape}
          </h2>
          <div className="space-y-3">
            {data.music.map((track, idx) => (
              <div key={idx} className="flex items-center gap-4 p-3 md:p-4 rounded-xl glass-panel group hover:bg-white/5 transition-all">
                <div
                  className="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center flex-shrink-0 border border-white/10"
                  style={{ backgroundColor: buttonBgColor }}
                >
                  <Play size={14} style={{ color: buttonTextColor }} className="ml-1" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-white font-medium truncate text-sm md:text-base">{track.title}</h4>
                  <p className="text-xs md:text-sm text-slate-300/90 truncate font-light">{track.artist} — {track.description}</p>
                </div>
                <a
                  href={`https://open.spotify.com/search/${encodeURIComponent(track.title + " " + track.artist)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] md:text-xs uppercase tracking-wider font-bold transition-colors hover:scale-105"
                  style={{ color: readableTextColor }}
                >
                  {t.listen}
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Knowledge */}
        <section>
          <h2 className={`text-xl md:text-2xl text-white mb-4 md:mb-6 flex items-center gap-3 ${headerFontClass}`}>
             <span className="w-8 h-[1px]" style={{ backgroundColor: readableTextColor }}></span>
             {t.archivesLore}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            {data.knowledge.map((item, idx) => (
               <div key={idx} className="p-5 md:p-6 rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent relative overflow-hidden backdrop-blur-sm">
                 <div className="absolute top-0 right-0 p-4 opacity-10" style={{ color: readableTextColor }}>
                   <Info size={32} />
                 </div>
                 <span
                   className="text-[10px] md:text-xs font-bold uppercase tracking-widest mb-2 block"
                   style={{ color: readableTextColor }}
                 >
                   {item.category}
                 </span>
                 <p className="text-slate-200 leading-relaxed font-serif italic text-sm md:text-base">"{item.fact}"</p>
               </div>
            ))}
          </div>
        </section>

        {/* 7. Concept artifacts (commerce not verified) */}
        <section>
          <h2 className={`text-xl md:text-2xl text-white mb-2 md:mb-3 flex items-center gap-3 ${headerFontClass}`}>
            <span className="w-8 h-[1px]" style={{ backgroundColor: readableTextColor }}></span>
            {t.acquireArtifacts}
          </h2>
          <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-4 md:mb-6">
            Concept artifacts only — purchase links and prices are disabled until commerce verification exists
          </p>
          <div className="grid grid-cols-2 gap-3 md:gap-4">
            {data.products.map((product, idx) => (
              <div key={idx} className="glass-panel p-3 md:p-4 rounded-xl flex flex-col justify-between hover:border-white/20 transition-colors">
                <div>
                   <div className="mb-3 h-24 md:h-32 bg-black/20 rounded-lg flex items-center justify-center border border-white/5 relative overflow-hidden">
                      <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-bold text-amber-200/90 border border-white/10">
                        Concept
                      </div>
                      <ShoppingBag className="text-slate-400 opacity-50" size={24} />
                   </div>
                   <h3 className="text-white font-medium text-xs md:text-base mb-1 leading-tight">{product.name}</h3>
                   <p className="text-[10px] md:text-xs text-slate-300/80 mb-3 line-clamp-2">{product.description}</p>
                </div>

                <div
                  className="w-full py-2 rounded-lg text-[10px] md:text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 border border-white/10 text-slate-400 bg-black/20 cursor-default"
                  title="Live commerce is not enabled in Phase 0"
                >
                  Concept only
                </div>

              </div>
            ))}
          </div>
        </section>

        <div className="pt-12 text-center text-slate-500 text-[10px]">
           {t.footer}
        </div>

      </main>
    </div>
  );
};