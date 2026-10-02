import { loadCatalog, getCities } from "@/services/catalog-repository";
import { TravelImage } from "@/components/travel-image";
import { Money } from "@/components/money";
import Link from "next/link";
import { notFound } from "next/navigation";
import { regions, regionById } from "@/data/regions";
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
export async function generateStaticParams() {
  await loadCatalog();
  return regions.map((r) => ({ region: r.id }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ region: string }>;
}) {
  const { region } = await params;
  return { title: `Explore ${regionById[region]?.name ?? "the world"}` };
}
export default async function RegionPage({
  params,
  searchParams,
}: {
  params: Promise<{ region: string }>;
  searchParams: Promise<SearchParams>;
}) {
  await loadCatalog();
  const { region: id } = await params;
  if (!Object.hasOwn(regionById, id)) notFound();
  const region = regionById[id],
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
            EXPLORE THE WORLD / {region.name.toUpperCase()}
          </Link>
          <h1>{region.name}, your way.</h1>
          <p>{region.introduction}</p>
          <p>
            {regional.length} cities · {localCountries.length} countries ·
            suggested regional journey: {region.recommendedDays[0]}–
            {region.recommendedDays[1]} days
          </p>
        </div>
        <TravelImage src={region.image} alt={region.name} />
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
            Find trips under <Money value={b} />
          </Link>
        ))}
      </div>
      <DiscoveryFilters query={query} path={path} fixedRegion />
      <section className="section compact-section">
        <h2>{result.total} paths to discover</h2>
        <p className="estimate-note">
          Current estimates: {query.days} days · {query.travelers} travelers ·{" "}
          {query.style} · from {query.origin}. Flights included in total ranges.
        </p>
        {result.total ? (
          <div className="discovery-grid">
            {result.rows.map((row) => (
              <DiscoveryCard key={row.city.id} row={row} preferences={query} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>Widen your horizons.</h2>
            <p>
              Adjust the filters to find more destinations in {region.name}.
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
        { title: "Cheapest destinations", rows: cheapest },
        { title: "Popular destinations · varied experiences", rows: popular },
        { title: "Premium destinations · room to splurge", rows: premium },
      ].map((section) => (
        <section className="section compact-section" key={section.title}>
          <h2>{section.title}</h2>
          <p className="estimate-note">
            Regional selections for your origin, duration, travelers and style.
            Price describes spending, not the quality of your journey.
          </p>
          <div className="discovery-grid">
            {section.rows.map((row) => (
              <DiscoveryCard key={row.city.id} row={row} preferences={base} />
            ))}
          </div>
        </section>
      ))}
      <section className="section compact-section">
        <h2>Countries in {region.name}</h2>
        <div className="country-grid">
          {localCountries.map((c) => (
            <CountryCard country={c} key={c.id} />
          ))}
        </div>
      </section>
      <section className="section compact-section">
        <h2>Suggested routes</h2>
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
            Choose a city and build your own regional route →
          </Link>
        )}
      </section>
    </div>
  );
}
