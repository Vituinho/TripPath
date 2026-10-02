import { test } from "node:test";
import assert from "node:assert/strict";
import {
  templateTrip,
  newTrip,
} from "../src/features/trip-builder/trip-factory";
import { calculateTrip } from "../src/features/budget/cost-engine";
import { optimizeTrip } from "../src/features/optimization/optimize";
import { getTripPrices, getPlaces } from "../src/services/trip-prices";
import { createSeedProviders } from "../src/services/seed-providers";
import {
  MemoryCache,
  publicCache,
  cacheKey,
  cacheTTL,
} from "../src/services/cache";
import { currencies, estimatedExchange } from "../src/lib/currency";
import * as seed from "../src/data/seed-catalog";
test("quotes in different currencies are compared after conversion to canonical BRL", async () => {
  const key = cacheKey("Frankfurter", "exchange", {
    base: "BRL",
    quotes: [...currencies],
  });
  await publicCache.set(
    key,
    {
      ...estimatedExchange,
      rates: { ...estimatedExchange.rates, USD: 0.2 },
      source: "live",
      provider: "FX fixture",
    },
    cacheTTL.exchange,
  );
  const trip = templateTrip("spanish-sun", { startDate: "2026-11-01" }),
    seeds = createSeedProviders(seed);
  try {
    const result = await getTripPrices(
      trip,
      {
        flights: {
          id: "Mixed currency fixture",
          search: async (input) => {
            const quote = (await seeds.flights.search(input))[0];
            return [
              { ...quote, price: 100, currency: "USD" },
              { ...quote, price: 200, currency: "BRL" },
            ];
          },
        },
      },
      new MemoryCache(),
    );
    assert.equal(result.cost.breakdown.flights, 400);
    assert.ok(
      result.quotes.flights.every((price) => price.quote.currency === "BRL"),
    );
  } finally {
    await publicCache.delete(key);
  }
});
test("the same engine consumes live quotes by category and guards date, traveler and style applicability", async () => {
  const trip = templateTrip("spanish-sun", {
    name: "PRIVATE TRIP NAME",
    startDate: "2026-11-01",
    travelers: 3,
    budget: 5000,
  });
  const seeds = createSeedProviders(seed);
  let calls = 0;
  const suite = {
    flights: {
      id: "Flight test adapter",
      search: async (input: Parameters<typeof seeds.flights.search>[0]) => {
        calls++;
        return (await seeds.flights.search(input)).map((quote) => ({
          ...quote,
          price: 500,
        }));
      },
    },
    hotels: {
      id: "Hotel test adapter",
      search: async (input: Parameters<typeof seeds.hotels.search>[0]) =>
        (await seeds.hotels.search(input)).map((quote) => ({
          ...quote,
          nightlyPrice: 100,
        })),
    },
    transport: {
      id: "Transport test adapter",
      search: async (input: Parameters<typeof seeds.transport.search>[0]) =>
        (await seeds.transport.search(input)).map((quote) => ({
          ...quote,
          price: 50,
        })),
    },
  };
  const keys: string[] = [];
  class ObservedCache extends MemoryCache {
    async set<T>(key: string, value: T, ttl: number, stale?: number) {
      keys.push(key);
      await super.set(key, value, ttl, stale);
    }
  }
  const cache = new ObservedCache();
  const result = await getTripPrices(trip, suite, cache);
  assert.equal(result.cost.breakdown.flights, 3000);
  assert.equal(
    result.cost.breakdown.accommodation,
    result.cost.nights * 2 * 100,
  );
  assert.equal(result.cost.breakdown.intercityTransport, 300);
  assert.ok(
    result.cost.sourceInfo?.flights.every((source) => source.source === "live"),
  );
  assert.ok(
    result.cost.sourceInfo?.food.every(
      (source) => source.source === "estimated",
    ),
  );
  assert.equal(
    result.cost.total,
    calculateTrip(trip, undefined, { quotes: result.quotes }).total,
  );
  assert.ok(
    keys.every(
      (key) =>
        !key.includes(trip.id) &&
        !key.includes(trip.name) &&
        !key.includes('"budget"'),
    ),
  );
  const cached = await getTripPrices(
    { ...trip, id: crypto.randomUUID(), budget: 10000 },
    suite,
    cache,
  );
  assert.equal(calls, 2);
  assert.equal(cached.cost.total, result.cost.total);
  assert.ok(
    cached.cost.sourceInfo?.flights.every(
      (source) => source.source === "cached",
    ),
  );
  const changed = { ...trip, travelers: 4 };
  assert.equal(
    calculateTrip(changed, undefined, { quotes: result.quotes }).total,
    calculateTrip(changed).total,
  );
  const calculate = (candidate: typeof trip) =>
    calculateTrip(candidate, undefined, { quotes: result.quotes });
  for (const suggestion of optimizeTrip(trip, calculate))
    assert.equal(
      suggestion.savings,
      calculate(trip).total - calculate(suggestion.trip).total,
    );
});
test("unconfigured and unavailable providers preserve catalog costs, while places retain explicit provenance", async () => {
  const trip = templateTrip("spanish-sun");
  const result = await getTripPrices(trip, {}, new MemoryCache());
  assert.equal(result.cost.total, calculateTrip(trip).total);
  assert.ok(
    result.cost.sourceInfo?.flights.every(
      (source) => source.source === "estimated",
    ),
  );
  const places = await getPlaces("bangkok", {}, new MemoryCache());
  assert.ok(
    places.every(
      (place) =>
        place.latitude === null && place.provenance.source === "estimated",
    ),
  );
  const empty = await getTripPrices(newTrip(), {}, new MemoryCache());
  assert.equal(empty.cost.total, 0);
  assert.deepEqual(empty.quotes, { flights: [], hotels: [], transport: [] });
});
