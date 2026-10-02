import { ArrowUpRight, MapPin } from "lucide-react";
import Link from "next/link";
import { cityById, countryById } from "@/data/travel";
import { destinationDailyCost } from "@/features/budget/cost-engine";
import { describeRoute } from "@/features/discovery/routes";
import {
  defaultPreferences,
  preferenceParams,
  type EstimatePreferences,
} from "@/features/discovery/estimates";
import { priceLabels } from "@/types/catalog";
import { money } from "@/lib/currency";
import type { City, Country } from "@/types/trip";
export function CountryCard({ country }: { country: Country }) {
  const lowest = Math.min(
    ...Object.values(cityById)
      .filter((city) => city.countryId === country.id)
      .map((city) =>
        destinationDailyCost({
          cityId: city.id,
          days: 1,
          style: "Budget",
          attractionIds: [],
        }),
      ),
  );
  return (
    <Link className="destination-card" href={`/destinations/${country.id}`}>
      <img
        src={country.image}
        alt={`Discover ${country.name}`}
        loading="lazy"
      />
      <div className="destination-overlay">
        <span className="eyebrow light">FIND YOUR WAY TO</span>
        <h3>
          {country.name}
          <ArrowUpRight size={24} />
        </h3>
        <p>
          From {money(lowest)} / day <span>{country.flag}</span>
        </p>
      </div>
    </Link>
  );
}
export function CityCard({ city }: { city: City }) {
  return (
    <Link className="city-card" href={`/destinations/cities/${city.slug}`}>
      <div className="card-photo">
        <img src={city.image} alt={city.name} loading="lazy" />
        <span className="photo-badge">
          {city.recommendedDays} days recommended
        </span>
      </div>
      <div className="card-body">
        <p className="eyebrow">{countryById[city.countryId].name}</p>
        <h3>
          {city.name}
          <ArrowUpRight size={19} />
        </h3>
        <p>{city.description}</p>
        <div className="tag-row">
          {city.tags.map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <div className="card-price">
          <strong>
            {money(
              destinationDailyCost({
                cityId: city.id,
                days: 1,
                style: "Budget",
                attractionIds: [],
              }),
            )}
          </strong>
          <span>/ day · Budget estimate</span>
        </div>
      </div>
    </Link>
  );
}
export function RouteCard({
  templateId,
  index = 0,
  preferences = defaultPreferences,
  days,
}: {
  templateId: string;
  index?: number;
  preferences?: EstimatePreferences;
  days?: number;
}) {
  const route = describeRoute(templateId, preferences, days),
    { trip, cost } = route,
    city = cityById[trip.destinations[0].cityId];
  const params = preferenceParams({ ...preferences, days: cost.days });
  params.set("template", templateId);
  return (
    <Link className="route-card" href={`/plan/builder?${params}`}>
      <div className="card-photo">
        <img src={city.image} alt={city.name} loading="lazy" />
        <span className="photo-badge">
          {
            new Set(trip.destinations.map((d) => cityById[d.cityId].countryId))
              .size
          }{" "}
          countries · {cost.days} days
        </span>
        <span className="route-number">0{index + 1}</span>
      </div>
      <div className="card-body">
        <h3>
          {trip.name}
          <ArrowUpRight size={20} />
        </h3>
        <p className="route-path">
          {trip.destinations.map((d) => cityById[d.cityId].name).join(" → ")}
        </p>
        <div className="tag-row">
          <span className="tag">{priceLabels[route.priceLevel]}</span>
          {route.tags.slice(0, 2).map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <p className="cost-explanation">
          {route.countries.map((c) => c.name).join(" · ")} · Suggested:{" "}
          {route.recommendedDuration} days
          <br />
          {route.transportSegments.length
            ? route.transportSegments
                .map(
                  (s) => `${s.mode} ${Math.round((s.minutes / 60) * 10) / 10}h`,
                )
                .join(" · ")
            : "One city, more time to explore"}
        </p>
        <div className="card-price">
          <div>
            <small>
              Estimated total · {preferences.travelers} travelers · from{" "}
              {preferences.origin}
            </small>
            <strong>
              {money(route.low)}–{money(route.high)}
            </strong>
          </div>
          <span className="round-arrow">
            <ArrowUpRight size={20} />
          </span>
        </div>
      </div>
    </Link>
  );
}
export function EmptyState({
  title,
  description,
  href = "/plan",
  action = "Start planning",
}: {
  title: string;
  description: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <MapPin size={32} />
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      <Link href={href} className="button">
        {action}
        <ArrowUpRight size={17} />
      </Link>
    </div>
  );
}
