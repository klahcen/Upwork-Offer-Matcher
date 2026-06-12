# Upwork Offer Matcher

A personal web app that imports Upwork job offers via **Apify**, compares them to your freelancer profile using **Anthropic Claude**, and lists the best matching offers in a dashboard.

> **No Upwork OAuth. No auto-apply. No username/password.** Import offers, analyze them, rank them, and decide where to apply manually.

## Features

- Freelancer profile management (skills, rates, targeting, filters)
- Apify-powered offer import by keywords
- Claude structured analysis (score, decision, reasons, red flags, proposal angle)
- Rule-based + AI combined scoring
- Dashboard with ranked best matches
- Offer detail with proposal draft (manual review required)

## Prerequisites

- Node.js 20 LTS
- npm
- [Apify API token](https://console.apify.com/account/integrations)
- [Anthropic API key](https://console.anthropic.com/)

## Install

```bash
npm install
cp .env.example .env
# Add APIFY_TOKEN and ANTHROPIC_API_KEY to .env

npm rebuild better-sqlite3   # if Node version mismatch
npm run db:migrate
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

Only two secrets are required (server-side only):

```env
APIFY_TOKEN=
ANTHROPIC_API_KEY=
```

Never use `NEXT_PUBLIC_` for these. All Apify and Anthropic calls run on the server.

SQLite database path defaults to `file:./dev.db` via `prisma.config.ts`.

## Usage

1. **Profile** (`/profile`) — save your skills, rates, keywords, and preferences
2. **Settings** (`/settings`) — enter keywords, set max offers, click **Import & Rank**
3. **Dashboard** (`/dashboard`) — view top-ranked matches
4. **Offers** (`/offers`) — browse all relevant offers with filters
5. **Offer detail** (`/offers/[id]`) — full analysis, proposal draft, status tracking

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:seed` | Seed profile + 15 sample offers |
| `npm run db:reset` | Reset DB and re-seed |

## Key Files

| File | Purpose |
|------|---------|
| `lib/apify.ts` | Apify actor run + dataset retrieval |
| `lib/anthropic.ts` | Claude `analyzeOfferMatch()` |
| `lib/normalize-offer.ts` | Raw Apify → Offer model |
| `lib/scoring.ts` | Rule-based scoring |
| `lib/prompts.ts` | Claude prompt templates |
| `lib/env.ts` | Server env validation |

## Disclaimer

- Assists decision-making only — does not guarantee job success
- Does not connect to your Upwork account
- Does not auto-apply or submit proposals
- Manual review required before applying on Upwork
