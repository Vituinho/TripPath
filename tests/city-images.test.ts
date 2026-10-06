import { test } from "node:test";
import assert from "node:assert/strict";
import { cities, countryById } from "../src/data/travel";

test("every catalog city has distinct, attributed Wikimedia destination imagery", () => {
  assert.ok(cities.length >= 110);
  assert.equal(new Set(cities.map((city) => city.image)).size, cities.length);

  for (const city of cities) {
    const country = countryById[city.countryId];
    const imageUrl = new URL(city.image);
    assert.ok(
      ["thumb.wikimedia.org", "upload.wikimedia.org"].includes(
        imageUrl.hostname,
      ),
    );
    assert.ok(imageUrl.pathname.startsWith("/wikipedia/commons/"));
    assert.ok(city.imageAlt.includes(city.name));
    assert.ok(city.imageAlt.includes(country.name));
    assert.equal(city.imageSource, "Wikimedia Commons");
    assert.ok(
      city.imageSourceUrl.startsWith(
        "https://commons.wikimedia.org/wiki/File:",
      ),
    );
    assert.ok(city.imageLicense);
    if (!/^(public domain|cc0)/i.test(city.imageLicense))
      assert.ok(city.imageAttribution, `${city.id} needs a creator attribution`);
  }
});
