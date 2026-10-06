import { TravelImage } from "@/components/travel-image";
import { cityImageProps } from "@/lib/city-image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { countries, countryById } from "@/data/travel";
import { origins } from "@/data/travel-core";
import { regions, regionById } from "@/data/regions";
import {
  priceLabels,
  priceLevels,
  discoverySorts,
  sortLabels,
} from "@/types/catalog";
import { styles, interests } from "@/types/trip";
import { Money } from "@/components/money";
import { preferenceParams, type EstimatePreferences } from "./estimates";
import type { DiscoveryQuery, queryCatalog } from "./catalog-query";
export type DestinationResult = ReturnType<typeof queryCatalog>["rows"][number];
export function DiscoveryCard({
  row,
  preferences,
}: {
  row: DestinationResult;
  preferences: EstimatePreferences;
}) {
  const { city } = row,
    country = countryById[city.countryId],
    params = preferenceParams({ ...preferences, days: row.cost.days });
  return (
    <article className="city-card discovery-card">
      <Link
        className="card-photo"
        href={`/destinations/cities/${city.slug}?${params}`}
      >
        <TravelImage
          {...cityImageProps(city, country)}
          loading="lazy"
        />
        <span
          className={`photo-badge price-level price-${row.priceLevel.toLowerCase()}`}
        >
          {priceLabels[row.priceLevel]}
        </span>
      </Link>
      <div className="card-body">
        <p className="eyebrow">
          {country.flag} {country.name} · {regionById[city.regionId]?.name}
        </p>
        <h3>
          {city.name}
          <ArrowUpRight size={18} />
        </h3>
        <p>{city.description}</p>
        <div className="tag-row">
          {city.tags.slice(0, 3).map((t) => (
            <span className="tag" key={t}>
              {t.replaceAll("-", " ")}
            </span>
          ))}
        </div>
        <dl className="destination-facts">
          <div>
            <dt>Daily estimate · all travelers</dt>
            <dd>
              {<Money value={row.dailyLow} />}–{<Money value={row.dailyHigh} />}
            </dd>
          </div>
          <div>
            <dt>Suggested stay</dt>
            <dd>
              {city.recommendedDays}–{city.recommendedDaysMax} days
            </dd>
          </div>
        </dl>
        <div className="discovery-total">
          <small>
            {row.cost.days} days · {preferences.travelers} traveler
            {preferences.travelers > 1 ? "s" : ""} · flights included
          </small>
          <strong>
            {<Money value={row.low} />}–{<Money value={row.high} />}
          </strong>
          <small>
            From {preferences.origin} · {preferences.style}
          </small>
        </div>
        <p className="cost-explanation">{row.explanation}</p>
        {row.longestDays !== undefined && (
          <p className="tag">
            Up to {row.longestDays} days within this budget · capped at 30
          </p>
        )}
        <Link
          href={`/destinations/cities/${city.slug}?${params}`}
          className="text-link"
        >
          Explore {city.name}
          <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}
export function queryHref(
  path: string,
  q: DiscoveryQuery,
  patch: Record<string, string | number>,
) {
  const p = preferenceParams(q);
  if (q.q) p.set("q", q.q);
  if (q.region) p.set("region", q.region);
  if (q.country) p.set("country", q.country);
  q.levels.forEach((l) => p.append("level", l));
  q.interests.forEach((i) => p.append("interest", i));
  p.set("sort", q.sort);
  if (q.onlyAffordable) p.set("affordable", "1");
  if (q.international) p.set("international", "1");
  Object.entries(patch).forEach(([k, v]) =>
    v === "" ? p.delete(k) : p.set(k, String(v)),
  );
  return `${path}?${p}`;
}
export function BudgetInputs({
  preferences: p,
}: {
  preferences: EstimatePreferences;
}) {
  return (
    <>
      <label>
        Origin
        <select name="origin" defaultValue={p.origin}>
          {Object.keys(origins).map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <label>
        Budget · BRL
        <input
          name="budget"
          type="number"
          min="1000"
          max="500000"
          step="100"
          defaultValue={p.budget}
        />
      </label>
      <label>
        Trip duration
        <input
          name="days"
          type="number"
          min="1"
          max="30"
          defaultValue={p.days}
        />
      </label>
      <label>
        Travelers
        <input
          name="travelers"
          type="number"
          min="1"
          max="10"
          defaultValue={p.travelers}
        />
      </label>
      <label>
        Travel style
        <select name="style" defaultValue={p.style}>
          {styles.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
    </>
  );
}
export function DiscoveryFilters({
  query: q,
  path = "/explore",
  fixedRegion = false,
}: {
  query: DiscoveryQuery;
  path?: string;
  fixedRegion?: boolean;
}) {
  return (
    <div className="discovery-controls">
      <nav className="collection-nav" aria-label="World regions">
        <Link
          className={`chip ${!q.region ? "selected" : ""}`}
          href={queryHref(fixedRegion ? "/explore" : path, q, {
            region: "",
            country: "",
            page: 1,
          })}
        >
          All
        </Link>
        {regions.map((r) => (
          <Link
            className={`chip ${q.region === r.id ? "selected" : ""}`}
            key={r.id}
            href={queryHref(fixedRegion ? `/explore/${r.id}` : path, q, {
              region: r.id,
              country: "",
              page: 1,
            })}
          >
            {r.name}
          </Link>
        ))}
      </nav>
      <nav className="price-legend" aria-label="Overall trip price levels">
        {priceLevels.map((level) => (
          <Link
            className={`chip price-level price-${level.toLowerCase()} ${q.levels.includes(level) ? "selected" : ""}`}
            key={level}
            href={queryHref(path, q, {
              level:
                q.levels.length === 1 && q.levels[0] === level ? "" : level,
              page: 1,
            })}
          >
            {priceLabels[level]}
          </Link>
        ))}
      </nav>
      <form action={path} className="discovery-form">
        {q.region && <input type="hidden" name="region" value={q.region} />}
        <div className="filter-fields">
          <label className="search-field">
            Search places and routes
            <input
              name="q"
              placeholder="Bangkok, Cheap Europe, Beach…"
              defaultValue={q.q}
            />
          </label>
          <BudgetInputs preferences={q} />
          <label>
            Country
            <select name="country" defaultValue={q.country}>
              <option value="">All countries</option>
              {countries
                .filter((c) => !q.region || c.regionId === q.region)
                .map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.flag} {c.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Sort by
            <select name="sort" defaultValue={q.sort}>
              {discoverySorts.map((s) => (
                <option key={s} value={s}>
                  {sortLabels[s]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <details
          className="advanced-filters"
          open={q.levels.length > 0 || q.interests.length > 0}
        >
          <summary>
            Price levels & interests {fixedRegion ? "in this region" : ""}
          </summary>
          <fieldset>
            <legend>
              Overall trip cost · price is a filter, not a quality score
            </legend>
            <div className="filter-chips">
              {priceLevels.map((l) => (
                <label className="chip" key={l}>
                  <input
                    type="checkbox"
                    name="level"
                    value={l}
                    defaultChecked={q.levels.includes(l)}
                  />
                  {priceLabels[l]}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Your interests</legend>
            <div className="filter-chips">
              {interests.map((i) => (
                <label className="chip" key={i}>
                  <input
                    type="checkbox"
                    name="interest"
                    value={i}
                    defaultChecked={q.interests.includes(i)}
                  />
                  {i.replaceAll("-", " ")}
                </label>
              ))}
            </div>
          </fieldset>
        </details>
        <div className="filter-toggles">
          <label>
            <input
              type="checkbox"
              name="affordable"
              value="1"
              defaultChecked={q.onlyAffordable}
            />{" "}
            Upper estimate within my budget
          </label>
          <label>
            <input
              type="checkbox"
              name="international"
              value="1"
              defaultChecked={q.international}
            />{" "}
            International trips only
          </label>
        </div>
        <div className="filter-actions">
          <button className="button" type="submit">
            Find my destinations
            <ArrowUpRight size={16} />
          </button>
          <Link className="text-link" href={path}>
            Reset filters
          </Link>
          <Link
            className="text-link"
            href={`/price-explorer?${preferenceParams(q)}`}
          >
            Where can my budget take me?
          </Link>
        </div>
      </form>
    </div>
  );
}
export function Pagination({
  query: q,
  path,
  pages,
  page,
}: {
  query: DiscoveryQuery;
  path: string;
  pages: number;
  page: number;
}) {
  if (pages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Destination pages">
      {page > 1 && (
        <Link className="chip" href={queryHref(path, q, { page: page - 1 })}>
          Previous
        </Link>
      )}
      <span>
        Page {page} of {pages}
      </span>
      {page < pages && (
        <Link className="chip" href={queryHref(path, q, { page: page + 1 })}>
          Next 12 destinations
          <ArrowRight size={14} />
        </Link>
      )}
    </nav>
  );
}
