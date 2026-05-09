// lib/repositories/outfits.ts
import * as Crypto from 'expo-crypto';
import { getDb } from '../db';
import { Outfit, Vibe } from '../types';

async function getOutfitItems(outfitId: string) {
  const db = getDb();
  return db.getAllAsync<any>(`
    SELECT oi.id, wi.id as wi_id, wi.name, wi.category, wi.photo_uri
    FROM outfit_items oi
    JOIN wardrobe_items wi ON wi.id = oi.wardrobe_item_id
    WHERE oi.outfit_id = ?
  `, [outfitId]);
}

function rowToOutfit(row: any, itemRows: any[]): Outfit {
  return {
    id: row.id,
    date: row.date,
    photoUri: row.photo_uri,
    vibe: row.vibe as Vibe,
    confidence: row.confidence,
    notes: row.notes,
    items: itemRows.map(i => ({
      id: i.id,
      wardrobeItem: { id: i.wi_id, name: i.name, category: i.category as import('../types').Category, photoUri: i.photo_uri },
    })),
  };
}

export async function getOutfitsByMonth(year: number, month: number): Promise<Outfit[]> {
  const db = getDb();
  const start = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;
  const end = `${nextYear}-${String(nextMonth + 1).padStart(2, '0')}-01`;
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM outfits WHERE date >= ? AND date < ? ORDER BY date DESC`,
    [start, end]
  );

  if (rows.length === 0) return [];

  const ids = rows.map((r: any) => r.id);
  const placeholders = ids.map(() => '?').join(', ');
  const itemRows = await db.getAllAsync<any>(
    `SELECT oi.id, oi.outfit_id, wi.id as wi_id, wi.name, wi.category, wi.photo_uri
     FROM outfit_items oi
     JOIN wardrobe_items wi ON wi.id = oi.wardrobe_item_id
     WHERE oi.outfit_id IN (${placeholders})`,
    ids
  );

  const itemsByOutfit: Record<string, any[]> = {};
  for (const ir of itemRows) {
    if (!itemsByOutfit[ir.outfit_id]) itemsByOutfit[ir.outfit_id] = [];
    itemsByOutfit[ir.outfit_id].push(ir);
  }

  return rows.map((r: any) => rowToOutfit(r, itemsByOutfit[r.id] ?? []));
}

export async function getRecentOutfits(limit = 20): Promise<Outfit[]> {
  const db = getDb();
  const rows = await db.getAllAsync<any>(`SELECT * FROM outfits ORDER BY date DESC LIMIT ?`, [limit]);
  return Promise.all(rows.map(async row => rowToOutfit(row, await getOutfitItems(row.id))));
}

function localDateTimeString(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

export async function createOutfit(
  vibe: Vibe,
  confidence: number,
  wardrobeItemIds: string[],
  photoUri: string | null,
  notes = ''
): Promise<Outfit> {
  const db = getDb();
  const id = Crypto.randomUUID();
  await db.runAsync(
    'INSERT INTO outfits (id, date, vibe, confidence, photo_uri, notes) VALUES (?, ?, ?, ?, ?, ?)',
    [id, localDateTimeString(), vibe, confidence, photoUri, notes]
  );
  for (const wiId of wardrobeItemIds) {
    await db.runAsync(
      'INSERT INTO outfit_items (id, outfit_id, wardrobe_item_id) VALUES (?, ?, ?)',
      [Crypto.randomUUID(), id, wiId]
    );
  }
  const row = await db.getFirstAsync<any>('SELECT * FROM outfits WHERE id = ?', [id]);
  return rowToOutfit(row!, await getOutfitItems(id));
}

export async function deleteOutfit(id: string): Promise<void> {
  await getDb().runAsync('DELETE FROM outfits WHERE id = ?', [id]);
}

function dayDiff(a: string, b: string): number {
  const da = new Date(a + 'T12:00:00Z');
  const db2 = new Date(b + 'T12:00:00Z');
  return Math.round((da.getTime() - db2.getTime()) / 86400000);
}

export async function getStreak(): Promise<{ current: number; best: number }> {
  const db = getDb();
  const rows = await db.getAllAsync<any>(
    `SELECT DISTINCT date(date) as day FROM outfits ORDER BY day DESC`
  );
  if (rows.length === 0) return { current: 0, best: 0 };

  const days: string[] = rows.map((r: any) => r.day as string);
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  let current = 0;
  if (days[0] === today || days[0] === yesterday) {
    current = 1;
    for (let i = 1; i < days.length; i++) {
      if (dayDiff(days[i - 1], days[i]) === 1) { current++; } else { break; }
    }
  }

  let best = 0;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    if (dayDiff(days[i - 1], days[i]) === 1) { run++; } else { if (run > best) best = run; run = 1; }
  }
  if (run > best) best = run;
  best = Math.max(best, current);

  return { current, best };
}
