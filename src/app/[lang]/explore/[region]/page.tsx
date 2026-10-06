import { loadCatalog, getCities } from "@/services/catalog-repository";
import { TravelImage } from "@/components/travel-image";
import { Money } from "@/components/money";
import { LocalizedLink as Link } from "@/components/localized-link";
import { notFound } from "next/navigation";
import { regionById } from "@/data/regions";
import { countries, routeTemplates, cityById } from "@/data/travel";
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
  queryHref,
} from "@/features/discovery/components";
import { getT } from "@/i18n/server";
import { normalizeLocale } from "@/i18n/locale";
import { translate } from "@/i18n/messages";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; region: string }>;
}) {
  const { lang, region } = await params;
  const locale = normalizeLocale(lang);
  return {
    title: translate(locale, "Explore {region}", {
      region: regionById[region]?.name ?? translate(locale, "the world"),
    }),
  };
}
export default async function RegionPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string; region: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const t = await getT();
  await loadCatalog();
  const { region: id } = await params;
  if (!Object.hasOwn(regionById, id)) notFound();
  const region = regionById[id],
    regionName = t(region.name),
    query = parseDiscovery({ ...(await searchParams), region: id }),
    result = queryCatalog(query);
  const base = {
    ...query,
    region: id,
    q: "",
    country: "",
    levels: [],
    interests: [],
    onlyAffordable: false,
    page: 1,
  };
  const regional = queryCatalog(base).all,
    cheapest = [...regional]
      .sort((a, b) => a.cost.total - b.cost.total)
      .slice(0, 3),
    premium = [...regional]
      .sort((a, b) => b.cost.total - a.cost.total)
      .slice(0, 3);
  const popular = [...regional]
    .sort(
      (a, b) =>
        b.city.recommendedDays - a.city.recommendedDays ||
        b.city.tags.length - a.city.tags.length,
    )
    .filter(
      (r) =>
        !cheapest.some((c) => c.city.id === r.city.id) &&
        !premium.some((c) => c.city.id === r.city.id),
    )
    .slice(0, 3);
  const localCountries = countries.filter((c) => c.regionId === id),
    routes = routeTemplates
      .filter((r) => r.cityIds.every((city) => cityById[city].regionId === id))
      .slice(0, 3);
  await getCities(
    [...result.rows, ...cheapest, ...popular, ...premium].map(
      (row) => row.city.id,
    ),
  );
  const path = `/explore/${id}`;
  return (
    <div className="container page-content">
      <div className="region-heading">
        <div>
          <Link className="eyebrow" href="/explore">
            {t("EXPLORE THE WORLD")} / {regionName.toUpperCase()}
          </Link>
          <h1>{t("{region}, your way.", { region: regionName })}</h1>
          <p>{t(region.introduction)}</p>
          <p>
            {t(
              "{cities} cities · {countries} countries · suggested regional journey: {min}–{max} days",
              {
                cities: regional.length,
                countries: localCountries.length,
                min: region.recommendedDays[0],
                max: region.recommendedDays[1],
              },
            )}
          </p>
        </div>
        <TravelImage src={region.image} alt={regionName} />
      </div>
      <div className="budget-tiles">
        {[5000, 8000, 10000, 15000].map((b) => (
          <Link
            key={b}
            href={queryHref(path, query, {
              budget: b,
              affordable: "1",
              sort: "total-asc",
              page: 1,
            })}
          >
            {t("Find trips under")} <Money value={b} />
          </Link>
        ))}
      </div>
      <DiscoveryFilters query={query} path={path} fixedRegion />
      <section className="section compact-section">
        <h2>{t("{count} paths to discover", { count: result.total })}</h2>
        <p className="estimate-note">
          {t(
            "Current estimates: {days} days · {travelers} travelers · {style} · from {origin}. Flights included in total ranges.",
            {
              days: query.days,
              travelers: query.travelers,
              style: t(query.style),
              origin: query.origin,
            },
          )}
        </p>
        {result.total ? (
          <div className="discovery-grid">
            {result.rows.map((row) => (
              <DiscoveryCard key={row.city.id} row={row} preferences={query} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>{t("Widen your horizons.")}</h2>
            <p>
              {t("Adjust the filters to find more destinations in {region}.", {
                region: regionName,
              })}
            </p>
          </div>
        )}
        <Pagination
          query={query}
          path={path}
          pages={result.pages}
          page={result.page}
        />
      </section>
      {[
        { title: t("Cheapest destinations"), rows: cheapest },
        {
          title: t("Popular destinations · varied experiences"),
          rows: popular,
        },
        { title: t("Premium destinations · room to splurge"), rows: premium },
      ].map((section) => (
        <section className="section compact-section" key={section.title}>
          <h2>{section.title}</h2>
          <p className="estimate-note">
            {t(
              "Regional selections for your origin, duration, travelers and style. Price describes spending, not the quality of your journey.",
            )}
          </p>
          <div className="discovery-grid">
            {section.rows.map((row) => (
              <DiscoveryCard key={row.city.id} row={row} preferences={base} />
            ))}
          </div>
        </section>
      ))}
      <section className="section compact-section">
        <h2>{t("Countries in {region}", { region: regionName })}</h2>
        <div className="country-grid">
          {localCountries.map((c) => (
            <CountryCard country={c} key={c.id} />
          ))}
        </div>
      </section>
      <section className="section compact-section">
        <h2>{t("Suggested routes")}</h2>
        {routes.length ? (
          <div className="route-grid">
            {routes.map((r) => (
              <RouteCard templateId={r.id} preferences={query} key={r.id} />
            ))}
          </div>
        ) : (
          <Link
            href={queryHref("/explore", query, { page: 1 })}
            className="text-link"
          >
            {t("Choose a city and build your own regional route →")}
          </Link>
        )}
      </section>
    </div>
  );
}
