import { test } from "node:test";
import assert from "node:assert/strict";
import { routeTemplates, cityById } from "../src/data/travel";
import { describeRoute } from "../src/features/discovery/routes";
import { tripSchema } from "../src/lib/validation";
test("global route templates have valid IDs, complete metadata and costed segments", () => {
  assert.ok(routeTemplates.length >= 30);
  const regions = new Set<string>();
  for (const template of routeTemplates) {
    template.cityIds.forEach((id) => assert.ok(cityById[id]));
    const route = describeRoute(template.id);
    route.regions.forEach((id) => regions.add(id));
    assert.equal(route.transportSegments.length, template.cityIds.length - 1);
    assert.ok(route.recommendedDuration >= template.cityIds.length);
    assert.ok(route.low < route.high && route.low > 0);
    assert.ok(
      tripSchema.safeParse({
        ...route.trip,
        id: crypto.randomUUID(),
        updatedAt: new Date().toISOString(),
      }).success,
    );
  }
  assert.equal(regions.size, 5);
  assert.equal(describeRoute("river-plate").countries.length, 2);
  assert.ok(
    describeRoute("bolivia-discovery").cost.total <
      describeRoute("alpine-escape").cost.total,
  );
});
