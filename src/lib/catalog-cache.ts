import { z } from "zod";
import { interests } from "@/types/trip";
import { priceLevels, regionIds } from "@/types/catalog";
import type { CatalogSnapshot } from "@/data/travel-core";
import { cacheTTL } from "@/services/cache";
const id = z.string().regex(/^[a-z0-9-]{1,80}$/);
const amount = z.number().finite().nonnegative();
const rates = z.object({
  accommodation: amount,
  food: amount,
  transport: amount,
});
const coordinates = {
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
};
export const catalogSchema = z.object({
  cities: z
    .array(
      z.object({
        id,
        slug: id,
        countryId: id,
        regionId: z.enum(regionIds),
        currency: z.string(),
        priceLevel: z.enum(priceLevels),
        name: z.string(),
        image: z.string(),
        imageAlt: z.string(),
        imageAttribution: z.string(),
        imageSource: z.string(),
        imageSourceUrl: z.string(),
        imageLicense: z.string(),
        imageLicenseUrl: z.string(),
        imageFocalPoint: z.string(),
        recommendedDays: z.number().int().positive(),
        recommendedDaysMax: z.number().int().positive(),
        attractionsAverage: amount,
        miscellaneousDaily: amount,
        regionalTransportDaily: amount,
        tags: z.array(z.enum(interests)),
        ...coordinates,
        rates: z.object({ Budget: rates, Comfort: rates, Premium: rates }),
      }),
    )
    .max(120),
  countries: z
    .array(
      z.object({
        id,
        name: z.string(),
        flag: z.string(),
        region: z.string(),
        regionId: z.enum(regionIds),
        currency: z.string(),
      }),
    )
    .max(100),
  attractions: z
    .array(
      z.object({
        id,
        cityId: id,
        name: z.string(),
        durationMinutes: amount,
        cost: amount,
        localTransport: amount,
        category: z.enum(interests),
        latitude: coordinates.latitude.nullable().optional(),
        longitude: coordinates.longitude.nullable().optional(),
      }),
    )
    .max(2000),
  routeTemplates: z
    .array(
      z.object({
        id,
        name: z.string(),
        cityIds: z.array(id).max(120),
        tags: z.array(z.enum(interests)),
        label: z.string(),
      }),
    )
    .max(100),
  flightProfiles: z.record(
    id,
    z.object({ roundTrip: amount, minutes: amount }),
  ),
  seededRoutes: z.record(
    z.string().regex(/^[a-z0-9-]+:[a-z0-9-]+$/),
    z.array(
      z.object({
        mode: z.enum(["Train", "Flight", "Bus"]),
        cost: amount,
        minutes: amount,
      }),
    ),
  ),
});
export const catalogResponseSchema = z.object({
  catalog: catalogSchema,
  visibleIds: z.array(id).max(12),
  pages: z.number().int().positive(),
  mode: z.string(),
});
const storageKey = "trippath-public-catalog-v2";
const storedSchema = z.object({
  savedAt: z.number().finite(),
  catalog: catalogSchema,
});
type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;
export function readCatalogCache(
  storage: Storage,
  now = Date.now(),
): CatalogSnapshot | undefined {
  try {
    const parsed = storedSchema.safeParse(
      JSON.parse(storage.getItem(storageKey) ?? "null"),
    );
    if (
      !parsed.success ||
      parsed.data.savedAt > now ||
      now - parsed.data.savedAt > cacheTTL.offlineCatalog
    )
      return;
    return parsed.data.catalog;
  } catch {
    return;
  }
}
export function storeCatalogCache(
  storage: Storage,
  incoming: CatalogSnapshot,
  now = Date.now(),
) {
  try {
    const next = catalogSchema.parse(incoming),
      previous = readCatalogCache(storage, now);
    const merge = <T extends { id: string }>(a: T[], b: T[]) => [
      ...new Map([...a, ...b].map((row) => [row.id, row])).values(),
    ];
    const catalog: CatalogSnapshot = previous
      ? {
          cities: merge(previous.cities, next.cities),
          countries: merge(previous.countries, next.countries),
          attractions: merge(previous.attractions, next.attractions),
          routeTemplates: merge(previous.routeTemplates, next.routeTemplates),
          flightProfiles: {
            ...previous.flightProfiles,
            ...next.flightProfiles,
          },
          seededRoutes: { ...previous.seededRoutes, ...next.seededRoutes },
        }
      : next;
    storage.setItem(
      storageKey,
      JSON.stringify({ savedAt: now, catalog: catalogSchema.parse(catalog) }),
    );
  } catch {
    /* Storage quota/privacy mode must not prevent planning. */
  }
}
export function cachedCatalogResult(
  snapshot: CatalogSnapshot,
  params: URLSearchParams,
) {
  const selected = (params.get("ids") ?? "").split(",").filter(Boolean);
  const template = params.get("template");
  if (
    selected.some((city) => !snapshot.cities.some((row) => row.id === city)) ||
    (template &&
      !snapshot.routeTemplates.some((route) => route.id === template))
  )
    return;
  const country = params.get("country"),
    q = (params.get("q") ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const matches = snapshot.cities.filter(
    (city) =>
      (!country || country === "all" || city.countryId === country) &&
      `${city.name} ${snapshot.countries.find((row) => row.id === city.countryId)?.name} ${city.tags.join(" ")}`
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .includes(q),
  );
  const pages = Math.max(1, Math.ceil(matches.length / 12));
  const page = Math.min(pages, Math.max(1, Number(params.get("page")) || 1));
  return {
    catalog: snapshot,
    visibleIds: matches
      .slice((page - 1) * 12, page * 12)
      .map((city) => city.id),
    pages,
    mode: "device cache",
  };
}
