CREATE TABLE "Region" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "introduction" TEXT NOT NULL,
  "image" TEXT NOT NULL,
  "minimumDays" INTEGER NOT NULL,
  "maximumDays" INTEGER NOT NULL,
  CONSTRAINT "Region_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Region_name_key" ON "Region"("name");
INSERT INTO "Region" ("id", "name", "introduction", "image", "minimumDays", "maximumDays") VALUES
 ('europe', 'Europe', 'Explore Europe.', '', 7, 18),
 ('africa', 'Africa', 'Explore Africa.', '', 7, 14),
 ('asia', 'Asia', 'Explore Asia.', '', 10, 21),
 ('south-america', 'South America', 'Explore South America.', '', 5, 14),
 ('north-america', 'North America', 'Explore North America.', '', 7, 14);
ALTER TABLE "Country" ADD COLUMN "regionId" TEXT NOT NULL DEFAULT 'europe';
ALTER TABLE "Country" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'EUR';
ALTER TABLE "Country" ADD CONSTRAINT "Country_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "City" ADD COLUMN "slug" TEXT;
UPDATE "City" SET "slug" = "id";
ALTER TABLE "City" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "City_slug_key" ON "City"("slug");
ALTER TABLE "City" ADD COLUMN "recommendedDaysMax" INTEGER NOT NULL DEFAULT 5;
ALTER TABLE "City" ADD COLUMN "attractionsAverage" INTEGER NOT NULL DEFAULT 65;
ALTER TABLE "City" ADD COLUMN "miscellaneousDaily" INTEGER NOT NULL DEFAULT 30;
ALTER TABLE "City" ADD COLUMN "regionalTransportDaily" INTEGER NOT NULL DEFAULT 20;
ALTER TABLE "City" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'EUR';
UPDATE "Country" SET "currency" = 'CHF' WHERE "id" = 'switzerland';
UPDATE "Country" SET "currency" = 'GBP' WHERE "id" = 'united-kingdom';
UPDATE "Country" SET "currency" = 'CZK' WHERE "id" = 'czech-republic';
UPDATE "City" SET "currency" = "Country"."currency" FROM "Country" WHERE "City"."countryId" = "Country"."id";
