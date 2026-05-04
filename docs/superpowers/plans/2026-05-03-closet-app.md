# Closet App — Full Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the Closet hi-fi prototype (4 static React screens) into a full Next.js PWA with a SQLite backend, installable on iPhone via Safari.

**Architecture:** Next.js 14 App Router with API routes as the backend — one repo, no separate server. Prisma + SQLite stores outfits, wardrobe items, and wear counts on disk. Images are stored as files under `public/uploads/`. The app is a PWA so the user can "Add to Home Screen" on iOS and use it like a native app.

**Tech Stack:** Next.js 14, TypeScript, Prisma, SQLite, next-pwa, Tailwind CSS (used only for reset/base; all component styling stays inline to match the prototype exactly)

---

## File Map

```
closet-app/
├── app/
│   ├── layout.tsx                  root layout — fonts, PWA meta tags, mobile viewport
│   ├── page.tsx                    redirect → /log
│   ├── log/page.tsx                Log screen (Today's fit)
│   ├── closet/page.tsx             Closet/Inventory screen
│   ├── diary/page.tsx              Diary/History screen
│   ├── wrapped/page.tsx            Wrapped stories screen
│   └── api/
│       ├── outfits/route.ts        GET list, POST create outfit
│       ├── outfits/[id]/route.ts   GET one, PATCH update, DELETE
│       ├── wardrobe/route.ts       GET list, POST create item
│       ├── wardrobe/[id]/route.ts  GET one, PATCH update, DELETE
│       ├── upload/route.ts         POST image → save file, return path
│       └── wrapped/route.ts        GET computed weekly stats
├── components/
│   ├── ui/
│   │   ├── Chip.tsx                pill button (active/inactive)
│   │   ├── TabBar.tsx              bottom nav (Today/Closet/Diary/Wrapped)
│   │   └── PhotoCard.tsx           tappable photo + camera/upload buttons
│   ├── log/
│   │   ├── LogForm.tsx             full log form, calls POST /api/outfits
│   │   ├── StreakBadge.tsx         streak count + best
│   │   ├── VibeSection.tsx         vibe chip row
│   │   ├── ItemsSection.tsx        item list + suggested + add-from-closet
│   │   └── ConfidenceSection.tsx   1–5 sage tiles
│   ├── closet/
│   │   ├── WardrobeGrid.tsx        2-col grid + FAB
│   │   ├── WardrobeItemCard.tsx    grid card with wear count
│   │   └── AddItemSheet.tsx        bottom sheet: name, category, photo
│   ├── diary/
│   │   ├── CalendarGrid.tsx        month calendar with vibe-colored dots
│   │   └── OutfitFeedRow.tsx       single feed row (photo, vibe, confidence dots)
│   └── wrapped/
│       ├── WrappedStories.tsx      tap-zone container + progress bars
│       └── slides/
│           ├── CoverSlide.tsx
│           ├── LoggedSlide.tsx
│           ├── MostWornSlide.tsx
│           ├── VibeSlide.tsx
│           ├── ComboSlide.tsx
│           ├── UnderusedSlide.tsx
│           └── InsightSlide.tsx
├── lib/
│   ├── db.ts                       Prisma client singleton
│   ├── types.ts                    shared TypeScript types
│   └── wrapped-stats.ts            compute weekly stats from DB
├── prisma/
│   └── schema.prisma
├── public/
│   ├── manifest.json               PWA manifest
│   ├── icon-192.png                (placeholder — generate later)
│   └── uploads/                   user-uploaded images land here
├── styles/
│   └── globals.css                 font @imports, CSS vars, body reset
├── next.config.js
└── package.json
```

---

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`, `next.config.js`, `tsconfig.json`, `styles/globals.css`

- [ ] **Step 1: Create the Next.js project**

```bash
cd "/Users/varsha/varsha's projects/others"
npx create-next-app@14 closet-app \
  --typescript --no-tailwind --no-eslint \
  --app --no-src-dir --import-alias "@/*"
cd closet-app
```

- [ ] **Step 2: Install dependencies**

```bash
npm install prisma @prisma/client next-pwa
npm install -D @types/node
```

- [ ] **Step 3: Replace `next.config.js` with PWA + upload config**

```js
// next.config.js
const withPWA = require('next-pwa')({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { serverActions: { bodySizeLimit: '10mb' } },
};

module.exports = withPWA(nextConfig);
```

- [ ] **Step 4: Replace `styles/globals.css`**

```css
/* styles/globals.css */
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;1,9..144,300;1,9..144,400&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

:root {
  --cream: #F5F1EA;
  --cream-deep: #EDE7DC;
  --ink: #1A1A1A;
  --ink60: rgba(26,26,26,0.6);
  --ink40: rgba(26,26,26,0.4);
  --ink15: rgba(26,26,26,0.15);
  --ink08: rgba(26,26,26,0.08);
  --terracotta: #C8654A;
  --sage: #5A6B4A;
  --paper: #FBF8F2;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-text-size-adjust: 100%; }
body {
  font-family: 'Inter', -apple-system, system-ui, sans-serif;
  background: var(--cream);
  color: var(--ink);
  min-height: 100dvh;
  -webkit-font-smoothing: antialiased;
}
button { font-family: inherit; cursor: pointer; }
::-webkit-scrollbar { display: none; }
```

- [ ] **Step 5: Make `public/uploads/` directory**

```bash
mkdir -p public/uploads
touch public/uploads/.gitkeep
```

- [ ] **Step 6: Verify dev server starts**

```bash
npm run dev
```
Expected: server at http://localhost:3000, no errors.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: scaffold Next.js closet app"
```

---

## Task 2: Database Schema

**Files:**
- Create: `prisma/schema.prisma`, `lib/db.ts`, `lib/types.ts`

- [ ] **Step 1: Init Prisma**

```bash
npx prisma init --datasource-provider sqlite
```

- [ ] **Step 2: Write schema**

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:./closet.db"
}

model WardrobeItem {
  id          String       @id @default(cuid())
  name        String
  category    String       // Top, Bottom, Shoes, Outer, Accessory
  photoPath   String?      // /uploads/filename.jpg
  tags        String       @default("")  // comma-separated
  createdAt   DateTime     @default(now())
  outfitItems OutfitItem[]
}

model Outfit {
  id          String       @id @default(cuid())
  date        DateTime     @default(now())
  photoPath   String?
  vibe        String       // casual, dressy, gym, lazy, experimental
  confidence  Int          // 1-5
  notes       String       @default("")
  items       OutfitItem[]
}

model OutfitItem {
  id             String       @id @default(cuid())
  outfit         Outfit       @relation(fields: [outfitId], references: [id], onDelete: Cascade)
  outfitId       String
  wardrobeItem   WardrobeItem @relation(fields: [wardrobeItemId], references: [id])
  wardrobeItemId String
}
```

- [ ] **Step 3: Run migration**

```bash
npx prisma migrate dev --name init
npx prisma generate
```

Expected: `prisma/closet.db` created, client generated.

- [ ] **Step 4: Create `lib/db.ts`**

```typescript
// lib/db.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;
```

- [ ] **Step 5: Create `lib/types.ts`**

```typescript
// lib/types.ts
export type Vibe = 'casual' | 'dressy' | 'gym' | 'lazy' | 'experimental';
export type Category = 'Top' | 'Bottom' | 'Shoes' | 'Outer' | 'Accessory';

export interface WardrobeItemWithWears {
  id: string;
  name: string;
  category: string;
  photoPath: string | null;
  tags: string;
  createdAt: string;
  wearCount: number;
  lastWorn: string | null;
}

export interface OutfitWithItems {
  id: string;
  date: string;
  photoPath: string | null;
  vibe: string;
  confidence: number;
  notes: string;
  items: {
    id: string;
    wardrobeItem: {
      id: string;
      name: string;
      category: string;
      photoPath: string | null;
    };
  }[];
}

export interface WrappedStats {
  week: { start: string; end: string; number: number };
  outfitsLogged: number;
  outfitsLastWeek: number;
  mostWorn: { item: WardrobeItemWithWears; daysWorn: number } | null;
  vibeBreakdown: { vibe: string; count: number; pct: number }[];
  topCombo: { items: { name: string; photoPath: string | null }[] } | null;
  underused: WardrobeItemWithWears[];
  colorInsight: string;
}
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add prisma schema and db client"
```

---

## Task 3: Image Upload API

**Files:**
- Create: `app/api/upload/route.ts`

- [ ] **Step 1: Write upload route**

```typescript
// app/api/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get('file') as File | null;

  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 });

  const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const allowed = ['jpg', 'jpeg', 'png', 'webp', 'heic'];
  if (!allowed.includes(ext)) {
    return NextResponse.json({ error: 'Invalid file type' }, { status: 400 });
  }

  const filename = `${randomUUID()}.${ext}`;
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  await mkdir(uploadsDir, { recursive: true });
  const bytes = await file.arrayBuffer();
  await writeFile(path.join(uploadsDir, filename), Buffer.from(bytes));

  return NextResponse.json({ path: `/uploads/${filename}` });
}
```

- [ ] **Step 2: Test manually (after server starts in Task 1)**

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@/Users/varsha/Downloads/test.jpg"
```

