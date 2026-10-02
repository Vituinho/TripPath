import { test } from "node:test";
import assert from "node:assert/strict";
import { cities } from "../src/data/travel-core";
import { routeProjection } from "../src/features/trip-builder/map-projection";
test("all global cities fit their route viewport, including single stops and intercontinental routes", () => {
  for (const stops of [[], ...cities.map((c) => [c]), cities]) {
    const projection = routeProjection(stops);
    for (const c of stops) {
      assert.ok(
        projection.x(c.longitude) >= 55 && projection.x(c.longitude) <= 645,
      );
      assert.ok(
        projection.y(c.latitude) >= 80 && projection.y(c.latitude) <= 335,
      );
    }
  }
});
