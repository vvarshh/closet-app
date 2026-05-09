# Closet — an outfit diary

Log a fit in under thirty seconds. Watch your week wrap itself into a story you'd actually screenshot.

Built with Expo + SQLite. Everything lives on your device — no account, no server, no cloud.

---

## What it does

| Screen | Description |
|---|---|
| **Log** | Photo + vibe + wardrobe items + confidence rating. Streak badge and 30-second timer keep it honest. |
| **Closet** | Visual wardrobe grid with wear counts. Search, filter by category, add new items with a photo. |
| **Diary** | Monthly calendar where each day is a colored dot (colored by vibe). Outfit feed below. |
| **Wrapped** | 7 story slides every week — most worn item, vibe breakdown, underused pieces, and your weekly takeaway. |

---

## Running it on your phone

### What you need

- [Node.js](https://nodejs.org) (v18 or later)
- [Expo Go](https://expo.dev/go) app on your iPhone or Android

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/varsharsvp02/closet-app.git
cd closet-app

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Start the dev server
npx expo start
```

Scan the QR code that appears in your terminal with your phone's camera (iPhone) or the Expo Go app (Android). The app will open directly.

> **Note:** Your phone and computer need to be on the same Wi-Fi network.

---

## Tech stack

- **[Expo](https://expo.dev)** (SDK 54) + **Expo Router** — file-based navigation
- **[expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/)** — on-device SQLite database, no server required
- **[expo-image-picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/)** — camera and photo library access
- **[expo-file-system](https://docs.expo.dev/versions/latest/sdk/filesystem/)** — saves outfit photos to your device storage
- **TypeScript** — end to end
- **Fraunces · Inter · JetBrains Mono** — the type stack

---

## Project structure

```
closet-app/
├── app/
│   ├── _layout.tsx          # Root layout — fonts, DB init
│   └── (tabs)/
│       ├── index.tsx        # Log screen
│       ├── closet.tsx       # Closet/wardrobe screen
│       ├── diary.tsx        # Diary/calendar screen
│       └── wrapped.tsx      # Wrapped stories screen
├── components/
│   ├── ui/                  # Shared: Chip, PhotoCard
│   ├── log/                 # Streak badge, vibe picker, item picker, confidence
│   ├── closet/              # Wardrobe card, add-item sheet
│   ├── diary/               # Calendar grid, outfit feed row
│   └── wrapped/             # Story navigator + 7 slide components
├── lib/
│   ├── db.ts                # SQLite client + migration runner
│   ├── schema.ts            # Table definitions
│   ├── types.ts             # Shared TypeScript types
│   └── repositories/        # All data access (wardrobe, outfits, wrapped stats)
└── constants/
    └── theme.ts             # Palette + font names
```

All data access is isolated in `lib/repositories/` — designed so a future multi-user backend can be swapped in by replacing only that layer.

---

## Palette

| Name | Hex |
|---|---|
| Cream | `#F5F1EA` |
| Ink | `#1A1A1A` |
| Terracotta | `#C8654A` |
| Sage | `#5A6B4A` |

---

## License

MIT
