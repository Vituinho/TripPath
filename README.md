# TripPath

Global travel discovery and planning: 117 cities, 48 countries, five regions, 354 attractions and 37 curated routes. Find destinations by total budget, daily spending, interests, origin and travel style, then customize your route with daily itineraries, budget optimization and comparison of up to three saved trips.

## Run locally

Node.js 22.12+ (Node.js 24 recommended).

```sh
npm ci
npm run db:generate
npm run data:generate
npm run dev
```

Open http://localhost:3000. No database or API key is required. Drafts and saved trips persist in browser localStorage; the UI reports storage or database sync failures. Theme preference also persists on the device.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

## Optional PostgreSQL

Copy `.env.example` to `.env`, set `DATABASE_URL` to a PostgreSQL connection string, then run:

```sh
npm run db:migrate
npm run db:seed
```

For deployment, run `npx prisma migrate deploy`, then `npm run db:seed`. The included initial migration creates the relational models. Seeding is idempotent. The database stores trips under an opaque, HttpOnly device-session cookie; this MVP has no account sign-in or cross-device authentication. Clearing that cookie loses access to those database trips. Device copies remain available. Configure HTTPS for production cookies.

## Data and estimates

- `src/data/regions.ts`, `src/data/global/*`, and `src/data/travel.ts`: authoritative Region → Country → City hierarchy, independent city rates, attraction details, origin flight profiles and curated routes. Original European IDs are preserved. Oceania is reserved in the region type; adding a supported region and seeds enables the same discovery architecture. All prices are editable, illustrative BRL estimates; currency metadata records local currency, not the denomination of seeded costs.
- `src/data/travel-core.ts`: generated compact pricing/search index for client planning. Run `npm run data:generate` after editing seeds; production builds regenerate it automatically. Rich descriptions and attraction photography stay server-side and load through `/api/catalog/cities` only for up to 12 visible/selected cities. Discovery filters, search, sorting and pagination run on the server.
- `src/features/budget/cost-engine.ts`: centralized, deterministic pricing. One room per two travelers; accommodation is charged for total days minus one night. Food, local transport, attraction tickets, intercity travel and flights scale by travelers. Insurance is R$18 per traveler/day; miscellaneous is seeded independently per city. Free attractions can add a small local transfer cost. Discovery additionally reserves average attraction spending and regional transport; the builder uses chosen tickets and route segments instead.
- `src/features/budget/price-levels.ts`: seven typed overall cost bands. Seeded city categories reference a seven-day Budget stay from São Paulo for one traveler; user-facing categories always recompute for the selected origin, duration, travelers and style.
- `src/features/discovery/*`: engine-derived ranges with editable uncertainty margins (flight -15%/+20%, ground -10%/+15%), generated cost explanations, semantic search, and longest affordable stays capped at 30 days. Budget matches require the upper estimate to fit; overlapping ranges appear separately. No fixed advertised final prices.
- `src/services/travel-provider.ts`: replaceable flight and transport provider; routes without an explicit seed use a deterministic geographic-distance estimate.
- `src/features/itinerary/schedule.ts`: duration-aware scheduling with lunch, travel buffers, pace limits, and explicit overflow reporting. Attractions are distributed across available days.
- `src/features/optimization/optimize.ts`: actual alternative trip states, with savings calculated by the same cost engine.
- `src/services/trip-storage.ts` and `trip-repository.ts`: local-first persistence and optional validated Prisma/PostgreSQL synchronization.
- `src/lib/currency.ts`: centralized Intl formatting and approximate internal currency rates.

The map is a coordinate-based schematic. Photography uses Unsplash image URLs with neutral backgrounds while loading. Live availability, tickets, reservations, hotel inventory, maps, currency feeds and booking APIs remain future integrations. No paid API or generated price randomness is used.
