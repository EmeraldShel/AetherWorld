import React, { useState } from 'react';
import { Sparkles, ArrowRight, Globe, BrainCircuit, X, ChevronDown } from 'lucide-react';
import { CategoryCard, Language } from '../types';
import { useSmartImage } from '../hooks/useSmartImage';
import { TRANSLATIONS } from '../utils/translations';

interface UniverseInputProps {
  onGenerate: (prompt: string, mode: 'concept' | 'research') => void;
  isGenerating: boolean;
  logoSrc: string;
  language: Language;
  setLanguage: (lang: Language) => void;
}

const CATEGORIES: CategoryCard[] = [
  { id: 'fantasy', label: 'Dark Fantasy', icon: '⚔️', gradient: 'from-purple-900 to-slate-900' },
  { id: 'cyberpunk', label: 'Cyberpunk', icon: '🦾', gradient: 'from-cyan-900 to-slate-900' },
  { id: 'regency', label: 'Regency Core', icon: '🕯️', gradient: 'from-pink-900 to-slate-900' },
  { id: 'space', label: 'Deep Space', icon: '🚀', gradient: 'from-blue-900 to-slate-900' },
  { id: 'western', label: 'Weird West', icon: '🌵', gradient: 'from-orange-900 to-slate-900' },
  { id: 'noir', label: 'Neo Noir', icon: '🕵️', gradient: 'from-gray-800 to-black' },
];

const LANGUAGES_FULL: { code: Language; label: string; flag: string; nativeName: string }[] = [
  { code: 'en', label: 'English', flag: '🇺🇸', nativeName: 'English' },
  { code: 'tr', label: 'Turkish', flag: '🇹🇷', nativeName: 'Türkçe' },
  { code: 'de', label: 'German', flag: '🇩🇪', nativeName: 'Deutsch' },
  { code: 'ja', label: 'Japanese', flag: '🇯🇵', nativeName: '日本語' },
];

