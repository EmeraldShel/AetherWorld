import React from 'react';

interface DynamicBackgroundProps {
  colors: string[] | undefined;
}

export const DynamicBackground: React.FC<DynamicBackgroundProps> = ({ colors }) => {
  // Default "Deep Space" palette for the input screen
  const defaultColors = ['#0f172a', '#1e1b4b', '#020617'];

  // Ensure we always have 3 colors for the blobs
  const getActiveColors = () => {
    if (!colors || colors.length === 0) return defaultColors;
    return [
      colors[0],
      colors[1] || colors[0],
      colors[2] || colors[0]
    ];
  };

  const activeColors = getActiveColors();

  return (
    <div className="fixed inset-0 z-0 overflow-hidden transition-colors duration-[2000ms]"
         style={{ backgroundColor: activeColors[0] ? `${activeColors[0]}15` : '#020617' }} // Slightly tinted background base
    >
      {/* Base dark layer to ensure text contrast, but lighter to let colors pop */}
      <div className="absolute inset-0 bg-slate-950/70" />

      {/* Noise Texture */}
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none mix-blend-overlay"
           style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}
      />

      {/* Primary Gradient Blob - Top Left */}
      <div
        className="absolute -top-[10%] -left-[10%] w-[90vw] h-[90vw] rounded-full mix-blend-screen opacity-50 filter blur-[80px] md:blur-[100px] animate-blob animate-hue-shift transition-all duration-[3000ms]"
        style={{ backgroundColor: activeColors[0] }}
      />

      {/* Secondary Gradient Blob - Bottom Right */}
      <div
        className="absolute -bottom-[10%] -right-[10%] w-[90vw] h-[90vw] rounded-full mix-blend-screen opacity-40 filter blur-[80px] md:blur-[100px] animate-blob animation-delay-2000 animate-hue-shift-reverse transition-all duration-[3000ms]"
        style={{ backgroundColor: activeColors[1] }}
      />

      {/* Tertiary Gradient Blob - Center */}
      <div
        className="absolute top-[20%] left-[10%] w-[70vw] h-[70vw] rounded-full mix-blend-screen opacity-30 filter blur-[60px] md:blur-[100px] animate-blob animation-delay-4000 animate-pulse-slow transition-all duration-[3000ms]"
        style={{ backgroundColor: activeColors[2] }}
      />

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        @keyframes hue-shift {
          0% { filter: blur(100px) hue-rotate(0deg); }
          50% { filter: blur(100px) hue-rotate(15deg); }
          100% { filter: blur(100px) hue-rotate(0deg); }
        }
        @keyframes hue-shift-reverse {
          0% { filter: blur(100px) hue-rotate(0deg); }
          50% { filter: blur(100px) hue-rotate(-15deg); }
          100% { filter: blur(100px) hue-rotate(0deg); }
        }
        .animate-blob {
          animation: blob 20s infinite alternate;
        }
        .animate-hue-shift {
          animation: blob 20s infinite alternate, hue-shift 10s infinite linear;
        }
        .animate-hue-shift-reverse {
           animation: blob 20s infinite alternate, hue-shift-reverse 12s infinite linear;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animate-pulse-slow {
           animation: blob 20s infinite alternate, pulse 6s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
};