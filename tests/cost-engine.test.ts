import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateTrip } from "../src/features/budget/cost-engine";
import {
  newTrip,
  templateTrip,
} from "../src/features/trip-builder/trip-factory";
import { cityById, attractionById } from "../src/data/travel";
import { optimizeTrip } from "../src/features/optimization/optimize";
import { generateItinerary } from "../src/features/itinerary/schedule";

test("an empty route incurs no travel expenses", () => {
  assert.equal(calculateTrip(newTrip()).total, 0);
});
test("three-day single-city trip has two room nights and per-person expenses", () => {
  const trip = newTrip({
    travelers: 3,
    destinations: [
      { cityId: "madrid", days: 3, style: "Budget", attractionIds: [] },
    ],
  });
  const cost = calculateTrip(trip),
    rates = cityById.madrid.rates.Budget;
  assert.equal(cost.nights, 2);
  assert.equal(cost.breakdown.accommodation, rates.accommodation * 2 * 2);
  assert.equal(cost.breakdown.food, rates.food * 3 * 3);
  assert.equal(cost.breakdown.flights, 4750 * 3);
  assert.equal(cost.breakdown.insurance, 18 * 3 * 3);
  assert.equal(
    cost.total,
    Object.values(cost.breakdown).reduce((a, b) => a + b, 0),
  );
});
test("free and paid attractions add tickets and their local transfer costs", () => {
  const trip = newTrip({
    travelers: 2,
    destinations: [
      { cityId: "barcelona", days: 3, style: "Comfort", attractionIds: [] },
    ],
  });
  const initial = calculateTrip(trip);
  trip.destinations[0].attractionIds = ["barcelona-0", "barcelona-2"];
  const next = calculateTrip(trip);
  assert.equal(
    next.total - initial.total,
    ["barcelona-0", "barcelona-2"].reduce(
      (sum, id) =>
        sum + (attractionById[id].cost + attractionById[id].localTransport) * 2,
      0,
    ),
  );
});
test("changing route, travelers, days, style and transport recalculates deterministically", () => {
  const trip = templateTrip("spanish-sun");
  assert.deepEqual(calculateTrip(trip), calculateTrip(trip));
  const original = calculateTrip(trip);
  trip.transportPreferences["madrid:barcelona"] = "Bus";
  assert.equal(original.total - calculateTrip(trip).total, 140);
  trip.destinations[0].days++;
  assert.ok(calculateTrip(trip).total > original.total - 140);
  trip.destinations[0].style = "Budget";
  assert.ok(
    calculateTrip(trip).breakdown.accommodation <
      original.breakdown.accommodation,
  );
  trip.travelers = 2;
  assert.equal(
    calculateTrip(trip).breakdown.flights,
    original.breakdown.flights * 2,
  );
  trip.destinations = trip.destinations.slice(0, 1);
  assert.equal(calculateTrip(trip).segments.length, 0);
});
test("all optimization savings equal their actual applied change", () => {
  const trip = templateTrip("europe-adventure", {
    budget: 7000,
    style: "Premium",
  });
  const cost = calculateTrip(trip).total;
  const suggestions = optimizeTrip(trip);
  assert.ok(suggestions.length > 0);
  for (const suggestion of suggestions)
    assert.equal(
      cost - calculateTrip(suggestion.trip).total,
      suggestion.savings,
    );
});
test("itinerary schedules each selected attraction once and respects time capacity", () => {
  const trip = templateTrip("spanish-sun", { pace: "Balanced" });
  trip.destinations[1].attractionIds = [
    "barcelona-0",
    "barcelona-1",
    "barcelona-2",
    "barcelona-3",
    "barcelona-4",
    "barcelona-5",
  ];
  const schedule = generateItinerary(trip);
  assert.equal(schedule.days.length, calculateTrip(trip).days);
  const visits = schedule.days.flatMap((day) =>
    day.events.filter((event) => event.attractionId),
  );
  const selected = trip.destinations.flatMap((d) => d.attractionIds);
  assert.equal(visits.length + schedule.unscheduled.length, selected.length);
  assert.equal(new Set(visits.map((v) => v.attractionId)).size, visits.length);
  for (const day of schedule.days) {
    let previousEnd = 0;
    for (const event of day.events) {
      const [h, m] = event.time.split(":").map(Number),
        start = h * 60 + m;
      assert.ok(start >= previousEnd, `${day.city}: ${event.name} overlaps`);
      previousEnd = start + event.minutes;
    }
  }
});
