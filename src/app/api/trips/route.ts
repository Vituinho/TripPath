import { NextRequest, NextResponse } from "next/server";
import { tripSchema } from "@/lib/validation";
import { isSameOriginRequest } from "@/lib/request-origin";
import { deviceCookie, resolveOwner } from "@/services/device-session";
import {
  TripAccessError,
  TripConflictError,
  InvalidTripCatalogError,
} from "@/services/trip-repository";
export const runtime = "nodejs";
export async function GET() {
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ mode: "local", trips: [] });
  const session = await resolveOwner();
  if (!session)
    return NextResponse.json(
      { mode: "database", trips: [] },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  try {
    const { listTrips } = await import("@/services/trip-repository");
    return NextResponse.json(
      {
        mode: "database",
        trips: await listTrips(session.owner.id),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 },
    );
  }
}
export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const result = tripSchema.safeParse(body);
  if (!result.success)
    return NextResponse.json(
      { error: "Invalid trip", details: result.error.flatten() },
      { status: 400 },
    );
  if (!process.env.DATABASE_URL) return NextResponse.json({ mode: "local" });
  const session = (await resolveOwner(true))!;
  try {
    const { saveTrip } = await import("@/services/trip-repository");
    const trip = await saveTrip(result.data, session.owner.id);
    const response = NextResponse.json(
      { mode: "database", trip },
      { headers: { "Cache-Control": "private, no-store" } },
    );
    response.cookies.set(deviceCookie, session.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  } catch (error) {
    if (error instanceof TripAccessError)
      return NextResponse.json({ error: error.message }, { status: 403 });
    if (error instanceof TripConflictError)
      return NextResponse.json({ error: error.message }, { status: 409 });
    if (error instanceof InvalidTripCatalogError)
      return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json(
      { error: "Database save failed" },
      { status: 503 },
    );
  }
}
