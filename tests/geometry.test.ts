import { test } from "node:test";
import assert from "node:assert/strict";
import { cities } from "../src/data/travel";
import {
  mapCoordinates,
  validCoordinates,
  geographicGeometry,
} from "../src/features/maps/geometry";
test("all seeded city markers use valid coordinates and unknown attraction coordinates remain absent", () => {
  assert.equal(cities.length, 117);
  assert.ok(cities.every(validCoordinates));
  assert.equal(validCoordinates({ latitude: null, longitude: null }), false);
  assert.equal(validCoordinates({ latitude: NaN, longitude: 0 }), false);
  assert.equal(validCoordinates({ latitude: 91, longitude: 0 }), false);
  assert.equal(validCoordinates({ latitude: 0, longitude: -181 }), false);
});
test("route geometry preserves stop order, crosses the dateline locally, and is labeled approximate", async () => {
  const points = [
    { id: "tokyo", name: "Tokyo", latitude: 35.6762, longitude: 139.6503 },
    { id: "la", name: "Los Angeles", latitude: 34.0522, longitude: -118.2437 },
  ];
  const coordinates = mapCoordinates(points);
  assert.equal(coordinates[0][0], points[0].latitude);
  assert.equal(coordinates[1][0], points[1].latitude);
  assert.ok(Math.abs(coordinates[1][1] - coordinates[0][1]) < 180);
  const geometry = await geographicGeometry.geometry(points);
  assert.equal(geometry.source, "approximate");
  assert.deepEqual(geometry.coordinates, coordinates);
  assert.deepEqual(mapCoordinates([]), []);
});
