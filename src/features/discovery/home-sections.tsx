import { TravelImage } from "@/components/travel-image";
import { Money } from "@/components/money";
import { LocalizedLink as Link } from "@/components/localized-link";
import { regions } from "@/data/regions";
import { priceLevels, priceLabels } from "@/types/catalog";
import { parseDiscovery, queryCatalog } from "./catalog-query";
import { BudgetInputs, DiscoveryCard } from "./components";
import { defaultPreferences } from "./estimates";
import { loadCatalog, getCities } from "@/services/catalog-repository";
import { getT, getLocale } from "@/i18n/server";
import { localizePath } from "@/i18n/locale";
export async function HomeDiscovery() {
  const t = await getT();
  const locale = await getLocale();
  await loadCatalog();
  const affordable = parseDiscovery({
      budget: "5000",
      affordable: "1",
      sort: "total-asc",
    }),
    international = parseDiscovery({
      budget: "8000",
      international: "1",
      affordable: "1",
      sort: "total-asc",
    }),
    premium = parseDiscovery({
      days: "14",
      style: "Premium",
      sort: "total-desc",
    });
  await getCities(
    [affordable, international, premium].flatMap((query) =>
      queryCatalog(query)
        .rows.slice(0, 3)
        .map((row) => row.city.id),
    ),
  );
  return (
    <>
      <section className="container section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t("THE WORLD IS OPEN")}</p>
            <h2>{t("Explore by region.")}</h2>
            <p>{t("Start close to home, or follow a whole new horizon.")}</p>
          </div>
          <Link className="text-link" href="/explore">
            {t("Explore the world ↗")}
          </Link>
        </div>
        <div className="region-grid">
          {regions.map((r) => (
            <Link className="region-tile" href={`/explore/${r.id}`} key={r.id}>
              <TravelImage src={r.image} alt={t(r.name)} loading="lazy" />
              <span>{t(r.name)}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t("A CLEAR STARTING POINT")}</p>
            <h2>{t("How far can your budget take you?")}</h2>
            <p>
              {t("Tell us your starting point. Discover your possibilities.")}
            </p>
          </div>
        </div>
        <form
          action={localizePath("/price-explorer", locale)}
          className="budget-finder"
        >
          <div className="filter-fields">
            <BudgetInputs
              preferences={{ ...defaultPreferences, budget: 7000, days: 10 }}
            />
          </div>
          <div className="filter-actions">
            <button className="button" type="submit">
              {t("Find trips ↗")}
            </button>
            <span className="muted">
              {t(
                "Estimated ranges, including flights. Your choices shape the final cost.",
              )}
            </span>
          </div>
        </form>
        <div className="budget-tiles">
          {[5000, 8000, 10000, 15000].map((b) => (
            <Link
              key={b}
              href={`/price-explorer?budget=${b}&days=7&travelers=1&style=Budget&origin=S%C3%A3o+Paulo`}
            >
              {t("For under")} <Money value={b} />
            </Link>
          ))}
        </div>
        <h3>{t("Explore by budget")}</h3>
        <div className="price-legend">
          {priceLevels.map((level, i) => {
            const style = i < 3 ? "Budget" : i < 5 ? "Comfort" : "Premium",
              days = i === 6 ? 14 : 7;
            return (
              <Link
                className={`chip price-level price-${level.toLowerCase()}`}
                href={`/explore?level=${level}&style=${style}&days=${days}&sort=total-asc`}
                key={level}
              >
                {t(priceLabels[level])} ↗
              </Link>
            );
          })}
        </div>
        <p className="estimate-note">
          {t(
            "Overall cost levels, with suggested styles and trip lengths to explore each range. Price is a planning constraint, never a quality ranking.",
          )}
        </p>
      </section>
      {[
        {
          title: t("Travel for less · affordable picks"),
          eyebrow: t("BIG MEMORIES, SMALLER TOTALS"),
          query: affordable,
          href: "/price-explorer?budget=5000",
        },
        {
          title: t("Cheap international trips"),
          eyebrow: t("YOUR NEXT CHAPTER, ACROSS A BORDER"),
          query: international,
          href: "/price-explorer?budget=8000&international=1",
        },
        {
          title: t("Premium journeys"),
          eyebrow: t("ROOM FOR SOMETHING SPECIAL"),
          query: premium,
          href: "/explore?style=Premium&days=14&sort=total-desc",
        },
      ].map((section) => (
        <section className="container section" key={section.title}>
          <div className="section-heading">
            <div>
              <p className="eyebrow">{section.eyebrow}</p>
              <h2>{section.title}</h2>
            </div>
            <Link className="text-link" href={section.href}>
              {t("Find more paths ↗")}
            </Link>
          </div>
          <div className="discovery-grid">
            {queryCatalog(section.query)
              .rows.slice(0, 3)
              .map((row) => (
                <DiscoveryCard
                  row={row}
                  preferences={section.query}
                  key={row.city.id}
                />
              ))}
          </div>
          <p className="estimate-note">
            {t(
              "Illustrative ranges for {days} days, one traveler, {style}, from São Paulo. Recalculate for your origin and plans.",
              { days: section.query.days, style: section.query.style },
            )}
          </p>
        </section>
      ))}
    </>
  );
}
