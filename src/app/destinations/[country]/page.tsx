import { loadCatalog, getCities } from "@/services/catalog-repository";
import { TravelImage } from "@/components/travel-image";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Wallet } from "lucide-react";
import { countries, cities, countryById, routeTemplates } from "@/data/travel";
import { CityCard, RouteCard } from "@/components/ui";
import { destinationDailyCost } from "@/features/budget/cost-engine";
import { Money } from "@/components/money";
import { regionById } from "@/data/regions";
import { DestinationMap } from "@/features/maps/destination-map";
export async function generateStaticParams() {
  await loadCatalog();
  return countries.map((country) => ({ country: country.id }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  await loadCatalog();
  const { country } = await params;
  return { title: countryById[country]?.name ?? "Destination" };
}
export default async function CountryPage({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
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
            EXPLORE / {regionById[country.regionId].name.toUpperCase()}
          </Link>
          <h1>
            {country.flag} {country.name}
          </h1>
          <p>{country.description}</p>
          <Link
            href={`/plan/builder?country=${id}`}
            className="button button-lime"
          >
            Build a {country.name} trip
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
      <div className="country-facts">
        <span>
          <Wallet size={20} />
          From{" "}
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
          / day
        </span>
        <span>
          <CalendarDays size={20} />
          Suggested stay: {Math.min(5, localCities.length * 2)}–
          {Math.max(7, localCities.length * 3)} days
        </span>
        <span>{country.currency} locally · planning estimates</span>
      </div>
      <DestinationMap
        title={`Cities across ${country.name}`}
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
            <p className="eyebrow">ONE COUNTRY. MANY POSSIBILITIES.</p>
            <h2>Find your favorite cities.</h2>
          </div>
          <span className="muted">Select a city to start planning</span>
        </div>
        <div className="city-grid">
          {localCities.map((city) => (
            <CityCard key={city.id} city={city} />
          ))}
        </div>
      </section>
      <section className="section compact-section">
        <h2>Ways to explore {country.name}</h2>
        {routes.length ? (
          <div className="route-grid">
            {routes.slice(0, 3).map((route) => (
              <RouteCard key={route.id} templateId={route.id} />
            ))}
          </div>
        ) : (
          <div className="panel">
            <h3>A week, your way</h3>
            <p>
              Spend {localCities[0].recommendedDays} days in{" "}
              {localCities[0].name}, then leave time for neighborhood walks and
              day trips.
            </p>
            <Link className="text-link" href={`/plan/builder?country=${id}`}>
              Create your route
              <ArrowUpRight size={17} />
            </Link>
          </div>
        )}
      </section>
      <section className="style-grid">
        {(["Budget", "Comfort", "Premium"] as const).map((style) => (
          <div className="panel" key={style}>
            <p className="eyebrow">YOUR TRAVEL STYLE</p>
            <h3>{style}</h3>
            <p>
              {style === "Budget"
                ? "Simple rooms, local food, and public transport."
                : style === "Comfort"
                  ? "Well-located hotels, sit-down meals, and flexible days."
                  : "Elevated stays, special dining, and extra convenience."}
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
              / day
            </strong>
            <small className="muted block">
              Sample in {localCities[0].name} · flights extra
            </small>
          </div>
        ))}
      </section>
    </div>
  );
}
