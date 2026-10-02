// A public read model populated by scoped server responses. No catalog seeds in client bundles.
import type {
  CityCore,
  CountryCore,
  AttractionCore,
  RouteTemplate,
} from "@/types/travel-core";
import type { TransportOption } from "@/types/trip";
export interface CatalogSnapshot {
  cities: CityCore[];
  countries: CountryCore[];
  attractions: AttractionCore[];
  routeTemplates: RouteTemplate[];
  flightProfiles: Record<string, { roundTrip: number; minutes: number }>;
  seededRoutes: Record<string, TransportOption[]>;
}
export const cities: CityCore[] = [];
export const countries: CountryCore[] = [];
export const attractions: AttractionCore[] = [];
export const routeTemplates: RouteTemplate[] = [];
export const cityById: Record<string, CityCore> = Object.create(null);
export const countryById: Record<string, CountryCore> = Object.create(null);
export const attractionById: Record<string, AttractionCore> =
  Object.create(null);
export const flightProfiles: CatalogSnapshot["flightProfiles"] =
  Object.create(null);
export const seededRoutes: CatalogSnapshot["seededRoutes"] =
  Object.create(null);
export const origins: Record<string, { outbound: number; inbound: number }> = {
  "São Paulo": { outbound: 2450, inbound: 2300 },
  "Rio de Janeiro": { outbound: 2650, inbound: 2500 },
  Brasília: { outbound: 2800, inbound: 2700 },
  Lisbon: { outbound: 420, inbound: 390 },
  London: { outbound: 480, inbound: 440 },
};
export const cityAttractions = (id: string) =>
  attractions.filter((a) => a.cityId === id);
export function installCatalog(snapshot: CatalogSnapshot) {
  function merge<T extends { id: string }>(
    list: T[],
    index: Record<string, T>,
    incoming: T[],
  ) {
    incoming.forEach((row) => {
      const position = list.findIndex((item) => item.id === row.id);
      if (position < 0) list.push(row);
      else list[position] = row;
      index[row.id] = row;
    });
  }
  merge(cities, cityById, snapshot.cities);
  merge(countries, countryById, snapshot.countries);
  merge(attractions, attractionById, snapshot.attractions);
  snapshot.routeTemplates.forEach((route) => {
    const index = routeTemplates.findIndex((item) => item.id === route.id);
    if (index < 0) routeTemplates.push(route);
    else routeTemplates[index] = route;
  });
  Object.assign(flightProfiles, snapshot.flightProfiles);
  Object.assign(seededRoutes, snapshot.seededRoutes);
}