Expected: `{"path":"/uploads/<uuid>.jpg"}`

- [ ] **Step 3: Commit**

```bash
git add app/api/upload/route.ts
git commit -m "feat: add image upload API"
```

---

## Task 4: Wardrobe API

**Files:**
- Create: `app/api/wardrobe/route.ts`, `app/api/wardrobe/[id]/route.ts`

- [ ] **Step 1: Write `app/api/wardrobe/route.ts`**

```typescript
// app/api/wardrobe/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const items = await db.wardrobeItem.findMany({
    include: { outfitItems: true },
    orderBy: { createdAt: 'desc' },
  });

  const withWears = items.map(item => ({
    id: item.id,
    name: item.name,
    category: item.category,
    photoPath: item.photoPath,
    tags: item.tags,
    createdAt: item.createdAt.toISOString(),
    wearCount: item.outfitItems.length,
    lastWorn: null as string | null,
  }));

  return NextResponse.json(withWears);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, category, photoPath, tags } = body;

  if (!name || !category) {
    return NextResponse.json({ error: 'name and category required' }, { status: 400 });
  }

  const item = await db.wardrobeItem.create({
    data: { name, category, photoPath: photoPath ?? null, tags: tags ?? '' },
  });

  return NextResponse.json({ ...item, wearCount: 0, lastWorn: null }, { status: 201 });
}
```

- [ ] **Step 2: Write `app/api/wardrobe/[id]/route.ts`**

```typescript
// app/api/wardrobe/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const item = await db.wardrobeItem.findUnique({
    where: { id: params.id },
    include: { outfitItems: { include: { outfit: true } } },
  });
  if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({
    ...item,
    createdAt: item.createdAt.toISOString(),
    wearCount: item.outfitItems.length,
    lastWorn: item.outfitItems.length > 0
      ? item.outfitItems.sort((a, b) =>
          b.outfit.date.getTime() - a.outfit.date.getTime())[0].outfit.date.toISOString()
      : null,
  });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const item = await db.wardrobeItem.update({
    where: { id: params.id },
    data: {
      name: body.name,
      category: body.category,
      photoPath: body.photoPath,
      tags: body.tags,
    },
  });
  return NextResponse.json(item);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await db.wardrobeItem.delete({ where: { id: params.id } });
  return new NextResponse(null, { status: 204 });
}
```

- [ ] **Step 3: Test**

```bash
# Create item
curl -X POST http://localhost:3000/api/wardrobe \
  -H "Content-Type: application/json" \
  -d '{"name":"Cream knit tee","category":"Top"}'

# List
curl http://localhost:3000/api/wardrobe
```

Expected: item appears in list with `wearCount: 0`.

- [ ] **Step 4: Commit**

```bash
git add app/api/wardrobe/
git commit -m "feat: add wardrobe CRUD API"
```

---

## Task 5: Outfits API

**Files:**
- Create: `app/api/outfits/route.ts`, `app/api/outfits/[id]/route.ts`

- [ ] **Step 1: Write `app/api/outfits/route.ts`**

```typescript
// app/api/outfits/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const month = searchParams.get('month'); // YYYY-MM

  const where = month ? {
    date: {
      gte: new Date(`${month}-01`),
      lt: new Date(`${month}-01`).setMonth(new Date(`${month}-01`).getMonth() + 1)
        ? new Date(new Date(`${month}-01`).setMonth(new Date(`${month}-01`).getMonth() + 1))
        : undefined,
    },
  } : {};

  const outfits = await db.outfit.findMany({
    where,
    include: { items: { include: { wardrobeItem: true } } },
    orderBy: { date: 'desc' },
  });

  return NextResponse.json(outfits.map(o => ({
    ...o,
    date: o.date.toISOString(),
    items: o.items.map(i => ({
      id: i.id,
      wardrobeItem: {
        id: i.wardrobeItem.id,
        name: i.wardrobeItem.name,
        category: i.wardrobeItem.category,
        photoPath: i.wardrobeItem.photoPath,
      },
    })),
  })));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { photoPath, vibe, confidence, notes, wardrobeItemIds } = body;

  if (!vibe || !confidence) {
    return NextResponse.json({ error: 'vibe and confidence required' }, { status: 400 });
  }

  const outfit = await db.outfit.create({
    data: {
      photoPath: photoPath ?? null,
      vibe,
      confidence: Number(confidence),
      notes: notes ?? '',
      items: {
        create: (wardrobeItemIds as string[] ?? []).map((id: string) => ({
          wardrobeItem: { connect: { id } },
        })),
      },
    },
    include: { items: { include: { wardrobeItem: true } } },
  });

  return NextResponse.json({
    ...outfit,
    date: outfit.date.toISOString(),
  }, { status: 201 });
}
```

- [ ] **Step 2: Write `app/api/outfits/[id]/route.ts`**

```typescript
// app/api/outfits/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const outfit = await db.outfit.findUnique({
    where: { id: params.id },
    include: { items: { include: { wardrobeItem: true } } },
  });
  if (!outfit) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ ...outfit, date: outfit.date.toISOString() });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const outfit = await db.outfit.update({
    where: { id: params.id },
    data: {
      photoPath: body.photoPath,
      vibe: body.vibe,
      confidence: body.confidence,
      notes: body.notes,
    },
  });
  return NextResponse.json({ ...outfit, date: outfit.date.toISOString() });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await db.outfit.delete({ where: { id: params.id } });
  return new NextResponse(null, { status: 204 });
}
```

- [ ] **Step 3: Test**

```bash
# First create a wardrobe item, grab its id
ITEM_ID=$(curl -s -X POST http://localhost:3000/api/wardrobe \
  -H "Content-Type: application/json" \
  -d '{"name":"Vintage 501s","category":"Bottom"}' | jq -r '.id')

# Log an outfit
curl -X POST http://localhost:3000/api/outfits \
  -H "Content-Type: application/json" \
  -d "{\"vibe\":\"casual\",\"confidence\":4,\"wardrobeItemIds\":[\"$ITEM_ID\"]}"

# List outfits
curl http://localhost:3000/api/outfits
```

Expected: outfit with nested wardrobeItem.

- [ ] **Step 4: Commit**

```bash
git add app/api/outfits/
git commit -m "feat: add outfits CRUD API"
```

---

## Task 6: Wrapped Stats API

**Files:**
- Create: `lib/wrapped-stats.ts`, `app/api/wrapped/route.ts`

- [ ] **Step 1: Write `lib/wrapped-stats.ts`**

