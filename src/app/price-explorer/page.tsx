import { loadCatalog, getCities } from "@/services/catalog-repository";
import type { Metadata } from "next";
import Link from "next/link";
import {
  parseDiscovery,
  queryCatalog,
  type SearchParams,
} from "@/features/discovery/catalog-query";
import {
  BudgetInputs,
  DiscoveryCard,
  Pagination,
  queryHref,
} from "@/features/discovery/components";
import { Money } from "@/components/money";
export const metadata: Metadata = {
  title: "Where can I travel with my budget?",
};
export default async function PriceExplorer({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await loadCatalog();
  const params = await searchParams,
    query = parseDiscovery({
      ...params,
      affordable: "1",
      sort: params.sort ?? "total-asc",
    }),
    result = queryCatalog(query);
  const broader = queryCatalog({
      ...query,
      onlyAffordable: false,
      page: 1,
    }).all,
    near = broader
      .filter((r) => r.low <= query.budget && r.high > query.budget)
      .slice(0, 3);
  await getCities([...result.rows, ...near].map((row) => row.city.id));
  return (
    <div className="container page-content">
      <div className="page-heading">
        <p className="eyebrow">TRAVEL FOR LESS. EXPERIENCE MORE.</p>
        <h1>
          Where can I travel
          <br />
          with my budget?
        </h1>
        <p>Find a journey that starts with what you want to spend.</p>
      </div>
      <form className="budget-finder" action="/price-explorer">
        <div className="filter-fields">
          <BudgetInputs preferences={query} />
        </div>
        {query.region && (
          <input type="hidden" name="region" value={query.region} />
        )}
        <div className="filter-actions">
          <button className="button" type="submit">
            Find affordable trips ↗
          </button>
          <label>
            <input
              type="checkbox"
              name="international"
              value="1"
              defaultChecked={query.international}
            />{" "}
            International trips only
          </label>
          <Link
            className="text-link"
            href={queryHref("/price-explorer", query, {
              sort: "longest-stay",
              page: 1,
            })}
          >
            Find the longest stay within my budget →
          </Link>
        </div>
      </form>
      <div className="budget-tiles">
        {[5000, 8000, 10000, 15000].map((b) => (
          <Link
            key={b}
            href={queryHref("/price-explorer", query, { budget: b, page: 1 })}
          >
            For under {<Money value={b} />}
          </Link>
        ))}
      </div>
      <div className="finder-explanation">
        <strong>
          {result.total} destinations have an estimated upper range within{" "}
          {<Money value={query.budget} />}.
        </strong>
        <p>
          Calculated for{" "}
          {query.sort === "longest-stay"
            ? "each destination’s longest stay within 30"
            : query.days}{" "}
          days, {query.travelers} traveler
          {query.travelers > 1 ? "s" : ""}, {query.style}, from {query.origin}.
          Flights, room sharing, food, local transport, attractions, regional
          travel, insurance and miscellaneous costs are included. Ranges allow
          for variation in seeded flight and ground estimates; they are planning
          guidance, not booking offers.
        </p>
      </div>
      <section className="section compact-section">
        <h2>
          {query.sort === "longest-stay"
            ? "Make your budget last longer"
            : "Best trips on a budget"}
        </h2>
        <p className="estimate-note">
          Daily cost is separate from the total cost to reach the destination.
          Compare both before choosing your path.
        </p>
        {result.rows.length ? (
          <div className="discovery-grid">
            {result.rows.map((row) => (
              <DiscoveryCard row={row} preferences={query} key={row.city.id} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>A small change opens new paths.</h2>
            <p>
              Try fewer days, a different origin, or a higher budget. You can
              also create a custom route.
            </p>
            <Link className="button" href="/plan/builder">
              Build my own trip ↗
            </Link>
          </div>
        )}
        <Pagination
          query={query}
          path="/price-explorer"
          pages={result.pages}
          page={result.page}
        />
      </section>
      {near.length > 0 && (
        <section className="section compact-section">
          <h2>A little more room in the budget</h2>
          <p className="estimate-note">
            These ranges overlap your budget, but their upper estimate exceeds
            it. Shortening the stay or changing the style may help.
          </p>
          <div className="discovery-grid">
            {near.map((row) => (
              <DiscoveryCard row={row} preferences={query} key={row.city.id} />
            ))}
          </div>
        </section>
      )}
      <Link
        className="text-link"
        href={queryHref("/explore", query, { affordable: "", page: 1 })}
      >
        Explore every destination and price level →
      </Link>
    </div>
  );
}
