import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { tripSchema } from "@/lib/validation";
import { isSameOriginRequest } from "@/lib/request-origin";
export const runtime = "nodejs";
const cookieName = "trippath-device";
export async function GET() {
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ mode: "local", trips: [] });
  const userId = (await cookies()).get(cookieName)?.value;
  if (!userId) return NextResponse.json({ mode: "database", trips: [] });
  try {
    const { listTrips } = await import("@/services/trip-repository");
    return NextResponse.json({
      mode: "database",
      trips: await listTrips(userId),
    });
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
  const jar = await cookies(),
    userId = jar.get(cookieName)?.value ?? crypto.randomUUID();
  try {
    const { saveTrip } = await import("@/services/trip-repository");
    await saveTrip(result.data, userId);
    const response = NextResponse.json({ mode: "database" });
    response.cookies.set(cookieName, userId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Database save failed" },
      { status: 503 },
    );
  }
}
