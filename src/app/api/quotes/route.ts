import { NextRequest, NextResponse } from "next/server";
import { tripSchema } from "@/lib/validation";
import { isSameOriginRequest } from "@/lib/request-origin";
import { getTripPrices } from "@/services/trip-prices";
export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const parsed = tripSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Invalid trip preferences" },
      { status: 400 },
    );
  try {
    return NextResponse.json(await getTripPrices(parsed.data), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Quotes unavailable. Catalog estimates remain available." },
      {
        status:
          error instanceof Error &&
          error.message === "Invalid catalog selection"
            ? 400
            : 503,
      },
    );
  }
}
