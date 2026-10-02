import test from "node:test";
import assert from "node:assert/strict";
import {
  catalogSchema,
  cachedCatalogResult,
  readCatalogCache,
  storeCatalogCache,
} from "../src/lib/catalog-cache";
import { scopeCatalog, loadCatalog } from "../src/services/catalog-repository";
import { cacheTTL } from "../src/services/cache";
test("public catalog cache restores selected destinations, merges scopes and rejects missing route metadata", async () => {
  const { snapshot } = await loadCatalog();
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
  storeCatalogCache(storage, scopeCatalog(snapshot, ["madrid"], ""), 1000);
  storeCatalogCache(storage, scopeCatalog(snapshot, ["barcelona"], ""), 1001);
  const restored = readCatalogCache(storage, 1002)!;
  assert.deepEqual(restored.cities.map((city) => city.id).sort(), [
    "barcelona",
    "madrid",
  ]);
  assert.equal(
    cachedCatalogResult(
      restored,
      new URLSearchParams({ ids: "madrid,barcelona" }),
    )?.mode,
    "device cache",
  );
  assert.equal(
    cachedCatalogResult(restored, new URLSearchParams({ ids: "rome" })),
    undefined,
  );
  assert.equal(
    cachedCatalogResult(
      restored,
      new URLSearchParams({ template: "spanish-sun" }),
    ),
    undefined,
  );
  assert.equal(
    readCatalogCache(storage, 1002 + cacheTTL.offlineCatalog),
    undefined,
  );
  assert.ok(![...values.values()][0].includes("transportPreferences"));
  assert.ok(![...values.values()][0].includes('"budget"'));
});
test("cached catalog validation strips unrelated fields and rejects invalid coordinates and prices", async () => {
  const { snapshot } = await loadCatalog();
  const scope = scopeCatalog(snapshot, ["madrid"], "");
  const stripped = catalogSchema.parse({
    ...scope,
    privateTrip: { name: "private", budget: 999 },
  });
  assert.equal("privateTrip" in stripped, false);
  assert.equal(
    catalogSchema.safeParse({
      ...scope,
      cities: [{ ...scope.cities[0], latitude: 500 }],
    }).success,
    false,
  );
  assert.equal(
    catalogSchema.safeParse({
      ...scope,
      flightProfiles: { spain: { roundTrip: -1, minutes: 1 } },
    }).success,
    false,
  );
  assert.equal(
    readCatalogCache({ getItem: () => "invalid JSON", setItem: () => {} }),
    undefined,
  );
  assert.doesNotThrow(() =>
    storeCatalogCache(
      {
        getItem: () => null,
        setItem: () => {
          throw new Error("quota");
        },
      },
      scope,
    ),
  );
});
