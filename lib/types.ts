// lib/types.ts
export type Vibe = 'casual' | 'dressy' | 'gym' | 'lazy' | 'experimental';
export type Category = 'Top' | 'Bottom' | 'Shoes' | 'Outer' | 'Accessory';

export interface WardrobeItem {
  id: string;
  name: string;
  category: Category;
  photoUri: string | null;
  tags: string;
  createdAt: string;
  wearCount: number;
  lastWorn: string | null;
}

export interface OutfitItem {
  id: string;
  wardrobeItem: {
    id: string;
    name: string;
    category: string;
    photoUri: string | null;
  };
}

export interface Outfit {
  id: string;
  date: string;
  photoUri: string | null;
  vibe: Vibe;
  confidence: number;
  notes: string;
  items: OutfitItem[];
}

export interface WrappedStats {
  week: { start: string; end: string; number: number };
  outfitsLogged: number;
  outfitsLastWeek: number;
  mostWorn: { item: WardrobeItem; daysWorn: number } | null;
  vibeBreakdown: { vibe: string; count: number; pct: number }[];
  topCombo: { items: { name: string; photoUri: string | null }[] } | null;
  underused: WardrobeItem[];
  colorInsight: string;
}
