import "dotenv/config";
import { getDb } from "../src/lib/db";
import { countries, cities, attractions } from "../src/data/travel";
import { regions } from "../src/data/regions";
import type { Prisma } from "../src/generated/prisma/client";
async function seed() {
  const db = getDb();
  try {
    for (const region of regions) {
      const data = {
        id: region.id,
        name: region.name,
        introduction: region.introduction,
        image: region.image,
        minimumDays: region.recommendedDays[0],
        maximumDays: region.recommendedDays[1],
      };
      await db.region.upsert({
        where: { id: region.id },
        create: data,
        update: data,
      });
    }
    for (const country of countries)
      await db.country.upsert({
        where: { id: country.id },
        create: country,
        update: country,
      });
    for (const city of cities) {
      const data = {
        id: city.id,
        slug: city.slug,
        countryId: city.countryId,
        name: city.name,
        description: city.description,
        image: city.image,
        recommendedDays: city.recommendedDays,
        recommendedDaysMax: city.recommendedDaysMax,
        latitude: city.latitude,
        longitude: city.longitude,
        currency: city.currency,
        priceLevel: city.priceLevel,
        tags: city.tags,
        attractionsAverage: city.attractionsAverage,
        miscellaneousDaily: city.miscellaneousDaily,
        regionalTransportDaily: city.regionalTransportDaily,
        rates: city.rates as unknown as Prisma.InputJsonValue,
      };
      await db.city.upsert({
        where: { id: city.id },
        create: data,
        update: data,
      });
    }
    for (const attraction of attractions)
      await db.attraction.upsert({
        where: { id: attraction.id },
        create: attraction,
        update: attraction,
      });
    console.info(
      `Seeded ${countries.length} countries, ${cities.length} cities and ${attractions.length} attractions.`,
    );
  } finally {
    await db.$disconnect();
  }
}
seed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
