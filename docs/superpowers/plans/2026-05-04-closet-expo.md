# Closet App — Expo + SQLite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Closet outfit diary as a real Expo (React Native) app with local SQLite storage, pixel-faithful to the prototype, installable on iPhone via Expo Go or a dev build.

**Architecture:** Expo Router for tab navigation. expo-sqlite handles all persistence locally on the device — no server required. All data access goes through a `lib/repositories/` layer so that migrating to a remote API later (Option B) means swapping only that layer, not touching any screens. Images are saved to the device's document directory via expo-file-system.

**Tech Stack:** Expo SDK 52, Expo Router, TypeScript, expo-sqlite, expo-image-picker, expo-file-system, @expo-google-fonts (Fraunces + Inter + JetBrains Mono)

---

## File Map

```
closet-app/
├── app/
│   ├── _layout.tsx                 root layout — fonts, status bar, SQLite init
│   └── (tabs)/
│       ├── _layout.tsx             tab bar layout
│       ├── index.tsx               Log screen (Today's fit)
│       ├── closet.tsx              Closet/Inventory screen
│       ├── diary.tsx               Diary/History screen
│       └── wrapped.tsx             Wrapped stories screen
├── components/
│   ├── ui/
│   │   ├── Chip.tsx                pill button (active/inactive)
│   │   └── PhotoCard.tsx           tappable photo with camera/upload
│   ├── log/
│   │   ├── StreakBadge.tsx
│   │   ├── VibeSection.tsx
│   │   ├── ItemsSection.tsx        item list + closet picker sheet
│   │   └── ConfidenceSection.tsx
│   ├── closet/
│   │   ├── WardrobeGrid.tsx
│   │   ├── WardrobeItemCard.tsx
│   │   └── AddItemSheet.tsx
│   ├── diary/
│   │   ├── CalendarGrid.tsx
│   │   └── OutfitFeedRow.tsx
│   └── wrapped/
│       ├── WrappedStories.tsx
│       └── slides/
│           ├── CoverSlide.tsx
│           ├── LoggedSlide.tsx
│           ├── MostWornSlide.tsx
│           ├── VibeSlide.tsx
│           ├── ComboSlide.tsx
│           ├── UnderusedSlide.tsx
│           └── InsightSlide.tsx
├── lib/
│   ├── db.ts                       expo-sqlite client + migration runner
│   ├── schema.ts                   CREATE TABLE statements + types
│   ├── types.ts                    shared TypeScript types
│   └── repositories/
│       ├── wardrobe.ts             CRUD for wardrobe items
│       ├── outfits.ts              CRUD for outfits + outfit_items
│       └── wrapped.ts              compute weekly stats from SQLite
├── constants/
│   └── theme.ts                    palette + font names
├── app.json
└── package.json
```

---

## Task 1: Project Scaffold + Fonts

**Files:**
- Create: `package.json` (via create-expo-app), `app.json`, `constants/theme.ts`

- [ ] **Step 1: Create the Expo project**

```bash
cd "/Users/varsha/varsha's projects/others"
npx create-expo-app@latest closet-app --template blank-typescript
cd closet-app
```

- [ ] **Step 2: Install all dependencies**

```bash
npx expo install expo-router expo-sqlite expo-image-picker expo-file-system expo-status-bar
npx expo install @expo-google-fonts/fraunces @expo-google-fonts/inter @expo-google-fonts/jetbrains-mono
npx expo install expo-font
npm install --save-dev @types/react
```

- [ ] **Step 3: Configure app.json for Expo Router**

Replace the contents of `app.json`:

```json
{
  "expo": {
    "name": "Closet",
    "slug": "closet-app",
    "version": "1.0.0",
    "scheme": "closet",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#F5F1EA"
    },
    "ios": {
      "supportsTablet": false,
      "bundleIdentifier": "com.closet.app",
      "infoPlist": {
        "NSCameraUsageDescription": "Closet uses your camera to photograph outfits.",
        "NSPhotoLibraryUsageDescription": "Closet saves outfit photos to your library."
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#F5F1EA"
      },
      "package": "com.closet.app"
    },
    "plugins": [
      "expo-router",
      "expo-sqlite",
      [
        "expo-image-picker",
        {
          "photosPermission": "Closet saves outfit photos.",
          "cameraPermission": "Closet uses your camera to photograph outfits."
        }
      ]
    ],
    "experiments": {
      "typedRoutes": true
    }
  }
}
```

- [ ] **Step 4: Create `constants/theme.ts`**

```typescript
// constants/theme.ts
export const PALETTE = {
  cream: '#F5F1EA',
  creamDeep: '#EDE7DC',
  ink: '#1A1A1A',
  ink60: 'rgba(26,26,26,0.6)',
  ink40: 'rgba(26,26,26,0.4)',
  ink15: 'rgba(26,26,26,0.15)',
  ink08: 'rgba(26,26,26,0.08)',
  terracotta: '#C8654A',
  sage: '#5A6B4A',
  paper: '#FBF8F2',
} as const;

export const FONTS = {
  display: 'Fraunces_300Light',
  displayItalic: 'Fraunces_300Light_Italic',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  mono: 'JetBrainsMono_400Regular',
} as const;
```

- [ ] **Step 5: Create `lib/types.ts`**

```typescript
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
```

- [ ] **Step 6: Verify Expo starts**

```bash
npx expo start
```

Press `i` to open in iOS Simulator (or scan QR with Expo Go on your phone). Expected: blank cream screen, no errors.

- [ ] **Step 7: Init git and commit**

```bash
git init
git add -A
git commit -m "feat: scaffold Expo closet app with fonts and theme"
```

---

## Task 2: Database + Schema

**Files:**
- Create: `lib/schema.ts`, `lib/db.ts`

- [ ] **Step 1: Create `lib/schema.ts`**

```typescript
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
    wardrobe_item_id TEXT NOT NULL REFERENCES wardrobe_items(id)
  );
`;

export const MIGRATIONS = [
  CREATE_WARDROBE_ITEMS,
  CREATE_OUTFITS,
  CREATE_OUTFIT_ITEMS,
];
```

- [ ] **Step 2: Create `lib/db.ts`**

```typescript
// lib/db.ts
import * as SQLite from 'expo-sqlite';
import { MIGRATIONS } from './schema';

let _db: SQLite.SQLiteDatabase | null = null;

export function getDb(): SQLite.SQLiteDatabase {
  if (!_db) throw new Error('DB not initialised — call initDb() first');
  return _db;
}

export async function initDb(): Promise<void> {
  if (_db) return;
  _db = await SQLite.openDatabaseAsync('closet.db');
  await _db.execAsync('PRAGMA journal_mode = WAL;');
  await _db.execAsync('PRAGMA foreign_keys = ON;');
  for (const sql of MIGRATIONS) {
    await _db.execAsync(sql);
  }
}
```

- [ ] **Step 3: Create `app/_layout.tsx`** (root layout that initialises DB + loads fonts)

```tsx
// app/_layout.tsx
import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import {
  useFonts,
  Fraunces_300Light,
  Fraunces_300Light_Italic,
  Fraunces_400Regular,
  Fraunces_400Regular_Italic,
} from '@expo-google-fonts/fraunces';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { JetBrainsMono_400Regular } from '@expo-google-fonts/jetbrains-mono';
import { initDb } from '@/lib/db';
import { PALETTE } from '@/constants/theme';

