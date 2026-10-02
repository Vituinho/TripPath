import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { isSameOriginRequest } from "@/lib/request-origin";
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSameOriginRequest(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ mode: "local" });
  const userId = (await cookies()).get("trippath-device")?.value;
  if (!userId)
    return NextResponse.json({ error: "No device session" }, { status: 401 });
  try {
    const { removeTrip } = await import("@/services/trip-repository");
    await removeTrip((await params).id, userId);
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Database delete failed" },
      { status: 503 },
    );
  }
}
