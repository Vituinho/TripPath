import type { Attraction, City, Country, Interest } from "./trip";
export type CityCore = Omit<City, "description">;
export type CountryCore = Omit<Country, "description" | "image">;
export type AttractionCore = Omit<
  Attraction,
  "description" | "image" | "rating"
>;
export interface RouteTemplate {
  id: string;
  name: string;
  cityIds: string[];
  tags: Interest[];
  label: string;
}
