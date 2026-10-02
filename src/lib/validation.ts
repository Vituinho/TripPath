import { z } from "zod";
import { attractionById, origins } from "@/data/travel-core";
import { interests, styles } from "@/types/trip";
import { isDate } from "./trip-dates";
import { provenanceSchema } from "@/services/provider-contracts";
const transportOptionSchema = z.object({
  mode: z.enum(["Train", "Flight", "Bus"]),
  cost: z.number().nonnegative(),
  minutes: z.number().int().nonnegative(),
});
export const tripCostSchema = z.object({
  sourceInfo: z
    .object({
      flights: z.array(provenanceSchema),
      accommodation: z.array(provenanceSchema),
      intercityTransport: z.array(provenanceSchema),
      localTransport: z.array(provenanceSchema),
      food: z.array(provenanceSchema),
      attractions: z.array(provenanceSchema),
      insurance: z.array(provenanceSchema),
      miscellaneous: z.array(provenanceSchema),
    })
    .optional(),
  total: z.number().nonnegative(),
  remaining: z.number(),
  days: z.number().int().nonnegative(),
  nights: z.number().int().nonnegative(),
  breakdown: z.object({
    flights: z.number().nonnegative(),
    accommodation: z.number().nonnegative(),
    intercityTransport: z.number().nonnegative(),
    localTransport: z.number().nonnegative(),
    food: z.number().nonnegative(),
    attractions: z.number().nonnegative(),
    insurance: z.number().nonnegative(),
    miscellaneous: z.number().nonnegative(),
  }),
  segments: z.array(
    transportOptionSchema.extend({
      from: z.string(),
      to: z.string(),
      key: z.string(),
      options: z.array(transportOptionSchema),
    }),
  ),
});
export const destinationSchema = z
  .object({
    cityId: z.string().regex(/^[a-z0-9-]{1,80}$/, "Invalid city ID"),
    days: z.number().int().min(1).max(30),
    style: z.enum(styles),
    attractionIds: z.array(z.string()).max(30),
  })
  .superRefine((destination, ctx) => {
    if (
      new Set(destination.attractionIds).size !==
      destination.attractionIds.length
    )
      ctx.addIssue({
        code: "custom",
        message: "Duplicate attraction",
        path: ["attractionIds"],
      });
    if (
      destination.attractionIds.some(
        (id) =>
          Object.hasOwn(attractionById, id) &&
          attractionById[id].cityId !== destination.cityId,
      )
    )
      ctx.addIssue({
        code: "custom",
        message: "Attraction does not belong to this city",
        path: ["attractionIds"],
      });
  });
export const tripSchema = z
  .object({
    id: z.string().uuid(),
    name: z.string().trim().min(1).max(100),
    origin: z
      .string()
      .refine(
        (origin) => Object.hasOwn(origins, origin),
        "Choose a supported origin",
      ),
    startDate: z.string().refine((value) => isDate(value), "Invalid date"),
    travelers: z.number().int().min(1).max(12),
    budget: z.number().int().min(1000).max(1000000),
    style: z.enum(styles),
    pace: z.enum(["Relaxed", "Balanced", "Fast"]),
    interests: z.array(z.enum(interests)).max(interests.length),
    destinations: z.array(destinationSchema).max(120),
    transportPreferences: z.record(
      z.string(),
      z.enum(["Train", "Flight", "Bus"]),
    ),
    updatedAt: z.string().datetime(),
    createdAt: z.string().datetime().optional(),
    endDate: z.string().refine(isDate, "Invalid end date").optional(),
    costSnapshot: tripCostSchema.optional(),
    currency: z.literal("BRL").optional(),
    status: z.literal("Draft"),
  })
  .refine(
    (trip) =>
      new Set(trip.destinations.map((d) => d.cityId)).size ===
      trip.destinations.length,
    "A city can only be added once",
  );
export const preferencesSchema = z
  .object({
    origin: z.string(),
    days: z.number().int().min(3).max(30),
    travelers: z.number().int().min(1).max(12),
    budget: z.number().int().min(1000).max(1000000),
    startDate: z.string(),
    endDate: z.string(),
    style: z.enum(styles),
    pace: z.enum(["Relaxed", "Balanced", "Fast"]),
  })
  .refine(
    (value) =>
      !value.endDate ||
      (Boolean(value.startDate) && value.endDate >= value.startDate),
    { path: ["endDate"], message: "End date must follow the start date" },
  );
export type PreferencesForm = z.infer<typeof preferencesSchema>;
