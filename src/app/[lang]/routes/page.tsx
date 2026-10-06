import { loadCatalog } from "@/services/catalog-repository";
import { routeTemplates, cityById, countryById } from "@/data/travel";
import {
  parseDiscovery,
  searchIntent,
  normalize,
  type SearchParams,
} from "@/features/discovery/catalog-query";
import { DiscoveryFilters, queryHref } from "@/features/discovery/components";
import { describeRoute, longestRouteStay } from "@/features/discovery/routes";
import { originLocations } from "@/data/origin-locations";
import { priceRank } from "@/features/budget/price-levels";
import { RouteCard } from "@/components/ui";
import { LocalizedLink as Link } from "@/components/localized-link";
import { normalizeLocale } from "@/i18n/locale";
import { translate } from "@/i18n/messages";
import { getT } from "@/i18n/server";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return {
    title: translate(normalizeLocale(lang), "Global routes for every budget"),
  };
}
export default async function RoutesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const t = await getT();
  await loadCatalog();
  const q = parseDiscovery(await searchParams),
    intent = searchIntent(q.q),
    region = q.region || intent.region;
  const results = routeTemplates
    .filter(
      (r) =>
        (q.sort === "longest-stay" || r.cityIds.length <= q.days) &&
        (!region ||
          r.cityIds.every((id) => cityById[id].regionId === region)) &&
        (!q.country ||
          r.cityIds.some((id) => cityById[id].countryId === q.country)) &&
        q.interests.every((i) => r.tags.includes(i)) &&
        (!intent.interest || r.tags.includes(intent.interest)) &&
        (!intent.text ||
          normalize(
            [
              r.name,
              ...r.cityIds.map((id) => cityById[id].name),
              ...r.cityIds.map(
                (id) => countryById[cityById[id].countryId].name,
              ),
            ].join(" "),
          ).includes(intent.text)),
    )
    .map((r) => {
      const longestDays =
        q.sort === "longest-stay" ? longestRouteStay(r.id, q) : undefined;
      return { ...describeRoute(r.id, q, longestDays || q.days), longestDays };
    })
    .filter(
      (r) =>
        (!q.levels.length || q.levels.includes(r.priceLevel)) &&
        (q.sort !== "longest-stay" || (r.longestDays ?? 0) > 0) &&
        (!q.onlyAffordable || r.high <= q.budget) &&
        (!intent.cheap || priceRank(r.priceLevel) <= 2) &&
        (!q.international ||
          r.countries.some(
            (c) => c.id !== originLocations[q.origin].countryId,
          )),
    );
  results.sort((a, b) => {
    if (q.sort === "total-desc") return b.cost.total - a.cost.total;
    if (q.sort === "daily-asc") return a.dailyCost - b.dailyCost;
    if (q.sort === "travel-time") return a.travelMinutes - b.travelMinutes;
    if (q.sort === "longest-stay")
      return (
        (b.longestDays ?? 0) - (a.longestDays ?? 0) ||
        a.cost.total - b.cost.total
      );
    return a.cost.total - b.cost.total;
  });
  const pages = Math.max(1, Math.ceil(results.length / 9)),
    page = Math.min(q.page, pages);
  return (
    <div className="container page-content">
      <div className="page-heading">
        <p className="eyebrow">{t("GOOD ROUTES. GREAT STORIES.")}</p>
        <h1>{t("A world of connected journeys.")}</h1>
        <p>
          {t(
            "Affordable adventures, city stories and premium paths across five regions.",
          )}
        </p>
      </div>
      <DiscoveryFilters query={q} path="/routes" />
      <section className="section compact-section">
        <h2>
          {t("{count} routes for your kind of trip", { count: results.length })}
        </h2>
        <p className="estimate-note">
          {t(
            "Route totals include flights from {origin}, transport between cities and daily spending for {travelers} travelers over {days} days in {style} style. The builder lets you customize every stop.",
            {
              origin: q.origin,
              travelers: q.travelers,
              days: q.days,
              style: t(q.style),
            },
          )}
        </p>
        <div className="route-grid">
          {results.slice((page - 1) * 9, page * 9).map((r, i) => (
            <RouteCard
              templateId={r.template.id}
              preferences={q}
              days={r.cost.days}
              index={i}
              key={r.template.id}
            />
          ))}
        </div>
        {!results.length && (
          <div className="empty-state">
            <h2>{t("Give your route a little more room.")}</h2>
            <p>{t("Try more days, fewer filters, or a custom itinerary.")}</p>
            <Link className="button" href="/plan/builder">
              {t("Build my own route ↗")}
            </Link>
          </div>
        )}
        {pages > 1 && (
          <nav className="pagination">
            {page > 1 && (
              <Link
                className="chip"
                href={queryHref("/routes", q, { page: page - 1 })}
              >
                {t("Previous")}
              </Link>
            )}
            <span>{t("Page {page} of {pages}", { page, pages })}</span>
            {page < pages && (
              <Link
                className="chip"
                href={queryHref("/routes", q, { page: page + 1 })}
              >
                {t("Next routes →")}
              </Link>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}
