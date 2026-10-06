import type { Attraction, City, Country, Interest } from "@/types/trip";
export type LandmarkSeed = [string, Interest, number, number];
export type CitySeed = [
  string,
  string,
  string,
  number,
  number,
  number,
  [number, number, number, number, number, number],
  Interest[],
  string,
  LandmarkSeed[],
];
export function expandCities(rows: CitySeed[], countries: Country[]): City[] {
  return rows.map(
    ([
      id,
      countryId,
      name,
      recommendedDays,
      latitude,
      longitude,
      costs,
      tags,
      description,
    ]) => {
      const country = countries.find((c) => c.id === countryId);
      if (!country) throw new Error(`Missing country seed: ${countryId}`);
      const [
        accommodation,
        food,
        transport,
        miscellaneousDaily,
        attractionsAverage,
        regionalTransportDaily,
      ] = costs;
      return {
        id,
        slug: id,
        countryId,
        regionId: country.regionId,
        currency: country.currency,
        priceLevel: "MEDIUM",
        name,
        description,
        image: country.image,
        imageAlt: `View of ${name}, ${country.name}`,
        imageAttribution: "",
        imageSource: "",
        imageSourceUrl: "",
        imageLicense: "",
        imageLicenseUrl: "",
        imageFocalPoint: "50% 50%",
        recommendedDays,
        recommendedDaysMax: recommendedDays + 2,
        latitude,
        longitude,
        tags,
        miscellaneousDaily,
        attractionsAverage,
        regionalTransportDaily,
        rates: {
          Budget: { accommodation, food, transport },
          Comfort: {
            accommodation: Math.round(accommodation * 1.9),
            food: Math.round(food * 1.65),
            transport: Math.round(transport * 1.6),
          },
          Premium: {
            accommodation: Math.round(accommodation * 4.2),
            food: Math.round(food * 3),
            transport: Math.round(transport * 3.2),
          },
        },
      };
    },
  );
}
const visitDescriptions: Partial<Record<Interest, string>> = {
  history: "Explore local history and the stories behind this landmark.",
  culture: "Discover a place rooted in local traditions and everyday culture.",
  food: "Browse local flavors and leave time for neighborhood food stops.",
  nature: "Take a scenic walk and make time for the landscape.",
  beaches: "Enjoy a relaxed coastal visit with time by the water.",
  architecture: "Explore the architectural details and surrounding streets.",
  museums: "Allow time for the collections and exhibitions.",
  adventure:
    "Plan an active excursion with time for viewpoints and exploration.",
  mountains: "Take in mountain landscapes and scenic walking routes.",
  shopping: "Browse local shops, crafts, and market stalls.",
  nightlife: "Explore a lively neighborhood with evening food and music.",
  relaxation: "Leave time to slow down and enjoy your surroundings.",
};
export function expandAttractions(
  rows: CitySeed[],
  cities: City[],
): Attraction[] {
  return rows.flatMap((row) =>
    row[9].map(([name, category, cost, durationMinutes], index) => ({
      id: `${row[0]}-${index}`,
      cityId: row[0],
      name,
      category,
      cost,
      durationMinutes,
      localTransport: cost === 0 ? 8 : 6,
      image: cities.find((c) => c.id === row[0])!.image,
      rating: 4.5 + index / 10,
      description: `${name}: ${visitDescriptions[category] ?? "Make time for a rewarding local discovery."}`,
    })),
  );
}
