# GTimes — Esports · Releases · Reviews

A minimalist, **Dark Broadsheet** editorial web application for gaming and esports coverage—inspired by *The New York Times* and *The Athletic*. Built with React, TypeScript, Tailwind CSS, and a Vercel Serverless RSS aggregator for automatic, source-verified updates.

---

## Features

- **Dark Broadsheet & Paper Mode Toggle** — Matte charcoal editorial layout (`#111112`) with crisp `1px` hairline dividers and instant toggle to classic warm newsprint Paper Mode (`#F9F8F4`).
- **Automatic News Aggregation (`api/news.ts`)** — Zero-CORS Vercel Serverless Function that fetches live gaming & esports RSS feeds (international + Indonesian sources), filters out non-gaming noise, deduplicates articles, classifies categories strictly, and caches responses on the edge for 15 minutes (`s-maxage=900, stale-while-revalidate=3600`).
- **Bilingual UI (`EN | ID`)** — Instant language switch persisted in `localStorage`, translating interface copy while prioritizing English or Indonesian news feeds.
- **Official Live Trackers Bar** — Direct links to verified external trackers (*VLR.gg*, *HLTV*, *Liquipedia*, *MPL ID*, *SteamDB*) with zero fabricated scores or placeholder shields.
- **Release Radar** — Upcoming & recent game releases with platform filters (`All`, `PC`, `PS5`, `Switch`, `Mobile`), calculated countdown badges, and optional live sync via the **RAWG API**.
- **Distraction-Free Article Reader** — Centered single-column reading view with a scroll-synced progress bar, source attribution, and direct `Read Full Story` link to the original publication.
- **Instant Search (`⌘K`) & Reading List** — Multi-field search overlay and persistent bookmarks stored in `localStorage`.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Typography:** `Newsreader` (editorial serif), `Inter` (UI/body), `JetBrains Mono` (metadata & badges)
- **Serverless Feed:** Vercel Serverless Functions (`/api/news.ts`)
- **Optional External Data:** [RAWG API](https://rawg.io/apidocs) for Release Radar metadata

---

## Data Architecture (Graceful Fallback Waterfall)

1. **Primary (`api`):** Calls `/api/news?lang=en|id` (active automatically when deployed on Vercel).
2. **Secondary (`rss`):** Falls back to client-side RSS-to-JSON feeds when running purely as a static preview.
3. **Offline Safe (`fallback`):** Displays curated reference metadata so the UI never breaks or renders blank.

---

## Run Locally

```bash
npm install
cp .env.example .env.local
# Optional: add your free RAWG API key inside .env.local
npm run dev
```

Build check:

```bash
npm run build
```

---

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. *(Optional)* Add `VITE_RAWG_API_KEY` under **Project Settings → Environment Variables**.
4. Click **Deploy** — `/api/news` automatically goes live with 15-minute edge caching, no extra configuration required.

---

## Author

Designed & developed by **Oktaf Rubiansyah** · Jakarta, Indonesia
