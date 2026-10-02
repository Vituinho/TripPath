# TripPath

Travel discovery and planning across 117 cities, 48 countries, five regions, 354 attractions and 37 routes. The existing planner, itineraries, budget finder, optimization and trip comparison use one cost engine.

## Local setup

Use Node.js 22.12+ (24 recommended) and a running PostgreSQL database. Copy `.env.example` to `.env.local` and set `DATABASE_URL` to your PostgreSQL connection string, then run:

```sh
npm ci
npm run db:generate
npm run db:deploy
npm run db:seed
npm run dev
```

Open http://localhost:3000. If that port is occupied, use `npm run dev -- --port 3004`. Prisma and Next.js both read `.env.local`; credentials stay out of Git and browser bundles. `db:deploy` applies the five checked-in migrations. `db:migrate` creates migrations when developing schema changes. Seeding is idempotent and preserves the catalog IDs.

This checkout also has an initialized, ignored local PostgreSQL cluster in `.local/postgres`, on `127.0.0.1:55439`, with its connection configured in the ignored `.env.local`. On Windows, start it after restarting your computer with:

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe' -D .local/postgres -l .local/pg-server.log -o '-h 127.0.0.1 -p 55439' start
```

Production requires PostgreSQL, deployed migrations and the seed. Development can show an explicitly labeled seed fallback when PostgreSQL is unavailable; it retries the catalog after 30 seconds. The client receives scoped destination/pricing data, never a bundled copy of all catalog seeds. Rich attraction details load separately.

## Persistence and prices

Trip edits autosave after one second, coalesce pending changes and retain device copies when syncing fails. PostgreSQL stores ordered destinations, days, styles, attractions, travelers, origin, dates, budget, transport choices and a server-recalculated cost snapshot. Older revisions cannot overwrite newer ones. An opaque HttpOnly device cookie scopes database access; this is anonymous device ownership, with no fabricated login. Clearing it loses access to those database trips. Account ownership and cross-device sign-in remain future work; production cookies require HTTPS.

Amounts are canonical whole BRL units. Display currencies are BRL, USD, EUR, GBP, CHF, JPY, CAD and ARS; changing currency never rewrites saved budgets. Frankfurter provides real daily exchange rates without a key. Live, cached and indicative fallback rates are labeled. Travel prices use normalized Flight, Hotel, Transport and Places interfaces with Zod validation, timeouts and seeded fallback. No external flight/hotel/transport/places adapter is configured. Bind a real server adapter in `src/services/provider-registry.ts`; do not invent credential variables or expose secrets in client code. Dates are required for live price searches.

Reference quotes update the builder in the background; saving recalculates important values server-side. Estimated/Live/Cached badges retain provenance, check/update dates and conversion details. Quotes are estimates, not reservations. Discovery still ranks engine-derived ranges with an allowance for attractions and regional transport; the builder uses selected tickets and route segments instead.

Public cache TTLs are centralized: catalog/transport 1h, flights 15m, hotels 30m, exchange 24h and places 7d. The bounded in-process `CacheStore` can be replaced by Redis; it stores anonymous searches, never private trips. Expired live quotes can be returned as visibly stale when a provider fails. Previously visited public destination scopes are also cached on the device for up to 30 days to support local planning during API outages; this does not make the app shell available for fully offline reloads.

## Maps and environment

Leaflet lazily renders interactive city/country markers, ordered trip stops and itinerary focus. OpenStreetMap tiles and attribution are the defaults. Dashed connections show geographic links, not actual road, train or flight geometry. Route geometry has a separate replaceable interface. Attraction coordinates remain nullable when unknown.

Only these environment variables are implemented:

- `DATABASE_URL`: required for persistent production data.
- `NEXT_PUBLIC_MAP_TILE_URL`: optional public tile URL template.
- `NEXT_PUBLIC_MAP_ATTRIBUTION`: optional provider-required attribution HTML.

For larger deployments, select a tile service appropriate to your usage and follow its terms; default OSM tiles follow the [OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/). No private map, exchange or travel API key is required by the current implementation.

## Checks

```sh
npm test
npm run lint
npm run typecheck
npm run build
npm start
```

The original 21 tests are retained. Additional coverage checks PostgreSQL seed idempotency, scoped queries, owned trip revisions, persisted costs, debounced saves, currency conversion, maps, normalized providers, cache isolation and failure recovery. Database tests run when `DATABASE_URL` is configured; other tests use isolated seed fixtures.
