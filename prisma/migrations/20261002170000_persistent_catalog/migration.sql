-- AlterTable
ALTER TABLE "Attraction" ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "longitude" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "Country" ADD COLUMN     "flightMinutes" INTEGER NOT NULL DEFAULT 660,
ADD COLUMN     "flightRoundTrip" INTEGER NOT NULL DEFAULT 4750;

-- AlterTable
ALTER TABLE "Trip" ADD COLUMN     "clientUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "costSnapshot" JSONB,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "currency" TEXT NOT NULL DEFAULT 'BRL';

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "email" DROP NOT NULL;

-- CreateTable
CREATE TABLE "CityCostProfile" (
    "cityId" TEXT NOT NULL,
    "style" TEXT NOT NULL,
    "accommodation" INTEGER NOT NULL,
    "food" INTEGER NOT NULL,
    "transport" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'BRL',
    "provider" TEXT NOT NULL DEFAULT 'TripPath seed',
    "source" TEXT NOT NULL DEFAULT 'estimated',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CityCostProfile_pkey" PRIMARY KEY ("cityId","style")
);

-- CreateTable
CREATE TABLE "TravelRoute" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "tags" TEXT[],

    CONSTRAINT "TravelRoute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RouteStop" (
    "routeId" TEXT NOT NULL,
    "cityId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "RouteStop_pkey" PRIMARY KEY ("routeId","position")
);

-- CreateTable
CREATE TABLE "CatalogTransportSegment" (
    "fromCityId" TEXT NOT NULL,
    "toCityId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "cost" INTEGER NOT NULL,
    "minutes" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'BRL',
    "provider" TEXT NOT NULL DEFAULT 'TripPath seed',
    "source" TEXT NOT NULL DEFAULT 'estimated',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CatalogTransportSegment_pkey" PRIMARY KEY ("fromCityId","toCityId","mode")
);

-- CreateIndex
CREATE UNIQUE INDEX "TravelRoute_slug_key" ON "TravelRoute"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "RouteStop_routeId_cityId_key" ON "RouteStop"("routeId", "cityId");

-- CreateIndex
CREATE INDEX "Attraction_cityId_idx" ON "Attraction"("cityId");

-- CreateIndex
CREATE INDEX "City_countryId_idx" ON "City"("countryId");

-- CreateIndex
CREATE INDEX "Trip_userId_updatedAt_idx" ON "Trip"("userId", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "TripDestination_tripId_position_key" ON "TripDestination"("tripId", "position");

-- AddForeignKey
ALTER TABLE "CityCostProfile" ADD CONSTRAINT "CityCostProfile_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteStop" ADD CONSTRAINT "RouteStop_routeId_fkey" FOREIGN KEY ("routeId") REFERENCES "TravelRoute"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteStop" ADD CONSTRAINT "RouteStop_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CatalogTransportSegment" ADD CONSTRAINT "CatalogTransportSegment_fromCityId_fkey" FOREIGN KEY ("fromCityId") REFERENCES "City"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CatalogTransportSegment" ADD CONSTRAINT "CatalogTransportSegment_toCityId_fkey" FOREIGN KEY ("toCityId") REFERENCES "City"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