export default function RootLayout() {
  const [dbReady, setDbReady] = useState(false);
  const [fontsLoaded] = useFonts({
    Fraunces_300Light,
    Fraunces_300Light_Italic,
    Fraunces_400Regular,
    Fraunces_400Regular_Italic,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    JetBrainsMono_400Regular,
  });

  useEffect(() => {
    initDb().then(() => setDbReady(true));
  }, []);

  if (!fontsLoaded || !dbReady) {
    return (
      <View style={{ flex: 1, backgroundColor: PALETTE.cream, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={PALETTE.ink} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
```

- [ ] **Step 4: Test DB initialises**

Run `npx expo start`, open in Simulator. App should load past the spinner with no errors. Check terminal for any SQLite errors.

- [ ] **Step 5: Commit**

```bash
git add lib/ app/_layout.tsx
git commit -m "feat: expo-sqlite db with schema migrations"
```

---

## Task 3: Repository Layer

**Files:**
- Create: `lib/repositories/wardrobe.ts`, `lib/repositories/outfits.ts`, `lib/repositories/wrapped.ts`

- [ ] **Step 1: Create `lib/repositories/wardrobe.ts`**

```typescript
// lib/repositories/wardrobe.ts
import { randomUUID } from 'expo-crypto';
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
  const id = randomUUID();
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
```

- [ ] **Step 2: Create `lib/repositories/outfits.ts`**

```typescript
// lib/repositories/outfits.ts
import { randomUUID } from 'expo-crypto';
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
      wardrobeItem: { id: i.wi_id, name: i.name, category: i.category, photoUri: i.photo_uri },
    })),
  };
}

export async function getOutfitsByMonth(year: number, month: number): Promise<Outfit[]> {
  const db = getDb();
  const start = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  const end = month === 11
    ? `${year + 1}-01-01`
    : `${year}-${String(month + 2).padStart(2, '0')}-01`;
  const rows = await db.getAllAsync<any>(
    `SELECT * FROM outfits WHERE date >= ? AND date < ? ORDER BY date DESC`,
    [start, end]
  );
  return Promise.all(rows.map(async row => rowToOutfit(row, await getOutfitItems(row.id))));
}

export async function getRecentOutfits(limit = 20): Promise<Outfit[]> {
  const db = getDb();
  const rows = await db.getAllAsync<any>(`SELECT * FROM outfits ORDER BY date DESC LIMIT ?`, [limit]);
  return Promise.all(rows.map(async row => rowToOutfit(row, await getOutfitItems(row.id))));
}

export async function createOutfit(
  vibe: Vibe,
  confidence: number,
  wardrobeItemIds: string[],
  photoUri: string | null,
  notes = ''
): Promise<Outfit> {
  const db = getDb();
  const id = randomUUID();
  await db.runAsync(
    'INSERT INTO outfits (id, vibe, confidence, photo_uri, notes) VALUES (?, ?, ?, ?, ?)',
    [id, vibe, confidence, photoUri, notes]
  );
  for (const wiId of wardrobeItemIds) {
    await db.runAsync(
      'INSERT INTO outfit_items (id, outfit_id, wardrobe_item_id) VALUES (?, ?, ?)',
      [randomUUID(), id, wiId]
    );
  }
  const row = await db.getFirstAsync<any>('SELECT * FROM outfits WHERE id = ?', [id]);
  return rowToOutfit(row!, await getOutfitItems(id));
}

export async function deleteOutfit(id: string): Promise<void> {
  await getDb().runAsync('DELETE FROM outfits WHERE id = ?', [id]);
}

export async function getStreak(): Promise<{ current: number; best: number }> {
  const db = getDb();
  const rows = await db.getAllAsync<any>(
    `SELECT date(date) as day FROM outfits ORDER BY date DESC`
  );
  if (rows.length === 0) return { current: 0, best: 0 };

  const days = [...new Set(rows.map((r: any) => r.day as string))];
  let current = 0;
  let best = 0;
  let streak = 1;
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  if (days[0] !== today && days[0] !== yesterday) return { current: 0, best: 0 };
  current = 1;
  for (let i = 1; i < days.length; i++) {
    const prev = new Date(days[i - 1]);
    const curr = new Date(days[i]);
    const diff = Math.round((prev.getTime() - curr.getTime()) / 86400000);
    if (diff === 1) { streak++; current = streak; best = Math.max(best, streak); }
    else { best = Math.max(best, streak); streak = 1; }
  }
  best = Math.max(best, current);
  return { current, best };
}
```

- [ ] **Step 3: Create `lib/repositories/wrapped.ts`**

```typescript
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
    .map(([vibe, count]) => ({ vibe, count, pct: Math.round((count / total) * 100) }));

  // Most worn item
  const itemWears: Record<string, { name: string; photoUri: string | null; category: string; count: number }> = {};
  for (const o of thisWeekRows) {
    const items = await db.getAllAsync<any>(
      `SELECT wi.* FROM outfit_items oi JOIN wardrobe_items wi ON wi.id = oi.wardrobe_item_id WHERE oi.outfit_id = ?`,
      [o.id]
    );
    for (const i of items) {
      if (!itemWears[i.id]) itemWears[i.id] = { name: i.name, photoUri: i.photo_uri, category: i.category, count: 0 };
      itemWears[i.id].count++;
    }
  }
  const topEntry = Object.entries(itemWears).sort((a, b) => b[1].count - a[1].count)[0] ?? null;
  const mostWorn = topEntry ? {
    item: { id: topEntry[0], name: topEntry[1].name, photoUri: topEntry[1].photoUri, category: topEntry[1].category, tags: '', createdAt: '', wearCount: topEntry[1].count, lastWorn: null } as WardrobeItem,
    daysWorn: topEntry[1].count,
  } : null;

  // Top combo
  const combos: Record<string, { items: { name: string; photoUri: string | null }[]; count: number }> = {};
  for (const o of thisWeekRows) {
    const items = await db.getAllAsync<any>(
      `SELECT wi.id, wi.name, wi.photo_uri FROM outfit_items oi JOIN wardrobe_items wi ON wi.id = oi.wardrobe_item_id WHERE oi.outfit_id = ? ORDER BY wi.id`,
      [o.id]
    );
    if (items.length === 0) continue;
    const key = items.map((i: any) => i.id).join(',');
    if (!combos[key]) combos[key] = { items: items.map((i: any) => ({ name: i.name, photoUri: i.photo_uri })), count: 0 };
    combos[key].count++;
  }
  const topComboEntry = Object.values(combos).filter(c => c.count > 1).sort((a, b) => b.count - a.count)[0] ?? null;

  // Underused items (not worn in 30 days or never)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
  const underusedRows = await db.getAllAsync<any>(`
    SELECT wi.*, COUNT(oi.id) as wear_count, MAX(o.date) as last_worn
    FROM wardrobe_items wi
    LEFT JOIN outfit_items oi ON oi.wardrobe_item_id = wi.id
    LEFT JOIN outfits o ON o.id = oi.outfit_id
    GROUP BY wi.id
    HAVING last_worn IS NULL OR last_worn < ?
    ORDER BY last_worn ASC NULLS FIRST
    LIMIT 3
  `, [thirtyDaysAgo]);

  const underused: WardrobeItem[] = underusedRows.map((r: any) => ({
    id: r.id, name: r.name, category: r.category, photoUri: r.photo_uri,
    tags: r.tags, createdAt: r.created_at, wearCount: r.wear_count, lastWorn: r.last_worn ?? null,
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
```

- [ ] **Step 4: Commit**

```bash
git add lib/repositories/ lib/schema.ts
git commit -m "feat: repository layer for wardrobe, outfits, wrapped stats"
```

---

## Task 4: Tab Layout + Shared UI Components

**Files:**
- Create: `app/(tabs)/_layout.tsx`, `components/ui/Chip.tsx`, `components/ui/PhotoCard.tsx`

- [ ] **Step 1: Create `app/(tabs)/_layout.tsx`**

```tsx
// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { PALETTE, FONTS } from '@/constants/theme';

function TabIcon({ name, color }: { name: string; color: string }) {
  const s = { width: 22, height: 22, stroke: color, strokeWidth: 1.6, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (name === 'plus') return <Svg viewBox="0 0 24 24" {...s}><Circle cx="12" cy="12" r="9.5" /><Path d="M12 7.5v9M7.5 12h9" /></Svg>;
  if (name === 'grid') return <Svg viewBox="0 0 24 24" {...s}><Rect x="4" y="4" width="7" height="7" /><Rect x="13" y="4" width="7" height="7" /><Rect x="4" y="13" width="7" height="7" /><Rect x="13" y="13" width="7" height="7" /></Svg>;
  if (name === 'book') return <Svg viewBox="0 0 24 24" {...s}><Path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4z" /><Path d="M5 17a3 3 0 0 1 3-3h11" /></Svg>;
  if (name === 'star') return <Svg viewBox="0 0 24 24" {...s}><Path d="M12 3l2.6 5.8 6.4.6-4.8 4.3 1.4 6.3L12 17l-5.6 3 1.4-6.3L3 9.4l6.4-.6L12 3z" /></Svg>;
  return null;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: PALETTE.cream,
          borderTopWidth: 0,
          elevation: 0,
          paddingTop: 6,
        },
        tabBarActiveTintColor: PALETTE.ink,
        tabBarInactiveTintColor: PALETTE.ink40,
        tabBarLabelStyle: {
          fontFamily: FONTS.bodyMedium,
          fontSize: 10,
          letterSpacing: 0.5,
          textTransform: 'uppercase',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: ({ color }) => <TabIcon name="plus" color={color} /> }} />
      <Tabs.Screen name="closet" options={{ title: 'Closet', tabBarIcon: ({ color }) => <TabIcon name="grid" color={color} /> }} />
      <Tabs.Screen name="diary" options={{ title: 'Diary', tabBarIcon: ({ color }) => <TabIcon name="book" color={color} /> }} />
      <Tabs.Screen name="wrapped" options={{ title: 'Wrapped', tabBarIcon: ({ color }) => <TabIcon name="star" color={color} /> }} />
    </Tabs>
  );
}
```

- [ ] **Step 2: Create `components/ui/Chip.tsx`**

```tsx
// components/ui/Chip.tsx
import { TouchableOpacity, Text } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';

interface ChipProps {
  active?: boolean;
  onPress?: () => void;
  children: string;
  accent?: string;
  size?: 'sm' | 'md';
}

const padding = { sm: { h: 12, v: 6 }, md: { h: 16, v: 9 } };
const fontSize = { sm: 12, md: 13 };

export function Chip({ active, onPress, children, accent = PALETTE.ink, size = 'md' }: ChipProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingHorizontal: padding[size].h,
        paddingVertical: padding[size].v,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: active ? accent : PALETTE.ink15,
        backgroundColor: active ? accent : 'transparent',
      }}
    >
      <Text style={{
        fontFamily: FONTS.bodyMedium,
        fontSize: fontSize[size],
        color: active ? PALETTE.cream : PALETTE.ink,
        letterSpacing: 0.1,
      }}>
        {children}
      </Text>
    </TouchableOpacity>
  );
}
```

- [ ] **Step 3: Create `components/ui/PhotoCard.tsx`**

```tsx
// components/ui/PhotoCard.tsx
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { PALETTE, FONTS } from '@/constants/theme';

