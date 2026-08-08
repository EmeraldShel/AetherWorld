/**
 * Shared non-billable fixtures for Concept Forge and Reality Anchor.
 * Used by mock provider and server when billable AI is disabled.
 */
import type { Language, ResearchData, UniverseColor, UniverseData } from '../types.js';

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function pick<T>(items: T[], seed: number): T {
  return items[seed % items.length];
}

function extractThemeName(prompt: string): string {
  const trimmed = prompt.trim();
  const parenMatch = trimmed.match(/^([^(]+)/);
  const base = (parenMatch ? parenMatch[1] : trimmed).trim();
  return base.split(/\s+/).slice(0, 4).join(' ') || 'Aether Realm';
}

const FONT_STYLES: UniverseData['fontStyle'][] = ['Fantasy', 'SciFi', 'Retro', 'Elegant', 'Modern'];
const SOUNDSCAPES: UniverseData['soundscape'][] = [
  'Cosmic', 'Fantasy', 'Noir', 'Nature', 'Industrial', 'Neon',
  'SpaceOpera', 'EpicOrchestral', 'Western', '8Bit', 'Horror',
];
const COLOR_PALETTES: UniverseColor[][] = [
  [
    { hex: '#0ea5e9', name: 'Nebula Cyan' },
    { hex: '#6366f1', name: 'Void Indigo' },
    { hex: '#f472b6', name: 'Stellar Rose' },
    { hex: '#1e293b', name: 'Deep Space' },
  ],
  [
    { hex: '#d97706', name: 'Ancient Gold' },
    { hex: '#78350f', name: 'Obsidian Brown' },
    { hex: '#fef3c7', name: 'Parchment' },
    { hex: '#451a03', name: 'Ruin Shadow' },
  ],
  [
    { hex: '#22d3ee', name: 'Neon Pulse' },
    { hex: '#a855f7', name: 'Synth Violet' },
    { hex: '#0f172a', name: 'Midnight Grid' },
    { hex: '#ec4899', name: 'Hot Magenta' },
  ],
];

export function createPaletteSwatchDataUrl(
  label: string,
  seed: number,
  aspect: '1:1' | '9:16' | '16:9' = '1:1'
): string {
  const palette = pick(COLOR_PALETTES, seed);
  const [c1, c2] = [palette[0].hex, palette[2]?.hex ?? palette[1].hex];
  const dims = aspect === '9:16' ? { w: 360, h: 640 } : aspect === '16:9' ? { w: 640, h: 360 } : { w: 512, h: 512 };
  const safeLabel = label.slice(0, 40).replace(/[<>&"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${dims.w}" height="${dims.h}" viewBox="0 0 ${dims.w} ${dims.h}">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect x="24" y="24" width="${dims.w - 48}" height="${dims.h - 48}" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2" rx="12"/>
    <text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" fill="rgba(255,255,255,0.9)" font-family="sans-serif" font-size="16" font-weight="600">Palette swatch</text>
    <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-family="sans-serif" font-size="12">${safeLabel}</text>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Representative Concept Forge fixture (deterministic). */
export function buildUniverseFixture(theme: string, lang: Language = 'en'): UniverseData {
  const seed = hashString(`${theme}:${lang}`);
  const themeName = extractThemeName(theme);
  const colors = pick(COLOR_PALETTES, seed);
  const fontStyle = pick(FONT_STYLES, seed);
  const soundscape = pick(SOUNDSCAPES, seed + 1);

  return {
    themeName,
    tagline: `A fixture universe pack for "${themeName}"`,
    moodDescription: `Phase 0 fixture profile for "${themeName}". Not live AI output.`,
    fontStyle,
    soundscape,
    colors,
    music: [
      {
        title: `${themeName} Overture`,
        artist: 'Fixture Composer Collective',
        description: 'Deterministic placeholder track for local development.',
      },
      {
        title: 'Echoes in the Void',
        artist: 'Aether Studio Band',
        description: 'Synthetic ambience matching the selected palette.',
      },
    ],
    media: [
      { title: `${themeName}: Origins`, type: 'Film', reason: 'Canonical entry point for the theme.' },
      { title: `${themeName} Chronicles`, type: 'Series', reason: 'Expanded lore and world-building.' },
      { title: "The Architect's Guide", type: 'Book', reason: 'Deep dive into aesthetics and tone.' },
    ],
    knowledge: [
      { fact: `"${themeName}" maps to seed ${seed} in fixture mode — results are stable across reloads.`, category: 'Dev Note' },
      { fact: 'Fixture data mirrors the UniverseData schema for UI testing.', category: 'System' },
      { fact: `Language context: ${lang.toUpperCase()}`, category: 'Locale' },
    ],
    products: [
      {
        name: `${themeName} Poster Concept`,
        description: 'Concept artifact only — not a purchasable listing.',
        category: 'Decor',
        url: '',
        price: '',
      },
      {
        name: `${themeName} Collector Pin Concept`,
        description: 'Concept artifact only — commerce verification not enabled.',
        category: 'Collectible',
        url: '',
        price: '',
      },
    ],
    visualPrompts: {
      posterPrompt: `Palette study poster for ${themeName}, ${fontStyle} aesthetic`,
      stickerPrompt: `Palette study sticker icon for ${themeName}`,
      wallpaperPrompt: `Palette study wallpaper for ${themeName}, ${soundscape} mood`,
    },
    news: [
      {
        headline: `[In-universe chronicle] ${themeName} — archival note (fixture)`,
        date: new Date().toISOString().slice(0, 10),
        source: 'Universe Chronicle (unverified)',
        snippet: 'Fictional in-universe chronicle for development. Not verified real-world news.',
        url: '',
      },
    ],
  };
}

/** Representative Reality Anchor fixture (deterministic). */
export function buildResearchFixture(query: string, lang: Language = 'en'): ResearchData {
  const seed = hashString(`${query}:${lang}:research`);
  const subject = extractThemeName(query);
  const colors = pick(COLOR_PALETTES, seed);
  const dominantColor = colors[0].hex;
  const fontArchetype = seed % 2 === 0 ? 'Ancient' : 'Modern';

  return {
    subject,
    dominantColor,
    fontArchetype,
    realWorld: {
      location: `${subject} (fixture locale)`,
      geography: 'Rolling terrain with distinct cultural districts and symbolic landmarks.',
      demographics: 'Diverse communities shaped by myth, trade, and shared stories.',
      history: `Centuries of layered history around "${subject}", synthesized for offline preview.`,
      upcomingEvents: [
        { name: "Founders' Vigil", date: 'Next solstice', description: 'Annual remembrance ceremony.' },
        { name: 'Lantern Procession', date: 'Upcoming month', description: 'City-wide festival of light.' },
        { name: 'Archive Opening', date: 'This season', description: 'Public unveiling of cultural artifacts.' },
      ],
    },
    mythos: {
      folklore: `Legends of ${subject} speak of wanderers, omens, and impossible cities.`,
      popCulture: [`${subject} Reimagined`, 'Neon Mythos', 'The Last Cartographer'],
      keyTropes: ['Ancient Prophecy', 'Hidden City', 'Reluctant Hero', 'Cosmic Mystery'],
    },
    synthesis: {
      suggestedThemeName: `${subject} Ascendant`,
      coreVibe: `Mythic ${fontArchetype.toLowerCase()} atmosphere with ${colors[0].name} tones`,
    },
    news: [
      {
        headline: `[In-universe chronicle] ${subject} — fixture intel`,
        date: new Date().toISOString().slice(0, 10),
        source: 'Universe Chronicle (unverified)',
        snippet: 'Fictional research chronicle. Not verified real-world news.',
        url: '',
      },
    ],
  };
}

export function buildImageFixture(
  prompt: string,
  aspectRatio: '1:1' | '9:16' | '16:9' = '1:1'
): string {
  const seed = hashString(prompt);
  const label = extractThemeName(prompt);
  return createPaletteSwatchDataUrl(label, seed, aspectRatio);
}
