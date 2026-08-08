import { useState } from 'react';

/**
 * useSmartImage Hook
 *
 * Takes a base path (e.g., "images/logo") and automatically tries to find
 * the correct file extension (.png, .jpg, .jpeg, .webp) by checking for load errors.
 *
 * Usage:
 * const { src, failed, onError } = useSmartImage("images/my-pic");
 * <img src={src} onError={onError} ... />
 */
export const useSmartImage = (baseSrc: string) => {
  const [errorCount, setErrorCount] = useState(0);

  // List of variations to try if the previous one fails
  const candidates = [
    baseSrc,                      // Exact path provided
    `${baseSrc}.png`,             // Try .png
    `${baseSrc}.jpg`,             // Try .jpg
    `${baseSrc}.jpeg`,            // Try .jpeg
    `${baseSrc}.webp`,            // Try .webp
    `/${baseSrc}`,                // Try with leading slash
    `/${baseSrc}.png`,
    `/${baseSrc}.jpg`
  ];

  const currentSrc = candidates[errorCount];
  // If we've exhausted all candidates, mark as failed
  const hasFailed = errorCount >= candidates.length;

  const handleError = () => {
    if (!hasFailed) {
      setErrorCount(prev => prev + 1);
    }
  };

  return {
    src: currentSrc,
    failed: hasFailed,
    onError: handleError
  };
};