interface PhotoCardProps {
  photoUri?: string | null;
  onPhotoChange: (uri: string) => void;
  aspectRatio?: number;
  borderRadius?: number;
}

async function saveImageLocally(uri: string): Promise<string> {
  const filename = uri.split('/').pop() ?? `${Date.now()}.jpg`;
  const dest = `${FileSystem.documentDirectory}closet-photos/${filename}`;
  await FileSystem.makeDirectoryAsync(`${FileSystem.documentDirectory}closet-photos/`, { intermediates: true });
  await FileSystem.copyAsync({ from: uri, to: dest });
  return dest;
}

export function PhotoCard({ photoUri, onPhotoChange, aspectRatio = 4 / 5, borderRadius = 20 }: PhotoCardProps) {
  async function pickImage() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      const saved = await saveImageLocally(result.assets[0].uri);
      onPhotoChange(saved);
    }
  }

  async function takePhoto() {
    await ImagePicker.requestCameraPermissionsAsync();
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      const saved = await saveImageLocally(result.assets[0].uri);
      onPhotoChange(saved);
    }
  }

  return (
    <View style={{ aspectRatio, borderRadius, overflow: 'hidden', backgroundColor: PALETTE.creamDeep, borderWidth: 1, borderColor: PALETTE.ink08 }}>
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9, letterSpacing: 1.5, color: PALETTE.ink40, textTransform: 'uppercase' }}>
            tap to add photo
          </Text>
        </View>
      )}
      <View style={{ position: 'absolute', bottom: 16, left: 16, right: 16, flexDirection: 'row', gap: 8 }}>
        <TouchableOpacity onPress={takePhoto} style={{ flex: 1, padding: 12, backgroundColor: 'rgba(26,26,26,0.85)', borderRadius: 12, alignItems: 'center' }}>
          <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 13, color: PALETTE.cream }}>Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={pickImage} style={{ flex: 1, padding: 12, backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 12, alignItems: 'center' }}>
          <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 13, color: PALETTE.ink }}>Upload</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
```

- [ ] **Step 4: Create placeholder tab screens so Router doesn't error**

```tsx
// app/(tabs)/index.tsx
import { View, Text } from 'react-native';
import { PALETTE } from '@/constants/theme';
export default function LogScreen() {
  return <View style={{ flex: 1, backgroundColor: PALETTE.cream, alignItems: 'center', justifyContent: 'center' }}><Text>Log</Text></View>;
}
```

Create identical placeholder files for `app/(tabs)/closet.tsx`, `app/(tabs)/diary.tsx`, `app/(tabs)/wrapped.tsx` (changing the label).

- [ ] **Step 5: Test**

Run `npx expo start`. All 4 tabs should appear and be tappable. No errors.

- [ ] **Step 6: Commit**

```bash
git add app/(tabs)/ components/ui/
git commit -m "feat: tab layout and shared UI components (Chip, PhotoCard)"
```

---

## Task 5: Log Screen

**Files:**
- Create: `components/log/StreakBadge.tsx`, `components/log/VibeSection.tsx`, `components/log/ItemsSection.tsx`, `components/log/ConfidenceSection.tsx`
- Modify: `app/(tabs)/index.tsx`

- [ ] **Step 1: Create `components/log/StreakBadge.tsx`**

```tsx
// components/log/StreakBadge.tsx
import { View, Text } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';

