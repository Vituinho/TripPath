import { TravelImage } from "@/components/travel-image";
import { Money } from "@/components/money";
import Link from "next/link";
import { regions } from "@/data/regions";
import { priceLevels, priceLabels } from "@/types/catalog";
import { parseDiscovery, queryCatalog } from "./catalog-query";
import { BudgetInputs, DiscoveryCard } from "./components";
import { defaultPreferences } from "./estimates";
import { loadCatalog, getCities } from "@/services/catalog-repository";
export async function HomeDiscovery() {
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
            <p className="eyebrow">THE WORLD IS OPEN</p>
            <h2>Explore by region.</h2>
            <p>Start close to home, or follow a whole new horizon.</p>
          </div>
          <Link className="text-link" href="/explore">
            Explore the world ↗
          </Link>
        </div>
        <div className="region-grid">
          {regions.map((r) => (
            <Link className="region-tile" href={`/explore/${r.id}`} key={r.id}>
              <TravelImage src={r.image} alt={r.name} loading="lazy" />
              <span>{r.name}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A CLEAR STARTING POINT</p>
            <h2>How far can your budget take you?</h2>
            <p>Tell us your starting point. Discover your possibilities.</p>
          </div>
        </div>
        <form action="/price-explorer" className="budget-finder">
          <div className="filter-fields">
            <BudgetInputs
              preferences={{ ...defaultPreferences, budget: 7000, days: 10 }}
            />
          </div>
          <div className="filter-actions">
            <button className="button" type="submit">
              Find trips ↗
            </button>
            <span className="muted">
              Estimated ranges, including flights. Your choices shape the final
              cost.
            </span>
          </div>
        </form>
        <div className="budget-tiles">
          {[5000, 8000, 10000, 15000].map((b) => (
            <Link
              key={b}
              href={`/price-explorer?budget=${b}&days=7&travelers=1&style=Budget&origin=S%C3%A3o+Paulo`}
            >
              For under <Money value={b} />
            </Link>
          ))}
        </div>
        <h3>Explore by budget</h3>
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
                {priceLabels[level]} ↗
              </Link>
            );
          })}
        </div>
        <p className="estimate-note">
          Overall cost levels, with suggested styles and trip lengths to explore
          each range. Price is a planning constraint, never a quality ranking.
        </p>
      </section>
      {[
        {
          title: "Travel for less · affordable picks",
          eyebrow: "BIG MEMORIES, SMALLER TOTALS",
          query: affordable,
          href: "/price-explorer?budget=5000",
        },
        {
          title: "Cheap international trips",
          eyebrow: "YOUR NEXT CHAPTER, ACROSS A BORDER",
          query: international,
          href: "/price-explorer?budget=8000&international=1",
        },
        {
          title: "Premium journeys",
          eyebrow: "ROOM FOR SOMETHING SPECIAL",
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
              Find more paths ↗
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
            Illustrative ranges for {section.query.days} days, one traveler,{" "}
            {section.query.style}, from São Paulo. Recalculate for your origin
            and plans.
          </p>
        </section>
      ))}
    </>
  );
}
