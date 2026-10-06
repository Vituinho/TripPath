import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true });
import { getDb } from "../src/lib/db";
import {
  countries,
  cities,
  attractions,
  routeTemplates,
  seededRoutes,
  flightProfiles,
} from "../src/data/seed-catalog";
import { regions } from "../src/data/regions";
import type { Prisma } from "../src/generated/prisma/client";
export async function seedCatalog() {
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
        create: {
          ...country,
          flightRoundTrip: flightProfiles[country.id].roundTrip,
          flightMinutes: flightProfiles[country.id].minutes,
        },
        update: {
          ...country,
          flightRoundTrip: flightProfiles[country.id].roundTrip,
          flightMinutes: flightProfiles[country.id].minutes,
        },
      });
    for (const city of cities) {
      const data = {
        id: city.id,
        slug: city.slug,
        countryId: city.countryId,
        name: city.name,
        description: city.description,
        image: city.image,
        imageAlt: city.imageAlt,
        imageAttribution: city.imageAttribution,
        imageSource: city.imageSource,
        imageSourceUrl: city.imageSourceUrl,
        imageLicense: city.imageLicense,
        imageLicenseUrl: city.imageLicenseUrl,
        imageFocalPoint: city.imageFocalPoint,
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
      for (const [style, rates] of Object.entries(city.rates)) {
        await db.cityCostProfile.upsert({
          where: { cityId_style: { cityId: city.id, style } },
          create: { cityId: city.id, style, ...rates },
          update: rates,
        });
      }
    }
    for (const attraction of attractions)
      await db.attraction.upsert({
        where: { id: attraction.id },
        create: attraction,
        update: attraction,
      });
    for (const route of routeTemplates) {
      await db.$transaction(async (tx) => {
        const data = {
          name: route.name,
          label: route.label,
          tags: route.tags,
          slug: route.id,
        };
        await tx.travelRoute.upsert({
          where: { id: route.id },
          create: { id: route.id, ...data },
          update: data,
        });
        await tx.routeStop.deleteMany({ where: { routeId: route.id } });
        await tx.routeStop.createMany({
          data: route.cityIds.map((cityId, position) => ({
            routeId: route.id,
            cityId,
            position,
          })),
        });
      });
    }
    for (const [key, options] of Object.entries(seededRoutes)) {
      const [fromCityId, toCityId] = key.split(":");
      for (const option of options) {
        const data = { fromCityId, toCityId, ...option };
        await db.catalogTransportSegment.upsert({
          where: {
            fromCityId_toCityId_mode: {
              fromCityId,
              toCityId,
              mode: option.mode,
            },
          },
          create: data,
          update: data,
        });
      }
    }
    console.info(
      `Seeded ${countries.length} countries, ${cities.length} cities and ${attractions.length} attractions.`,
    );
  } finally {
    await db.$disconnect();
  }
}
if (process.argv[1]?.replace(/\\/g, "/").endsWith("prisma/seed.ts"))
  seedCatalog().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