export function StreakBadge({ current, best }: { current: number; best: number }) {
  return (
    <View style={{ marginTop: 20, padding: 10, backgroundColor: PALETTE.paper, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: PALETTE.ink08 }}>
      <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: PALETTE.terracotta, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: FONTS.display, fontSize: 13, color: PALETTE.cream }}>{current}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 13, color: PALETTE.ink }}>{current} day streak</Text>
        <Text style={{ fontFamily: FONTS.body, fontSize: 11, color: PALETTE.ink60 }}>Don't break it now —</Text>
      </View>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1 }}>BEST: {best}</Text>
    </View>
  );
}
```

- [ ] **Step 2: Create `components/log/VibeSection.tsx`**

```tsx
// components/log/VibeSection.tsx
import { View, Text, ScrollView } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { PALETTE, FONTS } from '@/constants/theme';
import type { Vibe } from '@/lib/types';

const VIBES: Vibe[] = ['casual', 'dressy', 'gym', 'lazy', 'experimental'];

export function VibeSection({ value, onChange }: { value: Vibe; onChange: (v: Vibe) => void }) {
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 24 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 18, color: PALETTE.ink }}>What's the vibe?</Text>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1 }}>01 / 03</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {VIBES.map(v => (
          <Chip key={v} active={value === v} onPress={() => onChange(v)} accent={PALETTE.terracotta}>{v}</Chip>
        ))}
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 3: Create `components/log/ItemsSection.tsx`**

```tsx
// components/log/ItemsSection.tsx
import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, Image } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import { getAllWardrobeItems } from '@/lib/repositories/wardrobe';
import type { WardrobeItem } from '@/lib/types';

interface SelectedItem { id: string; name: string; category: string; photoUri: string | null; }

export function ItemsSection({ selected, onChange }: { selected: SelectedItem[]; onChange: (items: SelectedItem[]) => void }) {
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => { getAllWardrobeItems().then(setWardrobe); }, []);

  const remove = (id: string) => onChange(selected.filter(i => i.id !== id));
  const add = (item: WardrobeItem) => {
    if (!selected.find(s => s.id === item.id)) {
      onChange([...selected, { id: item.id, name: item.name, category: item.category, photoUri: item.photoUri }]);
    }
    setShowPicker(false);
  };

  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 28 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 18, color: PALETTE.ink }}>What are you wearing?</Text>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1 }}>02 / 03</Text>
      </View>

      <View style={{ gap: 8 }}>
        {selected.map(item => (
          <View key={item.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, backgroundColor: PALETTE.paper, borderRadius: 12, borderWidth: 1, borderColor: PALETTE.ink08 }}>
            <View style={{ width: 44, height: 44, borderRadius: 8, overflow: 'hidden', backgroundColor: PALETTE.creamDeep }}>
              {item.photoUri && <Image source={{ uri: item.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 13, color: PALETTE.ink }}>{item.name}</Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1, textTransform: 'uppercase', marginTop: 2 }}>{item.category}</Text>
            </View>
            <TouchableOpacity onPress={() => remove(item.id)} style={{ padding: 4 }}>
              <Text style={{ fontSize: 18, color: PALETTE.ink40 }}>×</Text>
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity onPress={() => setShowPicker(true)} style={{ padding: 10, borderRadius: 12, borderWidth: 1, borderColor: PALETTE.ink15, alignItems: 'center' }}>
          <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 12, color: PALETTE.ink60 }}>+ Add from closet</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showPicker} animationType="slide" transparent onRequestClose={() => setShowPicker(false)}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(26,26,26,0.4)', justifyContent: 'flex-end' }} activeOpacity={1} onPress={() => setShowPicker(false)}>
          <View style={{ backgroundColor: PALETTE.cream, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, maxHeight: '60%' }} onStartShouldSetResponder={() => true}>
            <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 20, color: PALETTE.ink, marginBottom: 16 }}>Pick an item</Text>
            <ScrollView>
              {wardrobe.map(item => (
                <TouchableOpacity key={item.id} onPress={() => add(item)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: PALETTE.ink08 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 8, backgroundColor: PALETTE.creamDeep, overflow: 'hidden' }}>
                    {item.photoUri && <Image source={{ uri: item.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />}
                  </View>
                  <View>
                    <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 14, color: PALETTE.ink }}>{item.name}</Text>
                    <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1, textTransform: 'uppercase' }}>{item.category} · ×{item.wearCount}</Text>
                  </View>
                </TouchableOpacity>
              ))}
              {wardrobe.length === 0 && (
                <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: PALETTE.ink40, textAlign: 'center', paddingVertical: 32 }}>No items yet — add some in Closet first.</Text>
              )}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}
```

- [ ] **Step 4: Create `components/log/ConfidenceSection.tsx`**

```tsx
// components/log/ConfidenceSection.tsx
import { View, Text, TouchableOpacity } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';

const LABELS: Record<number, string> = { 5: 'unstoppable', 4: 'pretty good', 3: 'fine', 2: 'meh', 1: 'rough' };

export function ConfidenceSection({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 28 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 18, color: PALETTE.ink }}>Feeling it?</Text>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1 }}>03 / 03</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'space-between' }}>
        {[1,2,3,4,5].map(n => (
          <TouchableOpacity key={n} onPress={() => onChange(n)} style={{
            flex: 1, aspectRatio: 1, maxWidth: 56, borderRadius: 12,
            borderWidth: 1,
            borderColor: value >= n ? PALETTE.sage : PALETTE.ink15,
            backgroundColor: value >= n ? PALETTE.sage : 'transparent',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 18, color: value >= n ? PALETTE.cream : PALETTE.ink40 }}>{n}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={{ fontFamily: FONTS.body, fontSize: 11, color: PALETTE.ink40, marginTop: 8, textAlign: 'center' }}>{LABELS[value]}</Text>
    </View>
  );
}
```

- [ ] **Step 5: Replace `app/(tabs)/index.tsx` with the real Log screen**

