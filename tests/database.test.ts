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
import { templateTrip } from "../src/features/trip-builder/trip-factory";
import { calculateTrip } from "../src/features/budget/cost-engine";
import {
  saveTrip,
  getTrip,
  listTrips,
  removeTrip,
  TripAccessError,
  TripConflictError,
  InvalidTripCatalogError,
} from "../src/services/trip-repository";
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

test(
  "saved PostgreSQL trips restore ordered edits and server-calculated snapshots across connections",
  { skip: !process.env.DATABASE_URL },
  async () => {
    const db = getDb(),
      owner = crypto.randomUUID();
    await loadCatalog();
    const trip = templateTrip("spanish-sun", {
      startDate: "2026-11-01",
      name: "Persistence regression",
      travelers: 2,
    });
    trip.destinations.reverse();
    trip.destinations[0].days = 4;
    trip.destinations[0].style = "Premium";
    trip.destinations[0].attractionIds = ["valencia-2", "valencia-0"];
    const key = `${trip.destinations[0].cityId}:${trip.destinations[1].cityId}`;
    trip.transportPreferences[key] = "Bus";
    trip.costSnapshot = { ...calculateTrip(trip), total: 0, remaining: 0 };
    try {
      const saved = await saveTrip(trip, owner);
      assert.equal(saved.currency, "BRL");
      assert.ok(saved.createdAt);
      assert.equal(saved.costSnapshot?.total, calculateTrip(trip).total);
      assert.notEqual(saved.costSnapshot?.total, 0);
      await db.$disconnect();
      const restored = await getTrip(trip.id, owner);
      assert.deepEqual(restored?.destinations, trip.destinations);
      assert.equal(restored?.transportPreferences[key], "Bus");
      assert.equal(restored?.budget, trip.budget);
      assert.equal(restored?.startDate, trip.startDate);
      assert.ok(restored?.endDate);
      assert.deepEqual(restored?.costSnapshot, saved.costSnapshot);
      assert.equal((await listTrips(owner)).length, 1);
      assert.equal(await getTrip(trip.id, "another-owner"), undefined);
      await assert.rejects(saveTrip(trip, "another-owner"), TripAccessError);
      const changed = {
        ...trip,
        updatedAt: new Date(Date.now() + 1000).toISOString(),
        name: "Newer edit",
      };
      await saveTrip(changed, owner);
      await assert.rejects(saveTrip(trip, owner), TripConflictError);
      await assert.rejects(
        saveTrip(
          {
            ...changed,
            destinations: [
                  { ...changed.destinations[0], cityId: "unknown-city", attractionIds: [] },
            ],
          },
          owner,
        ),
        InvalidTripCatalogError,
      );
      assert.equal((await removeTrip(trip.id, "another-owner")).count, 0);
      assert.equal((await getTrip(trip.id, owner))?.name, "Newer edit");
    } finally {
      await removeTrip(trip.id, owner);
      await db.user.deleteMany({ where: { id: owner } });
      await db.$disconnect();
    }
  },
);
