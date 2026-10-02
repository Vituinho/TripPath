import { NextRequest, NextResponse } from "next/server";
import { getCities, loadCatalog } from "@/services/catalog-repository";
// Rich metadata is fetched only for the currently visible or selected cities.
export async function GET(request: NextRequest) {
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
    ids.some((id) => !/^[a-z0-9-]{1,80}$/.test(id))
  )
    return NextResponse.json(
      { error: "Choose 1–12 valid city IDs." },
      { status: 400 },
    );
  try {
    const catalog = await loadCatalog();
    if (
      ids.some((id) => !catalog.snapshot.cities.some((city) => city.id === id))
    )
      return NextResponse.json({ error: "Unknown city" }, { status: 400 });
    return NextResponse.json(
      {
        cities: await getCities(ids),
      },
      {
        headers: {
          "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        },
      },
    );
  } catch {
    return NextResponse.json({ error: "Catalog unavailable" }, { status: 503 });
  }
}
