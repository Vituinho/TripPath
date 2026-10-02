import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseDiscovery,
  queryCatalog,
} from "../src/features/discovery/catalog-query";
import {
  estimateCity,
  longestStay,
  defaultPreferences,
} from "../src/features/discovery/estimates";
test("discovery searches countries, cities, regions and semantic interests with bounded pages", () => {
  assert.ok(
    queryCatalog(parseDiscovery({ q: "Bangkok" })).rows.every(
      (r) => r.city.id === "bangkok",
    ),
  );
  assert.ok(
    queryCatalog(parseDiscovery({ q: "Asia" })).all.every(
      (r) => r.city.regionId === "asia",
    ),
  );
  assert.ok(queryCatalog(parseDiscovery({ q: "Cheap Europe" })).total > 0);
  assert.ok(
    queryCatalog(parseDiscovery({ q: "Beach" })).all.every((r) =>
      r.city.tags.includes("beaches"),
    ),
  );
  assert.ok(
    queryCatalog(parseDiscovery({ q: "Vietnam food route" })).routes.some(
      (r) => r.id === "vietnam-food",
    ),
  );
  const result = queryCatalog(parseDiscovery({ sort: "total-asc" }));
  assert.equal(result.rows.length, 12);
  assert.ok(
    result.all.every(
      (r, i, rows) => i === 0 || r.cost.total >= rows[i - 1].cost.total,
    ),
  );
  assert.equal(
    queryCatalog(parseDiscovery({ page: "9999" })).page,
    result.pages,
  );
});
test("budget ranges and longest stay derive from the engine for the selected preferences", () => {
  const p = { ...defaultPreferences, budget: 5000 },
    one = estimateCity("buenos-aires", p),
    two = estimateCity("buenos-aires", { ...p, travelers: 2 });
  assert.ok(one.low < one.cost.total && one.high > one.cost.total);
  assert.ok(two.high > one.high);
  const days = longestStay("buenos-aires", p);
  assert.ok(days > 0 && days <= 30);
  assert.ok(estimateCity("buenos-aires", { ...p, days }).high <= p.budget);
  if (days < 30)
    assert.ok(
      estimateCity("buenos-aires", { ...p, days: days + 1 }).high > p.budget,
    );
  assert.equal(longestStay("tokyo", { ...p, budget: 100 }), 0);
  const affordable = queryCatalog(
    parseDiscovery({
      budget: "5000",
      days: "8",
      affordable: "1",
      international: "1",
    }),
  );
  assert.ok(affordable.total > 0);
  assert.ok(
    affordable.all.every(
      (r) => r.high <= 5000 && r.city.countryId !== "brazil",
    ),
  );
  const longest = queryCatalog(
    parseDiscovery({ budget: "5000", sort: "longest-stay", affordable: "1" }),
  );
  assert.ok(
    longest.all.every((r) => r.high <= 5000 && r.cost.days === r.longestDays),
  );
  const fromLisbon = queryCatalog(
    parseDiscovery({ origin: "Lisbon", international: "1" }),
  );
  assert.ok(fromLisbon.all.every((r) => r.city.countryId !== "portugal"));
});
