import { NextRequest, NextResponse } from "next/server";
import { isSameOriginRequest } from "@/lib/request-origin";
import { resolveOwner } from "@/services/device-session";
import { z } from "zod";
const idSchema = z.string().uuid();
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = idSchema.safeParse((await params).id);
  if (!id.success)
    return NextResponse.json({ error: "Invalid trip ID" }, { status: 400 });
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ mode: "local", trip: null });
  const session = await resolveOwner();
  if (!session)
    return NextResponse.json(
      { error: "Trip not found on this device" },
      { status: 404 },
    );
  try {
    const { getTrip } = await import("@/services/trip-repository");
    const trip = await getTrip(id.data, session.owner.id);
    return NextResponse.json(
      { trip },
      {
        status: trip ? 200 : 404,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 },
    );
  }
}
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSameOriginRequest(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ mode: "local" });
  const session = await resolveOwner();
  if (!session)
    return NextResponse.json({ error: "No device session" }, { status: 401 });
  try {
    const { removeTrip } = await import("@/services/trip-repository");
    const id = idSchema.safeParse((await params).id);
    if (!id.success)
      return NextResponse.json({ error: "Invalid trip ID" }, { status: 400 });
    await removeTrip(id.data, session.owner.id);
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Database delete failed" },
      { status: 503 },
    );
  }
}
