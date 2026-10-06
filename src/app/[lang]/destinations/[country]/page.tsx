import { loadCatalog, getCities } from "@/services/catalog-repository";
import { connection } from "next/server";
import { TravelImage } from "@/components/travel-image";
import { notFound } from "next/navigation";
import { LocalizedLink as Link } from "@/components/localized-link";
import { ArrowUpRight, CalendarDays, Wallet } from "lucide-react";
import { cities, countryById, routeTemplates } from "@/data/travel";
import { CityCard, RouteCard } from "@/components/ui";
import { destinationDailyCost } from "@/features/budget/cost-engine";
import { Money } from "@/components/money";
import { regionById } from "@/data/regions";
import { DestinationMap } from "@/features/maps/destination-map";
import { getT } from "@/i18n/server";
import { normalizeLocale } from "@/i18n/locale";
import { translate } from "@/i18n/messages";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; country: string }>;
}) {
  await connection();
  await loadCatalog();
  const { lang, country } = await params;
  return {
    title:
      countryById[country]?.name ??
      translate(normalizeLocale(lang), "Destination"),
  };
}
export default async function CountryPage({
  params,
}: {
  params: Promise<{ lang: string; country: string }>;
}) {
  const t = await getT();
  await connection();
  await loadCatalog();
  const { country: id } = await params,
    country = countryById[id];
  if (!Object.hasOwn(countryById, id)) notFound();
  const localCities = cities.filter((city) => city.countryId === id),
    routes = routeTemplates.filter((route) =>
      route.cityIds.some((cityId) =>
        localCities.some((city) => city.id === cityId),
      ),
    );
  await getCities(localCities.map((city) => city.id));
  return (
    <div className="container page-content">
      <div className="country-hero">
        <TravelImage src={country.image} alt={country.name} />
        <div>
          <Link className="eyebrow light" href={`/explore/${country.regionId}`}>
            {t("EXPLORE")} /{" "}
            {t(regionById[country.regionId].name).toUpperCase()}
          </Link>
          <h1>
            {country.flag} {country.name}
          </h1>
          <p>{country.description}</p>
          <Link
            href={`/plan/builder?country=${id}`}
            className="button button-lime"
          >
            {t("Build a {country} trip", { country: country.name })}
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
      <div className="country-facts">
        <span>
          <Wallet size={20} />
          {t("From")}{" "}
          {
            <Money
              value={Math.min(
                ...localCities.map((city) =>
                  destinationDailyCost({
                    cityId: city.id,
                    style: "Budget",
                    days: 1,
                    attractionIds: [],
                  }),
                ),
              )}
            />
          }{" "}
          / {t("day")}
        </span>
        <span>
          <CalendarDays size={20} />
          {t("Suggested stay: {min}–{max} days", {
            min: Math.min(5, localCities.length * 2),
            max: Math.max(7, localCities.length * 3),
          })}
        </span>
        <span>
          {t("{currency} locally · planning estimates", {
            currency: country.currency,
          })}
        </span>
      </div>
      <DestinationMap
        title={t("Cities across {country}", { country: country.name })}
        points={localCities.map((city) => ({
          id: city.id,
          name: city.name,
          latitude: city.latitude,
          longitude: city.longitude,
          country: country.name,
        }))}
      />
      <section className="section compact-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t("ONE COUNTRY. MANY POSSIBILITIES.")}</p>
            <h2>{t("Find your favorite cities.")}</h2>
          </div>
          <span className="muted">{t("Select a city to start planning")}</span>
        </div>
        <div className="city-grid">
          {localCities.map((city) => (
            <CityCard key={city.id} city={city} />
          ))}
        </div>
      </section>
      <section className="section compact-section">
        <h2>{t("Ways to explore {country}", { country: country.name })}</h2>
        {routes.length ? (
          <div className="route-grid">
            {routes.slice(0, 3).map((route) => (
              <RouteCard key={route.id} templateId={route.id} />
            ))}
          </div>
        ) : (
          <div className="panel">
            <h3>{t("A week, your way")}</h3>
            <p>
              {t(
                "Spend {days} days in {city}, then leave time for neighborhood walks and day trips.",
                {
                  days: localCities[0].recommendedDays,
                  city: localCities[0].name,
                },
              )}
            </p>
            <Link className="text-link" href={`/plan/builder?country=${id}`}>
              {t("Create your route")}
              <ArrowUpRight size={17} />
            </Link>
          </div>
        )}
      </section>
      <section className="style-grid">
        {(["Budget", "Comfort", "Premium"] as const).map((style) => (
          <div className="panel" key={style}>
            <p className="eyebrow">{t("YOUR TRAVEL STYLE")}</p>
            <h3>{t(style)}</h3>
            <p>
              {t(
                style === "Budget"
                  ? "Simple rooms, local food, and public transport."
                  : style === "Comfort"
                    ? "Well-located hotels, sit-down meals, and flexible days."
                    : "Elevated stays, special dining, and extra convenience.",
              )}
            </p>
            <strong>
              {
                <Money
                  value={destinationDailyCost({
                    cityId: localCities[0].id,
                    days: 1,
                    style,
                    attractionIds: [],
                  })}
                />
              }{" "}
              / {t("day")}
            </strong>
            <small className="muted block">
              {t("Sample in {city} · flights extra", {
                city: localCities[0].name,
              })}
            </small>
          </div>
        ))}
      </section>
    </div>
  );
}
