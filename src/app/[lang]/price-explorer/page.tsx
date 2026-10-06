import { loadCatalog, getCities } from "@/services/catalog-repository";
import { LocalizedLink as Link } from "@/components/localized-link";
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
import { getLocale, getT } from "@/i18n/server";
import { localizePath, normalizeLocale } from "@/i18n/locale";
import { translate } from "@/i18n/messages";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return {
    title: translate(
      normalizeLocale(lang),
      "Where can I travel with my budget?",
    ),
  };
}
export default async function PriceExplorer({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const t = await getT();
  const locale = await getLocale();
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
        <p className="eyebrow">{t("TRAVEL FOR LESS. EXPERIENCE MORE.")}</p>
        <h1>
          {t("Where can I travel")}
          <br />
          {t("with my budget?")}
        </h1>
        <p>{t("Find a journey that starts with what you want to spend.")}</p>
      </div>
      <form
        className="budget-finder"
        action={localizePath("/price-explorer", locale)}
      >
        <div className="filter-fields">
          <BudgetInputs preferences={query} />
        </div>
        {query.region && (
          <input type="hidden" name="region" value={query.region} />
        )}
        <div className="filter-actions">
          <button className="button" type="submit">
            {t("Find affordable trips ↗")}
          </button>
          <label>
            <input
              type="checkbox"
              name="international"
              value="1"
              defaultChecked={query.international}
            />{" "}
            {t("International trips only")}
          </label>
          <Link
            className="text-link"
            href={queryHref("/price-explorer", query, {
              sort: "longest-stay",
              page: 1,
            })}
          >
            {t("Find the longest stay within my budget →")}
          </Link>
        </div>
      </form>
      <div className="budget-tiles">
        {[5000, 8000, 10000, 15000].map((b) => (
          <Link
            key={b}
            href={queryHref("/price-explorer", query, { budget: b, page: 1 })}
          >
            {t("For under")} {<Money value={b} />}
          </Link>
        ))}
      </div>
      <div className="finder-explanation">
        <strong>
          {t("{count} destinations have an estimated upper range within", {
            count: result.total,
          })}{" "}
          {<Money value={query.budget} />}.
        </strong>
        <p>
          {t("Calculated for")}{" "}
          {query.sort === "longest-stay"
            ? t("each destination’s longest stay within 30")
            : query.days}{" "}
          {t(
            "days, {travelers} travelers, {style}, from {origin}. Flights, room sharing, food, local transport, attractions, regional travel, insurance and miscellaneous costs are included. Ranges allow for variation in seeded flight and ground estimates; they are planning guidance, not booking offers.",
            {
              travelers: query.travelers,
              style: t(query.style),
              origin: query.origin,
            },
          )}
        </p>
      </div>
      <section className="section compact-section">
        <h2>
          {query.sort === "longest-stay"
            ? t("Make your budget last longer")
            : t("Best trips on a budget")}
        </h2>
        <p className="estimate-note">
          {t(
            "Daily cost is separate from the total cost to reach the destination. Compare both before choosing your path.",
          )}
        </p>
        {result.rows.length ? (
          <div className="discovery-grid">
            {result.rows.map((row) => (
              <DiscoveryCard row={row} preferences={query} key={row.city.id} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>{t("A small change opens new paths.")}</h2>
            <p>
              {t(
                "Try fewer days, a different origin, or a higher budget. You can also create a custom route.",
              )}
            </p>
            <Link className="button" href="/plan/builder">
              {t("Build my own trip ↗")}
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
          <h2>{t("A little more room in the budget")}</h2>
          <p className="estimate-note">
            {t(
              "These ranges overlap your budget, but their upper estimate exceeds it. Shortening the stay or changing the style may help.",
            )}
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
        {t("Explore every destination and price level →")}
      </Link>
    </div>
  );
}