```typescript
// lib/wrapped-stats.ts
import { db } from './db';
import { WrappedStats, WardrobeItemWithWears } from './types';

function getWeekBounds(offset = 0): { start: Date; end: Date; number: number } {
  const now = new Date();
  const day = now.getDay(); // 0=Sun
  const start = new Date(now);
  start.setDate(now.getDate() - day - offset * 7);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 7);

  const oneJan = new Date(now.getFullYear(), 0, 1);
  const weekNum = Math.ceil(((now.getTime() - oneJan.getTime()) / 86400000 + oneJan.getDay() + 1) / 7);
  return { start, end, number: weekNum };
}

export async function computeWrappedStats(weekOffset = 0): Promise<WrappedStats> {
  const { start, end, number } = getWeekBounds(weekOffset);

  const [thisWeekOutfits, lastWeekOutfits] = await Promise.all([
    db.outfit.findMany({
      where: { date: { gte: start, lt: end } },
      include: { items: { include: { wardrobeItem: true } } },
      orderBy: { date: 'asc' },
    }),
    db.outfit.findMany({
      where: { date: { gte: new Date(start.getTime() - 7 * 86400000), lt: start } },
    }),
  ]);

  // Vibe breakdown
  const vibeCounts: Record<string, number> = {};
  for (const o of thisWeekOutfits) {
    vibeCounts[o.vibe] = (vibeCounts[o.vibe] ?? 0) + 1;
  }
  const total = thisWeekOutfits.length || 1;
  const vibeBreakdown = Object.entries(vibeCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([vibe, count]) => ({ vibe, count, pct: Math.round((count / total) * 100) }));

  // Most worn item this week
  const itemWears: Record<string, { item: typeof thisWeekOutfits[0]['items'][0]['wardrobeItem']; count: number }> = {};
  for (const o of thisWeekOutfits) {
    for (const oi of o.items) {
      const id = oi.wardrobeItem.id;
      if (!itemWears[id]) itemWears[id] = { item: oi.wardrobeItem, count: 0 };
      itemWears[id].count++;
    }
  }
  const mostWornEntry = Object.values(itemWears).sort((a, b) => b.count - a.count)[0] ?? null;
  const mostWorn = mostWornEntry ? {
    item: { ...mostWornEntry.item, createdAt: mostWornEntry.item.createdAt.toISOString(), wearCount: mostWornEntry.count, lastWorn: null } as WardrobeItemWithWears,
    daysWorn: mostWornEntry.count,
  } : null;

  // Top combo (most repeated exact set of item ids)
  const comboCounts: Record<string, { ids: string[]; items: typeof thisWeekOutfits[0]['items'][0]['wardrobeItem'][]; count: number }> = {};
  for (const o of thisWeekOutfits) {
    const key = o.items.map(i => i.wardrobeItemId).sort().join(',');
    if (!comboCounts[key]) {
      comboCounts[key] = { ids: o.items.map(i => i.wardrobeItemId), items: o.items.map(i => i.wardrobeItem), count: 0 };
    }
    comboCounts[key].count++;
  }
  const topComboEntry = Object.values(comboCounts).filter(c => c.count > 1).sort((a, b) => b.count - a.count)[0] ?? null;
  const topCombo = topComboEntry ? {
    items: topComboEntry.items.map(i => ({ name: i.name, photoPath: i.photoPath })),
  } : null;

  // Underused — items not worn in past 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const allItems = await db.wardrobeItem.findMany({
    include: { outfitItems: { include: { outfit: true }, orderBy: { outfit: { date: 'desc' } } } },
  });
  const underused: WardrobeItemWithWears[] = allItems
    .filter(item => {
      if (item.outfitItems.length === 0) return true;
      const last = item.outfitItems[0].outfit.date;
      return last < thirtyDaysAgo;
    })
    .slice(0, 3)
    .map(item => ({
      id: item.id,
      name: item.name,
      category: item.category,
      photoPath: item.photoPath,
      tags: item.tags,
      createdAt: item.createdAt.toISOString(),
      wearCount: item.outfitItems.length,
      lastWorn: item.outfitItems[0]?.outfit.date.toISOString() ?? null,
    }));

  return {
    week: { start: start.toISOString(), end: end.toISOString(), number },
    outfitsLogged: thisWeekOutfits.length,
    outfitsLastWeek: lastWeekOutfits.length,
    mostWorn,
    vibeBreakdown,
    topCombo,
    underused,
    colorInsight: vibeBreakdown[0]?.vibe
      ? `You were mostly ${vibeBreakdown[0].vibe} this week.`
      : 'No outfits logged this week.',
  };
}
```

- [ ] **Step 2: Write `app/api/wrapped/route.ts`**

```typescript
// app/api/wrapped/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { computeWrappedStats } from '@/lib/wrapped-stats';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const offset = parseInt(searchParams.get('offset') ?? '0', 10);
  const stats = await computeWrappedStats(offset);
  return NextResponse.json(stats);
}
```

- [ ] **Step 3: Test**

```bash
curl http://localhost:3000/api/wrapped
```

Expected: JSON with `outfitsLogged`, `vibeBreakdown`, etc.

- [ ] **Step 4: Commit**

```bash
git add lib/wrapped-stats.ts app/api/wrapped/
git commit -m "feat: add wrapped stats API"
```

---

## Task 7: Shared UI Components

**Files:**
- Create: `components/ui/Chip.tsx`, `components/ui/TabBar.tsx`, `components/ui/PhotoCard.tsx`

- [ ] **Step 1: Create `components/ui/Chip.tsx`**

```tsx
// components/ui/Chip.tsx
'use client';

interface ChipProps {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  accent?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: { padding: '6px 12px', fontSize: 12 },
  md: { padding: '9px 16px', fontSize: 13 },
  lg: { padding: '12px 20px', fontSize: 14 },
};

export function Chip({ active, onClick, children, accent = '#1A1A1A', size = 'md' }: ChipProps) {
  return (
    <button
      onClick={onClick}
      style={{
        ...sizes[size],
        borderRadius: 100,
        border: `1px solid ${active ? accent : 'rgba(26,26,26,0.15)'}`,
        background: active ? accent : 'transparent',
        color: active ? '#F5F1EA' : '#1A1A1A',
        fontFamily: "'Inter', -apple-system, system-ui, sans-serif",
        fontWeight: 500,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition: 'all 0.15s ease',
        letterSpacing: 0.1,
      }}
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 2: Create `components/ui/TabBar.tsx`**

```tsx
// components/ui/TabBar.tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { id: 'log', label: 'Today', href: '/log', icon: 'plus' },
  { id: 'closet', label: 'Closet', href: '/closet', icon: 'grid' },
  { id: 'diary', label: 'Diary', href: '/diary', icon: 'book' },
  { id: 'wrapped', label: 'Wrapped', href: '/wrapped', icon: 'star' },
];