```tsx
// app/(tabs)/index.tsx
import { useState, useEffect, useRef } from 'react';
import { ScrollView, View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { PALETTE, FONTS } from '@/constants/theme';
import { PhotoCard } from '@/components/ui/PhotoCard';
import { StreakBadge } from '@/components/log/StreakBadge';
import { VibeSection } from '@/components/log/VibeSection';
import { ItemsSection } from '@/components/log/ItemsSection';
import { ConfidenceSection } from '@/components/log/ConfidenceSection';
import { createOutfit, getStreak } from '@/lib/repositories/outfits';
import type { Vibe } from '@/lib/types';

interface SelectedItem { id: string; name: string; category: string; photoUri: string | null; }

export default function LogScreen() {
  const router = useRouter();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [vibe, setVibe] = useState<Vibe>('casual');
  const [confidence, setConfidence] = useState(3);
  const [items, setItems] = useState<SelectedItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [streak, setStreak] = useState({ current: 0, best: 0 });
  const startRef = useRef(Date.now());

  useEffect(() => {
    getStreak().then(setStreak);
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  async function save() {
    setSaving(true);
    await createOutfit(vibe, confidence, items.map(i => i.id), photoUri);
    router.push('/(tabs)/diary');
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PALETTE.cream }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View style={{ padding: 24, paddingTop: 16 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, letterSpacing: 1.5, color: PALETTE.ink60, textTransform: 'uppercase', marginBottom: 6 }}>{today}</Text>
          <Text style={{ fontFamily: FONTS.display, fontSize: 38, lineHeight: 38, color: PALETTE.ink, letterSpacing: -1 }}>
            Today's{'\n'}<Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>fit.</Text>
          </Text>
          <StreakBadge current={streak.current} best={streak.best} />
        </View>

        <View style={{ paddingHorizontal: 24, paddingBottom: 8 }}>
          <PhotoCard photoUri={photoUri} onPhotoChange={setPhotoUri} aspectRatio={4 / 5} borderRadius={20} />
        </View>

        <VibeSection value={vibe} onChange={setVibe} />
        <ItemsSection selected={items} onChange={setItems} />
        <ConfidenceSection value={confidence} onChange={setConfidence} />

        <View style={{ paddingHorizontal: 24, paddingTop: 32 }}>
          <TouchableOpacity onPress={save} disabled={saving} style={{ padding: 16, backgroundColor: PALETTE.ink, borderRadius: 14, alignItems: 'center', opacity: saving ? 0.6 : 1 }}>
            <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: PALETTE.cream }}>{saving ? 'Saving…' : "Save today's fit →"}</Text>
          </TouchableOpacity>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, textAlign: 'center', marginTop: 8, letterSpacing: 1 }}>
            ⏱ {elapsed}s{elapsed < 30 ? ' · UNDER YOUR 30s GOAL' : ''}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

- [ ] **Step 6: Test**

Open app. Log screen renders with all sections. Fill in vibe, add items from closet picker, set confidence, tap Save. Should redirect to Diary tab and the outfit should be stored (verify by going back to Log and checking streak increments).

- [ ] **Step 7: Commit**

```bash
git add app/(tabs)/index.tsx components/log/
git commit -m "feat: log screen — photo, vibe, items, confidence, save"
```

---

## Task 6: Closet Screen

**Files:**
- Create: `components/closet/WardrobeItemCard.tsx`, `components/closet/AddItemSheet.tsx`, `components/closet/WardrobeGrid.tsx`
- Modify: `app/(tabs)/closet.tsx`

- [ ] **Step 1: Create `components/closet/WardrobeItemCard.tsx`**

```tsx
// components/closet/WardrobeItemCard.tsx
import { View, Text, Image } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WardrobeItem } from '@/lib/types';

export function WardrobeItemCard({ item }: { item: WardrobeItem }) {
  const isUnderused = item.wearCount < 5;
  return (
    <View style={{ borderRadius: 14, overflow: 'hidden', backgroundColor: PALETTE.paper, borderWidth: 1, borderColor: PALETTE.ink08 }}>
      <View style={{ aspectRatio: 4 / 5, backgroundColor: PALETTE.creamDeep }}>
        {item.photoUri
          ? <Image source={{ uri: item.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9, letterSpacing: 1.5, color: PALETTE.ink40, textTransform: 'uppercase' }}>{item.category}</Text>
            </View>
        }
      </View>
      <View style={{ padding: 10 }}>
        <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 12, color: PALETTE.ink, lineHeight: 16 }}>{item.name}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 8, color: PALETTE.ink40, letterSpacing: 1, textTransform: 'uppercase' }}>{item.category}</Text>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 8, color: isUnderused ? PALETTE.terracotta : PALETTE.ink40, letterSpacing: 1 }}>×{item.wearCount}</Text>
        </View>
      </View>
    </View>
  );
}
```

- [ ] **Step 2: Create `components/closet/AddItemSheet.tsx`**

```tsx
// components/closet/AddItemSheet.tsx
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import { PhotoCard } from '@/components/ui/PhotoCard';
import { Chip } from '@/components/ui/Chip';
import { createWardrobeItem } from '@/lib/repositories/wardrobe';
import type { Category } from '@/lib/types';

const CATEGORIES: Category[] = ['Top', 'Bottom', 'Shoes', 'Outer', 'Accessory'];

export function AddItemSheet({ onClose, onAdded }: { onClose: () => void; onAdded: () => void }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Top');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!name.trim()) return;
    setSaving(true);
    await createWardrobeItem(name.trim(), category, photoUri);
    onAdded();
    onClose();
  }

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(26,26,26,0.4)', justifyContent: 'flex-end' }} activeOpacity={1} onPress={onClose}>
        <View style={{ backgroundColor: PALETTE.cream, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 }} onStartShouldSetResponder={() => true}>
          <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 24, color: PALETTE.ink, marginBottom: 20 }}>Add to closet</Text>
          <PhotoCard photoUri={photoUri} onPhotoChange={setPhotoUri} aspectRatio={1} borderRadius={14} />
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Item name…"
            placeholderTextColor={PALETTE.ink40}
            style={{ marginTop: 16, padding: 12, backgroundColor: PALETTE.paper, borderRadius: 12, borderWidth: 1, borderColor: PALETTE.ink15, fontFamily: FONTS.body, fontSize: 15, color: PALETTE.ink }}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }} contentContainerStyle={{ gap: 8 }}>
            {CATEGORIES.map(c => <Chip key={c} size="sm" active={category === c} onPress={() => setCategory(c)}>{c}</Chip>)}
          </ScrollView>
          <TouchableOpacity onPress={save} disabled={saving || !name.trim()} style={{ marginTop: 20, padding: 14, backgroundColor: PALETTE.ink, borderRadius: 12, alignItems: 'center', opacity: (saving || !name.trim()) ? 0.5 : 1 }}>
            <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: PALETTE.cream }}>{saving ? 'Adding…' : 'Add item →'}</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}
```

- [ ] **Step 3: Replace `app/(tabs)/closet.tsx`**

```tsx
// app/(tabs)/closet.tsx
import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, FlatList, SafeAreaView } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import { Chip } from '@/components/ui/Chip';
import { WardrobeItemCard } from '@/components/closet/WardrobeItemCard';
import { AddItemSheet } from '@/components/closet/AddItemSheet';
import { getAllWardrobeItems } from '@/lib/repositories/wardrobe';
import type { WardrobeItem, Category } from '@/lib/types';

const CATS = ['all', 'Top', 'Bottom', 'Shoes', 'Outer', 'Accessory'] as const;

