

export type Language = 'en' | 'tr' | 'de' | 'ja';

export interface UniverseColor {
  hex: string;
  name: string;
}

export interface UniverseMusic {
  title: string;
  artist: string;
  description: string;
}

export interface UniverseMedia {
  title: string;
  type: 'Film' | 'Series' | 'Book' | 'Game';
  reason: string;
}

export interface UniverseFact {
  fact: string;
  category: string;
}

export interface UniverseProduct {
  name: string;
  description: string;
  category: 'Decor' | 'Fashion' | 'Collectible' | 'Book';
  url: string;
  price: string;
}

export interface UniverseVisualPrompts {
  posterPrompt: string;
  stickerPrompt: string;
  wallpaperPrompt: string;
}

export interface NewsItem {
  headline: string;
  date: string;
  source: string;
  snippet: string;
  url: string;
}

export interface UniverseData {
  id?: string; // Optional ID for database retrieval
  userId?: string; // ID of the user who created it
  createdAt?: number; // Timestamp
  type?: 'history' | 'saved'; // Type of record
  themeName: string;
  tagline: string;
  moodDescription: string;
  fontStyle: 'Fantasy' | 'SciFi' | 'Retro' | 'Elegant' | 'Modern';
  soundscape: 'Cosmic' | 'Fantasy' | 'Noir' | 'Nature' | 'Industrial' | 'Neon' | 'SpaceOpera' | 'EpicOrchestral' | 'Western' | '8Bit' | 'Horror';
  colors: UniverseColor[];
  music: UniverseMusic[];
  media: UniverseMedia[];
  knowledge: UniverseFact[];
  products: UniverseProduct[];
  visualPrompts: UniverseVisualPrompts;
  news: NewsItem[];
}

export interface ResearchEvent {
  name: string;
  date: string;
  description: string;
}

export interface ResearchData {
  subject: string;
  // Adaptive Vibe Fields
  dominantColor: string; // Hex code for the vibe (e.g., Cairo = Gold, Tokyo = Neon Pink)
  fontArchetype: 'Ancient' | 'Modern';

  realWorld: {
    location: string;
    geography: string;
    demographics: string;
    history: string;
    upcomingEvents: ResearchEvent[]; // Reality Injection
  };
  mythos: {
    folklore: string;
    popCulture: string[];
    keyTropes: string[];
  };
  synthesis: {
    suggestedThemeName: string;
    coreVibe: string;
  };
  news: NewsItem[];
}

export interface CategoryCard {
  id: string;
  label: string;
  icon: string;
  gradient: string;
}