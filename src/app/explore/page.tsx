import { loadCatalog, getCities } from "@/services/catalog-repository";
import type { Metadata } from "next";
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
export const metadata: Metadata = { title: "Explore the world" };
export default async function Explore({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await loadCatalog();
  const query = parseDiscovery(await searchParams),
    result = queryCatalog(query);
  await getCities(result.rows.map((row) => row.city.id));
  return (
    <div className="container page-content">
      <div className="page-heading">
        <p className="eyebrow">FOLLOW YOUR CURIOSITY</p>
        <h1>Explore the world</h1>
        <p>
          {cities.length} cities. {regions.length} regions. A path for every
          budget.
        </p>
      </div>
      <DiscoveryFilters query={query} />
      <section className="section compact-section">
        <div className="section-heading">
          <div>
            <h2>
              {query.q ? `Places for “${query.q}”` : "Find your next chapter"}
            </h2>
            <p>
              {result.total} destinations · estimates for {query.days} days,{" "}
              {query.travelers} traveler{query.travelers > 1 ? "s" : ""},{" "}
              {query.style}, from {query.origin}
            </p>
          </div>
        </div>
        <p className="estimate-note">
          Price levels use the full estimated trip cost. Daily ranges exclude
          arrival and return flights. Estimates include an allowance for
          attractions and regional travel. Prices are stored in BRL and shown in
          your display currency.
        </p>
        {result.rows.length ? (
          <div className="city-grid discovery-grid">
            {result.rows.map((row) => (
              <DiscoveryCard key={row.city.id} row={row} preferences={query} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>A different path might fit.</h2>
            <p>
              Try a shorter stay, another origin, a wider budget, or fewer
              filters.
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
          <h2>Countries to explore</h2>
          <div className="country-grid">
            {result.countries.map((c) => (
              <CountryCard country={c} key={c.id} />
            ))}
          </div>
        </section>
      )}
      {result.routes.length > 0 && (
        <section className="section compact-section">
          <h2>Routes with these places</h2>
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
