export const regionIds = [
  "africa",
  "asia",
  "south-america",
  "north-america",
  "europe",
  "oceania",
] as const;
export type RegionId = (typeof regionIds)[number];
export interface Region {
  id: RegionId;
  name: string;
  introduction: string;
  image: string;
  recommendedDays: [number, number];
  supported: boolean;
}
export const priceLevels = [
  "VERY_CHEAP",
  "CHEAP",
  "MEDIUM",
  "MEDIUM_EXPENSIVE",
  "EXPENSIVE",
  "VERY_EXPENSIVE",
  "HYPER_EXPENSIVE",
] as const;
export type PriceLevel = (typeof priceLevels)[number];
export const priceLabels: Record<PriceLevel, string> = {
  VERY_CHEAP: "Very Cheap",
  CHEAP: "Cheap",
  MEDIUM: "Medium",
  MEDIUM_EXPENSIVE: "Medium Expensive",
  EXPENSIVE: "Expensive",
  VERY_EXPENSIVE: "Very Expensive",
  HYPER_EXPENSIVE: "Hyper Expensive",
};
export const discoverySorts = [
  "recommended",
  "total-asc",
  "daily-asc",
  "total-desc",
  "travel-time",
  "longest-stay",
] as const;
export type DiscoverySort = (typeof discoverySorts)[number];
export const sortLabels: Record<DiscoverySort, string> = {
  recommended: "Recommended",
  "total-asc": "Lowest total cost",
  "daily-asc": "Lowest daily cost",
  "total-desc": "Highest total cost",
  "travel-time": "Shortest flight / travel",
  "longest-stay": "Longest trip within budget",
};
