import { NextRequest, NextResponse } from "next/server";
import { getPlaces } from "@/services/trip-prices";
export async function GET(request: NextRequest) {
  const cityId = request.nextUrl.searchParams.get("city") ?? "";
  if (!/^[a-z0-9-]{1,80}$/.test(cityId))
    return NextResponse.json({ error: "Invalid city" }, { status: 400 });
  try {
    return NextResponse.json(
      { places: await getPlaces(cityId) },
      { headers: { "Cache-Control": "public, max-age=3600" } },
    );
  } catch {
    return NextResponse.json({ error: "Places unavailable" }, { status: 503 });
  }
}
