import { z } from "zod";
import { getDb, DatabaseUnavailableError } from "@/lib/db";
import { installCatalog, type CatalogSnapshot } from "@/data/travel-core";
import { installRichCatalog } from "@/data/travel";
import type {
  City,
  Country,
  Attraction,
  Interest,
  TransportMode,
} from "@/types/trip";
import type { RegionId } from "@/types/catalog";
import { publicCache, cacheTTL } from "./cache";
const ratesSchema = z.object({
  accommodation: z.number().nonnegative(),
  food: z.number().nonnegative(),
  transport: z.number().nonnegative(),
});
const stylesSchema = z.object({
  Budget: ratesSchema,
  Comfort: ratesSchema,
  Premium: ratesSchema,
});
const coreCitySelect = {
  id: true,
  slug: true,
  countryId: true,
  name: true,
  image: true,
  imageAlt: true,
  imageAttribution: true,
  imageSource: true,
  imageSourceUrl: true,
  imageLicense: true,
  imageLicenseUrl: true,
  imageFocalPoint: true,
  recommendedDays: true,
  recommendedDaysMax: true,
  latitude: true,
  longitude: true,
  currency: true,
  priceLevel: true,
  tags: true,
  attractionsAverage: true,
  miscellaneousDaily: true,
  regionalTransportDaily: true,
  country: { select: { regionId: true } },
  costProfiles: {
    select: { style: true, accommodation: true, food: true, transport: true },
  },
} as const;
const coreAttractionSelect = {
  id: true,
  cityId: true,
  name: true,
  durationMinutes: true,
  cost: true,
  localTransport: true,
  category: true,
  latitude: true,
  longitude: true,
} as const;
type CityRow = {
  id: string;
  countryId: string;
  slug: string;
  name: string;
  image: string;
  imageAlt: string;
  imageAttribution: string;
  imageSource: string;
  imageSourceUrl: string;
  imageLicense: string;
  imageLicenseUrl: string;
  imageFocalPoint: string;
  recommendedDays: number;
  recommendedDaysMax: number;
  latitude: number;
  longitude: number;
  currency: string;
  priceLevel: City["priceLevel"];
  tags: string[];
  attractionsAverage: number;
  miscellaneousDaily: number;
  regionalTransportDaily: number;
  country: { regionId: string };
  costProfiles: {
    style: string;
    accommodation: number;
    food: number;
    transport: number;
  }[];
};
function cityFromRow(row: CityRow): City {
  const { country, costProfiles, ...city } = row;
  return {
    ...city,
    description: "",
    regionId: country.regionId as RegionId,
    tags: city.tags as Interest[],
    rates: stylesSchema.parse(
      Object.fromEntries(
        costProfiles.map((profile) => [profile.style, profile]),
      ),
    ),
  };
}
export type CatalogMode = "database" | "development seed";
export class CatalogNotSeededError extends Error {
  constructor() {
    super("TripPath catalog has not been seeded. Run npm run db:seed.");
    this.name = "CatalogNotSeededError";
  }
}
export interface CatalogData {
  snapshot: CatalogSnapshot;
  countries: Country[];
  mode: CatalogMode;
}
let pending: Promise<CatalogData> | undefined;
export async function loadCatalog(): Promise<CatalogData> {
  const cached = await publicCache.get<CatalogData>("catalog:pricing:v3");
  if (cached && cached.expiresAt > Date.now()) {
    installCatalog(cached.value.snapshot);
    installRichCatalog({
      cities: cached.value.snapshot.cities.map((city) => ({
        ...city,
        description: "",
      })),
      countries: cached.value.countries,
      attractions: [],
    });
    return cached.value;
  }
  if (pending) return pending;
  pending = (async () => {
    let data: CatalogData;
    try {
      const db = getDb();
      const [cityRows, countryRows, attractionRows, routeRows, segments] =
        await Promise.all([
          db.city.findMany({
            select: coreCitySelect,
            orderBy: { name: "asc" },
          }),
          db.country.findMany({ orderBy: { name: "asc" } }),
          db.attraction.findMany({ select: coreAttractionSelect }),
          db.travelRoute.findMany({
            include: { stops: { orderBy: { position: "asc" } } },
            orderBy: { id: "asc" },
          }),
          db.catalogTransportSegment.findMany(),
        ]);
      if (!cityRows.length) throw new CatalogNotSeededError();
      const transport: CatalogSnapshot["seededRoutes"] = {};
      segments.forEach((segment) =>
        (transport[`${segment.fromCityId}:${segment.toCityId}`] ??= []).push({
          mode: segment.mode as TransportMode,
          cost: segment.cost,
          minutes: segment.minutes,
        }),
      );
      const countries = countryRows.map((country) => ({
        ...country,
        regionId: country.regionId as RegionId,
      }));
      data = {
        mode: "database",
        countries,
        snapshot: {
          cities: cityRows.map(cityFromRow),
          countries,
          attractions: attractionRows.map((row) => ({
            ...row,
            category: row.category as Interest,
          })),
          routeTemplates: routeRows.map((route) => ({
            id: route.id,
            name: route.name,
            label: route.label,
            tags: route.tags as Interest[],
            cityIds: route.stops.map((stop) => stop.cityId),
          })),
          flightProfiles: Object.fromEntries(
            countryRows.map((country) => [
              country.id,
              {
                roundTrip: country.flightRoundTrip,
                minutes: country.flightMinutes,
              },
            ]),
          ),
          seededRoutes: transport,
        },
      };
    } catch (error) {
      if (
        process.env.NODE_ENV === "production" &&
        error instanceof CatalogNotSeededError
      )
        throw error;
      if (process.env.NODE_ENV === "production")
        throw new DatabaseUnavailableError();
      if (process.env.NODE_ENV !== "test")
        console.warn(new DatabaseUnavailableError().message);
      const seed = await import("@/data/seed-catalog");
      data = {
        mode: "development seed",
        countries: seed.countries,
        snapshot: { ...seed },
      };
      if (!(error instanceof Error)) throw error;
    }
    await publicCache.set(
      "catalog:pricing:v3",
      data,
      data.mode === "database" ? cacheTTL.catalog : cacheTTL.developmentCatalog,
    );
    installCatalog(data.snapshot);
    installRichCatalog({
      cities: data.snapshot.cities.map((city) => ({
        ...city,
        description: "",
      })),
      countries: data.countries,
      attractions: [],
    });
    return data;
  })();
  try {
    return await pending;
  } finally {
    pending = undefined;
  }
}
export async function getRegions() {
  const data = await loadCatalog();
  if (data.mode === "development seed")
    return (await import("@/data/regions")).regions;
  return (await getDb().region.findMany()).map((row) => ({
    ...row,
    id: row.id as RegionId,
    recommendedDays: [row.minimumDays, row.maximumDays] as [number, number],
    supported: true,
  }));
}
export async function getCountries() {
  return (await loadCatalog()).countries;
}
export async function getCountriesByRegion(region: string) {
  return (await getCountries()).filter(
    (country) => country.regionId === region,
  );
}
export async function getCities(ids: string[]) {
  const data = await loadCatalog();
  let cities: (City & { attractions: Attraction[] })[];
  if (data.mode === "development seed") {
    const seed = await import("@/data/seed-catalog");
    cities = ids.flatMap((id) =>
      seed.cityById[id]
        ? [{ ...seed.cityById[id], attractions: seed.cityAttractions(id) }]
        : [],
    );
  } else {
    const rows = await getDb().city.findMany({
      where: { id: { in: ids } },
      select: { ...coreCitySelect, description: true, attractions: true },
    });
    cities = rows.map((row) => ({
      ...cityFromRow(row),
      description: row.description,
      attractions: row.attractions.map((attraction) => ({
        ...attraction,
        category: attraction.category as Interest,
      })),
    }));
  }
  installRichCatalog({
    cities,
    countries: [],
    attractions: cities.flatMap((city) => city.attractions),
  });
  return cities;
}
export async function getCitiesByCountry(country: string) {
  return getCities(
    (await loadCatalog()).snapshot.cities
      .filter((city) => city.countryId === country)
      .map((city) => city.id),
  );
}
export async function getCityBySlug(slug: string) {
  const city = (await loadCatalog()).snapshot.cities.find(
    (city) => city.slug === slug,
  );
  return city ? (await getCities([city.id]))[0] : undefined;
}
export async function getTravelRoutes() {
  return (await loadCatalog()).snapshot.routeTemplates;
}
export async function getRouteBySlug(slug: string) {
  return (await getTravelRoutes()).find((route) => route.id === slug);
}
export function scopeCatalog(
  snapshot: CatalogSnapshot,
  ids: string[],
  template?: string,
): CatalogSnapshot {
  const wanted = new Set(ids),
    countryIds = new Set(
      snapshot.cities
        .filter((city) => wanted.has(city.id))
        .map((city) => city.countryId),
    );
  return {
    cities: snapshot.cities
      .filter((city) => wanted.has(city.id))
      .map((city) => {
        const {
          id,
          countryId,
          slug,
          regionId,
          currency,
          priceLevel,
          name,
          image,
          imageAlt,
          imageAttribution,
          imageSource,
          imageSourceUrl,
          imageLicense,
          imageLicenseUrl,
          imageFocalPoint,
          recommendedDays,
          recommendedDaysMax,
          attractionsAverage,
          miscellaneousDaily,
          regionalTransportDaily,
          tags,
          latitude,
          longitude,
          rates,
        } = city;
        return {
          id,
          countryId,
          slug,
          regionId,
          currency,
          priceLevel,
          name,
          image,
          imageAlt,
          imageAttribution,
          imageSource,
          imageSourceUrl,
          imageLicense,
          imageLicenseUrl,
          imageFocalPoint,
          recommendedDays,
          recommendedDaysMax,
          attractionsAverage,
          miscellaneousDaily,
          regionalTransportDaily,
          tags,
          latitude,
          longitude,
          rates,
        };
      }),
    countries: snapshot.countries.map(
      ({ id, name, flag, region, regionId, currency }) => ({
        id,
        name,
        flag,
        region,
        regionId,
        currency,
      }),
    ),
    attractions: snapshot.attractions
      .filter((attraction) => wanted.has(attraction.cityId))
      .map(
        ({
          id,
          cityId,
          name,
          durationMinutes,
          cost,
          localTransport,
          category,
        }) => ({
          id,
          cityId,
          name,
          durationMinutes,
          cost,
          localTransport,
          category,
        }),
      ),
    routeTemplates: snapshot.routeTemplates.filter(
      (route) => route.id === template,
    ),
    flightProfiles: Object.fromEntries(
      Object.entries(snapshot.flightProfiles).filter(([id]) =>
        countryIds.has(id),
      ),
    ),
    seededRoutes: Object.fromEntries(
      Object.entries(snapshot.seededRoutes).filter(([key]) =>
        key.split(":").every((id) => wanted.has(id)),
      ),
    ),
  };
}
export async function searchDestinations(
  params: import("@/features/discovery/catalog-query").DiscoveryQuery,
) {
  await loadCatalog();
  const { queryCatalog } = await import("@/features/discovery/catalog-query");
  const result = queryCatalog(params);
  const details = await getCities(result.rows.map((row) => row.city.id));
  return {
    ...result,
    rows: result.rows.map((row) => ({
      ...row,
      city: details.find((city) => city.id === row.city.id)!,
    })),
  };
}
export const getBudgetDestinations = searchDestinations;
