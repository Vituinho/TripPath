import type { Country } from "@/types/trip";
import { worldCountries } from "./countries";
import { expandAttractions, expandCities } from "./helpers";
import { southAmericaCities } from "./south-america";
import { additionalEuropeCities } from "./europe";
import { asiaCities } from "./asia";
import { africaCities } from "./africa";
import { northAmericaCities } from "./north-america";
export { worldCountries, flightProfiles } from "./countries";
export function globalCatalog(existingCountries: Country[]) {
  const countries = [...existingCountries, ...worldCountries];
  const rows = [
    ...southAmericaCities,
    ...additionalEuropeCities,
    ...asiaCities,
    ...africaCities,
    ...northAmericaCities,
  ];
  const cities = expandCities(rows, countries);
  return { cities, attractions: expandAttractions(rows, cities) };
}