export const UniverseInput: React.FC<UniverseInputProps> = ({ onGenerate, isGenerating, logoSrc, language, setLanguage }) => {
  const [inputValue, setInputValue] = useState('');
  const [mode, setMode] = useState<'concept' | 'research'>('concept');
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const t = TRANSLATIONS[language];

  // Use smart image hook to handle file extensions and fallback
  const { src, failed, onError } = useSmartImage(logoSrc);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onGenerate(inputValue, mode);
    }
  };

  const handleLanguageSelect = (code: Language) => {
    setLanguage(code);
    setIsLangMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 md:px-6 relative overflow-hidden pt-16 md:pt-0">

      {/* Aesthetic Language Selector (Top Right) */}
      <div className="absolute top-4 right-4 md:top-6 md:right-6 z-[100] flex flex-col items-end">
        {/* Trigger Button */}
        <button
          onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
          className={`relative z-[101] flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full backdrop-blur-md border shadow-lg transition-all duration-300 hover:bg-white/10 ${isLangMenuOpen ? 'bg-white/10 text-white border-white/30' : 'bg-black/40 text-white/70 border-white/10'}`}
        >
          <Globe size={16} className="md:w-[18px] md:h-[18px]" />
          <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest whitespace-nowrap">
            {LANGUAGES_FULL.find(l => l.code === language)?.nativeName}
          </span>
          {isLangMenuOpen ? <X size={12} className="md:w-[14px] md:h-[14px]" /> : <ChevronDown size={12} className="md:w-[14px] md:h-[14px]" />}
        </button>

        {/* Dropdown Menu */}
        <div
          className={`absolute top-full right-0 mt-2 w-48 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] origin-top-right ${
            isLangMenuOpen
              ? 'opacity-100 scale-100 translate-y-0 max-h-[500px]'
              : 'opacity-0 scale-95 -translate-y-4 max-h-0 pointer-events-none'
          }`}
        >
          {/* Added more opaque background for mobile legibility */}
          <div className="bg-slate-950/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden p-1.5 flex flex-col gap-1 ring-1 ring-black/50">
            {LANGUAGES_FULL.map((lang, idx) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageSelect(lang.code)}
                style={{ transitionDelay: `${idx * 50}ms` }}
                className={`relative w-full text-left px-4 py-3 rounded-xl overflow-hidden group transition-all duration-300 ${
                  language === lang.code
                    ? 'bg-white/10 text-white shadow-inner'
                    : 'text-white/60 hover:bg-white/5 hover:text-white'
                }`}
              >
                {/* Text Content */}
                <div className="relative z-10 flex flex-col">
                  <span className="text-sm font-bold tracking-wide whitespace-nowrap">{lang.nativeName}</span>
                  <span className="text-[10px] uppercase tracking-widest opacity-50 whitespace-nowrap">{lang.label}</span>
                </div>

                {/* Aesthetic Flag Background (Watermark style) */}
                <div className="absolute -right-2 top-1/2 -translate-y-1/2 text-4xl md:text-5xl opacity-20 grayscale group-hover:grayscale-0 group-hover:scale-110 group-hover:opacity-40 transition-all duration-500 pointer-events-none select-none">
                  {lang.flag}
                </div>

                {/* Active Indicator */}
                {language === lang.code && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-400 rounded-l-xl" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full max-w-2xl animate-fade-in-up z-10 flex flex-col items-center">

        {/* Mode Switcher */}
        <div className="flex p-1 bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-full mb-8 relative">
          <button
            onClick={() => setMode('concept')}
            className={`flex items-center gap-2 px-4 py-1.5 md:px-6 md:py-2 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all duration-300 whitespace-nowrap ${
              mode === 'concept' ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.5)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles size={12} className="md:w-[14px] md:h-[14px]" />
            {t.conceptMode}
          </button>
          <button
            onClick={() => setMode('research')}
            className={`flex items-center gap-2 px-4 py-1.5 md:px-6 md:py-2 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all duration-300 whitespace-nowrap ${
              mode === 'research' ? 'bg-purple-500 text-black shadow-[0_0_15px_rgba(168,85,247,0.5)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Globe size={12} className="md:w-[14px] md:h-[14px]" />
            {t.researchMode}
          </button>
        </div>

        <div className="text-center mb-8 md:mb-10 w-full px-2">
          {/* Branding / Logo Area */}
          <div className="flex justify-center mb-6 md:mb-8 relative group">
            {/* Ambient Glow */}
            <div className={`absolute inset-0 bg-gradient-to-r blur-3xl rounded-full opacity-40 pointer-events-none group-hover:opacity-60 transition-opacity duration-700 ${mode === 'concept' ? 'from-cyan-500/20 to-blue-500/20' : 'from-purple-500/20 to-pink-500/20'}`} />

            {/* Logo Image */}
            <div className="relative z-10 flex items-center justify-center py-4">
              {!failed ? (
                <img
                  src={src}
                  onError={onError}
                  alt="Aether Universe Generator"
                  className="w-auto h-auto max-h-[140px] md:max-h-[260px] max-w-full object-contain drop-shadow-[0_0_25px_rgba(255,255,255,0.1)] animate-fade-in transition-transform duration-700 hover:scale-105"
                />
              ) : (
                <div className="h-40 md:h-56 flex items-center justify-center">
                   <h1 className="text-5xl md:text-8xl font-cinzel font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-white to-purple-200 drop-shadow-[0_0_30px_rgba(34,211,238,0.4)] tracking-wider">
                     AETHER
                   </h1>
                </div>
              )}
            </div>
          </div>

          <p className="text-sm md:text-lg text-gray-400 font-light max-w-md mx-auto leading-relaxed h-12">
            {mode === 'concept' ? t.conceptDesc : t.researchDesc}
          </p>
        </div>

        {/* Input Field */}
        <form onSubmit={handleSubmit} className="relative mb-8 md:mb-16 group w-full">
          <div className={`absolute inset-0 bg-gradient-to-r rounded-xl blur-lg group-hover:blur-xl transition-all opacity-50 group-hover:opacity-100 ${mode === 'concept' ? 'from-cyan-500/20 to-blue-500/20' : 'from-purple-500/20 to-pink-500/20'}`} />
          <div className="relative flex items-center bg-slate-900/90 border border-white/10 rounded-xl p-1.5 md:p-2 shadow-2xl backdrop-blur-xl">
            {mode === 'concept' ? <BrainCircuit className="text-cyan-400 ml-3 md:ml-4 flex-shrink-0" size={20} /> : <Globe className="text-purple-400 ml-3 md:ml-4 flex-shrink-0" size={20} />}
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={mode === 'concept' ? t.inputPlaceholderConcept : t.inputPlaceholderResearch}
              className="w-full bg-transparent border-none focus:ring-0 text-white placeholder-gray-500 px-3 md:px-4 py-3 md:py-4 text-base md:text-lg font-light min-w-0"
              disabled={isGenerating}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isGenerating}
              className={`text-black transition-all rounded-lg p-2 md:p-3 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${mode === 'concept' ? 'bg-white hover:bg-cyan-400' : 'bg-white hover:bg-purple-400'}`}
            >
              <ArrowRight size={20} />
            </button>
          </div>
        </form>

        {/* Categories (Only for Concept Mode) */}
        {mode === 'concept' && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 w-full animate-fade-in pb-10 md:pb-0">
            {CATEGORIES.map((cat) => (
               <button
                  key={cat.id}
                  onClick={() => onGenerate(cat.label, 'concept')}
                  disabled={isGenerating}
                  className={`relative overflow-hidden rounded-xl p-3 md:p-4 text-left border border-white/5 hover:border-white/20 transition-all group h-24 md:h-32 flex flex-col justify-between backdrop-blur-sm`}
               >
                  <div className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} opacity-40 group-hover:opacity-60 transition-opacity`} />
                  <span className="relative text-xl md:text-2xl filter grayscale group-hover:grayscale-0 transition-all">{cat.icon}</span>
                  <span className="relative text-[10px] md:text-sm font-medium text-white/80 group-hover:text-white uppercase tracking-wider font-cinzel">
                    {cat.label}
                  </span>
               </button>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};