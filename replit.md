# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Massage Services For You — Directory Site

**Location**: `artifacts/massage-directory/`
**Live at**: preview path `/massage-directory`
**Target domain**: thaimassageforu.com (GitHub Pages)

### Architecture
- React + Vite SPA with **hash routing** (`useHashLocation` from `wouter/use-hash-location`)
- Static build to `dist/public/` — 100% GitHub Pages compatible
- Data layer: JSON files in `public/data/` (listings.json: 178 records, categories.json, suburbs.json)
- No SSR, no API — fully static

### Key Pages
- Home, Melbourne, Sydney, Services, Directory, Featured, About, Contact, FAQ, Advertise, Submit, Affiliate, Privacy
- 8 suburb pages: `/melbourne/[slug]`, `/sydney/[slug]`
- 10 editorial articles: `/articles/[slug]`

### Image Strategy
- Category images: `public/images/category-*.png` (7 categories)
- Suburb images: `public/images/suburb-*.png` (8 suburbs)
- Hero images: `public/images/hero-*.png`
- All listings mapped to category-based images (smart fallback in ListingCard)
- Featured listings each have distinct images (no duplicates)

### Monetization
- Google AdSense: placeholder slots in home + directory pages
- Featured listings: paid placement (marked with badge)
- Affiliate links: booking platform commissions via Book Now buttons
- ads.txt: in public/ for AdSense verification

### Content Rules
- NEVER "Thai massage" in headings (body copy is fine)
- Calm, professional, understated editorial tone
- No generic/templated language — all suburb content is unique
- Internal links should use correct article slugs (see article.tsx ARTICLES object)

### Build & Deploy
- `pnpm --filter @workspace/massage-directory run build` → outputs to `dist/public/`
- For GitHub Pages: push `dist/public/` contents to `gh-pages` branch
- Set `BASE_PATH=/` env var if deploying to root domain