export default function ClosetScreen() {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const load = useCallback(() => getAllWardrobeItems().then(setItems), []);
  useEffect(() => { load(); }, [load]);

  const filtered = items.filter(i => {
    const matchCat = filter === 'all' || i.category === filter;
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const unworn30 = items.filter(i => {
    if (!i.lastWorn) return true;
    return new Date(i.lastWorn) < new Date(Date.now() - 30 * 86400000);
  }).length;

  const pairs = [];
  for (let i = 0; i < filtered.length; i += 2) pairs.push([filtered[i], filtered[i + 1]]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PALETTE.cream }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View style={{ padding: 24, paddingTop: 16 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, letterSpacing: 1.5, color: PALETTE.ink60, textTransform: 'uppercase', marginBottom: 6 }}>{items.length} items</Text>
          <Text style={{ fontFamily: FONTS.display, fontSize: 38, lineHeight: 38, color: PALETTE.ink, letterSpacing: -1 }}>
            The <Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.sage }}>closet.</Text>
          </Text>
          <View style={{ marginTop: 18, padding: 10, backgroundColor: PALETTE.paper, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: PALETTE.ink08 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 12, color: PALETTE.ink40 }}>⌕</Text>
            <TextInput value={search} onChangeText={setSearch} placeholder={`Search ${items.length} items…`} placeholderTextColor={PALETTE.ink40} style={{ flex: 1, fontFamily: FONTS.body, fontSize: 13, color: PALETTE.ink }} />
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingLeft: 24 }} contentContainerStyle={{ gap: 6, paddingRight: 24 }}>
          {CATS.map(c => <Chip key={c} size="sm" active={filter === c} onPress={() => setFilter(c)}>{c}</Chip>)}
        </ScrollView>

        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 12 }}>
          {[
            { v: String(items.length), l: 'items', accent: false },
            { v: String(filtered.length), l: 'showing', accent: false },
            { v: String(unworn30), l: 'unworn 30d', accent: true },
          ].map((s, i) => (
            <View key={i} style={{ flex: 1, padding: 10, backgroundColor: s.accent ? PALETTE.terracotta : PALETTE.paper, borderRadius: 12, borderWidth: s.accent ? 0 : 1, borderColor: PALETTE.ink08 }}>
              <Text style={{ fontFamily: FONTS.display, fontSize: 22, color: s.accent ? PALETTE.cream : PALETTE.ink }}>{s.v}</Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 8, letterSpacing: 1, textTransform: 'uppercase', marginTop: 4, color: s.accent ? 'rgba(245,241,234,0.7)' : PALETTE.ink60 }}>{s.l}</Text>
            </View>
          ))}
        </View>

        <View style={{ paddingHorizontal: 24, gap: 10 }}>
          {pairs.map((pair, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><WardrobeItemCard item={pair[0]} /></View>
              <View style={{ flex: 1 }}>{pair[1] ? <WardrobeItemCard item={pair[1]} /> : null}</View>
            </View>
          ))}
        </View>
      </ScrollView>

      <TouchableOpacity
        onPress={() => setShowAdd(true)}
        style={{ position: 'absolute', bottom: 96, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: PALETTE.ink, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 8 }}
      >
        <Text style={{ fontSize: 28, color: PALETTE.cream, lineHeight: 32 }}>+</Text>
      </TouchableOpacity>

      {showAdd && <AddItemSheet onClose={() => setShowAdd(false)} onAdded={load} />}
    </SafeAreaView>
  );
}
```

- [ ] **Step 4: Test**

Navigate to Closet tab. Tap +, add a wardrobe item with a name, category and optional photo. Item appears in the 2-column grid with wear count 0.

- [ ] **Step 5: Commit**

```bash
git add app/(tabs)/closet.tsx components/closet/
git commit -m "feat: closet screen — wardrobe grid, add item sheet, wear counts"
```

---

## Task 7: Diary Screen

**Files:**
- Create: `components/diary/CalendarGrid.tsx`, `components/diary/OutfitFeedRow.tsx`
- Modify: `app/(tabs)/diary.tsx`

- [ ] **Step 1: Create `components/diary/OutfitFeedRow.tsx`**

```tsx
// components/diary/OutfitFeedRow.tsx
import { View, Text, Image } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { Outfit } from '@/lib/types';

export function OutfitFeedRow({ outfit }: { outfit: Outfit }) {
  const date = new Date(outfit.date);
  const dayNum = date.getDate();
  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  return (
    <View style={{ flexDirection: 'row', gap: 12, backgroundColor: PALETTE.paper, borderRadius: 14, padding: 10, borderWidth: 1, borderColor: PALETTE.ink08 }}>
      <View style={{ width: 80, aspectRatio: 4 / 5, borderRadius: 8, overflow: 'hidden', backgroundColor: PALETTE.creamDeep }}>
        {outfit.photoUri && <Image source={{ uri: outfit.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />}
      </View>
      <View style={{ flex: 1, justifyContent: 'space-between', paddingVertical: 2 }}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <Text style={{ fontFamily: FONTS.display, fontSize: 20, color: PALETTE.ink }}>{dayNum}</Text>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1 }}>{dayName}</Text>
          </View>
          <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 14, color: PALETTE.terracotta, marginTop: 2 }}>{outfit.vibe}</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink60, letterSpacing: 0.5 }}>{outfit.items.length} items</Text>
          <View style={{ flexDirection: 'row', gap: 2 }}>
            {[1,2,3,4,5].map(n => (
              <View key={n} style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: n <= outfit.confidence ? PALETTE.sage : PALETTE.ink15 }} />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}
```

- [ ] **Step 2: Create `components/diary/CalendarGrid.tsx`**

```tsx
// components/diary/CalendarGrid.tsx
import { View, Text } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { Outfit } from '@/lib/types';

const VIBE_COLORS: Record<string, string> = {
  casual: '#D4C8B5',
  dressy: '#C8654A',
  experimental: '#5A6B4A',
  gym: '#D4B574',
  lazy: '#D4A89C',
};

export function CalendarGrid({ year, month, outfits }: { year: number; month: number; outfits: Outfit[] }) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const outfitByDay: Record<number, Outfit> = {};
  for (const o of outfits) {
    const d = new Date(o.date);
    if (d.getFullYear() === year && d.getMonth() === month) outfitByDay[d.getDate()] = o;
  }

  const cells: (number | null)[] = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 24 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {['S','M','T','W','T','F','S'].map((d, i) => (
          <View key={i} style={{ width: '14.28%', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1 }}>{d}</Text>
          </View>
        ))}
        {cells.map((day, i) => {
          if (!day) return <View key={`e-${i}`} style={{ width: '14.28%', aspectRatio: 1, padding: 3 }} />;
          const outfit = outfitByDay[day];
          const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
          return (
            <View key={day} style={{ width: '14.28%', padding: 3 }}>
              <View style={{
                aspectRatio: 1, borderRadius: 6,
                backgroundColor: outfit ? (VIBE_COLORS[outfit.vibe] ?? '#D4C8B5') : 'transparent',
                borderWidth: isToday ? 2 : outfit ? 0 : 1,
                borderColor: isToday ? PALETTE.ink : PALETTE.ink15,
                borderStyle: outfit ? undefined : 'dashed',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: outfit ? PALETTE.cream : PALETTE.ink40 }}>{day}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
```

- [ ] **Step 3: Replace `app/(tabs)/diary.tsx`**

```tsx
// app/(tabs)/diary.tsx
import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import { CalendarGrid } from '@/components/diary/CalendarGrid';
import { OutfitFeedRow } from '@/components/diary/OutfitFeedRow';
import { getOutfitsByMonth } from '@/lib/repositories/outfits';
import type { Outfit } from '@/lib/types';

export default function DiaryScreen() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [outfits, setOutfits] = useState<Outfit[]>([]);

  useEffect(() => { getOutfitsByMonth(year, month).then(setOutfits); }, [year, month]);

  const monthName = new Date(year, month).toLocaleDateString('en-US', { month: 'long' });

  function prevMonth() { month === 0 ? (setYear(y => y - 1), setMonth(11)) : setMonth(m => m - 1); }
  function nextMonth() { month === 11 ? (setYear(y => y + 1), setMonth(0)) : setMonth(m => m + 1); }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PALETTE.cream }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View style={{ padding: 24, paddingTop: 16 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, letterSpacing: 1.5, color: PALETTE.ink60, textTransform: 'uppercase', marginBottom: 6 }}>{monthName} {year} · {outfits.length} entries</Text>
          <Text style={{ fontFamily: FONTS.display, fontSize: 38, lineHeight: 38, color: PALETTE.ink, letterSpacing: -1 }}>
            The <Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>diary.</Text>
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, marginBottom: 16 }}>
          <TouchableOpacity onPress={prevMonth}><Text style={{ fontFamily: FONTS.body, fontSize: 13, color: PALETTE.ink40 }}>← prev</Text></TouchableOpacity>
          <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: PALETTE.ink }}>{monthName}</Text>
          <TouchableOpacity onPress={nextMonth}><Text style={{ fontFamily: FONTS.body, fontSize: 13, color: PALETTE.ink40 }}>next →</Text></TouchableOpacity>
        </View>

        <CalendarGrid year={year} month={month} outfits={outfits} />

        <View style={{ paddingHorizontal: 24 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}>── Recent</Text>
          <View style={{ gap: 12 }}>
            {outfits.length === 0
              ? <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: PALETTE.ink40, textAlign: 'center', paddingVertical: 40 }}>No outfits logged yet.</Text>
              : outfits.map(o => <OutfitFeedRow key={o.id} outfit={o} />)
            }
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

