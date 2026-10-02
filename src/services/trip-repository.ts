import { getDb } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { calculateTrip } from "@/features/budget/cost-engine";
import { tripSchema } from "@/lib/validation";
import { endDate } from "@/lib/trip-dates";
import { loadCatalog } from "./catalog-repository";
import { createMockTravelProvider } from "./travel-provider";
import type { Trip } from "@/types/trip";
const include = {
  destinations: {
    orderBy: { position: "asc" as const },
    include: { attractions: { orderBy: { position: "asc" as const } } },
  },
  segments: true,
  budget: true,
};
type TripRow = Prisma.TripGetPayload<{ include: typeof include }>;
export class TripAccessError extends Error {}
export class TripConflictError extends Error {}
export class InvalidTripCatalogError extends Error {}
function serializeTrip(row: TripRow): Trip {
  return tripSchema.parse({
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    costSnapshot: row.costSnapshot ?? undefined,
    budget: row.budget?.limit ?? 15000,
    destinations: row.destinations.map((destination) => ({
      cityId: destination.cityId,
      days: destination.days,
      style: destination.style,
      attractionIds: destination.attractions.map(
        (attraction) => attraction.attractionId,
      ),
    })),
    transportPreferences: Object.fromEntries(
      row.segments.map((segment) => [segment.routeKey, segment.mode]),
    ),
  });
}
export async function listTrips(ownerId: string): Promise<Trip[]> {
  return (
    await getDb().trip.findMany({
      where: { userId: ownerId },
      include,
      orderBy: { updatedAt: "desc" },
    })
  ).map(serializeTrip);
}
export async function getTrip(id: string, ownerId: string) {
  const row = await getDb().trip.findFirst({
    where: { id, userId: ownerId },
    include,
  });
  return row ? serializeTrip(row) : undefined;
}
export async function saveTrip(input: Trip, ownerId: string) {
  const trip = tripSchema.parse(input),
    db = getDb(),
    { snapshot } = await loadCatalog();
  const cityIndex = Object.fromEntries(
    snapshot.cities.map((city) => [city.id, city]),
  );
  const attractionIndex = Object.fromEntries(
    snapshot.attractions.map((attraction) => [attraction.id, attraction]),
  );
  if (
    trip.destinations.some(
      (destination) =>
        !Object.hasOwn(cityIndex, destination.cityId) ||
        destination.attractionIds.some(
          (id) =>
            !Object.hasOwn(attractionIndex, id) ||
            attractionIndex[id].cityId !== destination.cityId,
        ),
    )
  )
    throw new InvalidTripCatalogError(
      "Choose valid cities and attractions belonging to each stop.",
    );
  if (Date.parse(trip.updatedAt) > Date.now() + 300_000)
    throw new TripConflictError(
      "The edit timestamp is ahead of the server. Check your device clock.",
    );
  // Client totals and snapshots are never accepted as the persisted budget.
  const cost = calculateTrip(
    trip,
    createMockTravelProvider(
      cityIndex,
      snapshot.flightProfiles,
      snapshot.seededRoutes,
    ),
    { catalog: { cities: cityIndex, attractions: attractionIndex } },
  );
  return db.$transaction(
    async (tx) => {
      // Serialize concurrent writes to the same draft, including its first insert.
      await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtextextended(${trip.id}, 0))`;
      const existing = await tx.trip.findUnique({
        where: { id: trip.id },
        include,
      });
      if (existing && existing.userId !== ownerId)
        throw new TripAccessError(
          "This trip belongs to another device session.",
        );
      if (
        existing &&
        existing.clientUpdatedAt.getTime() > Date.parse(trip.updatedAt)
      )
        throw new TripConflictError(
          "A newer edit has already been saved. Reload the trip before replacing it.",
        );
      await tx.user.upsert({
        where: { id: ownerId },
        create: { id: ownerId },
        update: {},
      });
      const fields = {
        name: trip.name,
        origin: trip.origin,
        startDate: trip.startDate,
        endDate: endDate(trip.startDate, cost.days),
        travelers: trip.travelers,
        style: trip.style,
        pace: trip.pace,
        interests: trip.interests,
        status: trip.status,
        currency: "BRL",
        clientUpdatedAt: new Date(trip.updatedAt),
        costSnapshot: cost as unknown as Prisma.InputJsonValue,
      };
      await tx.trip.upsert({
        where: { id: trip.id },
        create: { id: trip.id, userId: ownerId, ...fields },
        update: fields,
      });
      await tx.tripDestination.deleteMany({ where: { tripId: trip.id } });
      await tx.transportSegment.deleteMany({ where: { tripId: trip.id } });
      const destinations = trip.destinations.map((destination, position) => ({
        id: crypto.randomUUID(),
        tripId: trip.id,
        cityId: destination.cityId,
        position,
        days: destination.days,
        style: destination.style,
      }));
      if (destinations.length)
        await tx.tripDestination.createMany({ data: destinations });
      const selections = trip.destinations.flatMap((destination, index) =>
        destination.attractionIds.map((attractionId, position) => ({
          destinationId: destinations[index].id,
          attractionId,
          position,
        })),
      );
      if (selections.length)
        await tx.tripAttraction.createMany({ data: selections });
      if (cost.segments.length)
        await tx.transportSegment.createMany({
          data: cost.segments.map((segment) => ({
            tripId: trip.id,
            routeKey: segment.key,
            fromCity: segment.from,
            toCity: segment.to,
            mode: segment.mode,
            cost: segment.cost,
            minutes: segment.minutes,
          })),
        });
      const budget = {
        limit: trip.budget,
        total: cost.total,
        breakdown: cost.breakdown as unknown as Prisma.InputJsonValue,
      };
      await tx.tripBudget.upsert({
        where: { tripId: trip.id },
        create: { tripId: trip.id, ...budget },
        update: budget,
      });
      return serializeTrip(
        await tx.trip.findUniqueOrThrow({ where: { id: trip.id }, include }),
      );
    },
    { timeout: 15_000 },
  );
}
export async function removeTrip(id: string, ownerId: string) {
  return getDb().trip.deleteMany({ where: { id, userId: ownerId } });
}
