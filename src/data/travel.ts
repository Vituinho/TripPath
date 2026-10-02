// Server public catalog read model. Filled from the catalog repository before rendering.
import type { City, Country, Attraction } from "@/types/trip";
export { photo } from "./images";
export {
  routeTemplates,
  flightProfiles,
  seededRoutes,
  origins,
} from "./travel-core";
export const cities: City[] = [];
export const countries: Country[] = [];
export const attractions: Attraction[] = [];
export const cityById: Record<string, City> = Object.create(null);
export const countryById: Record<string, Country> = Object.create(null);
export const attractionById: Record<string, Attraction> = Object.create(null);
export const cityAttractions = (id: string) =>
  attractions.filter((a) => a.cityId === id);
export function installRichCatalog(data: {
  cities: City[];
  countries: Country[];
  attractions: Attraction[];
}) {
  const merge = <T extends { id: string }>(
    list: T[],
    index: Record<string, T>,
    rows: T[],
  ) =>
    rows.forEach((row) => {
      const position = list.findIndex((item) => item.id === row.id);
      if (position < 0) {
        const copy = { ...row };
        list.push(copy);
        index[row.id] = copy;
      } else Object.assign(list[position], row);
    });
  merge(cities, cityById, data.cities);
  merge(countries, countryById, data.countries);
  merge(attractions, attractionById, data.attractions);
}
