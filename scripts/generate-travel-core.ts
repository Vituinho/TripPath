import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  countries,
  cities,
  attractions,
  origins,
  seededRoutes,
  routeTemplates,
} from "../src/data/travel";
import { flightProfiles } from "../src/data/global/countries";
const omit = <T extends object>(value: T, keys: string[]) =>
  Object.fromEntries(
    Object.entries(value).filter(([key]) => !keys.includes(key)),
  );
const cityRows = cities.map((city) => omit(city, ["description"]));
const countryRows = countries.map((country) =>
  omit(country, ["image", "description"]),
);
const attractionRows = attractions.map((attraction) =>
  omit(attraction, ["image", "description", "rating"]),
);
const profiles = Object.fromEntries(
  countries.map((country) => [
    country.id,
    flightProfiles[country.id] ?? {
      roundTrip:
        country.id === "switzerland"
          ? 5350
          : country.id === "united-kingdom"
            ? 5150
            : 4750,
      minutes: 720,
    },
  ]),
);
const source = `// Generated pricing index. Run npm run data:generate after editing the authoritative catalog.
// Full descriptions and image-rich attraction details stay on the server.
import type { CityCore, CountryCore, AttractionCore, RouteTemplate } from "@/types/travel-core";
import type { TransportOption } from "@/types/trip";
export const cities: CityCore[] = ${JSON.stringify(cityRows)};
export const countries: CountryCore[] = ${JSON.stringify(countryRows)};
export const attractions: AttractionCore[] = ${JSON.stringify(attractionRows)};
export const cityById = Object.fromEntries(cities.map(c => [c.id,c])) as Record<string,CityCore>;
export const countryById = Object.fromEntries(countries.map(c => [c.id,c])) as Record<string,CountryCore>;
export const attractionById = Object.fromEntries(attractions.map(a => [a.id,a])) as Record<string,AttractionCore>;
export const cityAttractions = (id: string) => attractions.filter(a => a.cityId === id);
export const origins: Record<string,{outbound:number;inbound:number}> = ${JSON.stringify(origins)};
export const seededRoutes: Record<string,TransportOption[]> = ${JSON.stringify(seededRoutes)};
export const routeTemplates: RouteTemplate[] = ${JSON.stringify(routeTemplates)};
export const flightProfiles: Record<string,{roundTrip:number;minutes:number}> = ${JSON.stringify(profiles)};
`;
writeFile(resolve("src/data/travel-core.ts"), source, "utf8")
  .then(() =>
    console.info(
      `Generated compact pricing index: ${cities.length} cities, ${attractions.length} attraction prices.`,
    ),
  )
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
