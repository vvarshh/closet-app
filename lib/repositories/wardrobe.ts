// lib/repositories/wardrobe.ts
import * as Crypto from 'expo-crypto';
import { getDb } from '../db';
import { WardrobeItem, Category } from '../types';

function rowToItem(row: any): WardrobeItem {
  return {
    id: row.id,
    name: row.name,
    category: row.category as Category,
    photoUri: row.photo_uri,
    tags: row.tags,
    createdAt: row.created_at,
    wearCount: row.wear_count ?? 0,
    lastWorn: row.last_worn ?? null,
  };
}

export async function getAllWardrobeItems(): Promise<WardrobeItem[]> {
  const db = getDb();
  const rows = await db.getAllAsync<any>(`
    SELECT
      wi.*,
      COUNT(oi.id) AS wear_count,
      MAX(o.date) AS last_worn
    FROM wardrobe_items wi
    LEFT JOIN outfit_items oi ON oi.wardrobe_item_id = wi.id
    LEFT JOIN outfits o ON o.id = oi.outfit_id
    GROUP BY wi.id
    ORDER BY wi.created_at DESC
  `);
  return rows.map(rowToItem);
}

export async function createWardrobeItem(
  name: string,
  category: Category,
  photoUri: string | null,
  tags = ''
): Promise<WardrobeItem> {
  const db = getDb();
  const id = Crypto.randomUUID();
  await db.runAsync(
    'INSERT INTO wardrobe_items (id, name, category, photo_uri, tags) VALUES (?, ?, ?, ?, ?)',
    [id, name, category, photoUri, tags]
  );
  const row = await db.getFirstAsync<any>('SELECT * FROM wardrobe_items WHERE id = ?', [id]);
  return rowToItem({ ...row, wear_count: 0, last_worn: null });
}

export async function updateWardrobeItem(
  id: string,
  updates: Partial<{ name: string; category: Category; photoUri: string | null; tags: string }>
): Promise<void> {
  const db = getDb();
  const fields: string[] = [];
  const values: any[] = [];
  if (updates.name !== undefined) { fields.push('name = ?'); values.push(updates.name); }
  if (updates.category !== undefined) { fields.push('category = ?'); values.push(updates.category); }
  if (updates.photoUri !== undefined) { fields.push('photo_uri = ?'); values.push(updates.photoUri); }
  if (updates.tags !== undefined) { fields.push('tags = ?'); values.push(updates.tags); }
  if (fields.length === 0) return;
  values.push(id);
  await db.runAsync(`UPDATE wardrobe_items SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteWardrobeItem(id: string): Promise<void> {
  await getDb().runAsync('DELETE FROM wardrobe_items WHERE id = ?', [id]);
}
