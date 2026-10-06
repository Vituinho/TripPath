import { TravelImage } from "@/components/travel-image";
import { cityImageProps } from "@/lib/city-image";
import { ArrowUpRight } from "lucide-react";
import { LocalizedLink as Link } from "@/components/localized-link";
import { cityById, countryById } from "@/data/travel";
import { destinationDailyCost } from "@/features/budget/cost-engine";
import { describeRoute } from "@/features/discovery/routes";
import {
  defaultPreferences,
  preferenceParams,
  type EstimatePreferences,
} from "@/features/discovery/estimates";
import { priceLabels } from "@/types/catalog";
import { Money } from "@/components/money";
import type { City, Country } from "@/types/trip";
import { getT } from "@/i18n/server";
export async function CountryCard({ country }: { country: Country }) {
  const t = await getT();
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
      <TravelImage
        src={country.image}
        alt={t("Discover {country}", { country: country.name })}
        loading="lazy"
      />
      <div className="destination-overlay">
        <span className="eyebrow light">{t("FIND YOUR WAY TO")}</span>
        <h3>
          {country.name}
          <ArrowUpRight size={24} />
        </h3>
        <p>
          {t("From")} {<Money value={lowest} />} / {t("day")}{" "}
          <span>{country.flag}</span>
        </p>
      </div>
    </Link>
  );
}
export async function CityCard({ city }: { city: City }) {
  const t = await getT();
  return (
    <Link className="city-card" href={`/destinations/cities/${city.slug}`}>
      <div className="card-photo">
        <TravelImage
          {...cityImageProps(city, countryById[city.countryId])}
          loading="lazy"
        />
        <span className="photo-badge">
          {t("{days} days recommended", { days: city.recommendedDays })}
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
              {t(tag.replaceAll("-", " "))}
            </span>
          ))}
        </div>
        <div className="card-price">
          <strong>
            {
              <Money
                value={destinationDailyCost({
                  cityId: city.id,
                  days: 1,
                  style: "Budget",
                  attractionIds: [],
                })}
              />
            }
          </strong>
          <span>
            / {t("day")} · {t("Budget estimate")}
          </span>
        </div>
      </div>
    </Link>
  );
}
export async function RouteCard({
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
  const t = await getT();
  const route = describeRoute(templateId, preferences, days),
    { trip, cost } = route,
    city = cityById[trip.destinations[0].cityId];
  const params = preferenceParams({ ...preferences, days: cost.days });
  params.set("template", templateId);
  return (
    <Link className="route-card" href={`/plan/builder?${params}`}>
      <div className="card-photo">
        <TravelImage
          {...cityImageProps(city, countryById[city.countryId])}
          loading="lazy"
        />
        <span className="photo-badge">
          {
            new Set(trip.destinations.map((d) => cityById[d.cityId].countryId))
              .size
          }{" "}
          {t(route.countries.length === 1 ? "country" : "countries")} ·{" "}
          {t("{days} days", { days: cost.days })}
        </span>
        <span className="route-number">0{index + 1}</span>
      </div>
      <div className="card-body">
        <h3>
          {t(trip.name)}
          <ArrowUpRight size={20} />
        </h3>
        <p className="route-path">
          {trip.destinations.map((d) => cityById[d.cityId].name).join(" → ")}
        </p>
        <div className="tag-row">
          <span className="tag">{t(priceLabels[route.priceLevel])}</span>
          {route.tags.slice(0, 2).map((tag) => (
            <span className="tag" key={tag}>
              {t(tag.replaceAll("-", " "))}
            </span>
          ))}
        </div>
        <p className="cost-explanation">
          {route.countries.map((c) => c.name).join(" · ")} · {t("Suggested:")}{" "}
          {t("{days} days", { days: route.recommendedDuration })}
          <br />
          {route.transportSegments.length
            ? route.transportSegments
                .map(
                  (s) =>
                    `${t(s.mode)} ${Math.round((s.minutes / 60) * 10) / 10}h`,
                )
                .join(" · ")
            : t("One city, more time to explore")}
        </p>
        <div className="card-price">
          <div>
            <small>
              {t(
                preferences.travelers > 1
                  ? "Estimated total · {count} travelers"
                  : "Estimated total · {count} traveler",
                { count: preferences.travelers },
              )}{" "}
              · {t("from {origin}", { origin: preferences.origin })}
            </small>
            <strong>
              {<Money value={route.low} />}–{<Money value={route.high} />}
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
