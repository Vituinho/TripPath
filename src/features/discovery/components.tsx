import { TravelImage } from "@/components/travel-image";
import { cityImageProps } from "@/lib/city-image";
import { LocalizedLink as Link } from "@/components/localized-link";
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
import { getLocale, getT } from "@/i18n/server";
import { localizePath } from "@/i18n/locale";
export type DestinationResult = ReturnType<typeof queryCatalog>["rows"][number];
export async function DiscoveryCard({
  row,
  preferences,
}: {
  row: DestinationResult;
  preferences: EstimatePreferences;
}) {
  const t = await getT();
  const { city } = row,
    country = countryById[city.countryId],
    params = preferenceParams({ ...preferences, days: row.cost.days });
  return (
    <article className="city-card discovery-card">
      <Link
        className="card-photo"
        href={`/destinations/cities/${city.slug}?${params}`}
      >
        <TravelImage {...cityImageProps(city, country)} loading="lazy" />
        <span
          className={`photo-badge price-level price-${row.priceLevel.toLowerCase()}`}
        >
          {t(priceLabels[row.priceLevel])}
        </span>
      </Link>
      <div className="card-body">
        <p className="eyebrow">
          {country.flag} {country.name} ·{" "}
          {t(regionById[city.regionId]?.name ?? "")}
        </p>
        <h3>
          {city.name}
          <ArrowUpRight size={18} />
        </h3>
        <p>{city.description}</p>
        <div className="tag-row">
          {city.tags.slice(0, 3).map((tag) => (
            <span className="tag" key={tag}>
              {t(tag.replaceAll("-", " "))}
            </span>
          ))}
        </div>
        <dl className="destination-facts">
          <div>
            <dt>{t("Daily estimate · all travelers")}</dt>
            <dd>
              {<Money value={row.dailyLow} />}–{<Money value={row.dailyHigh} />}
            </dd>
          </div>
          <div>
            <dt>{t("Suggested stay")}</dt>
            <dd>
              {city.recommendedDays}–{city.recommendedDaysMax} {t("days")}
            </dd>
          </div>
        </dl>
        <div className="discovery-total">
          <small>
            {t("{days} days · {travelers} travelers · flights included", {
              days: row.cost.days,
              travelers: preferences.travelers,
            })}
          </small>
          <strong>
            {<Money value={row.low} />}–{<Money value={row.high} />}
          </strong>
          <small>
            {t("from {origin} · {style}", {
              origin: preferences.origin,
              style: t(preferences.style),
            })}
          </small>
        </div>
        <p className="cost-explanation">{t(row.explanation)}</p>
        {row.longestDays !== undefined && (
          <p className="tag">
            {t("Up to {days} days within this budget · capped at 30", {
              days: row.longestDays,
            })}
          </p>
        )}
        <Link
          href={`/destinations/cities/${city.slug}?${params}`}
          className="text-link"
        >
          {t("Explore {city}", { city: city.name })}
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
export async function BudgetInputs({
  preferences: p,
}: {
  preferences: EstimatePreferences;
}) {
  const t = await getT();
  return (
    <>
      <label>
        {t("Origin")}
        <select name="origin" defaultValue={p.origin}>
          {Object.keys(origins).map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <label>
        {t("Budget · BRL")}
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
        {t("Trip duration")}
        <input
          name="days"
          type="number"
          min="1"
          max="30"
          defaultValue={p.days}
        />
      </label>
      <label>
        {t("Travelers")}
        <input
          name="travelers"
          type="number"
          min="1"
          max="10"
          defaultValue={p.travelers}
        />
      </label>
      <label>
        {t("Travel style")}
        <select name="style" defaultValue={p.style}>
          {styles.map((s) => (
            <option key={s} value={s}>
              {t(s)}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
export async function DiscoveryFilters({
  query: q,
  path = "/explore",
  fixedRegion = false,
}: {
  query: DiscoveryQuery;
  path?: string;
  fixedRegion?: boolean;
}) {
  const t = await getT();
  const locale = await getLocale();
  return (
    <div className="discovery-controls">
      <nav className="collection-nav" aria-label={t("World regions")}>
        <Link
          className={`chip ${!q.region ? "selected" : ""}`}
          href={queryHref(fixedRegion ? "/explore" : path, q, {
            region: "",
            country: "",
            page: 1,
          })}
        >
          {t("All")}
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
            {t(r.name)}
          </Link>
        ))}
      </nav>
      <nav className="price-legend" aria-label={t("Overall trip price levels")}>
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
            {t(priceLabels[level])}
          </Link>
        ))}
      </nav>
      <form action={localizePath(path, locale)} className="discovery-form">
        {q.region && <input type="hidden" name="region" value={q.region} />}
        <div className="filter-fields">
          <label className="search-field">
            {t("Search places and routes")}
            <input
              name="q"
              placeholder={t("Bangkok, Cheap Europe, Beach…")}
              defaultValue={q.q}
            />
          </label>
          <BudgetInputs preferences={q} />
          <label>
            {t("Country")}
            <select name="country" defaultValue={q.country}>
              <option value="">{t("All countries")}</option>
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
            {t("Sort by")}
            <select name="sort" defaultValue={q.sort}>
              {discoverySorts.map((s) => (
                <option key={s} value={s}>
                  {t(sortLabels[s])}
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
            {t("Price levels & interests")}
            {fixedRegion ? ` ${t("in this region")}` : ""}
          </summary>
          <fieldset>
            <legend>
              {t("Overall trip cost · price is a filter, not a quality score")}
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
                  {t(priceLabels[l])}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t("Your interests")}</legend>
            <div className="filter-chips">
              {interests.map((i) => (
                <label className="chip" key={i}>
                  <input
                    type="checkbox"
                    name="interest"
                    value={i}
                    defaultChecked={q.interests.includes(i)}
                  />
                  {t(i.replaceAll("-", " "))}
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
            {t("Upper estimate within my budget")}
          </label>
          <label>
            <input
              type="checkbox"
              name="international"
              value="1"
              defaultChecked={q.international}
            />{" "}
            {t("International trips only")}
          </label>
        </div>
        <div className="filter-actions">
          <button className="button" type="submit">
            {t("Find my destinations")}
            <ArrowUpRight size={16} />
          </button>
          <Link className="text-link" href={path}>
            {t("Reset filters")}
          </Link>
          <Link
            className="text-link"
            href={`/price-explorer?${preferenceParams(q)}`}
          >
            {t("Where can my budget take me?")}
          </Link>
        </div>
      </form>
    </div>
  );
}
export async function Pagination({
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
  const t = await getT();
  if (pages <= 1) return null;
  return (
    <nav className="pagination" aria-label={t("Destination pages")}>
      {page > 1 && (
        <Link className="chip" href={queryHref(path, q, { page: page - 1 })}>
          {t("Previous")}
        </Link>
      )}
      <span>{t("Page {page} of {pages}", { page, pages })}</span>
      {page < pages && (
        <Link className="chip" href={queryHref(path, q, { page: page + 1 })}>
          {t("Next 12 destinations")}
          <ArrowRight size={14} />
        </Link>
      )}
    </nav>
  );
}
