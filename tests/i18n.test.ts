import { test } from "node:test";
import assert from "node:assert/strict";
import {
  defaultLocale,
  localeFromPath,
  localizeHref,
  localizePath,
} from "../src/i18n/locale";
import { translate } from "../src/i18n/messages";

test("localized paths switch locale while preserving route, query, and hash", () => {
  assert.equal(
    localizePath("/en/destinations/cities/kyoto?days=8#map", "es"),
    "/es/destinations/cities/kyoto?days=8#map",
  );
  assert.equal(
    localizeHref("/trips?ids=one,two", "pt-BR"),
    "/pt-BR/trips?ids=one,two",
  );
  assert.equal(
    localizeHref("/api/catalog?ids=kyoto", "es"),
    "/api/catalog?ids=kyoto",
  );
  assert.equal(
    localizeHref("https://example.com/", "es"),
    "https://example.com/",
  );
});

test("locale detection is case-insensitive and defaults to Brazilian Portuguese", () => {
  assert.equal(localeFromPath("/ES/explore"), "es");
  assert.equal(localeFromPath("/pt-br"), "pt-BR");
  assert.equal(localeFromPath("/explore"), defaultLocale);
});

test("Portuguese and Spanish dictionaries translate shared navigation while English falls back", () => {
  assert.equal(translate("pt-BR", "Explore"), "Explorar");
  assert.equal(translate("es", "Explore"), "Explorar");
  assert.equal(translate("en", "Explore"), "Explore");
});
