/**
 * ASSET REGISTRY
 *
 * This file serves as the central directory for your app's media assets.
 *
 * INSTRUCTIONS:
 * 1. Place your image files in the "images" folder in your project root.
 * 2. Place your audio files in the "audio" folder in your project root.
 * 3. Reference them below using the helper functions.
 */

// Base directory paths - change these if you move your folders
const IMG_BASE = 'images';
const AUDIO_BASE = 'audio';

// Helper to quickly reference local files
// e.g., localImage('my-pic') -> 'images/my-pic' (The smart loader will try .png, .jpg automatically)
export const localImage = (filename: string) => `${IMG_BASE}/${filename}`;
export const localAudio = (filename: string) => `${AUDIO_BASE}/${filename}`;

// -----------------------------------------------------------------------------
// 1. IMAGE LIBRARY
// -----------------------------------------------------------------------------
export const IMAGES = {
  // Main App Logo
  appLogo: localImage('aetherworld'),

  // Add your own images here:
  // heroBackground: localImage('hero-bg'),
};

// -----------------------------------------------------------------------------
// 2. AUDIO LIBRARY
// -----------------------------------------------------------------------------
// You can mix remote URLs and local files here.
export const AUDIO_TRACKS: Record<string, string> = {
  // Default Remote Sources (Pixabay)
  Cosmic: "https://cdn.pixabay.com/audio/2022/03/24/audio_c8c8a73467.mp3",
  Fantasy: "https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3",
  Noir: "https://cdn.pixabay.com/audio/2022/11/02/audio_967814a09e.mp3",
  Nature: "https://cdn.pixabay.com/audio/2022/02/07/audio_18671545b6.mp3",
  Industrial: "https://cdn.pixabay.com/audio/2022/03/09/audio_822ca950c6.mp3",
  Neon: "https://cdn.pixabay.com/audio/2023/06/27/audio_73d82a7f5a.mp3",
  SpaceOpera: "https://cdn.pixabay.com/audio/2024/01/16/audio_1864455806.mp3",
  EpicOrchestral: "https://cdn.pixabay.com/audio/2022/10/24/audio_03d6f78716.mp3",
  Western: "https://cdn.pixabay.com/audio/2022/03/10/audio_5b3838423d.mp3",
  "8Bit": "https://cdn.pixabay.com/audio/2022/01/18/audio_d0a13f69d2.mp3",
  Horror: "https://cdn.pixabay.com/audio/2023/02/20/audio_110292803c.mp3",

  // To use a local file, just uncomment and add your file to the audio folder:
  // MyCustomTrack: localAudio('my-song.mp3'),
};

export type AudioType = keyof typeof AUDIO_TRACKS;