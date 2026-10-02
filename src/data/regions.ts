import type { Region } from "@/types/catalog";
export const regions: Region[] = [
  {
    id: "africa",
    name: "Africa",
    introduction:
      "Medinas, ancient wonders, city kitchens, and Indian Ocean shores. Find a journey as varied as the continent itself.",
    image:
      "https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?auto=format&fit=crop&w=1200&q=85",
    recommendedDays: [7, 14],
    supported: true,
  },
  {
    id: "asia",
    name: "Asia",
    introduction:
      "Street-food mornings, mountain trails, and neon-lit nights. Discover affordable daily adventures and compare the cost of getting there.",
    image:
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=85",
    recommendedDays: [10, 21],
    supported: true,
  },
  {
    id: "south-america",
    name: "South America",
    introduction:
      "Big landscapes, welcoming neighborhoods, and great adventures closer to home. Your budget can go a long way here.",
    image:
      "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=1200&q=85",
    recommendedDays: [5, 14],
    supported: true,
  },
  {
    id: "north-america",
    name: "North America",
    introduction:
      "Mexico's markets, Canadian mountain days, and iconic American cities. Explore distinct destinations with distinct budgets.",
    image:
      "https://images.unsplash.com/photo-1512813195386-6cf811ad3542?auto=format&fit=crop&w=1200&q=85",
    recommendedDays: [7, 14],
    supported: true,
  },
  {
    id: "europe",
    name: "Europe",
    introduction:
      "Connect great cities by rail, find a Balkan bargain, or follow the Alps. There is a European path for every kind of budget.",
    image:
      "https://images.unsplash.com/photo-1543783207-ec64e4d95325?auto=format&fit=crop&w=1200&q=85",
    recommendedDays: [7, 18],
    supported: true,
  },
];
export const regionById = Object.fromEntries(
  regions.map((region) => [region.id, region]),
) as Record<string, Region>;
