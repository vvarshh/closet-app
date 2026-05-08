// lib/repositories/wrapped.ts
import { getDb } from '../db';
import { WrappedStats, WardrobeItem } from '../types';

function getWeekBounds(offset = 0): { start: string; end: string; number: number } {
  const now = new Date();
  const day = now.getDay();
  const start = new Date(now);
  start.setDate(now.getDate() - day - offset * 7);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  const oneJan = new Date(now.getFullYear(), 0, 1);
  const weekNum = Math.ceil(((now.getTime() - oneJan.getTime()) / 86400000 + oneJan.getDay() + 1) / 7);
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
    number: weekNum,
  };
}

export async function computeWrappedStats(weekOffset = 0): Promise<WrappedStats> {
  const db = getDb();
  const { start, end, number } = getWeekBounds(weekOffset);
  const prevStart = getWeekBounds(weekOffset + 1).start;

  const [thisWeekRows, lastWeekRows] = await Promise.all([
    db.getAllAsync<any>(`SELECT * FROM outfits WHERE date >= ? AND date < ? ORDER BY date ASC`, [start, end]),
    db.getAllAsync<any>(`SELECT * FROM outfits WHERE date >= ? AND date < ?`, [prevStart, start]),
  ]);

  // Vibe breakdown
  const vibeCounts: Record<string, number> = {};
  for (const o of thisWeekRows) vibeCounts[o.vibe] = (vibeCounts[o.vibe] ?? 0) + 1;
  const total = thisWeekRows.length || 1;
  const vibeBreakdown = Object.entries(vibeCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([vibe, count]) => ({ vibe: vibe as import('../types').Vibe, count, pct: Math.round((count / total) * 100) }));

  // Fetch all outfit items for this week in one query
  const weekOutfitIds = thisWeekRows.map((o: any) => o.id);
  const allWeekItems: any[] = weekOutfitIds.length > 0
    ? await db.getAllAsync<any>(
        `SELECT oi.outfit_id, wi.id, wi.name, wi.photo_uri, wi.category, wi.tags, wi.created_at
         FROM outfit_items oi
         JOIN wardrobe_items wi ON wi.id = oi.wardrobe_item_id
         WHERE oi.outfit_id IN (${weekOutfitIds.map(() => '?').join(',')})
         ORDER BY wi.id`,
        weekOutfitIds
      )
    : [];

  // Most worn item this week
  const itemWears: Record<string, { row: any; count: number }> = {};
  for (const i of allWeekItems) {
    if (!itemWears[i.id]) itemWears[i.id] = { row: i, count: 0 };
    itemWears[i.id].count++;
  }
  const topEntry = Object.values(itemWears).sort((a, b) => b.count - a.count)[0] ?? null;
  const mostWorn = topEntry ? {
    item: {
      id: topEntry.row.id,
      name: topEntry.row.name,
      photoUri: topEntry.row.photo_uri,
      category: topEntry.row.category,
      tags: topEntry.row.tags,
      createdAt: topEntry.row.created_at,
      wearCount: topEntry.count,
      lastWorn: null,
    } as WardrobeItem,
    daysWorn: topEntry.count,
  } : null;

  // Top combo (most repeated exact item set per outfit)
  const combos: Record<string, { items: { name: string; photoUri: string | null }[]; count: number }> = {};
  const itemsByOutfit: Record<string, any[]> = {};
  for (const i of allWeekItems) {
    if (!itemsByOutfit[i.outfit_id]) itemsByOutfit[i.outfit_id] = [];
    itemsByOutfit[i.outfit_id].push(i);
  }
  for (const outfitItems of Object.values(itemsByOutfit)) {
    if (outfitItems.length === 0) continue;
    const key = outfitItems.map(i => i.id).join(',');
    if (!combos[key]) combos[key] = { items: outfitItems.map(i => ({ name: i.name, photoUri: i.photo_uri })), count: 0 };
    combos[key].count++;
  }
  const topComboEntry = Object.values(combos).filter(c => c.count > 1).sort((a, b) => b.count - a.count)[0] ?? null;

  // Underused items (not worn in 30 days or never worn)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
  const underusedRows = await db.getAllAsync<any>(`
    SELECT wi.*, COUNT(oi.id) as wear_count, MAX(o.date) as last_worn
    FROM wardrobe_items wi
    LEFT JOIN outfit_items oi ON oi.wardrobe_item_id = wi.id
    LEFT JOIN outfits o ON o.id = oi.outfit_id
    GROUP BY wi.id
    HAVING last_worn IS NULL OR last_worn < ?
    ORDER BY last_worn ASC
    LIMIT 3
  `, [thirtyDaysAgo]);

  const underused: WardrobeItem[] = underusedRows.map((r: any) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    photoUri: r.photo_uri,
    tags: r.tags,
    createdAt: r.created_at,
    wearCount: r.wear_count,
    lastWorn: r.last_worn ?? null,
  }));

  return {
    week: { start, end, number },
    outfitsLogged: thisWeekRows.length,
    outfitsLastWeek: lastWeekRows.length,
    mostWorn,
    vibeBreakdown,
    topCombo: topComboEntry ? { items: topComboEntry.items } : null,
    underused,
    colorInsight: vibeBreakdown[0]
      ? `You were mostly ${vibeBreakdown[0].vibe} this week.`
      : 'No outfits logged this week.',
  };
}
