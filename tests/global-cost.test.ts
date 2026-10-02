import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateTrip } from "../src/features/budget/cost-engine";
import { classifyPrice, priceBands } from "../src/features/budget/price-levels";
import { newTrip } from "../src/features/trip-builder/trip-factory";
const estimate = (
  cityId: string,
  origin = "São Paulo",
  days = 7,
  travelers = 1,
  style: "Budget" | "Premium" = "Budget",
) =>
  calculateTrip(
    newTrip({
      origin,
      travelers,
      destinations: [{ cityId, days, style, attractionIds: [] }],
    }),
    undefined,
    { includeEstimationAllowances: true },
  );
test("global costs distinguish daily affordability from origin flights", () => {
  const asia = estimate("bangkok"),
    local = estimate("sao-paulo");
  assert.equal(local.breakdown.flights, 0);
  assert.ok(
    asia.breakdown.flights > asia.breakdown.food + asia.breakdown.accommodation,
  );
  assert.ok(estimate("buenos-aires").total < asia.total);
  assert.ok(estimate("mexico-city").total < estimate("new-york").total);
  assert.ok(estimate("tirana").total < estimate("zurich").total);
  assert.ok(
    estimate("bangkok", "Lisbon").breakdown.flights < asia.breakdown.flights,
  );
});
test("price levels follow total cost and respond to duration, travelers and style", () => {
  assert.equal(
    new Set(
      priceBands.map((b) =>
        classifyPrice(b.ceiling === Infinity ? 999999 : b.ceiling),
      ),
    ).size,
    7,
  );
  assert.ok(
    estimate("rio-de-janeiro", "São Paulo", 14, 3, "Premium").total >
      estimate("rio-de-janeiro").total,
  );
  assert.ok(estimate("hanoi", "São Paulo", 14).total > estimate("hanoi").total);
});
