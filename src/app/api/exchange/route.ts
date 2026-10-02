import { NextResponse } from "next/server";
import { getExchangeRates } from "@/services/exchange-provider";
export async function GET() {
  return NextResponse.json(await getExchangeRates(), {
    headers: {
      "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
    },
  });
}
