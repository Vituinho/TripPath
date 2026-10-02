import { NextRequest, NextResponse } from "next/server";
import { cityById, cityAttractions } from "@/data/travel";
// Rich metadata is fetched only for the currently visible or selected cities.
export function GET(request: NextRequest) {
  const ids = [
    ...new Set(
      (request.nextUrl.searchParams.get("ids") ?? "")
        .split(",")
        .filter(Boolean),
    ),
  ];
  if (
    !ids.length ||
    ids.length > 12 ||
    ids.some((id) => !Object.hasOwn(cityById, id))
  )
    return NextResponse.json(
      { error: "Choose 1–12 valid city IDs." },
      { status: 400 },
    );
  return NextResponse.json(
    {
      cities: ids.map((id) => ({
        ...cityById[id],
        attractions: cityAttractions(id),
      })),
    },
    {
      headers: {
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      },
    },
  );
}
