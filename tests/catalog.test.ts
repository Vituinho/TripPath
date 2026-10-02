import { test } from "node:test";
import assert from "node:assert/strict";
import {
  attractions,
  cities,
  cityById,
  countries,
  countryById,
} from "../src/data/travel";
import { regions } from "../src/data/regions";
test("global catalog covers all five supported regions with complete, unique structured seeds", () => {
  assert.ok(cities.length >= 110);
  assert.equal(new Set(cities.map((city) => city.id)).size, cities.length);
  assert.equal(
    new Set(countries.map((country) => country.id)).size,
    countries.length,
  );
  assert.equal(
    new Set(attractions.map((attraction) => attraction.id)).size,
    attractions.length,
  );
  for (const region of regions)
    assert.ok(cities.some((city) => city.regionId === region.id));
  for (const city of cities) {
    assert.equal(city.regionId, countryById[city.countryId].regionId);
    assert.ok(city.description.length > 40);
    assert.ok(city.currency && city.slug && city.tags.length);
    assert.ok(attractions.filter((a) => a.cityId === city.id).length >= 3);
    assert.ok(city.recommendedDaysMax >= city.recommendedDays);
    for (const style of ["Budget", "Comfort", "Premium"] as const)
      assert.ok(Object.values(city.rates[style]).every((rate) => rate > 0));
  }
  assert.ok(
    cityById.bangkok.rates.Budget.accommodation <
      cityById.singapore.rates.Budget.accommodation,
  );
  assert.ok(
    cityById.tirana.rates.Comfort.accommodation <
      cityById.zurich.rates.Comfort.accommodation,
  );
  assert.ok(
    cityById["mexico-city"].rates.Comfort.accommodation <
      cityById["new-york"].rates.Comfort.accommodation,
  );
});