function Icon({ name, active }: { name: string; active: boolean }) {
  const s = {
    width: 22, height: 22,
    stroke: active ? '#1A1A1A' : 'rgba(26,26,26,0.4)',
    strokeWidth: 1.6, fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  if (name === 'plus') return <svg viewBox="0 0 24 24" {...s}><circle cx="12" cy="12" r="9.5" /><path d="M12 7.5v9M7.5 12h9" /></svg>;
  if (name === 'grid') return <svg viewBox="0 0 24 24" {...s}><rect x="4" y="4" width="7" height="7" /><rect x="13" y="4" width="7" height="7" /><rect x="4" y="13" width="7" height="7" /><rect x="13" y="13" width="7" height="7" /></svg>;
  if (name === 'book') return <svg viewBox="0 0 24 24" {...s}><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4z" /><path d="M5 17a3 3 0 0 1 3-3h11" /></svg>;
  if (name === 'star') return <svg viewBox="0 0 24 24" {...s}><path d="M12 3l2.6 5.8 6.4.6-4.8 4.3 1.4 6.3L12 17l-5.6 3 1.4-6.3L3 9.4l6.4-.6L12 3z" /></svg>;
  return null;
}

export function TabBar() {
  const pathname = usePathname();
  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 40,
      paddingBottom: 'env(safe-area-inset-bottom, 16px)',
      paddingTop: 10,
      background: 'linear-gradient(180deg, transparent, #F5F1EA 30%)',
      display: 'flex', justifyContent: 'space-around', alignItems: 'center',
    }}>
      {tabs.map(t => {
        const active = pathname.startsWith(t.href);
        return (
          <Link key={t.id} href={t.href} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
            padding: '6px 12px', textDecoration: 'none',
            fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 500,
            color: active ? '#1A1A1A' : 'rgba(26,26,26,0.4)',
            letterSpacing: 0.5, textTransform: 'uppercase',
          }}>
            <Icon name={t.icon} active={active} />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
```

- [ ] **Step 3: Create `components/ui/PhotoCard.tsx`**

```tsx
// components/ui/PhotoCard.tsx
'use client';
import { useRef } from 'react';

interface PhotoCardProps {
  photoPath?: string | null;
  onPhotoChange: (path: string) => void;
  aspectRatio?: string;
  borderRadius?: number;
}

export function PhotoCard({ photoPath, onPhotoChange, aspectRatio = '4/5', borderRadius = 20 }: PhotoCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const { path } = await res.json();
    onPhotoChange(path);
  }

  return (
    <div style={{
      aspectRatio, borderRadius, overflow: 'hidden',
      position: 'relative', background: '#EDE7DC',
      border: '1px solid rgba(26,26,26,0.08)',
    }}>
      {photoPath ? (
        <img src={photoPath} alt="outfit" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <div style={{
          width: '100%', height: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: "'JetBrains Mono', monospace", fontSize: 9,
          letterSpacing: 1.5, color: 'rgba(26,26,26,0.4)', textTransform: 'uppercase',
        }}>
          tap to add photo
        </div>
      )}
      <div style={{
        position: 'absolute', bottom: 16, left: 16, right: 16,
        display: 'flex', gap: 8,
      }}>
        <button
          onClick={() => inputRef.current?.click()}
          style={{
            flex: 1, padding: 12,
            background: 'rgba(26,26,26,0.85)', backdropFilter: 'blur(20px)',
            color: '#F5F1EA', border: 'none', borderRadius: 12,
            fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          {photoPath ? 'Retake' : 'Camera'}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add components/ui/
git commit -m "feat: add shared UI components (Chip, TabBar, PhotoCard)"
```

---

## Task 8: Root Layout + PWA Manifest

**Files:**
- Create: `app/layout.tsx`, `app/page.tsx`, `public/manifest.json`

- [ ] **Step 1: Write `app/layout.tsx`**

```tsx
// app/layout.tsx
import type { Metadata } from 'next';
import { TabBar } from '@/components/ui/TabBar';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Closet — outfit diary',
  description: 'Log a fit in under thirty seconds.',
  manifest: '/manifest.json',
  themeColor: '#F5F1EA',
  appleWebApp: { capable: true, title: 'Closet', statusBarStyle: 'default' },
  viewport: { width: 'device-width', initialScale: 1, maximumScale: 1, userScalable: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100dvh', position: 'relative' }}>
          {children}
          <TabBar />
        </main>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Write `app/page.tsx`**

```tsx
// app/page.tsx
import { redirect } from 'next/navigation';
export default function Root() { redirect('/log'); }
```

- [ ] **Step 3: Write `public/manifest.json`**

```json
{
  "name": "Closet — outfit diary",
  "short_name": "Closet",
  "description": "Log a fit in under thirty seconds.",
  "start_url": "/log",
  "display": "standalone",
  "background_color": "#F5F1EA",
  "theme_color": "#F5F1EA",
  "orientation": "portrait",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

- [ ] **Step 4: Create placeholder icons** (real icons can be added later)

```bash
# Create minimal 1x1 PNG placeholders to satisfy manifest
python3 -c "
import struct, zlib, base64
def make_png(size, r, g, b):
    def chunk(name, data):
        c = zlib.crc32(name + data) & 0xffffffff
        return struct.pack('>I', len(data)) + name + data + struct.pack('>I', c)
    ihdr = struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)
    raw = b''.join(b'\x00' + bytes([r,g,b]*size) for _ in range(size))
    idat = zlib.compress(raw)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', idat) + chunk(b'IEND', b'')
for s in [192, 512]:
    with open(f'public/icon-{s}.png', 'wb') as f:
        f.write(make_png(s, 26, 26, 26))
print('Icons created')
"
```

- [ ] **Step 5: Verify redirect works**

Open http://localhost:3000 — should redirect to /log.

- [ ] **Step 6: Commit**

```bash
git add app/layout.tsx app/page.tsx public/manifest.json public/icon-*.png
git commit -m "feat: root layout, PWA manifest, icon placeholders"
```

---

## Task 9: Log Screen

**Files:**
- Create: `app/log/page.tsx`, `components/log/LogForm.tsx`, `components/log/StreakBadge.tsx`, `components/log/VibeSection.tsx`, `components/log/ItemsSection.tsx`, `components/log/ConfidenceSection.tsx`

- [ ] **Step 1: Create `components/log/StreakBadge.tsx`**

```tsx
// components/log/StreakBadge.tsx
'use client';

interface StreakBadgeProps { current: number; best: number; }

export function StreakBadge({ current, best }: StreakBadgeProps) {
  return (
    <div style={{
      marginTop: 20, padding: '10px 14px',
      background: '#FBF8F2', borderRadius: 12,
      display: 'flex', alignItems: 'center', gap: 10,
      border: '1px solid rgba(26,26,26,0.08)',
    }}>
      <div style={{
        width: 28, height: 28, borderRadius: '50%',
        background: '#C8654A', color: '#F5F1EA',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Fraunces', serif", fontSize: 14, fontWeight: 600,
      }}>{current}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, color: '#1A1A1A' }}>{current} day streak</div>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: 'rgba(26,26,26,0.6)' }}>Don't break it now —</div>
      </div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(26,26,26,0.4)', letterSpacing: 1 }}>BEST: {best}</div>
    </div>
  );
}
```

- [ ] **Step 2: Create `components/log/VibeSection.tsx`**

```tsx
// components/log/VibeSection.tsx
'use client';
import { Chip } from '@/components/ui/Chip';

const VIBES = ['casual', 'dressy', 'gym', 'lazy', 'experimental'];

interface VibeSectionProps { value: string; onChange: (v: string) => void; }

export function VibeSection({ value, onChange }: VibeSectionProps) {
  return (
    <div style={{ padding: '24px 24px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 400, margin: 0, color: '#1A1A1A', fontStyle: 'italic' }}>What's the vibe?</h3>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(26,26,26,0.4)', letterSpacing: 1 }}>01 / 03</span>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {VIBES.map(v => (
          <Chip key={v} active={value === v} onClick={() => onChange(v)} accent="#C8654A">{v}</Chip>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create `components/log/ItemsSection.tsx`**

```tsx
// components/log/ItemsSection.tsx
'use client';
import { useState, useEffect } from 'react';
import { WardrobeItemWithWears } from '@/lib/types';

interface SelectedItem { id: string; name: string; category: string; photoPath: string | null; }

interface ItemsSectionProps {
  selected: SelectedItem[];
  onChange: (items: SelectedItem[]) => void;
}

export function ItemsSection({ selected, onChange }: ItemsSectionProps) {
  const [wardrobe, setWardrobe] = useState<WardrobeItemWithWears[]>([]);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    fetch('/api/wardrobe').then(r => r.json()).then(setWardrobe);
  }, []);

  const remove = (id: string) => onChange(selected.filter(i => i.id !== id));
  const add = (item: WardrobeItemWithWears) => {
    if (!selected.find(s => s.id === item.id)) {
      onChange([...selected, { id: item.id, name: item.name, category: item.category, photoPath: item.photoPath }]);
    }
    setShowPicker(false);
  };

  return (
    <div style={{ padding: '28px 24px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 400, margin: 0, fontStyle: 'italic' }}>What are you wearing?</h3>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(26,26,26,0.4)', letterSpacing: 1 }}>02 / 03</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {selected.map(item => (
          <div key={item.id} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: 10, background: '#FBF8F2', borderRadius: 12,
            border: '1px solid rgba(26,26,26,0.08)',
          }}>
            <div style={{ width: 44, height: 44, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: '#EDE7DC' }}>
              {item.photoPath && <img src={item.photoPath} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500 }}>{item.name}</div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(26,26,26,0.4)', letterSpacing: 1, textTransform: 'uppercase', marginTop: 2 }}>{item.category}</div>
            </div>
            <button onClick={() => remove(item.id)} style={{ background: 'transparent', border: 'none', color: 'rgba(26,26,26,0.4)', padding: 4, display: 'flex' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
          </div>
        ))}

        <button onClick={() => setShowPicker(true)} style={{
          padding: '10px', background: 'transparent', borderRadius: 12,
          border: '1px solid rgba(26,26,26,0.15)',
          fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 500, color: 'rgba(26,26,26,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        }}>
          + Add from closet
        </button>
      </div>

      {showPicker && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50,
          background: 'rgba(26,26,26,0.4)', display: 'flex', alignItems: 'flex-end',
        }} onClick={() => setShowPicker(false)}>
          <div style={{ background: '#F5F1EA', borderRadius: '20px 20px 0 0', width: '100%', maxHeight: '60vh', overflow: 'auto', padding: 24 }} onClick={e => e.stopPropagation()}>
            <div style={{ fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontSize: 20, marginBottom: 16 }}>Pick an item</div>
            {wardrobe.map(item => (
              <div key={item.id} onClick={() => add(item)} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0',
                borderBottom: '1px solid rgba(26,26,26,0.08)', cursor: 'pointer',
              }}>
                <div style={{ width: 40, height: 40, borderRadius: 8, background: '#EDE7DC', flexShrink: 0, overflow: 'hidden' }}>
                  {item.photoPath && <img src={item.photoPath} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                </div>
                <div>
                  <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500 }}>{item.name}</div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(26,26,26,0.4)', letterSpacing: 1, textTransform: 'uppercase' }}>{item.category} · ×{item.wearCount}</div>
                </div>
              </div>
            ))}
            {wardrobe.length === 0 && (
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: 'rgba(26,26,26,0.4)', textAlign: 'center', padding: '24px 0' }}>
                No items in your closet yet — add some first.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Create `components/log/ConfidenceSection.tsx`**

```tsx
// components/log/ConfidenceSection.tsx
'use client';

const LABELS: Record<number, string> = { 5: 'unstoppable', 4: 'pretty good', 3: 'fine', 2: 'meh', 1: 'rough' };

interface ConfidenceSectionProps { value: number; onChange: (n: number) => void; }

export function ConfidenceSection({ value, onChange }: ConfidenceSectionProps) {
  return (
    <div style={{ padding: '28px 24px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 400, margin: 0, fontStyle: 'italic' }}>Feeling it?</h3>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(26,26,26,0.4)', letterSpacing: 1 }}>03 / 03</span>
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }}>
        {[1,2,3,4,5].map(n => (
          <button key={n} onClick={() => onChange(n)} style={{
            flex: 1, aspectRatio: '1', maxWidth: 56,
            borderRadius: 12,
            border: `1px solid ${value >= n ? '#5A6B4A' : 'rgba(26,26,26,0.15)'}`,
            background: value >= n ? '#5A6B4A' : 'transparent',
            color: value >= n ? '#F5F1EA' : 'rgba(26,26,26,0.4)',
            fontFamily: "'Fraunces', serif", fontSize: 18, fontStyle: 'italic',
            transition: 'all 0.15s ease',
          }}>{n}</button>
        ))}
      </div>
      <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: 'rgba(26,26,26,0.4)', marginTop: 8, textAlign: 'center' }}>
        {LABELS[value]}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Create `components/log/LogForm.tsx`**

```tsx
// components/log/LogForm.tsx
'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { PhotoCard } from '@/components/ui/PhotoCard';
import { StreakBadge } from './StreakBadge';
import { VibeSection } from './VibeSection';
import { ItemsSection } from './ItemsSection';
import { ConfidenceSection } from './ConfidenceSection';

interface SelectedItem { id: string; name: string; category: string; photoPath: string | null; }

export function LogForm() {
  const router = useRouter();
  const [photoPath, setPhotoPath] = useState<string | null>(null);
  const [vibe, setVibe] = useState('casual');
  const [confidence, setConfidence] = useState(3);
  const [items, setItems] = useState<SelectedItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(Date.now());

  useEffect(() => {
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  async function save() {
    setSaving(true);
    await fetch('/api/outfits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ photoPath, vibe, confidence, wardrobeItemIds: items.map(i => i.id) }),
    });
    router.push('/diary');
  }

  return (
    <div style={{ background: '#F5F1EA', minHeight: '100dvh', paddingBottom: 120 }}>
      <div style={{ padding: '60px 24px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: 1.5, color: 'rgba(26,26,26,0.6)', textTransform: 'uppercase', marginBottom: 6 }}>{today}</div>
            <h1 style={{ fontFamily: "'Fraunces', serif", fontWeight: 300, fontSize: 38, lineHeight: 1, margin: 0, color: '#1A1A1A', letterSpacing: -1 }}>
              Today's<br /><em style={{ fontStyle: 'italic', color: '#C8654A' }}>fit.</em>
            </h1>
          </div>
        </div>
        <StreakBadge current={0} best={0} />
      </div>

      <div style={{ padding: '8px 24px' }}>
        <PhotoCard photoPath={photoPath} onPhotoChange={setPhotoPath} />
      </div>

      <VibeSection value={vibe} onChange={setVibe} />
      <ItemsSection selected={items} onChange={setItems} />
      <ConfidenceSection value={confidence} onChange={setConfidence} />

      <div style={{ padding: '32px 24px 16px' }}>
        <button
          onClick={save}
          disabled={saving}
          style={{
            width: '100%', padding: '16px',
            background: '#1A1A1A', color: '#F5F1EA',
            border: 'none', borderRadius: 14,
            fontFamily: "'Fraunces', serif", fontSize: 16, fontStyle: 'italic',
            opacity: saving ? 0.6 : 1,
          }}
        >
          {saving ? 'Saving…' : "Save today's fit →"}
        </button>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(26,26,26,0.4)', textAlign: 'center', marginTop: 8, letterSpacing: 1 }}>
          ⏱ {elapsed}s{elapsed < 30 ? ' · UNDER YOUR 30s GOAL' : ' · OVER 30s — STILL COUNTS'}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Create `app/log/page.tsx`**

```tsx
// app/log/page.tsx
import { LogForm } from '@/components/log/LogForm';
export default function LogPage() { return <LogForm />; }
```

- [ ] **Step 7: Test in browser**

Open http://localhost:3000/log — should render the full log form. Take a photo or upload one, pick a vibe, tap items, set confidence, tap Save. Should redirect to /diary and write an outfit to the DB.

- [ ] **Step 8: Commit**

```bash
git add app/log/ components/log/
git commit -m "feat: log screen with real photo upload and outfit save"
```

---

## Task 10: Closet Screen

**Files:**
- Create: `app/closet/page.tsx`, `components/closet/WardrobeGrid.tsx`, `components/closet/WardrobeItemCard.tsx`, `components/closet/AddItemSheet.tsx`

- [ ] **Step 1: Create `components/closet/AddItemSheet.tsx`**

```tsx
// components/closet/AddItemSheet.tsx
'use client';
import { useState } from 'react';
import { PhotoCard } from '@/components/ui/PhotoCard';
import { Chip } from '@/components/ui/Chip';

const CATEGORIES = ['Top', 'Bottom', 'Shoes', 'Outer', 'Accessory'];

interface AddItemSheetProps { onClose: () => void; onAdded: () => void; }

export function AddItemSheet({ onClose, onAdded }: AddItemSheetProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Top');
  const [photoPath, setPhotoPath] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!name.trim()) return;
    setSaving(true);
    await fetch('/api/wardrobe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), category, photoPath }),
    });
    onAdded();
    onClose();
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(26,26,26,0.4)', display: 'flex', alignItems: 'flex-end' }} onClick={onClose}>
      <div style={{ background: '#F5F1EA', borderRadius: '20px 20px 0 0', width: '100%', padding: 24, paddingBottom: 'max(24px, env(safe-area-inset-bottom))' }} onClick={e => e.stopPropagation()}>
        <div style={{ fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontSize: 24, marginBottom: 20 }}>Add to closet</div>

        <PhotoCard photoPath={photoPath} onPhotoChange={setPhotoPath} aspectRatio="1/1" borderRadius={14} />

        <div style={{ marginTop: 16 }}>
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Item name…"
            style={{
              width: '100%', padding: '12px 14px',
              background: '#FBF8F2', border: '1px solid rgba(26,26,26,0.12)', borderRadius: 12,
              fontFamily: "'Inter', sans-serif", fontSize: 15, color: '#1A1A1A',
              outline: 'none',
            }}
          />
        </div>

        <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {CATEGORIES.map(c => (
            <Chip key={c} size="sm" active={category === c} onClick={() => setCategory(c)}>{c}</Chip>
          ))}
        </div>

        <button
          onClick={save}
          disabled={saving || !name.trim()}
          style={{
            width: '100%', marginTop: 20, padding: '14px',
            background: '#1A1A1A', color: '#F5F1EA',
            border: 'none', borderRadius: 12,
            fontFamily: "'Fraunces', serif", fontSize: 16, fontStyle: 'italic',
            opacity: (saving || !name.trim()) ? 0.5 : 1,
          }}
        >
          {saving ? 'Adding…' : 'Add item →'}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `components/closet/WardrobeItemCard.tsx`**

```tsx
// components/closet/WardrobeItemCard.tsx
import { WardrobeItemWithWears } from '@/lib/types';

export function WardrobeItemCard({ item }: { item: WardrobeItemWithWears }) {
  const isUnderused = item.wearCount < 5;
  return (
    <div style={{ borderRadius: 14, overflow: 'hidden', background: '#FBF8F2', border: '1px solid rgba(26,26,26,0.08)' }}>
      <div style={{ aspectRatio: '4/5', background: '#EDE7DC', position: 'relative' }}>
        {item.photoPath
          ? <img src={item.photoPath} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'JetBrains Mono', monospace", fontSize: 9, letterSpacing: 1.5, color: 'rgba(26,26,26,0.3)', textTransform: 'uppercase' }}>{item.category}</div>
        }
      </div>
      <div style={{ padding: '8px 10px 10px' }}>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 500, color: '#1A1A1A', lineHeight: 1.2 }}>{item.name}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 8, color: 'rgba(26,26,26,0.4)', letterSpacing: 1, textTransform: 'uppercase' }}>{item.category}</div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 8, color: isUnderused ? '#C8654A' : 'rgba(26,26,26,0.4)', letterSpacing: 1 }}>×{item.wearCount}</div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create `components/closet/WardrobeGrid.tsx`**

```tsx
// components/closet/WardrobeGrid.tsx
'use client';
import { useState, useEffect, useCallback } from 'react';
import { WardrobeItemWithWears } from '@/lib/types';
import { Chip } from '@/components/ui/Chip';
import { WardrobeItemCard } from './WardrobeItemCard';
import { AddItemSheet } from './AddItemSheet';

const CATS = ['all', 'Top', 'Bottom', 'Shoes', 'Outer', 'Accessory'];

export function WardrobeGrid() {
  const [items, setItems] = useState<WardrobeItemWithWears[]>([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const load = useCallback(() => {
    fetch('/api/wardrobe').then(r => r.json()).then(setItems);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = items.filter(i => {
    const matchCat = filter === 'all' || i.category === filter;
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const unworn30 = items.filter(i => {
    if (!i.lastWorn) return i.wearCount === 0;
    return new Date(i.lastWorn) < new Date(Date.now() - 30 * 86400000);
  }).length;

  return (
    <div style={{ background: '#F5F1EA', minHeight: '100dvh', paddingBottom: 120 }}>
      <div style={{ padding: '60px 24px 16px' }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: 1.5, color: 'rgba(26,26,26,0.6)', textTransform: 'uppercase', marginBottom: 6 }}>
          {items.length} items
        </div>
        <h1 style={{ fontFamily: "'Fraunces', serif", fontWeight: 300, fontSize: 38, lineHeight: 1, margin: 0, letterSpacing: -1 }}>
          The <em style={{ fontStyle: 'italic', color: '#5A6B4A' }}>closet.</em>
        </h1>
        <div style={{
          marginTop: 18, padding: '10px 14px',
          background: '#FBF8F2', borderRadius: 12,
          display: 'flex', alignItems: 'center', gap: 10,
          border: '1px solid rgba(26,26,26,0.08)',
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(26,26,26,0.4)" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={`Search ${items.length} items…`}
            style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontFamily: "'Inter', sans-serif", fontSize: 13, color: '#1A1A1A' }}
          />
        </div>
      </div>

      <div style={{ padding: '0 24px', display: 'flex', gap: 6, overflowX: 'auto' }}>
        {CATS.map(c => <Chip key={c} size="sm" active={filter === c} onClick={() => setFilter(c)}>{c}</Chip>)}
      </div>

      <div style={{ padding: '20px 24px 12px', display: 'flex', gap: 8 }}>
        {[
          { v: String(items.length), l: 'items' },
          { v: String(filtered.length), l: 'showing' },
          { v: String(unworn30), l: 'unworn 30d', accent: true },
        ].map((s, i) => (
          <div key={i} style={{
            flex: 1, padding: '10px 12px',
            background: s.accent ? '#C8654A' : '#FBF8F2',
            color: s.accent ? '#F5F1EA' : '#1A1A1A',
            borderRadius: 12,
            border: s.accent ? 'none' : '1px solid rgba(26,26,26,0.08)',
          }}>
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 400, lineHeight: 1 }}>{s.v}</div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 8, letterSpacing: 1, textTransform: 'uppercase', marginTop: 4, opacity: 0.7 }}>{s.l}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: '4px 24px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
        {filtered.map(item => <WardrobeItemCard key={item.id} item={item} />)}
      </div>

      <button
        onClick={() => setShowAdd(true)}
        style={{
          position: 'fixed', bottom: 96, right: 20, zIndex: 30,
          width: 56, height: 56, borderRadius: '50%',
          background: '#1A1A1A', color: '#F5F1EA',
          border: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 24px rgba(26,26,26,0.25)',
        }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
      </button>

      {showAdd && <AddItemSheet onClose={() => setShowAdd(false)} onAdded={load} />}
    </div>
  );
}
```

- [ ] **Step 4: Create `app/closet/page.tsx`**

```tsx
// app/closet/page.tsx
import { WardrobeGrid } from '@/components/closet/WardrobeGrid';
export default function ClosetPage() { return <WardrobeGrid />; }
```

- [ ] **Step 5: Test**

Open /closet. Tap the + FAB, add an item with a name, category, and optional photo. Item should appear in the grid with wear count 0.

- [ ] **Step 6: Commit**

```bash
git add app/closet/ components/closet/
git commit -m "feat: closet screen with wardrobe CRUD"
```

---

## Task 11: Diary Screen

**Files:**
- Create: `app/diary/page.tsx`, `components/diary/CalendarGrid.tsx`, `components/diary/OutfitFeedRow.tsx`

- [ ] **Step 1: Create `components/diary/OutfitFeedRow.tsx`**

```tsx
// components/diary/OutfitFeedRow.tsx
import { OutfitWithItems } from '@/lib/types';

const VIBE_COLORS: Record<string, string> = {
  casual: '#D4C8B5',
  dressy: '#C8654A',
  experimental: '#5A6B4A',
  gym: '#D4B574',
  lazy: '#D4A89C',
};

export function OutfitFeedRow({ outfit }: { outfit: OutfitWithItems }) {
  const date = new Date(outfit.date);
  const dayNum = date.getDate();
  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();

  return (
    <div style={{
      display: 'flex', gap: 12, alignItems: 'stretch',
      background: '#FBF8F2', borderRadius: 14, padding: 10,
      border: '1px solid rgba(26,26,26,0.08)',
    }}>
      <div style={{ width: 80, aspectRatio: '4/5', borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: '#EDE7DC' }}>
        {outfit.photoPath && <img src={outfit.photoPath} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '2px 0' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontFamily: "'Fraunces', serif", fontSize: 20, fontWeight: 400, color: '#1A1A1A', lineHeight: 1 }}>{dayNum}</span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(26,26,26,0.4)', letterSpacing: 1 }}>{dayName}</span>
          </div>
          <div style={{ fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontSize: 14, color: '#C8654A', marginTop: 2 }}>{outfit.vibe}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(26,26,26,0.6)', letterSpacing: 0.5 }}>{outfit.items.length} items</div>
          <div style={{ display: 'flex', gap: 2 }}>
            {[1,2,3,4,5].map(n => (
              <div key={n} style={{ width: 5, height: 5, borderRadius: '50%', background: n <= outfit.confidence ? '#5A6B4A' : 'rgba(26,26,26,0.12)' }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `components/diary/CalendarGrid.tsx`**

```tsx
// components/diary/CalendarGrid.tsx
'use client';
import { OutfitWithItems } from '@/lib/types';

const VIBE_COLORS: Record<string, string> = {
  casual: '#D4C8B5',
  dressy: '#C8654A',
  experimental: '#5A6B4A',
  gym: '#D4B574',
  lazy: '#D4A89C',
};

interface CalendarGridProps {
  year: number;
  month: number; // 0-indexed
  outfits: OutfitWithItems[];
}

export function CalendarGrid({ year, month, outfits }: CalendarGridProps) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const outfitByDay: Record<number, OutfitWithItems> = {};
  for (const o of outfits) {
    const d = new Date(o.date);
    if (d.getFullYear() === year && d.getMonth() === month) {
      outfitByDay[d.getDate()] = o;
    }
  }

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div style={{ padding: '0 24px 24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
        {['S','M','T','W','T','F','S'].map((d, i) => (
          <div key={i} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(26,26,26,0.4)', textAlign: 'center', letterSpacing: 1 }}>{d}</div>
        ))}
        {cells.map((day, i) => {
          if (!day) return <div key={`e-${i}`} />;
          const outfit = outfitByDay[day];
          const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
          return (
            <div key={day} style={{
              aspectRatio: '1', borderRadius: 6,
              background: outfit ? VIBE_COLORS[outfit.vibe] ?? '#D4C8B5' : 'transparent',
              border: isToday ? '2px solid #1A1A1A' : outfit ? 'none' : '1px dashed rgba(26,26,26,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'JetBrains Mono', monospace", fontSize: 9,
              color: outfit ? '#F5F1EA' : 'rgba(26,26,26,0.4)',
            }}>
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create `app/diary/page.tsx`**

```tsx
// app/diary/page.tsx
'use client';
import { useState, useEffect } from 'react';
import { OutfitWithItems } from '@/lib/types';
import { CalendarGrid } from '@/components/diary/CalendarGrid';
import { OutfitFeedRow } from '@/components/diary/OutfitFeedRow';

export default function DiaryPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [outfits, setOutfits] = useState<OutfitWithItems[]>([]);

  useEffect(() => {
    const m = `${year}-${String(month + 1).padStart(2, '0')}`;
    fetch(`/api/outfits?month=${m}`).then(r => r.json()).then(setOutfits);
  }, [year, month]);

  const monthName = new Date(year, month).toLocaleDateString('en-US', { month: 'long' });

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
  }
  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
  }

  return (
    <div style={{ background: '#F5F1EA', minHeight: '100dvh', paddingBottom: 120 }}>
      <div style={{ padding: '60px 24px 16px' }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: 1.5, color: 'rgba(26,26,26,0.6)', textTransform: 'uppercase', marginBottom: 6 }}>
          {monthName} {year} · {outfits.length} entries
        </div>
        <h1 style={{ fontFamily: "'Fraunces', serif", fontWeight: 300, fontSize: 38, lineHeight: 1, margin: 0, letterSpacing: -1 }}>
          The <em style={{ fontStyle: 'italic', color: '#C8654A' }}>diary.</em>
        </h1>
      </div>

      <div style={{ padding: '8px 24px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={prevMonth} style={{ background: 'transparent', border: 'none', color: 'rgba(26,26,26,0.4)', fontFamily: "'Inter', sans-serif", fontSize: 13, padding: 4 }}>← prev</button>
        <span style={{ fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontSize: 16 }}>{monthName}</span>
        <button onClick={nextMonth} style={{ background: 'transparent', border: 'none', color: 'rgba(26,26,26,0.4)', fontFamily: "'Inter', sans-serif", fontSize: 13, padding: 4 }}>next →</button>
      </div>

      <CalendarGrid year={year} month={month} outfits={outfits} />

      <div style={{ padding: '0 24px' }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(26,26,26,0.4)', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}>── Recent</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {outfits.length === 0 && (
            <div style={{ fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontSize: 16, color: 'rgba(26,26,26,0.4)', textAlign: 'center', padding: '40px 0' }}>
              No outfits logged yet.
            </div>
          )}
          {outfits.map(o => <OutfitFeedRow key={o.id} outfit={o} />)}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Test**

Log an outfit on /log. Navigate to /diary — outfit should appear in the feed and the calendar should show a colored dot for today.

- [ ] **Step 5: Commit**

```bash
git add app/diary/ components/diary/
git commit -m "feat: diary screen with real outfit history"
```

---

## Task 12: Wrapped Screen

**Files:**
- Create: `app/wrapped/page.tsx`, `components/wrapped/WrappedStories.tsx`, all 7 slide files

- [ ] **Step 1: Create `components/wrapped/slides/CoverSlide.tsx`**

```tsx
// components/wrapped/slides/CoverSlide.tsx
import { WrappedStats } from '@/lib/types';
const T = '#C8654A';
export function CoverSlide({ stats }: { stats: WrappedStats }) {
  const start = new Date(stats.week.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const end = new Date(stats.week.end).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return (
    <div style={{ textAlign: 'center', color: '#F5F1EA' }}>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: 2, opacity: 0.7, marginBottom: 16 }}>
        WEEK {stats.week.number} · {start.toUpperCase()}–{end.toUpperCase()}
      </div>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 84, lineHeight: 0.85, fontWeight: 300, letterSpacing: -3 }}>
        Your<br /><em style={{ fontStyle: 'italic', color: T }}>week,</em><br />in <em style={{ fontStyle: 'italic' }}>fits.</em>
      </div>
      <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, opacity: 0.7, marginTop: 24, lineHeight: 1.5 }}>
        7 days · {stats.outfitsLogged} outfit{stats.outfitsLogged !== 1 ? 's' : ''}<br />let's look back
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `components/wrapped/slides/LoggedSlide.tsx`**

```tsx
// components/wrapped/slides/LoggedSlide.tsx
import { WrappedStats } from '@/lib/types';
const T = '#C8654A';
export function LoggedSlide({ stats }: { stats: WrappedStats }) {
  const diff = stats.outfitsLogged - stats.outfitsLastWeek;
  return (
    <div style={{ color: '#F5F1EA', textAlign: 'center' }}>
      <div style={{ fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontSize: 16, opacity: 0.7, marginBottom: 8 }}>You logged</div>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 180, lineHeight: 0.85, fontWeight: 300, letterSpacing: -8, color: T }}>
        {stats.outfitsLogged}
      </div>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 28, fontStyle: 'italic', marginTop: 8, fontWeight: 300 }}>outfits this week</div>
      <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, opacity: 0.6, marginTop: 24, letterSpacing: 0.3, lineHeight: 1.5 }}>
        {diff > 0 ? <span>That's <span style={{ color: T }}>+{diff} from last week.</span></span> : diff < 0 ? <span>That's <span style={{ color: T }}>{diff} from last week.</span></span> : <span>Same as last week.</span>}
        {stats.outfitsLogged === 0 && <><br />No outfits this week — go log one now.</>}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create `components/wrapped/slides/MostWornSlide.tsx`**

```tsx
// components/wrapped/slides/MostWornSlide.tsx
import { WrappedStats } from '@/lib/types';
const T = '#C8654A';
export function MostWornSlide({ stats }: { stats: WrappedStats }) {
  if (!stats.mostWorn) return (
    <div style={{ color: '#F5F1EA', textAlign: 'center' }}>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 28, fontWeight: 300, fontStyle: 'italic' }}>No repeat wears this week.</div>
    </div>
  );
  const { item, daysWorn } = stats.mostWorn;
  const pct = Math.round((daysWorn / 7) * 100);
  return (
    <div style={{ color: '#F5F1EA' }}>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, opacity: 0.6, letterSpacing: 2, marginBottom: 12 }}>MOST WORN</div>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 34, fontWeight: 300, lineHeight: 1, letterSpacing: -1, marginBottom: 18 }}>
        Your <em style={{ fontStyle: 'italic', color: T }}>{item.name.toLowerCase()}</em> ran the week.
      </div>
      {item.photoPath
        ? <div style={{ aspectRatio: '4/5', borderRadius: 18, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.15)' }}><img src={item.photoPath} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
        : <div style={{ aspectRatio: '4/5', borderRadius: 18, background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'JetBrains Mono', monospace", fontSize: 11, opacity: 0.4, letterSpacing: 1 }}>{item.category.toUpperCase()}</div>
      }
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: 1, opacity: 0.7 }}>
        <span>WORN {daysWorn} / 7 DAYS</span><span>{pct}% OF FITS</span>
      </div>
      <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, opacity: 0.5, marginTop: 8, fontStyle: 'italic' }}>iconic. unhinged. proud of you.</div>
    </div>
  );
}
```

- [ ] **Step 4: Create `components/wrapped/slides/VibeSlide.tsx`**

```tsx
// components/wrapped/slides/VibeSlide.tsx
import { WrappedStats } from '@/lib/types';
const T = '#C8654A';
const VIBE_COLORS: Record<string, string> = { casual: '#F5F1EA', dressy: T, experimental: '#5A6B4A', gym: '#D4B574', lazy: '#D4A89C' };
export function VibeSlide({ stats }: { stats: WrappedStats }) {
  const top = stats.vibeBreakdown[0];
  return (
    <div style={{ color: '#F5F1EA', width: '100%' }}>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, opacity: 0.6, letterSpacing: 2, marginBottom: 12 }}>VIBE BREAKDOWN</div>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 32, fontWeight: 300, lineHeight: 1, letterSpacing: -1, marginBottom: 24 }}>
        You were <em style={{ fontStyle: 'italic', color: T }}>mostly</em> {top?.vibe ?? 'varied'}.
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {stats.vibeBreakdown.map((v, i) => (
          <div key={i}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontFamily: "'Fraunces', serif", fontSize: 16, fontStyle: 'italic' }}>{v.vibe}</span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, opacity: 0.7 }}>{v.pct}%</span>
            </div>
            <div style={{ height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ width: `${v.pct}%`, height: '100%', background: VIBE_COLORS[v.vibe] ?? '#F5F1EA', transition: 'width 0.6s ease' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Create `components/wrapped/slides/ComboSlide.tsx`**

```tsx
// components/wrapped/slides/ComboSlide.tsx
import { WrappedStats } from '@/lib/types';
const T = '#C8654A';
export function ComboSlide({ stats }: { stats: WrappedStats }) {
  if (!stats.topCombo) return (
    <div style={{ color: '#F5F1EA', textAlign: 'center' }}>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 28, fontWeight: 300, fontStyle: 'italic' }}>No repeated combo this week.</div>
    </div>
  );
  return (
    <div style={{ color: '#F5F1EA', width: '100%' }}>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, opacity: 0.6, letterSpacing: 2, marginBottom: 12 }}>YOUR GO-TO</div>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 32, fontWeight: 300, lineHeight: 1, letterSpacing: -1, marginBottom: 20 }}>
        The combo you couldn't <em style={{ fontStyle: 'italic', color: T }}>quit.</em>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {stats.topCombo.items.slice(0, 3).map((it, i) => (
          <div key={i} style={{ flex: 1 }}>
            <div style={{ aspectRatio: '3/4', borderRadius: 10, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.06)' }}>
              {it.photoPath && <img src={it.photoPath} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
            </div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, marginTop: 6, textAlign: 'center', opacity: 0.7 }}>{it.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Create `components/wrapped/slides/UnderusedSlide.tsx`**

```tsx
// components/wrapped/slides/UnderusedSlide.tsx
import { WrappedStats } from '@/lib/types';
const T = '#C8654A';
export function UnderusedSlide({ stats }: { stats: WrappedStats }) {
  return (
    <div style={{ color: '#F5F1EA', width: '100%' }}>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, opacity: 0.6, letterSpacing: 2, marginBottom: 12 }}>UNDERUSED</div>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 30, fontWeight: 300, lineHeight: 1, letterSpacing: -1, marginBottom: 20 }}>
        These are <em style={{ fontStyle: 'italic', color: T }}>sad</em> in your closet.
      </div>
      {stats.underused.length === 0 ? (
        <div style={{ fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontSize: 18, opacity: 0.6 }}>You're wearing everything — amazing.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {stats.underused.map((it, i) => {
            const lastWorn = it.lastWorn ? `last worn ${Math.round((Date.now() - new Date(it.lastWorn).getTime()) / 86400000)} days ago` : 'never worn';
            return (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 10, background: 'rgba(255,255,255,0.04)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ width: 48, height: 48, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: 'rgba(255,255,255,0.06)' }}>
                  {it.photoPath && <img src={it.photoPath} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500 }}>{it.name}</div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, opacity: 0.5, letterSpacing: 0.5, marginTop: 2 }}>{lastWorn}</div>
                </div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 500, color: T, padding: '4px 8px', border: `1px solid ${T}`, borderRadius: 100 }}>try it</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 7: Create `components/wrapped/slides/InsightSlide.tsx`**

```tsx
// components/wrapped/slides/InsightSlide.tsx
'use client';
import Link from 'next/link';
import { WrappedStats } from '@/lib/types';
const T = '#C8654A';
export function InsightSlide({ stats }: { stats: WrappedStats }) {
  return (
    <div style={{ color: '#F5F1EA', width: '100%' }}>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, opacity: 0.6, letterSpacing: 2, marginBottom: 12 }}>THE TAKEAWAY</div>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: 34, fontWeight: 300, lineHeight: 1, letterSpacing: -1.5 }}>
        {stats.colorInsight}
      </div>
      {stats.vibeBreakdown.length > 0 && (
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontStyle: 'italic', opacity: 0.7 }}>Next week, try:</div>
          <div style={{ padding: 16, background: T, borderRadius: 14 }}>
            <div style={{ fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontSize: 18, fontWeight: 400, lineHeight: 1.2 }}>
              one outfit with the vibe you skipped.
            </div>
          </div>
        </div>
      )}
      <Link href="/log" style={{
        display: 'block', width: '100%', marginTop: 24, padding: '14px',
        background: 'transparent', color: '#F5F1EA', textDecoration: 'none',
        border: '1px solid rgba(255,255,255,0.3)', borderRadius: 12,
        fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, textAlign: 'center',
      }}>
        log today's fit →
      </Link>
    </div>
  );
}
```

- [ ] **Step 8: Create `components/wrapped/WrappedStories.tsx`**

```tsx
// components/wrapped/WrappedStories.tsx
'use client';
import { useState } from 'react';
import { WrappedStats } from '@/lib/types';
import { CoverSlide } from './slides/CoverSlide';
import { LoggedSlide } from './slides/LoggedSlide';
import { MostWornSlide } from './slides/MostWornSlide';
import { VibeSlide } from './slides/VibeSlide';
import { ComboSlide } from './slides/ComboSlide';
import { UnderusedSlide } from './slides/UnderusedSlide';
import { InsightSlide } from './slides/InsightSlide';

