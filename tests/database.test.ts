import { test } from "node:test";
import assert from "node:assert/strict";
import { config } from "dotenv";
import { getDb } from "../src/lib/db";
import { seedCatalog } from "../prisma/seed";
import {
  loadCatalog,
  scopeCatalog,
  getCityBySlug,
  getCountriesByRegion,
  getTravelRoutes,
  getBudgetDestinations,
} from "../src/services/catalog-repository";
import { parseDiscovery } from "../src/features/discovery/catalog-query";
config({ path: [".env.local", ".env"], quiet: true });
test(
  "PostgreSQL catalog seed is repeatable and serves scoped database queries",
  { skip: !process.env.DATABASE_URL },
  async () => {
    const db = getDb();
    const counts = async () =>
      Promise.all([
        db.region.count(),
        db.country.count(),
        db.city.count(),
        db.attraction.count(),
        db.travelRoute.count(),
        db.routeStop.count(),
        db.cityCostProfile.count(),
        db.catalogTransportSegment.count(),
      ]);
    await seedCatalog();
    const first = await counts();
    await seedCatalog();
    assert.deepEqual(await counts(), first);
    assert.deepEqual(first.slice(0, 5), [5, 48, 117, 354, 37]);
    assert.equal(first[6], 117 * 3);
    const data = await loadCatalog();
    assert.equal(data.mode, "database");
    const bangkok = await getCityBySlug("bangkok");
    assert.equal(bangkok?.countryId, "thailand");
    assert.ok(bangkok?.description);
    assert.ok(
      bangkok?.attractions.every((attraction) => attraction.latitude === null),
    );
    assert.ok(
      (await getCountriesByRegion("asia")).every(
        (country) => country.regionId === "asia",
      ),
    );
    assert.equal((await getTravelRoutes()).length, 37);
    const scope = scopeCatalog(data.snapshot, ["bangkok"]);
    assert.deepEqual(
      scope.cities.map((city) => city.id),
      ["bangkok"],
    );
    assert.ok(
      scope.attractions.every((attraction) => attraction.cityId === "bangkok"),
    );
    assert.equal("description" in scope.cities[0], false);
    const query = parseDiscovery({
      region: "south-america",
      budget: "8000",
      affordable: "1",
    });
    const destinations = await getBudgetDestinations(query);
    assert.ok(destinations.rows.length > 0);
    assert.ok(
      destinations.rows.every(
        (row) => row.high <= query.budget && row.city.description,
      ),
    );
    await db.$disconnect();
  },
);
