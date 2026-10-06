import { loadCatalog, getCities } from "@/services/catalog-repository";
import { connection } from "next/server";
import { TravelImage } from "@/components/travel-image";
import { cityImageProps } from "@/lib/city-image";
import Link from "next/link";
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
export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  await connection();
  await loadCatalog();
  const { city } = await params;
  return { title: cityById[city]?.name ?? "Destination" };
}
export default async function CityPage({
  params,
  searchParams,
}: {
  params: Promise<{ city: string }>;
  searchParams: Promise<SearchParams>;
}) {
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
            {regionById[city.regionId].name} / {country.name}
          </Link>
          <h1>
            {city.name} {country.flag}
          </h1>
          <p>{city.description}</p>
          <Link className="button button-lime" href={`/plan/builder?${query}`}>
            Plan my {city.name} trip ↗
          </Link>
        </div>
      </div>
      <div className="country-facts">
        <span>
          {city.recommendedDays}–{city.recommendedDaysMax} days suggested
        </span>
        <span>Local currency: {city.currency} · planning estimates</span>
        <span>{city.tags.join(" · ")}</span>
      </div>
      <DestinationMap
        title={`Find your way around ${city.name}`}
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
              {priceLabels[estimate.priceLevel]} · OVERALL TRIP ESTIMATE
            </p>
            <h2>
              {<Money value={estimate.low} />}–{<Money value={estimate.high} />}
            </h2>
            <p>
              {preferences.days} days · {preferences.travelers} travelers ·{" "}
              {preferences.style} · from {preferences.origin}
            </p>
          </div>
          <Link
            className="text-link"
            href={`/price-explorer?${preferenceParams(preferences)}`}
          >
            Change my budget & preferences →
          </Link>
        </div>
        <p className="finder-explanation">
          {estimate.explanation} Daily ground spending:{" "}
          {<Money value={estimate.dailyLow} />}–
          {<Money value={estimate.dailyHigh} />} for all travelers.
        </p>
        <div className="overview-stats">
          {Object.entries(estimate.cost.breakdown).map(([key, value]) => (
            <div className="stat-box" key={key}>
              <small>{costLabels[key as keyof typeof costLabels]}</small>
              <strong>{<Money value={value} />}</strong>
            </div>
          ))}
        </div>
        <p className="estimate-note">
          Illustrative estimates include an attraction and regional travel
          allowance. The builder replaces these allowances with your selected
          tickets and actual chosen route segments; optional activities may
          change the total.
        </p>
      </section>
      <section className="section compact-section">
        <h2>Make it your kind of stay.</h2>
        <div className="style-grid">
          {styles.map((style) => {
            const e = estimateCity(id, { ...preferences, style });
            return (
              <div className="panel" key={style}>
                <p className="eyebrow">{style}</p>
                <h3>
                  {<Money value={e.low} />}–{<Money value={e.high} />}
                </h3>
                <p>
                  Daily ground estimate: {<Money value={e.dailyLow} />}–
                  {<Money value={e.dailyHigh} />}
                </p>
                <Link
                  className="text-link"
                  href={`/plan/builder?${new URLSearchParams({ ...Object.fromEntries(query), style })}`}
                >
                  Plan in {style} style ↗
                </Link>
              </div>
            );
          })}
        </div>
      </section>
      <section className="section compact-section">
        <h2>Leave room for these moments.</h2>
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
                  {a.cost ? <Money value={a.cost} /> : "Free admission"} ·{" "}
                  {a.durationMinutes} minutes
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
