import { test } from "node:test";
import assert from "node:assert/strict";
import { MemoryCache, cacheKey, cacheTTL } from "../src/services/cache";
import { resolveQuotes } from "../src/services/quote-cache";
import {
  flightQuoteSchema,
  ProviderUnavailableError,
} from "../src/services/provider-contracts";
import { createSeedProviders } from "../src/services/seed-providers";
import * as seed from "../src/data/seed-catalog";
const query = {
  origin: "São Paulo",
  destination: "madrid",
  departureDate: "2026-11-01",
  travelers: 1,
  currency: "BRL" as const,
  leg: "outbound" as const,
};
test("public cache expires entries, bounds memory and distinguishes provider search parameters", async () => {
  let now = 1000;
  const cache = new MemoryCache(() => now, 2);
  await cache.set("first", { price: 100 }, 100, 1000);
  now = 1101;
  assert.equal((await cache.get<{ price: number }>("first"))?.value.price, 100);
  now = 2101;
  assert.equal(await cache.get("first"), undefined);
  await cache.set("a", 1, 100);
  await cache.set("b", 2, 100);
  await cache.set("c", 3, 100);
  assert.equal(await cache.get("a"), undefined);
  const key = cacheKey("provider", "flight", query);
  for (const changes of [
    { travelers: 2 },
    { departureDate: "2026-11-02" },
    { destination: "rome" },
    { currency: "USD" },
  ])
    assert.notEqual(
      cacheKey("provider", "flight", { ...query, ...changes }),
      key,
    );
  assert.notEqual(cacheKey("other", "flight", query), key);
});
test("normalized quote resolution coalesces live requests and uses validated cached or seeded fallbacks", async () => {
  const fallback = () => createSeedProviders(seed).flights.search(query);
  const fixture = (await fallback())[0];
  let calls = 0;
  const live = async () => {
    calls++;
    await Promise.resolve();
    return [{ ...fixture, price: 1111 }];
  };
  const cache = new MemoryCache(),
    options = {
      provider: "Configured flight adapter",
      kind: "flights",
      input: query,
      ttl: cacheTTL.flights,
      schema: flightQuoteSchema.array(),
      live,
      fallback,
      cache,
    };
  const [first, concurrent] = await Promise.all([
    resolveQuotes(options),
    resolveQuotes(options),
  ]);
  assert.equal(calls, 1);
  assert.equal(first[0].provenance.source, "live");
  assert.equal(concurrent[0].price, 1111);
  assert.equal((await resolveQuotes(options))[0].provenance.source, "cached");
  assert.equal(calls, 1);
  const key = cacheKey(options.provider, options.kind, query);
  await cache.set(key, first, -1, 60000);
  const stale = await resolveQuotes({
    ...options,
    live: async () => {
      throw new ProviderUnavailableError("rate_limit");
    },
  });
  assert.equal(stale[0].provenance.source, "cached");
  assert.equal(stale[0].provenance.stale, true);
  assert.equal(stale[0].provenance.reason, "rate_limit");
  const invalid = await resolveQuotes({
    ...options,
    cache: new MemoryCache(),
    live: async () => [
      { ...fixture, price: -2, bookingUrl: "javascript:alert(1)" },
    ],
  });
  assert.equal(invalid[0].provenance.source, "estimated");
  assert.equal(invalid[0].provenance.reason, "invalid_response");
  assert.equal(invalid[0].bookingUrl, null);
});
test("unconfigured providers use honest profiles without invented hotel coordinates, booking links or API requests", async () => {
  const providers = createSeedProviders(seed);
  const hotels = await providers.hotels.search({
    cityId: "madrid",
    style: "Comfort",
    checkIn: "",
    checkOut: "",
    nights: 2,
    rooms: 1,
    travelers: 1,
    currency: "BRL",
  });
  assert.equal(hotels[0].provenance.source, "estimated");
  assert.equal(hotels[0].latitude, null);
  assert.equal(hotels[0].stars, null);
  assert.equal(hotels[0].bookingUrl, null);
  assert.equal(
    hotels[0].nightlyPrice,
    seed.cityById.madrid.rates.Comfort.accommodation,
  );
  const places = await providers.places.search({ cityId: "bangkok" });
  assert.ok(places.length >= 3);
  assert.ok(
    places.every(
      (place) =>
        place.latitude === null &&
        place.longitude === null &&
        place.provenance.source === "estimated",
    ),
  );
});