- [ ] **Step 4: Test**

Log an outfit on the Today tab. Navigate to Diary — outfit appears in the feed and as a colored dot on the calendar.

- [ ] **Step 5: Commit**

```bash
git add app/(tabs)/diary.tsx components/diary/
git commit -m "feat: diary screen — calendar dots and outfit feed from SQLite"
```

---

## Task 8: Wrapped Screen

**Files:**
- Create all 7 slide components + `components/wrapped/WrappedStories.tsx`
- Modify: `app/(tabs)/wrapped.tsx`

- [ ] **Step 1: Create all 7 slide components**

`components/wrapped/slides/CoverSlide.tsx`:
```tsx
import { View, Text } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
export function CoverSlide({ stats }: { stats: WrappedStats }) {
  const start = new Date(stats.week.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
  const end = new Date(stats.week.end).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 10, letterSpacing: 2, color: 'rgba(245,241,234,0.7)', marginBottom: 16 }}>WEEK {stats.week.number} · {start}–{end}</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 80, lineHeight: 70, color: PALETTE.cream, letterSpacing: -3, textAlign: 'center' }}>
        Your{'\n'}<Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>week,</Text>{'\n'}in <Text style={{ fontFamily: FONTS.displayItalic }}>fits.</Text>
      </Text>
      <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: 'rgba(245,241,234,0.7)', marginTop: 24, lineHeight: 20, textAlign: 'center' }}>
        7 days · {stats.outfitsLogged} outfit{stats.outfitsLogged !== 1 ? 's' : ''}{'\n'}let's look back
      </Text>
    </View>
  );
}
```

`components/wrapped/slides/LoggedSlide.tsx`:
```tsx
import { View, Text } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
export function LoggedSlide({ stats }: { stats: WrappedStats }) {
  const diff = stats.outfitsLogged - stats.outfitsLastWeek;
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: 'rgba(245,241,234,0.7)', marginBottom: 8 }}>You logged</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 160, lineHeight: 140, color: PALETTE.terracotta, letterSpacing: -8 }}>{stats.outfitsLogged}</Text>
      <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 28, color: PALETTE.cream, marginTop: 8 }}>outfits this week</Text>
      <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: 'rgba(245,241,234,0.6)', marginTop: 24, lineHeight: 20, textAlign: 'center' }}>
        {diff > 0 ? `+${diff} from last week.` : diff < 0 ? `${diff} from last week.` : 'Same as last week.'}
      </Text>
    </View>
  );
}
```

`components/wrapped/slides/MostWornSlide.tsx`:
```tsx
import { View, Text, Image } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
export function MostWornSlide({ stats }: { stats: WrappedStats }) {
  if (!stats.mostWorn) return <View style={{ alignItems: 'center' }}><Text style={{ fontFamily: FONTS.displayItalic, fontSize: 28, color: PALETTE.cream }}>No repeat wears yet.</Text></View>;
  const { item, daysWorn } = stats.mostWorn;
  return (
    <View style={{ width: '100%' }}>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.6)', letterSpacing: 2, marginBottom: 12 }}>MOST WORN</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 34, color: PALETTE.cream, lineHeight: 36, letterSpacing: -1, marginBottom: 18 }}>
        Your <Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>{item.name.toLowerCase()}</Text> ran the week.
      </Text>
      <View style={{ aspectRatio: 4 / 5, borderRadius: 18, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' }}>
        {item.photoUri && <Image source={{ uri: item.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }}>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: 'rgba(245,241,234,0.7)', letterSpacing: 1 }}>WORN {daysWorn} / 7 DAYS</Text>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: 'rgba(245,241,234,0.7)', letterSpacing: 1 }}>{Math.round((daysWorn / 7) * 100)}% OF FITS</Text>
      </View>
      <Text style={{ fontFamily: FONTS.body, fontSize: 11, color: 'rgba(245,241,234,0.5)', marginTop: 8, fontStyle: 'italic' }}>iconic. unhinged. proud of you.</Text>
    </View>
  );
}
```

`components/wrapped/slides/VibeSlide.tsx`:
```tsx
import { View, Text } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
const VIBE_COLORS: Record<string, string> = { casual: '#F5F1EA', dressy: '#C8654A', experimental: '#5A6B4A', gym: '#D4B574', lazy: '#D4A89C' };
export function VibeSlide({ stats }: { stats: WrappedStats }) {
  const top = stats.vibeBreakdown[0];
  return (
    <View style={{ width: '100%' }}>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.6)', letterSpacing: 2, marginBottom: 12 }}>VIBE BREAKDOWN</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 32, color: PALETTE.cream, lineHeight: 34, letterSpacing: -1, marginBottom: 24 }}>
        You were <Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>mostly</Text> {top?.vibe ?? 'varied'}.
      </Text>
      <View style={{ gap: 10 }}>
        {stats.vibeBreakdown.map((v, i) => (
          <View key={i}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: PALETTE.cream }}>{v.vibe}</Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: 'rgba(245,241,234,0.7)' }}>{v.pct}%</Text>
            </View>
            <View style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' }}>
              <View style={{ width: `${v.pct}%`, height: '100%', backgroundColor: VIBE_COLORS[v.vibe] ?? PALETTE.cream }} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
```

`components/wrapped/slides/ComboSlide.tsx`:
```tsx
import { View, Text, Image } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
export function ComboSlide({ stats }: { stats: WrappedStats }) {
  if (!stats.topCombo) return <View style={{ alignItems: 'center' }}><Text style={{ fontFamily: FONTS.displayItalic, fontSize: 28, color: PALETTE.cream }}>No repeated combo yet.</Text></View>;
  return (
    <View style={{ width: '100%' }}>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.6)', letterSpacing: 2, marginBottom: 12 }}>YOUR GO-TO</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 32, color: PALETTE.cream, lineHeight: 34, letterSpacing: -1, marginBottom: 20 }}>
        The combo you couldn't <Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>quit.</Text>
      </Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {stats.topCombo.items.slice(0, 3).map((it, i) => (
          <View key={i} style={{ flex: 1 }}>
            <View style={{ aspectRatio: 3 / 4, borderRadius: 10, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' }}>
              {it.photoUri && <Image source={{ uri: it.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />}
            </View>
            <Text style={{ fontFamily: FONTS.body, fontSize: 10, marginTop: 6, textAlign: 'center', color: 'rgba(245,241,234,0.7)' }}>{it.name}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
```

