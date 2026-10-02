import "dotenv/config";
import { getDb } from "../src/lib/db";
import { countries, cities, attractions } from "../src/data/travel";
import type { Prisma } from "../src/generated/prisma/client";
async function seed() {
  const db = getDb();
  try {
    for (const country of countries)
      await db.country.upsert({
        where: { id: country.id },
        create: country,
        update: country,
      });
    for (const city of cities) {
      const data = {
        ...city,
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
