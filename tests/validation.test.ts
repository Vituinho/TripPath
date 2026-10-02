import { test } from "node:test";
import assert from "node:assert/strict";
import { tripSchema } from "../src/lib/validation";
import { isSameOriginRequest } from "../src/lib/request-origin";
import {
  templateTrip,
  generateSuggestions,
} from "../src/features/trip-builder/trip-factory";
import { generateItinerary } from "../src/features/itinerary/schedule";
import { cityById } from "../src/data/travel";
import { calculateTrip } from "../src/features/budget/cost-engine";
test("storage and API schema reject duplicate stops, attractions from other cities and invalid prices", () => {
  const trip = templateTrip("spanish-sun");
  assert.ok(tripSchema.safeParse(trip).success);
  assert.equal(tripSchema.safeParse({ ...trip, travelers: 0 }).success, false);
  assert.equal(tripSchema.safeParse({ ...trip, budget: NaN }).success, false);
  assert.equal(
    tripSchema.safeParse({
      ...trip,
      destinations: [...trip.destinations, trip.destinations[0]],
    }).success,
    false,
  );
  assert.equal(
    tripSchema.safeParse({
      ...trip,
      destinations: [
        { ...trip.destinations[0], attractionIds: ["barcelona-0"] },
      ],
    }).success,
    false,
  );
  assert.equal(
    tripSchema.safeParse({ ...trip, origin: "__proto__" }).success,
    false,
  );
  assert.equal(
    tripSchema.safeParse({
      ...trip,
      destinations: [{ ...trip.destinations[0], cityId: "toString" }],
    }).success,
    false,
  );
});
test("same-origin API requests use the browser host rather than the server bind address", () => {
  const request = (origin: string) =>
    new Request("http://0.0.0.0:3000/api/trips", {
      headers: { host: "localhost:3000", origin },
    });
  assert.equal(isSameOriginRequest(request("http://localhost:3000")), true);
  assert.equal(
    isSameOriginRequest(request("https://malicious.example")),
    false,
  );
  assert.equal(isSameOriginRequest(request("http://localhost:4000")), false);
  assert.equal(isSameOriginRequest(request("not-a-url")), false);
});
test("suggestions honor countries and total requested duration even without a curated template", () => {
  const suggestions = generateSuggestions(
    { pace: "Balanced", style: "Budget", interests: ["history"] },
    12,
    ["germany"],
  );
  assert.ok(suggestions.length >= 2);
  for (const trip of suggestions) {
    assert.equal(calculateTrip(trip).days, 12);
    assert.ok(
      trip.destinations.every(
        (d) => cityById[d.cityId].countryId === "germany",
      ),
    );
  }
});
test("long Alpine excursions fit a day and visits spread over available days", () => {
  const trip = templateTrip("alpine-escape");
  trip.destinations = [
    {
      cityId: "interlaken",
      days: 2,
      style: "Comfort",
      attractionIds: ["interlaken-2", "interlaken-0"],
    },
  ];
  const schedule = generateItinerary(trip);
  assert.equal(schedule.unscheduled.length, 0);
  assert.equal(schedule.days[0].events.filter((e) => e.attractionId).length, 1);
  assert.equal(schedule.days[1].events.filter((e) => e.attractionId).length, 1);
  for (const day of schedule.days) {
    let previousEnd = 0;
    for (const event of day.events) {
      const [h, m] = event.time.split(":").map(Number),
        start = h * 60 + m;
      assert.ok(start >= previousEnd);
      previousEnd = start + event.minutes;
    }
  }
});
