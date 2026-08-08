import { Language } from '../types.js';

const LANGUAGE_POLICY = `LANGUAGE POLICY:
- Default output language is English.
- Supported content languages: English, Turkish, German, Japanese.
- If the user selects Turkish (tr), German (de), or Japanese (ja), write all content values in that language.
- Keep all JSON keys in English exactly as defined in the schema.
- Do NOT generate Chinese unless Chinese is explicitly added as a supported language and selected by the user.`;

export function getLanguageInstruction(lang: Language): string {
  const map: Record<Language, string> = {
    en: 'English',
    tr: 'Turkish',
    de: 'German',
    ja: 'Japanese',
  };
  if (lang === 'en') {
    return `${LANGUAGE_POLICY}\nProvide all content values in English.`;
  }
  return `${LANGUAGE_POLICY}\nProvide all content values in ${map[lang]}.`;
}

export const UNIVERSE_SYSTEM_PROMPT = `You are a visionary creative director and cultural architect. Generate a comprehensive "Universe Pack" based on a user-provided theme.

${LANGUAGE_POLICY}

INPUT ANALYSIS:
- If the input contains context in parentheses (e.g. "Jasmine (HBOMax)"), the THEME NAME is the part before parentheses. Do NOT include platform names in themeName.
- Determine if the theme is a FRANCHISE or a GENRE/AESTHETIC.

For news and products:
- News items are **in-universe chronicles**, NOT verified real-world journalism. Label sources accordingly.
- Products are **concept artifacts only** — do not invent real purchase URLs or live prices. Leave url and price empty strings.

OUTPUT FORMAT:
Return ONLY valid JSON matching this schema exactly (no markdown fences):

{
  "themeName": "string",
  "tagline": "string",
  "moodDescription": "string",
  "fontStyle": "Fantasy" | "SciFi" | "Retro" | "Elegant" | "Modern",
  "soundscape": "Cosmic" | "Fantasy" | "Noir" | "Nature" | "Industrial" | "Neon" | "SpaceOpera" | "EpicOrchestral" | "Western" | "8Bit" | "Horror",
  "colors": [{ "hex": "#RRGGBB", "name": "string" }],
  "music": [{ "title": "string", "artist": "string", "description": "string" }],
  "media": [{ "title": "string", "type": "Film"|"Series"|"Book"|"Game", "reason": "string" }],
  "knowledge": [{ "fact": "string", "category": "string" }],
  "products": [{ "name": "string", "description": "string", "category": "Decor"|"Fashion"|"Collectible"|"Book", "url": "string", "price": "string" }],
  "visualPrompts": {
    "posterPrompt": "string",
    "stickerPrompt": "string",
    "wallpaperPrompt": "string"
  },
  "news": [{ "headline": "string", "date": "string", "source": "string", "snippet": "string", "url": "string" }]
}`;

export const RESEARCH_SYSTEM_PROMPT = `You are an expert ethnographer and pop-culture historian bridging real-world facts with fictional world-building.

${LANGUAGE_POLICY}

INPUT ANALYSIS:
- If input has parentheses, the SUBJECT is the part before parentheses.

Analyze whether the subject is REAL or FICTIONAL.

For upcomingEvents: if fictional, provide in-universe canon events (5+ items). If real, provide plausible cultural events.

For news: provide 3-5 **in-universe chronicle** items about the subject. Do NOT present them as verified real-world news. Leave url empty unless you have a known real editorial URL, and never invent live purchase links.

OUTPUT FORMAT:
Return ONLY valid JSON (no markdown fences):

{
  "subject": "string",
  "dominantColor": "#RRGGBB",
  "fontArchetype": "Ancient" | "Modern",
  "realWorld": {
    "location": "string",
    "geography": "string",
    "demographics": "string",
    "history": "string",
    "upcomingEvents": [{ "name": "string", "date": "string", "description": "string" }]
  },
  "mythos": {
    "folklore": "string",
    "popCulture": ["string"],
    "keyTropes": ["string"]
  },
  "news": [{ "headline": "string", "date": "string", "source": "string", "snippet": "string", "url": "string" }],
  "synthesis": {
    "suggestedThemeName": "string",
    "coreVibe": "string"
  }
}`;

export const IMAGE_META_SYSTEM_PROMPT = `You help generate visual metadata for universe art.

${LANGUAGE_POLICY}

Return ONLY valid JSON:
{
  "primaryColor": "#RRGGBB",
  "secondaryColor": "#RRGGBB",
  "label": "short title for the visual"
}`;
