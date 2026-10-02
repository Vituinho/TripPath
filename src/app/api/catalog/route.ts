import { NextRequest, NextResponse } from "next/server";
import { loadCatalog, scopeCatalog } from "@/services/catalog-repository";
import { normalize } from "@/features/discovery/catalog-query";
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const ids = [
    ...new Set((params.get("ids") ?? "").split(",").filter(Boolean)),
  ];
  if (ids.length > 120 || ids.some((id) => !/^[a-z0-9-]{1,80}$/.test(id)))
    return NextResponse.json(
      { error: "Invalid city selection" },
      { status: 400 },
    );
  try {
    const { snapshot, mode } = await loadCatalog();
    if (ids.some((id) => !snapshot.cities.some((city) => city.id === id)))
      return NextResponse.json({ error: "Unknown city" }, { status: 400 });
    const q = normalize((params.get("q") ?? "").slice(0, 120)),
      country = params.get("country"),
      template = params.get("template") ?? "";
    const templateIds =
      snapshot.routeTemplates.find((route) => route.id === template)?.cityIds ??
      [];
    const matches = snapshot.cities.filter(
      (city) =>
        (!country || country === "all" || city.countryId === country) &&
        (!q ||
          normalize(
            `${city.name} ${snapshot.countries.find((country) => country.id === city.countryId)?.name} ${city.tags.join(" ")}`,
          ).includes(q)),
    );
    const pages = Math.max(1, Math.ceil(matches.length / 12));
    const page = Math.min(
      pages,
      Math.max(1, Math.floor(Number(params.get("page"))) || 1),
    );
    const visibleIds =
      params.get("selectedOnly") === "1"
        ? []
        : matches.slice((page - 1) * 12, page * 12).map((city) => city.id);
    const scope = scopeCatalog(
      snapshot,
      [...ids, ...templateIds, ...visibleIds],
      template,
    );
    return NextResponse.json(
      { catalog: scope, visibleIds, pages, page, total: matches.length, mode },
      {
        headers: {
          "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
        },
      },
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "Database unavailable. Start PostgreSQL and run migrations and seed.",
      },
      { status: 503 },
    );
  }
}
