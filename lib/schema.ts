// lib/schema.ts

export const CREATE_WARDROBE_ITEMS = `
  CREATE TABLE IF NOT EXISTS wardrobe_items (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    photo_uri TEXT,
    tags TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`;

export const CREATE_OUTFITS = `
  CREATE TABLE IF NOT EXISTS outfits (
    id TEXT PRIMARY KEY NOT NULL,
    date TEXT NOT NULL DEFAULT (datetime('now')),
    photo_uri TEXT,
    vibe TEXT NOT NULL,
    confidence INTEGER NOT NULL,
    notes TEXT NOT NULL DEFAULT ''
  );
`;

export const CREATE_OUTFIT_ITEMS = `
  CREATE TABLE IF NOT EXISTS outfit_items (
    id TEXT PRIMARY KEY NOT NULL,
    outfit_id TEXT NOT NULL REFERENCES outfits(id) ON DELETE CASCADE,
    wardrobe_item_id TEXT NOT NULL REFERENCES wardrobe_items(id) ON DELETE CASCADE
  );
`;

export const MIGRATIONS = [
  CREATE_WARDROBE_ITEMS,
  CREATE_OUTFITS,
  CREATE_OUTFIT_ITEMS,
];
