import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { preferencesSchema } from "@/lib/validation";
import { interests } from "@/types/trip";
import { isSameOriginRequest } from "@/lib/request-origin";
import { loadCatalog, scopeCatalog } from "@/services/catalog-repository";
import { generateSuggestions } from "@/features/trip-builder/trip-factory";
const schema = z.object({
  preferences: preferencesSchema,
  interests: z.array(z.enum(interests)).max(interests.length),
  countries: z.array(z.string().regex(/^[a-z0-9-]+$/)).max(60),
  days: z.number().int().min(3).max(30),
});
export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const result = schema.safeParse(await request.json().catch(() => null));
  if (!result.success)
    return NextResponse.json({ error: "Invalid preferences" }, { status: 400 });
  try {
    const data = await loadCatalog(),
      input = result.data;
    if (
      input.countries.some(
        (id) => !data.snapshot.countries.some((country) => country.id === id),
      )
    )
      return NextResponse.json({ error: "Unknown country" }, { status: 400 });
    const trips = generateSuggestions(
      { ...input.preferences, interests: input.interests },
      input.days,
      input.countries,
    );
    return NextResponse.json(
      {
        trips,
        catalog: scopeCatalog(
          data.snapshot,
          trips.flatMap((trip) =>
            trip.destinations.map((destination) => destination.cityId),
          ),
        ),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Suggestions unavailable. Please retry." },
      { status: 503 },
    );
  }
}
