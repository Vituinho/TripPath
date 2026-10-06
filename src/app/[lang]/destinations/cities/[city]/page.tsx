import { loadCatalog, getCities } from "@/services/catalog-repository";
import { connection } from "next/server";
import { TravelImage } from "@/components/travel-image";
import { cityImageProps } from "@/lib/city-image";
import { LocalizedLink as Link } from "@/components/localized-link";
import { notFound } from "next/navigation";
import { cityById, countryById, cityAttractions } from "@/data/travel";
import { regionById } from "@/data/regions";
import {
  parseDiscovery,
  type SearchParams,
} from "@/features/discovery/catalog-query";
import { estimateCity, preferenceParams } from "@/features/discovery/estimates";
import { Money } from "@/components/money";
import { priceLabels } from "@/types/catalog";
import { styles } from "@/types/trip";
import { costLabels } from "@/features/budget/cost-engine";
import { DestinationMap } from "@/features/maps/destination-map";
import { validCoordinates } from "@/features/maps/geometry";
import { getT } from "@/i18n/server";
import { normalizeLocale } from "@/i18n/locale";
import { translate } from "@/i18n/messages";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; city: string }>;
}) {
  await connection();
  await loadCatalog();
  const { lang, city } = await params;
  return {
    title:
      cityById[city]?.name ?? translate(normalizeLocale(lang), "Destination"),
  };
}
export default async function CityPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string; city: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const t = await getT();
  await connection();
  await loadCatalog();
  const { city: id } = await params;
  if (!Object.hasOwn(cityById, id)) notFound();
  await getCities([id]);
  const city = cityById[id],
    country = countryById[city.countryId],
    preferences = parseDiscovery(await searchParams),
    estimate = estimateCity(id, preferences),
    places = cityAttractions(id),
    query = preferenceParams(preferences);
  query.set("city", id);
  return (
    <div className="container page-content">
      <div className="country-hero">
        <TravelImage
          {...cityImageProps(city, country)}
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
        />
        <div>
          <Link className="eyebrow light" href={`/explore/${city.regionId}`}>
            {t(regionById[city.regionId].name)} / {country.name}
          </Link>
          <h1>
            {city.name} {country.flag}
          </h1>
          <p>{city.description}</p>
          <Link className="button button-lime" href={`/plan/builder?${query}`}>
            {t("Plan my {city} trip ↗", { city: city.name })}
          </Link>
        </div>
      </div>
      <div className="country-facts">
        <span>
          {t("{min}–{max} days suggested", {
            min: city.recommendedDays,
            max: city.recommendedDaysMax,
          })}
        </span>
        <span>
          {t("Local currency: {currency} · planning estimates", {
            currency: city.currency,
          })}
        </span>
        <span>{city.tags.map((tag) => t(tag)).join(" · ")}</span>
      </div>
      <DestinationMap
        title={t("Find your way around {city}", { city: city.name })}
        points={[
          {
            id: city.id,
            name: city.name,
            latitude: city.latitude,
            longitude: city.longitude,
            country: country.name,
          },
          ...places.filter(validCoordinates).map((place) => ({
            id: place.id,
            name: place.name,
            latitude: place.latitude!,
            longitude: place.longitude!,
            kind: "attraction" as const,
          })),
        ]}
      />
      <section className="section compact-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              {t(priceLabels[estimate.priceLevel])} ·{" "}
              {t("OVERALL TRIP ESTIMATE")}
            </p>
            <h2>
              {<Money value={estimate.low} />}–{<Money value={estimate.high} />}
            </h2>
            <p>
              {t(
                "{days} days · {travelers} travelers · {style} · from {origin}",
                {
                  days: preferences.days,
                  travelers: preferences.travelers,
                  style: t(preferences.style),
                  origin: preferences.origin,
                },
              )}
            </p>
          </div>
          <Link
            className="text-link"
            href={`/price-explorer?${preferenceParams(preferences)}`}
          >
            {t("Change my budget & preferences →")}
          </Link>
        </div>
        <p className="finder-explanation">
          {t(estimate.explanation)} {t("Daily ground spending:")}{" "}
          {<Money value={estimate.dailyLow} />}–
          {<Money value={estimate.dailyHigh} />} {t("for all travelers.")}
        </p>
        <div className="overview-stats">
          {Object.entries(estimate.cost.breakdown).map(([key, value]) => (
            <div className="stat-box" key={key}>
              <small>{t(costLabels[key as keyof typeof costLabels])}</small>
              <strong>{<Money value={value} />}</strong>
            </div>
          ))}
        </div>
        <p className="estimate-note">
          {t(
            "Illustrative estimates include an attraction and regional travel allowance. The builder replaces these allowances with your selected tickets and actual chosen route segments; optional activities may change the total.",
          )}
        </p>
      </section>
      <section className="section compact-section">
        <h2>{t("Make it your kind of stay.")}</h2>
        <div className="style-grid">
          {styles.map((style) => {
            const e = estimateCity(id, { ...preferences, style });
            return (
              <div className="panel" key={style}>
                <p className="eyebrow">{t(style)}</p>
                <h3>
                  {<Money value={e.low} />}–{<Money value={e.high} />}
                </h3>
                <p>
                  {t("Daily ground estimate:")} {<Money value={e.dailyLow} />}–
                  {<Money value={e.dailyHigh} />}
                </p>
                <Link
                  className="text-link"
                  href={`/plan/builder?${new URLSearchParams({ ...Object.fromEntries(query), style })}`}
                >
                  {t("Plan in {style} style ↗", { style: t(style) })}
                </Link>
              </div>
            );
          })}
        </div>
      </section>
      <section className="section compact-section">
        <h2>{t("Leave room for these moments.")}</h2>
        <div className="city-grid">
          {places.map((a) => (
            <article className="city-card" key={a.id}>
              <div className="card-photo">
                <TravelImage
                  {...cityImageProps(city, country)}
                  loading="lazy"
                  sizes="(max-width: 600px) 100vw, 33vw"
                />
              </div>
              <div className="card-body">
                <p className="eyebrow">
                  {a.category} · {a.rating.toFixed(1)} ★
                </p>
                <h3>{a.name}</h3>
                <p>{a.description}</p>
                <p>
                  {a.cost ? <Money value={a.cost} /> : t("Free admission")} ·{" "}
                  {t("{minutes} minutes", { minutes: a.durationMinutes })}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
