import {
  cities,
  countries,
  routeTemplates,
  cityById,
  countryById,
} from "@/data/travel";
import { regions } from "@/data/regions";
import { origins } from "@/data/travel-core";
import { originLocations } from "@/data/origin-locations";
import { describeRoute } from "./routes";
import { styles, interests, type Interest } from "@/types/trip";
import {
  priceLevels,
  discoverySorts,
  type PriceLevel,
  type DiscoverySort,
  type RegionId,
} from "@/types/catalog";
import { priceRank } from "@/features/budget/price-levels";
import {
  defaultPreferences,
  estimateCity,
  longestStay,
  type EstimatePreferences,
} from "./estimates";
export type SearchParams = Record<string, string | string[] | undefined>;
export interface DiscoveryQuery extends EstimatePreferences {
  q: string;
  region: string;
  country: string;
  levels: PriceLevel[];
  interests: Interest[];
  sort: DiscoverySort;
  page: number;
  onlyAffordable: boolean;
  international: boolean;
}
const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
const list = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value : (value ?? "").split(",").filter(Boolean);
const bounded = (
  value: string | string[] | undefined,
  fallback: number,
  min: number,
  max: number,
) => {
  const n = Number(first(value));
  return first(value) && Number.isFinite(n)
    ? Math.max(min, Math.min(max, Math.floor(n)))
    : fallback;
};
export function parseDiscovery(params: SearchParams): DiscoveryQuery {
  const origin = first(params.origin),
    style = first(params.style),
    sort = first(params.sort);
  return {
    ...defaultPreferences,
    q: first(params.q).slice(0, 120),
    origin: Object.hasOwn(origins, origin) ? origin : defaultPreferences.origin,
    days: bounded(params.days, 7, 1, 30),
    travelers: bounded(params.travelers, 1, 1, 10),
    budget: bounded(params.budget, 8000, 1000, 500000),
    style: styles.includes(style as never)
      ? (style as EstimatePreferences["style"])
      : "Budget",
    region: regions.some((r) => r.id === first(params.region))
      ? first(params.region)
      : "",
    country: Object.hasOwn(countryById, first(params.country))
      ? first(params.country)
      : "",
    levels: list(params.level).filter((l): l is PriceLevel =>
      priceLevels.includes(l as PriceLevel),
    ),
    interests: list(params.interest).filter((i): i is Interest =>
      interests.includes(i as Interest),
    ),
    sort: discoverySorts.includes(sort as DiscoverySort)
      ? (sort as DiscoverySort)
      : "recommended",
    page: bounded(params.page, 1, 1, 10000),
    onlyAffordable: first(params.affordable) === "1",
    international: first(params.international) === "1",
  };
}
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "");
export function searchIntent(q: string) {
  let text = normalize(q);
  const cheap = /\b(cheap|cheapest|budget|affordable)\b/.test(text);
  text = text.replace(/\b(cheap|cheapest|budget|affordable)\b/g, "").trim();
  const region = regions.find(
    (r) => text.includes(normalize(r.name)) || text === r.id,
  );
  if (region)
    text = text
      .replace(normalize(region.name), "")
      .replace(region.id, "")
      .trim();
  const aliases: Record<string, Interest> = {
    beach: "beaches",
    beaches: "beaches",
    mountain: "mountains",
    roadtrip: "road-trip",
    "road trip": "road-trip",
  };
  const interest = aliases[text] ?? interests.find((i) => i === text);
  if (interest) text = "";
  return { text, cheap, region: region?.id, interest };
}
export function queryCatalog(query: DiscoveryQuery) {
  const intent = searchIntent(query.q),
    region = query.region || intent.region;
  const routeCityIds = new Set(
    intent.text.length > 3
      ? routeTemplates
          .filter((r) => normalize(r.name).includes(intent.text))
          .flatMap((r) => r.cityIds)
      : [],
  );
  const matches = cities
    .filter((city) => {
      const country = countryById[city.countryId],
        haystack = normalize([city.name, country.name, ...city.tags].join(" "));
      return (
        (!region || city.regionId === region) &&
        (!query.country || city.countryId === query.country) &&
        (!query.international ||
          country.id !== originLocations[query.origin].countryId) &&
        query.interests.every((i) => city.tags.includes(i)) &&
        (!intent.interest || city.tags.includes(intent.interest)) &&
        (!intent.text ||
          intent.text.split(/\s+/).every((word) => haystack.includes(word)) ||
          routeCityIds.has(city.id))
      );
    })
    .map((city) => {
      const longestDays =
        query.sort === "longest-stay" ? longestStay(city.id, query) : undefined;
      return {
        city,
        ...estimateCity(city.id, { ...query, days: longestDays || query.days }),
        longestDays,
      };
    })
    .filter(
      (row) =>
        (!query.levels.length || query.levels.includes(row.priceLevel)) &&
        (!intent.cheap || priceRank(row.priceLevel) <= 2) &&
        (!query.onlyAffordable ||
          (query.sort === "longest-stay"
            ? (row.longestDays ?? 0) > 0
            : row.high <= query.budget)),
    );
  matches.sort((a, b) => {
    switch (query.sort) {
      case "total-asc":
        return a.cost.total - b.cost.total;
      case "daily-asc":
        return a.dailyLow - b.dailyLow;
      case "total-desc":
        return b.cost.total - a.cost.total;
      case "travel-time":
        return a.travelMinutes - b.travelMinutes || a.cost.total - b.cost.total;
      case "longest-stay":
        return (
          (b.longestDays ?? 0) - (a.longestDays ?? 0) ||
          a.cost.total - b.cost.total
        );
      default:
        return (
          (a.high <= query.budget ? 0 : 1) - (b.high <= query.budget ? 0 : 1) ||
          a.cost.total - b.cost.total
        );
    }
  });
  const pages = Math.max(1, Math.ceil(matches.length / 12)),
    page = Math.min(query.page, pages);
  const ids = new Set(matches.map((r) => r.city.id));
  return {
    rows: matches.slice((page - 1) * 12, page * 12),
    all: matches,
    total: matches.length,
    pages,
    page,
    countries: query.q
      ? countries
          .filter((c) => matches.some((r) => r.city.countryId === c.id))
          .sort(
            (a, b) =>
              Math.min(
                ...matches
                  .filter((r) => r.city.countryId === a.id)
                  .map((r) => r.cost.total),
              ) -
              Math.min(
                ...matches
                  .filter((r) => r.city.countryId === b.id)
                  .map((r) => r.cost.total),
              ),
          )
          .slice(0, 6)
      : [],
    routes: query.q
      ? routeTemplates
          .filter(
            (r) =>
              r.cityIds.length <= query.days &&
              r.cityIds.some((id) => ids.has(id)),
          )
          .filter((r) => {
            const estimate = describeRoute(r.id, query, query.days);
            return (
              (!query.levels.length ||
                query.levels.includes(estimate.priceLevel)) &&
              (!intent.cheap || priceRank(estimate.priceLevel) <= 2) &&
              (!query.onlyAffordable || estimate.high <= query.budget)
            );
          })
          .slice(0, 3)
      : [],
  };
}
export function regionCityIds(region: RegionId) {
  return Object.values(cityById)
    .filter((c) => c.regionId === region)
    .map((c) => c.id);
}
