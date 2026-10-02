import type { PriceLevel } from "@/types/catalog";
export { priceLabels } from "@/types/catalog";
export const priceBands: { level: PriceLevel; ceiling: number }[] = [
  { level: "VERY_CHEAP", ceiling: 3500 },
  { level: "CHEAP", ceiling: 5500 },
  { level: "MEDIUM", ceiling: 8500 },
  { level: "MEDIUM_EXPENSIVE", ceiling: 12000 },
  { level: "EXPENSIVE", ceiling: 16500 },
  { level: "VERY_EXPENSIVE", ceiling: 22000 },
  { level: "HYPER_EXPENSIVE", ceiling: Infinity },
];
export const classifyPrice = (total: number): PriceLevel =>
  priceBands.find((b) => total <= b.ceiling)!.level;
export const priceRank = (level: PriceLevel) =>
  priceBands.findIndex((b) => b.level === level);
