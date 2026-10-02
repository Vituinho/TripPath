-- AlterTable
ALTER TABLE "Trip" ADD COLUMN     "endDate" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "TripAttraction" ADD COLUMN     "position" INTEGER NOT NULL DEFAULT 0;
