import {
  Language,
  ResearchData,
  UniverseColor,
  UniverseData,
  UniverseVisualPrompts,
} from '../types.js';

const FONT_STYLES = ['Fantasy', 'SciFi', 'Retro', 'Elegant', 'Modern'] as const;
const SOUNDSCAPES = [
  'Cosmic', 'Fantasy', 'Noir', 'Nature', 'Industrial', 'Neon',
  'SpaceOpera', 'EpicOrchestral', 'Western', '8Bit', 'Horror',
] as const;
const MEDIA_TYPES = ['Film', 'Series', 'Book', 'Game'] as const;
const PRODUCT_CATS = ['Decor', 'Fashion', 'Collectible', 'Book'] as const;

function asString(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback;
}

function asArray<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

function pickEnum<T extends string>(v: unknown, allowed: readonly T[], fallback: T): T {
  return typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
}

function normalizeColors(raw: unknown): UniverseColor[] {
  const items = asArray<{ hex?: string; name?: string }>(raw);
  const colors = items
    .map((c) => ({
      hex: asString(c.hex, '#6366f1').startsWith('#') ? asString(c.hex, '#6366f1') : `#${asString(c.hex, '6366f1')}`,
      name: asString(c.name, 'Accent'),
    }))
    .slice(0, 6);
  return colors.length > 0 ? colors : [{ hex: '#6366f1', name: 'Nebula Indigo' }];
}

function normalizeVisualPrompts(raw: unknown, theme: string): UniverseVisualPrompts {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    posterPrompt: asString(obj.posterPrompt, `Cinematic poster for ${theme}`),
    stickerPrompt: asString(obj.stickerPrompt, `Die-cut sticker for ${theme}`),
    wallpaperPrompt: asString(obj.wallpaperPrompt, `Atmospheric wallpaper for ${theme}`),
  };
}

export function normalizeUniverseData(raw: unknown, theme: string): UniverseData {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  return {
    themeName: asString(d.themeName, theme),
    tagline: asString(d.tagline, `An immersive universe inspired by ${theme}`),
    moodDescription: asString(d.moodDescription, 'A richly textured aesthetic world.'),
    fontStyle: pickEnum(d.fontStyle, FONT_STYLES, 'Modern'),
    soundscape: pickEnum(d.soundscape, SOUNDSCAPES, 'Cosmic'),
    colors: normalizeColors(d.colors),
    music: asArray<{ title?: string; artist?: string; description?: string }>(d.music).map((m) => ({
      title: asString(m.title, 'Untitled'),
      artist: asString(m.artist, 'Unknown'),
      description: asString(m.description, ''),
    })),
    media: asArray<{ title?: string; type?: string; reason?: string }>(d.media).map((m) => ({
      title: asString(m.title, 'Untitled'),
      type: pickEnum(m.type, MEDIA_TYPES, 'Film'),
      reason: asString(m.reason, ''),
    })),
    knowledge: asArray<{ fact?: string; category?: string }>(d.knowledge).map((k) => ({
      fact: asString(k.fact, ''),
      category: asString(k.category, 'Lore'),
    })),
    products: asArray<{ name?: string; description?: string; category?: string; url?: string; price?: string }>(d.products).map((p) => ({
      name: asString(p.name, 'Product'),
      description: asString(p.description, ''),
      category: pickEnum(p.category, PRODUCT_CATS, 'Collectible'),
      url: asString(p.url, 'https://example.com'),
      price: asString(p.price, '—'),
    })),
    visualPrompts: normalizeVisualPrompts(d.visualPrompts, theme),
    news: asArray<{ headline?: string; date?: string; source?: string; snippet?: string; url?: string }>(d.news).map((n) => ({
      headline: asString(n.headline, 'News'),
      date: asString(n.date, new Date().toISOString().slice(0, 10)),
      source: asString(n.source, 'Source'),
      snippet: asString(n.snippet, ''),
      url: asString(n.url, 'https://example.com'),
    })),
  };
}

export function normalizeResearchData(raw: unknown, query: string): ResearchData {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const realWorld = (d.realWorld && typeof d.realWorld === 'object' ? d.realWorld : {}) as Record<string, unknown>;
  const mythos = (d.mythos && typeof d.mythos === 'object' ? d.mythos : {}) as Record<string, unknown>;
  const synthesis = (d.synthesis && typeof d.synthesis === 'object' ? d.synthesis : {}) as Record<string, unknown>;

  const dominant = asString(d.dominantColor, '#6366f1');
  const subject = asString(d.subject, query);

  return {
    subject,
    dominantColor: dominant.startsWith('#') ? dominant : `#${dominant}`,
    fontArchetype: d.fontArchetype === 'Ancient' ? 'Ancient' : 'Modern',
    realWorld: {
      location: asString(realWorld.location, subject),
      geography: asString(realWorld.geography, ''),
      demographics: asString(realWorld.demographics, ''),
      history: asString(realWorld.history, ''),
      upcomingEvents: asArray<{ name?: string; date?: string; description?: string }>(realWorld.upcomingEvents).map((e) => ({
        name: asString(e.name, 'Event'),
        date: asString(e.date, 'TBD'),
        description: asString(e.description, ''),
      })),
    },
    mythos: {
      folklore: asString(mythos.folklore, ''),
      popCulture: asArray<string>(mythos.popCulture).filter((s) => typeof s === 'string'),
      keyTropes: asArray<string>(mythos.keyTropes).filter((s) => typeof s === 'string'),
    },
    synthesis: {
      suggestedThemeName: asString(synthesis.suggestedThemeName, `${subject} Universe`),
      coreVibe: asString(synthesis.coreVibe, 'Mythic and atmospheric'),
    },
    news: asArray<{ headline?: string; date?: string; source?: string; snippet?: string; url?: string }>(d.news).map((n) => ({
      headline: asString(n.headline, 'News'),
      date: asString(n.date, new Date().toISOString().slice(0, 10)),
      source: asString(n.source, 'Source'),
      snippet: asString(n.snippet, ''),
      url: asString(n.url, 'https://example.com'),
    })),
  };
}

export function isValidLanguage(lang: unknown): lang is Language {
  return lang === 'en' || lang === 'tr' || lang === 'de' || lang === 'ja';
}