const SLIDE_COUNT = 7;

export function WrappedStories({ stats }: { stats: WrappedStats }) {
  const [slide, setSlide] = useState(0);

  const go = (delta: number) => {
    const next = slide + delta;
    if (next >= 0 && next < SLIDE_COUNT) setSlide(next);
  };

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
    <div style={{ background: '#1A1A1A', minHeight: '100dvh', position: 'relative', paddingBottom: 110 }}>
      {/* progress bars */}
      <div style={{ position: 'absolute', top: 56, left: 16, right: 16, zIndex: 30, display: 'flex', gap: 4 }}>
        {Array.from({ length: SLIDE_COUNT }).map((_, i) => (
          <div key={i} style={{ flex: 1, height: 2, borderRadius: 1, background: i <= slide ? '#F5F1EA' : 'rgba(255,255,255,0.2)', transition: 'background 0.3s ease' }} />
        ))}
      </div>

      {/* tap zones */}
      <div onClick={() => go(-1)} style={{ position: 'absolute', top: 80, left: 0, bottom: 110, width: '30%', zIndex: 20 }} />
      <div onClick={() => go(1)} style={{ position: 'absolute', top: 80, right: 0, bottom: 110, width: '70%', zIndex: 20 }} />

      {/* content */}
      <div key={slide} style={{
        padding: '90px 28px 28px', minHeight: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'wrappedFade 0.4s ease',
      }}>
        <div style={{ width: '100%' }}>{slides[slide]}</div>
      </div>

      <style>{`
        @keyframes wrappedFade {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
```

- [ ] **Step 9: Create `app/wrapped/page.tsx`**

```tsx
// app/wrapped/page.tsx
import { computeWrappedStats } from '@/lib/wrapped-stats';
import { WrappedStories } from '@/components/wrapped/WrappedStories';

export const dynamic = 'force-dynamic';

export default async function WrappedPage() {
  const stats = await computeWrappedStats(0);
  return <WrappedStories stats={stats} />;
}
```

- [ ] **Step 10: Test**

Open /wrapped. Should show 7 tappable story slides with real data from the DB.

- [ ] **Step 11: Commit**

```bash
git add app/wrapped/ components/wrapped/
git commit -m "feat: wrapped stories with real weekly stats"
```

---

## Task 13: Access on Phone (Local Network)

- [ ] **Step 1: Find your Mac's local IP**

```bash
ipconfig getifaddr en0
# Example output: 192.168.1.42
```

- [ ] **Step 2: Start the dev server bound to all interfaces**

```bash
npm run dev -- -H 0.0.0.0
```

- [ ] **Step 3: Open on iPhone**

On your iPhone (same WiFi), open Safari and go to: `http://192.168.1.42:3000`

- [ ] **Step 4: Install as PWA**

In Safari on iPhone: tap the Share icon → "Add to Home Screen" → "Add". The app now appears as a home screen icon and runs without browser chrome.

- [ ] **Step 5: (Optional) For remote access — deploy to Vercel**

```bash
npm install -g vercel
vercel
```

Follow prompts. Note: Vercel's filesystem is ephemeral, so SQLite and uploads won't persist across deployments. For persistent remote use, switch to a hosted Postgres (PlanetScale, Neon) — out of scope for this plan.

---

## Self-Review: Spec Coverage

| Requirement | Task(s) |
|---|---|
| Log screen: photo upload | Task 3 (upload API), Task 9 (PhotoCard, LogForm) |
| Log screen: vibe chips | Task 9 (VibeSection) |
| Log screen: items from closet | Task 9 (ItemsSection + picker sheet) |
| Log screen: confidence 1–5 | Task 9 (ConfidenceSection) |
| Log screen: timer | Task 9 (LogForm elapsed timer) |
| Log screen: save → DB | Task 5 + Task 9 |
| Closet: grid with wear counts | Task 10 (WardrobeItemCard) |
| Closet: search + filter | Task 10 (WardrobeGrid) |
| Closet: stat strip (unworn 30d) | Task 10 |
| Closet: add item FAB | Task 10 (AddItemSheet) |
| Diary: calendar dots by vibe | Task 11 (CalendarGrid) |
| Diary: monthly nav | Task 11 (DiaryPage) |
| Diary: outfit feed | Task 11 (OutfitFeedRow) |
| Wrapped: 7 story slides | Task 12 (all slide components) |
| Wrapped: tap zones | Task 12 (WrappedStories) |
| Wrapped: real stats | Task 6 (wrapped-stats.ts) |
| PWA installable on iPhone | Task 8 (manifest) + Task 13 |
| Use on phone (local network) | Task 13 |
