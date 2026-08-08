import React, { useEffect, useState } from 'react';
import { generateUniverseImage } from '../services/ai';
import { UniverseVisualPrompts, Language } from '../types';
import { Download, Image as ImageIcon, Loader2, RefreshCw, Sparkles, ArrowRight, Wand2 } from 'lucide-react';
import { TRANSLATIONS } from '../utils/translations';

interface VisualsSectionProps {
  prompts: UniverseVisualPrompts;
  themeColor: string;
  language?: Language;
}

interface ImageState {
  url: string | null;
  loading: boolean;
  error: boolean;
}

const VisualCard: React.FC<{
  title: string;
  state: ImageState;
  aspect: string;
  icon: React.ReactNode;
  onRegenerate: () => void;
  isCustom?: boolean;
}> = ({ title, state, aspect, icon, onRegenerate, isCustom }) => {

  const handleDownload = () => {
    if (!state.url) return;
    const isSvg = state.url.startsWith('data:image/svg+xml');
    const ext = isSvg ? 'svg' : 'png';
    const link = document.createElement('a');
    link.href = state.url;
    link.download = `${title.replace(/\s+/g, '-').toLowerCase()}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={`relative group overflow-hidden rounded-xl glass-panel ${aspect} flex items-center justify-center transition-all duration-500 hover:scale-[1.02] border border-white/10 ${isCustom ? 'bg-slate-900/40' : ''}`}>
      {state.loading ? (
        <div className="flex flex-col items-center gap-3 text-white/50 animate-pulse">
          <Loader2 className="w-8 h-8 animate-spin" />
          <span className="text-xs uppercase tracking-widest font-medium">Building swatch...</span>
        </div>
      ) : state.error ? (
        <div className="text-red-400 text-sm flex flex-col items-center gap-2">
           <ImageIcon className="w-8 h-8 opacity-50" />
           <span>Generation Failed</span>
           <button
             onClick={onRegenerate}
             className="mt-2 px-3 py-1 bg-white/10 hover:bg-white/20 rounded-full text-xs font-medium transition-colors flex items-center gap-2"
           >
             <RefreshCw size={12} /> Retry
           </button>
        </div>
      ) : state.url ? (
        <img src={state.url || ''} alt={title} className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <div className="text-white/30 flex flex-col items-center gap-2">
           <Wand2 className="w-8 h-8 opacity-50" />
           <span className="text-xs uppercase tracking-widest font-medium">Palette ready</span>
        </div>
      )}

      {/* Overlay */}
      {state.url && !state.loading && !state.error && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
          <div className="flex items-center justify-between">
            <span className="text-white font-medium drop-shadow-md font-cinzel">{title}</span>
            <div className="flex items-center gap-2">
              <button
                onClick={onRegenerate}
                className="p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full text-white transition-colors"
                title="Regenerate"
              >
                <RefreshCw size={16} />
              </button>
              <button
                onClick={handleDownload}
                className="p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full text-white transition-colors"
                title="Download"
              >
                <Download size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Type Badge */}
      <div className="absolute top-3 left-3 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white/80 flex items-center gap-2 border border-white/5 pointer-events-none">
        {icon}
        {title}
      </div>
    </div>
  );
};

export const VisualsSection: React.FC<VisualsSectionProps> = ({ prompts, themeColor, language = 'en' }) => {
  const [poster, setPoster] = useState<ImageState>({ url: null, loading: true, error: false });
  const [sticker, setSticker] = useState<ImageState>({ url: null, loading: true, error: false });
  const [wallpaper, setWallpaper] = useState<ImageState>({ url: null, loading: true, error: false });

  // Custom Generation State
  const [customPrompt, setCustomPrompt] = useState("");
  const [customImage, setCustomImage] = useState<ImageState>({ url: null, loading: false, error: false });

  const t = TRANSLATIONS[language];

  // Load images sequentially to avoid browser/API clogging
  useEffect(() => {
    let isMounted = true;

    const loadImages = async () => {
      // 1. Poster
      if (prompts.posterPrompt) {
        const posterUrl = await generateUniverseImage(prompts.posterPrompt + ", high quality movie poster, textless, cinematic lighting", "9:16");
        if (isMounted) setPoster({ url: posterUrl, loading: false, error: !posterUrl });
      }

      // 2. Sticker
      if (prompts.stickerPrompt) {
        const stickerUrl = await generateUniverseImage(prompts.stickerPrompt + ", die-cut sticker, white background, vector style", "1:1");
        if (isMounted) setSticker({ url: stickerUrl, loading: false, error: !stickerUrl });
      }

       // 3. Wallpaper
       if (prompts.wallpaperPrompt) {
        const wallUrl = await generateUniverseImage(prompts.wallpaperPrompt + ", 4k desktop wallpaper, atmospheric, detailed", "16:9");
        if (isMounted) setWallpaper({ url: wallUrl, loading: false, error: !wallUrl });
      }
    };

    loadImages();

    return () => { isMounted = false; };
  }, [prompts]);

  const handleRegeneratePoster = async () => {
    if (!prompts.posterPrompt) return;
    setPoster(prev => ({ ...prev, loading: true, error: false }));
    const posterUrl = await generateUniverseImage(prompts.posterPrompt + ", high quality movie poster, textless, cinematic lighting", "9:16");
    setPoster({ url: posterUrl, loading: false, error: !posterUrl });
  };

  const handleRegenerateSticker = async () => {
    if (!prompts.stickerPrompt) return;
    setSticker(prev => ({ ...prev, loading: true, error: false }));
    const stickerUrl = await generateUniverseImage(prompts.stickerPrompt + ", die-cut sticker, white background, vector style", "1:1");
    setSticker({ url: stickerUrl, loading: false, error: !stickerUrl });
  };

  const handleRegenerateWallpaper = async () => {
    if (!prompts.wallpaperPrompt) return;
    setWallpaper(prev => ({ ...prev, loading: true, error: false }));
    const wallUrl = await generateUniverseImage(prompts.wallpaperPrompt + ", 4k desktop wallpaper, atmospheric, detailed", "16:9");
    setWallpaper({ url: wallUrl, loading: false, error: !wallUrl });
  };

  const handleGenerateCustom = async () => {
    if (!customPrompt.trim()) return;
    setCustomImage({ url: null, loading: true, error: false });
    const url = await generateUniverseImage(customPrompt + ", cinematic, high detail, 8k", "16:9");
    setCustomImage({ url: url, loading: false, error: !url });
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <p className="text-[10px] uppercase tracking-widest text-slate-500">
        Palette placeholder swatches (SVG) — not cinematic AI artwork
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Poster - Tall */}
        <div className="h-[320px] md:h-[500px]">
           <VisualCard
             title="Poster Swatch"
             state={poster}
             aspect="h-full w-full"
             icon={<ImageIcon size={12} />}
             onRegenerate={handleRegeneratePoster}
           />
        </div>

        <div className="flex flex-col gap-4 h-[320px] md:h-[500px]">
          {/* Wallpaper - Wide */}
          <div className="flex-1">
             <VisualCard
               title="Wallpaper Swatch"
               state={wallpaper}
               aspect="h-full w-full"
               icon={<ImageIcon size={12} />}
               onRegenerate={handleRegenerateWallpaper}
             />
          </div>
          {/* Sticker - Square */}
          <div className="flex-1">
             <VisualCard
               title="Icon Swatch"
               state={sticker}
               aspect="h-full w-full"
               icon={<ImageIcon size={12} />}
               onRegenerate={handleRegenerateSticker}
             />
          </div>
        </div>
      </div>

      {/* CUSTOM GENERATION SECTION */}
      <div className="glass-panel rounded-xl p-4 md:p-6 border border-white/10 mt-6">
        <h3 className="text-white font-medium mb-4 flex items-center gap-2">
          <Sparkles size={16} style={{ color: themeColor }} />
          {t.customVision}
        </h3>

        <div className="flex flex-col md:flex-row gap-4 h-[250px] md:h-[200px]">
           {/* Output Preview */}
           <div className="w-full md:w-1/3 h-full">
             <VisualCard
                title="Custom Swatch"
                state={customImage}
                aspect="h-full w-full"
                icon={<Wand2 size={12} />}
                onRegenerate={handleGenerateCustom}
                isCustom={true}
             />
           </div>

           {/* Input Area */}
           <div className="flex-1 flex flex-col justify-center gap-3">
             <textarea
               value={customPrompt}
               onChange={(e) => setCustomPrompt(e.target.value)}
               placeholder={t.customPromptPlaceholder}
               className="w-full h-full bg-slate-950/50 border border-white/10 rounded-lg p-3 text-sm text-white resize-none focus:outline-none focus:border-white/30 transition-colors"
             />
             <button
               onClick={handleGenerateCustom}
               disabled={!customPrompt.trim() || customImage.loading}
               className="flex items-center justify-center gap-2 py-3 px-6 rounded-lg font-bold uppercase tracking-wider text-xs transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
               style={{ backgroundColor: themeColor, color: '#000' }}
             >
                {customImage.loading ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                {t.generate}
             </button>
           </div>
        </div>
      </div>

    </div>
  );
};