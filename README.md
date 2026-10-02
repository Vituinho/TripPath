# TripPath

Europe trip planning with live budget recalculation, curated routes, city customization, attractions, daily itineraries, budget optimization, and comparison of up to three trips.

## Run locally

Node.js 22.12+ (Node.js 24 recommended).

```sh
npm ci
npm run db:generate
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

- `src/data/travel.ts`: ten European countries, 23 cities, 72 attractions, curated route templates, origin flights, daily rates and seeded transport options. All prices are illustrative BRL estimates.
- `src/features/budget/cost-engine.ts`: centralized, deterministic pricing. One room per two travelers; accommodation is charged for total days minus one night. Food, local transport, attraction tickets, intercity travel and flights scale by travelers. Insurance is R$18 and miscellaneous is R$30 per traveler/day. Free attractions can add a small local transfer cost.
- `src/services/travel-provider.ts`: replaceable flight and transport provider; routes without an explicit seed use a deterministic geographic-distance estimate.
- `src/features/itinerary/schedule.ts`: duration-aware scheduling with lunch, travel buffers, pace limits, and explicit overflow reporting. Attractions are distributed across available days.
- `src/features/optimization/optimize.ts`: actual alternative trip states, with savings calculated by the same cost engine.
- `src/services/trip-storage.ts` and `trip-repository.ts`: local-first persistence and optional validated Prisma/PostgreSQL synchronization.
- `src/lib/currency.ts`: centralized Intl formatting and approximate internal currency rates.

The map is a coordinate-based schematic. Photography uses Unsplash image URLs with neutral backgrounds while loading. Live availability, tickets, reservations, hotel inventory, maps, currency feeds and booking APIs remain future integrations. No paid API or generated price randomness is used.
