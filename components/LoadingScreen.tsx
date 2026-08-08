import React, { useEffect, useState } from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';

interface LoadingScreenProps {
  language: Language;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ language }) => {
  const [textIndex, setTextIndex] = useState(0);
  const t = TRANSLATIONS[language];

  const LOADING_TEXTS = [
    t.initializing,
    t.weaving,
    t.synthesizing,
    t.curating,
    t.forging
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % LOADING_TEXTS.length);
    }, 1500);
    return () => clearInterval(interval);
  }, [LOADING_TEXTS.length]);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="relative w-24 h-24 mb-12">
        <div className="absolute inset-0 border-t-2 border-l-2 border-cyan-500 rounded-full animate-spin" />
        <div className="absolute inset-2 border-b-2 border-r-2 border-purple-500 rounded-full animate-spin-reverse opacity-70" />
        <div className="absolute inset-0 bg-cyan-500/10 rounded-full blur-xl animate-pulse" />
      </div>

      {/* Changed: Removed h-8 overflow-hidden, added min-h for stability, enabled wrapping */}
      <div className="min-h-[4rem] w-full flex items-center justify-center px-4 max-w-md mx-auto">
        <p key={textIndex} className="text-white/80 font-cinzel text-base md:text-xl tracking-widest md:tracking-[0.2em] uppercase animate-fade-in-up text-center leading-relaxed">
          {LOADING_TEXTS[textIndex]}
        </p>
      </div>

      <p className="mt-4 text-white/30 text-[10px] md:text-xs uppercase tracking-widest font-mono text-center max-w-[80%] leading-relaxed">
        {t.processing}
      </p>

      <style>{`
        @keyframes spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .animate-spin-reverse {
          animation: spin-reverse 2s linear infinite;
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.5s ease-out forwards;
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};