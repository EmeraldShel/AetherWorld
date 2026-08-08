import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { AUDIO_TRACKS } from '../utils/assetRegistry';

interface BackgroundAudioProps {
  type: string;
  color: string;
  textColor: string;
}

export const BackgroundAudio: React.FC<BackgroundAudioProps> = ({ type, color, textColor }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Look up audio in registry, default to Cosmic if not found
  const audioUrl = AUDIO_TRACKS[type] || AUDIO_TRACKS.Cosmic;

  useEffect(() => {
    // Reset error state when source changes
    setHasError(false);

    if (audioRef.current) {
      // Force reload of the audio element when URL changes
      audioRef.current.load();
      audioRef.current.volume = 0.4;

      const playPromise = audioRef.current.play();

      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
          })
          .catch((error) => {
            // Auto-play was prevented or source failed immediately
            console.log("Autoplay blocked or paused:", error);
            setIsPlaying(false);
          });
      }
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [audioUrl]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(e => console.error("Manual play failed:", e));
      setIsPlaying(true);
    }
  };

  const handleError = () => {
    console.warn(`Audio source failed to load: ${audioUrl}`);
    setHasError(true);
    setIsPlaying(false);
  };

  if (hasError) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-fade-in-up">
      <audio
        ref={audioRef}
        src={audioUrl}
        loop
        preload="auto"
        onError={handleError}
      />

      <button
        onClick={togglePlay}
        className="flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md shadow-lg transition-all hover:scale-105 active:scale-95"
        style={{
          backgroundColor: color,
          color: textColor,
          boxShadow: `0 0 20px ${color}40`
        }}
      >
        {isPlaying ? (
          <>
            <Volume2 size={16} className="animate-pulse" />
            <span className="text-xs font-bold tracking-widest uppercase hidden md:inline">Ambience On</span>
          </>
        ) : (
          <>
            <VolumeX size={16} />
            <span className="text-xs font-bold tracking-widest uppercase hidden md:inline">Ambience Off</span>
          </>
        )}
      </button>
    </div>
  );
};