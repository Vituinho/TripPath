import { getDb } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { calculateTrip } from "@/features/budget/cost-engine";
import { tripSchema } from "@/lib/validation";
import type { Trip } from "@/types/trip";
const include = {
  destinations: {
    orderBy: { position: "asc" as const },
    include: { attractions: true },
  },
  segments: true,
  budget: true,
};
export async function listTrips(userId: string): Promise<Trip[]> {
  const rows = await getDb().trip.findMany({
    where: { userId },
    include,
    orderBy: { updatedAt: "desc" },
  });
  return rows.map((row) =>
    tripSchema.parse({
      ...row,
      updatedAt: row.updatedAt.toISOString(),
      budget: row.budget?.limit ?? 15000,
      destinations: row.destinations.map((d) => ({
        cityId: d.cityId,
        days: d.days,
        style: d.style,
        attractionIds: d.attractions.map((a) => a.attractionId),
      })),
      transportPreferences: Object.fromEntries(
        row.segments.map((s) => [s.routeKey, s.mode]),
      ),
    }),
  );
}
export async function saveTrip(trip: Trip, userId: string) {
  const db = getDb(),
    cost = calculateTrip(trip);
  await db.$transaction(async (tx) => {
    await tx.user.upsert({
      where: { id: userId },
      create: {
        id: userId,
        email: `${userId}@device.trippath.invalid`,
        name: "Device traveler",
      },
      update: {},
    });
    const existing = await tx.trip.findUnique({
      where: { id: trip.id },
      select: { userId: true },
    });
    if (existing && existing.userId !== userId)
      throw new Error("Trip access denied");
    const fields = {
      name: trip.name,
      origin: trip.origin,
      startDate: trip.startDate,
      travelers: trip.travelers,
      style: trip.style,
      pace: trip.pace,
      interests: trip.interests,
      status: trip.status,
    };
    await tx.trip.upsert({
      where: { id: trip.id },
      create: { id: trip.id, userId, ...fields },
      update: fields,
    });
    await tx.tripDestination.deleteMany({ where: { tripId: trip.id } });
    await tx.transportSegment.deleteMany({ where: { tripId: trip.id } });
    for (const [position, destination] of trip.destinations.entries()) {
      await tx.tripDestination.create({
        data: {
          tripId: trip.id,
          cityId: destination.cityId,
          days: destination.days,
          style: destination.style,
          position,
          attractions: {
            create: destination.attractionIds.map((attractionId) => ({
              attractionId,
            })),
          },
        },
      });
    }
    for (const segment of cost.segments)
      await tx.transportSegment.create({
        data: {
          tripId: trip.id,
          routeKey: segment.key,
          fromCity: segment.from,
          toCity: segment.to,
          mode: segment.mode,
          cost: segment.cost,
          minutes: segment.minutes,
        },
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
  });
}
export async function removeTrip(id: string, userId: string) {
  await getDb().trip.deleteMany({ where: { id, userId } });
}
