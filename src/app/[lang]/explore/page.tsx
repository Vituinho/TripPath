import { loadCatalog, getCities } from "@/services/catalog-repository";
import { cities } from "@/data/travel";
import { regions } from "@/data/regions";
import { CountryCard, RouteCard } from "@/components/ui";
import {
  parseDiscovery,
  queryCatalog,
  type SearchParams,
} from "@/features/discovery/catalog-query";
import {
  DiscoveryCard,
  DiscoveryFilters,
  Pagination,
} from "@/features/discovery/components";
import { normalizeLocale } from "@/i18n/locale";
import { translate } from "@/i18n/messages";
import { getT } from "@/i18n/server";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return { title: translate(normalizeLocale(lang), "Explore the world") };
}
export default async function Explore({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const t = await getT();
  await loadCatalog();
  const query = parseDiscovery(await searchParams),
    result = queryCatalog(query);
  await getCities(result.rows.map((row) => row.city.id));
  return (
    <div className="container page-content">
      <div className="page-heading">
        <p className="eyebrow">{t("FOLLOW YOUR CURIOSITY")}</p>
        <h1>{t("Explore the world")}</h1>
        <p>
          {t("{cities} cities. {regions} regions. A path for every budget.", {
            cities: cities.length,
            regions: regions.length,
          })}
        </p>
      </div>
      <DiscoveryFilters query={query} />
      <section className="section compact-section">
        <div className="section-heading">
          <div>
            <h2>
              {query.q
                ? t("Places for “{query}”", { query: query.q })
                : t("Find your next chapter")}
            </h2>
            <p>
              {t(
                "{count} destinations · estimates for {days} days, {travelers} travelers, {style}, from {origin}",
                {
                  count: result.total,
                  days: query.days,
                  travelers: query.travelers,
                  style: t(query.style),
                  origin: query.origin,
                },
              )}
            </p>
          </div>
        </div>
        <p className="estimate-note">
          {t(
            "Price levels use the full estimated trip cost. Daily ranges exclude arrival and return flights. Estimates include an allowance for attractions and regional travel. Prices are stored in BRL and shown in your display currency.",
          )}
        </p>
        {result.rows.length ? (
          <div className="city-grid discovery-grid">
            {result.rows.map((row) => (
              <DiscoveryCard key={row.city.id} row={row} preferences={query} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>{t("A different path might fit.")}</h2>
            <p>
              {t(
                "Try a shorter stay, another origin, a wider budget, or fewer filters.",
              )}
            </p>
          </div>
        )}
        <Pagination
          query={query}
          path="/explore"
          pages={result.pages}
          page={result.page}
        />
      </section>
      {result.countries.length > 0 && (
        <section className="section compact-section">
          <h2>{t("Countries to explore")}</h2>
          <div className="country-grid">
            {result.countries.map((c) => (
              <CountryCard country={c} key={c.id} />
            ))}
          </div>
        </section>
      )}
      {result.routes.length > 0 && (
        <section className="section compact-section">
          <h2>{t("Routes with these places")}</h2>
          <div className="route-grid">
            {result.routes.map((r) => (
              <RouteCard
                templateId={r.id}
                preferences={query}
                days={query.days}
                key={r.id}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