`components/wrapped/slides/UnderusedSlide.tsx`:
```tsx
import { View, Text, Image } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
export function UnderusedSlide({ stats }: { stats: WrappedStats }) {
  return (
    <View style={{ width: '100%' }}>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.6)', letterSpacing: 2, marginBottom: 12 }}>UNDERUSED</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 30, color: PALETTE.cream, lineHeight: 32, letterSpacing: -1, marginBottom: 20 }}>
        These are <Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>sad</Text> in your closet.
      </Text>
      {stats.underused.length === 0
        ? <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 18, color: 'rgba(245,241,234,0.6)' }}>You're wearing everything — amazing.</Text>
        : <View style={{ gap: 10 }}>
            {stats.underused.map((it, i) => {
              const lastWorn = it.lastWorn ? `last worn ${Math.round((Date.now() - new Date(it.lastWorn).getTime()) / 86400000)} days ago` : 'never worn';
              return (
                <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', padding: 10, backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' }}>
                  <View style={{ width: 48, height: 48, borderRadius: 8, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)' }}>
                    {it.photoUri && <Image source={{ uri: it.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 13, color: PALETTE.cream }}>{it.name}</Text>
                    <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.5)', letterSpacing: 0.5, marginTop: 2 }}>{lastWorn}</Text>
                  </View>
                  <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: PALETTE.terracotta, borderRadius: 100 }}>
                    <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 11, color: PALETTE.terracotta }}>try it</Text>
                  </View>
                </View>
              );
            })}
          </View>
      }
    </View>
  );
}
```

`components/wrapped/slides/InsightSlide.tsx`:
```tsx
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
export function InsightSlide({ stats }: { stats: WrappedStats }) {
  const router = useRouter();
  return (
    <View style={{ width: '100%' }}>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.6)', letterSpacing: 2, marginBottom: 12 }}>THE TAKEAWAY</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 34, color: PALETTE.cream, lineHeight: 36, letterSpacing: -1.5 }}>{stats.colorInsight}</Text>
      <View style={{ marginTop: 24, padding: 16, backgroundColor: PALETTE.terracotta, borderRadius: 14 }}>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.7)', letterSpacing: 2, marginBottom: 6 }}>NEXT WEEK, TRY:</Text>
        <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 18, color: PALETTE.cream, lineHeight: 24 }}>one outfit with the vibe you skipped.</Text>
      </View>
      <TouchableOpacity onPress={() => router.push('/(tabs)/')} style={{ marginTop: 16, padding: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', borderRadius: 12, alignItems: 'center' }}>
        <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 13, color: PALETTE.cream }}>log today's fit →</Text>
      </TouchableOpacity>
    </View>
  );
}
```

- [ ] **Step 2: Create `components/wrapped/WrappedStories.tsx`**

```tsx
// components/wrapped/WrappedStories.tsx
import { useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { PALETTE } from '@/constants/theme';
import { CoverSlide } from './slides/CoverSlide';
import { LoggedSlide } from './slides/LoggedSlide';
import { MostWornSlide } from './slides/MostWornSlide';
import { VibeSlide } from './slides/VibeSlide';
import { ComboSlide } from './slides/ComboSlide';
import { UnderusedSlide } from './slides/UnderusedSlide';
import { InsightSlide } from './slides/InsightSlide';
import type { WrappedStats } from '@/lib/types';

const SLIDE_COUNT = 7;

export function WrappedStories({ stats }: { stats: WrappedStats }) {
  const [slide, setSlide] = useState(0);
  const go = (delta: number) => { const n = slide + delta; if (n >= 0 && n < SLIDE_COUNT) setSlide(n); };

  const slides = [
    <CoverSlide key="cover" stats={stats} />,
    <LoggedSlide key="logged" stats={stats} />,
    <MostWornSlide key="mostWorn" stats={stats} />,
    <VibeSlide key="vibe" stats={stats} />,
    <ComboSlide key="combo" stats={stats} />,
    <UnderusedSlide key="underused" stats={stats} />,
    <InsightSlide key="insight" stats={stats} />,
  ];

  return (
    <View style={{ flex: 1, backgroundColor: PALETTE.ink }}>
      {/* progress bars */}
      <View style={{ flexDirection: 'row', gap: 4, position: 'absolute', top: 56, left: 16, right: 16, zIndex: 30 }}>
        {Array.from({ length: SLIDE_COUNT }).map((_, i) => (
          <View key={i} style={{ flex: 1, height: 2, borderRadius: 1, backgroundColor: i <= slide ? PALETTE.cream : 'rgba(255,255,255,0.2)' }} />
        ))}
      </View>

      {/* content */}
      <View style={{ flex: 1, padding: 28, paddingTop: 90, justifyContent: 'center' }}>
        {slides[slide]}
      </View>

      {/* tap zones */}
      <TouchableOpacity onPress={() => go(-1)} style={{ position: 'absolute', top: 80, left: 0, bottom: 0, width: '30%' }} />
      <TouchableOpacity onPress={() => go(1)} style={{ position: 'absolute', top: 80, right: 0, bottom: 0, width: '70%' }} />
    </View>
  );
}
```

- [ ] **Step 3: Replace `app/(tabs)/wrapped.tsx`**

```tsx
// app/(tabs)/wrapped.tsx
import { useState, useEffect } from 'react';
import { View, ActivityIndicator, SafeAreaView } from 'react-native';
import { PALETTE } from '@/constants/theme';
import { WrappedStories } from '@/components/wrapped/WrappedStories';
import { computeWrappedStats } from '@/lib/repositories/wrapped';
import type { WrappedStats } from '@/lib/types';

export default function WrappedScreen() {
  const [stats, setStats] = useState<WrappedStats | null>(null);

  useEffect(() => { computeWrappedStats(0).then(setStats); }, []);

  if (!stats) return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PALETTE.ink, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={PALETTE.cream} />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PALETTE.ink }}>
      <WrappedStories stats={stats} />
    </SafeAreaView>
  );
}
```

- [ ] **Step 4: Test**

Navigate to Wrapped tab. 7 tappable story slides render. Tap right side to advance, left to go back. Progress bars update. Stats reflect real logged data.

- [ ] **Step 5: Commit**

```bash
git add app/(tabs)/wrapped.tsx components/wrapped/
git commit -m "feat: wrapped screen — 7 story slides with real SQLite stats"
```

---

## Self-Review: Spec Coverage

| Requirement | Task(s) |
|---|---|
| Log: photo from camera / library | Task 4 (PhotoCard), Task 5 (LogScreen) |
| Log: vibe chips | Task 5 (VibeSection) |
| Log: items from closet (picker) | Task 5 (ItemsSection) |
| Log: confidence 1–5 | Task 5 (ConfidenceSection) |
| Log: 30s timer | Task 5 (LogScreen elapsed) |
| Log: save to SQLite | Task 3 (createOutfit), Task 5 |
| Log: streak badge | Task 3 (getStreak), Task 5 |
| Closet: 2-col grid | Task 6 |
| Closet: search + category filter | Task 6 (WardrobeGrid) |
| Closet: stat strip (unworn 30d terracotta) | Task 6 |
| Closet: add item FAB + sheet | Task 6 (AddItemSheet) |
| Closet: real wear counts | Task 3 (getAllWardrobeItems query) |
| Diary: calendar dots colored by vibe | Task 7 (CalendarGrid) |
| Diary: month nav | Task 7 (DiaryScreen) |
| Diary: outfit feed with confidence dots | Task 7 (OutfitFeedRow) |
| Wrapped: 7 story slides | Task 8 |
| Wrapped: tap zones (left/right) | Task 8 (WrappedStories) |
| Wrapped: real stats from SQLite | Task 3 (computeWrappedStats) |
| Images saved locally on device | Task 4 (PhotoCard saveImageLocally) |
| Repository pattern (future Option B swap) | Task 3 (lib/repositories/) |
| Fonts: Fraunces, Inter, JetBrains Mono | Task 1 + 2 (_layout.tsx) |
| Design faithful to prototype palette | Task 1 (theme.ts) |
