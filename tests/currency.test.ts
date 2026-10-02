import { test } from "node:test";
import assert from "node:assert/strict";
import {
  convertMoney,
  money,
  currencies,
  estimatedExchange,
} from "../src/lib/currency";
import {
  FrankfurterExchangeProvider,
  getExchangeRates,
} from "../src/services/exchange-provider";
import { MemoryCache, cacheKey } from "../src/services/cache";
test("display currency conversion preserves canonical amounts and round trips for all eight currencies", () => {
  const original = { budget: 15000, total: 11088, currency: "BRL" },
    before = structuredClone(original);
  for (const currency of currencies) {
    const converted = convertMoney(
      original.total,
      "BRL",
      currency,
      estimatedExchange.rates,
    );
    assert.ok(
      Math.abs(
        convertMoney(converted, currency, "BRL", estimatedExchange.rates) -
          original.total,
      ) < 1e-8,
    );
    assert.ok(money(original.total, currency).length > 0);
  }
  assert.deepEqual(original, before);
  assert.equal(
    convertMoney(11088, "BRL", "BRL", estimatedExchange.rates),
    11088,
  );
  assert.equal(
    convertMoney(100, "USD", "EUR", {
      ...estimatedExchange.rates,
      USD: 2,
      EUR: 3,
    }),
    150,
  );
  assert.throws(() =>
    convertMoney(100, "BRL", "EUR", { ...estimatedExchange.rates, EUR: 0 }),
  );
  assert.ok(!money(120, "JPY").includes("."));
});
test("exchange provider validates public responses and distinguishes live, cached, stale and estimated rates", async () => {
  let calls = 0;
  const rows = currencies
    .filter((currency) => currency !== "BRL")
    .map((quote) => ({
      date: "2026-10-01",
      base: "BRL",
      quote,
      rate: estimatedExchange.rates[quote],
    }));
  const provider = new FrankfurterExchangeProvider(async () => {
    calls++;
    return Response.json(rows);
  });
  const cache = new MemoryCache();
  const first = await getExchangeRates(provider, cache);
  assert.equal(first.source, "live");
  assert.equal(first.updatedAt, "2026-10-01");
  assert.equal((await getExchangeRates(provider, cache)).source, "cached");
  assert.equal(calls, 1);
  const failed = {
    id: "Frankfurter",
    rates: async () => {
      throw new Error("Rate limited");
    },
  };
  const key = cacheKey(provider.id, "exchange", {
    base: "BRL",
    quotes: [...currencies],
  });
  await cache.set(key, first, -1, 60000);
  const stale = await getExchangeRates(failed, cache);
  assert.equal(stale.source, "cached");
  assert.equal(stale.stale, true);
  assert.equal(stale.reason, "Rate limited");
  const malformed = new FrankfurterExchangeProvider(async () =>
    Response.json([{ ...rows[0], rate: -4 }]),
  );
  const fallback = await getExchangeRates(malformed, new MemoryCache());
  assert.equal(fallback.source, "estimated");
  assert.equal(fallback.updatedAt, null);
  assert.equal(fallback.rates.BRL, 1);
});
