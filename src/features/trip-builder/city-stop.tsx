"use client";
import { TravelImage } from "@/components/travel-image";
import { cityImageProps } from "@/lib/city-image";
import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { cityAttractions, cityById, countryById } from "@/data/travel-core";
import { destinationDailyCost } from "@/features/budget/cost-engine";
import { useMoney } from "@/components/currency-provider";
import { styles, type TripDestination } from "@/types/trip";
import { useCityDetails } from "./use-city-details";
import { useT } from "@/i18n/client";
export function CityStop({
  destination,
  index,
  count,
  travelers,
  onChange,
  onRemove,
  onMove,
}: {
  destination: TripDestination;
  index: number;
  count: number;
  travelers: number;
  onChange: (patch: Partial<TripDestination>, label: string) => void;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
}) {
  const t = useT();
  const { money } = useMoney();
  const [expanded, setExpanded] = useState(false),
    city = cityById[destination.cityId];
  const details = useCityDetails([city.id], expanded);
  const places = cityAttractions(city.id).map((a) => {
    const detail = details[city.id]?.attractions.find((p) => p.id === a.id);
    return {
      ...a,
      image: detail?.image ?? city.image,
      description: detail?.description ?? t(a.category),
      rating: detail?.rating,
    };
  });
  return (
    <article className="panel city-stop">
      <div className="stop-top">
        <span className="stop-number">{index + 1}</span>
        <TravelImage
          {...cityImageProps(city, countryById[city.countryId])}
          sizes="72px"
        />
        <div>
          <h3>{city.name}</h3>
          <p>
            {countryById[city.countryId].flag}{" "}
            {countryById[city.countryId].name} ·{" "}
            {t("{days} days recommended", { days: city.recommendedDays })}
          </p>
        </div>
        <div className="stop-actions">
          <button
            className="icon-button"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            aria-label={t("Move {city} earlier", { city: city.name })}
          >
            <ArrowUp size={15} />
          </button>
          <button
            className="icon-button"
            disabled={index === count - 1}
            onClick={() => onMove(1)}
            aria-label={t("Move {city} later", { city: city.name })}
          >
            <ArrowDown size={15} />
          </button>
          <button
            className="icon-button"
            onClick={onRemove}
            aria-label={t("Remove {city}", { city: city.name })}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
      <div className="stop-controls">
        <div>
          <span className="control-label">{t("Time to explore")}</span>
          <div className="days-control">
            <button
              disabled={destination.days <= 1}
              onClick={() =>
                onChange(
                  { days: destination.days - 1 },
                  t("One less day in {city}", { city: city.name }),
                )
              }
              aria-label={t("Reduce days in {city}", { city: city.name })}
            >
              <Minus size={13} />
            </button>
            <span>{t("{days} days", { days: destination.days })}</span>
            <button
              disabled={destination.days >= 30}
              onClick={() =>
                onChange(
                  { days: destination.days + 1 },
                  t("Another day in {city}", { city: city.name }),
                )
              }
              aria-label={t("Add a day in {city}", { city: city.name })}
            >
              <Plus size={13} />
            </button>
          </div>
        </div>
        <div>
          <span className="control-label">{t("Your travel style")}</span>
          <div
            className="segmented"
            aria-label={t("Travel style in {city}", { city: city.name })}
          >
            {styles.map((style) => (
              <button
                aria-pressed={destination.style === style}
                className={destination.style === style ? "selected" : ""}
                key={style}
                onClick={() =>
                  onChange(
                    { style },
                    t("{city}: {style} style", {
                      city: city.name,
                      style: t(style),
                    }),
                  )
                }
              >
                {t(style)}
              </button>
            ))}
          </div>
        </div>
        <div className="stop-daily">
          <span className="control-label">
            {t("Daily estimate · all travelers")}
          </span>
          <strong>{money(destinationDailyCost(destination, travelers))}</strong>
          <small> / {t("day")}</small>
        </div>
      </div>
      <button
        className="stop-attractions-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <span>
          {t("Make room for the must-sees · {count} selected", {
            count: destination.attractionIds.length,
          })}
        </span>
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {expanded && (
        <div className="attraction-list">
          {places.map((attraction) => {
            const selected = destination.attractionIds.includes(attraction.id);
            return (
              <label
                className={`attraction-choice ${selected ? "selected" : ""}`}
                key={attraction.id}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() =>
                    onChange(
                      {
                        attractionIds: selected
                          ? destination.attractionIds.filter(
                              (id) => id !== attraction.id,
                            )
                          : [...destination.attractionIds, attraction.id],
                      },
                      t("{action} {attraction}", {
                        action: t(selected ? "Removed" : "Added"),
                        attraction: attraction.name,
                      }),
                    )
                  }
                />
                <TravelImage
                  {...cityImageProps(city, countryById[city.countryId])}
                  alt=""
                  loading="lazy"
                  sizes="45px"
                />
                <div>
                  <strong>{attraction.name}</strong>
                  <p>{attraction.description}</p>
                  <small>
                    {attraction.cost
                      ? t("{amount} ticket", { amount: money(attraction.cost) })
                      : t("Free admission")}{" "}
                    · {Math.round(attraction.durationMinutes / 30) / 2}h ·{" "}
                    <Star size={9} style={{ display: "inline" }} />{" "}
                    {attraction.rating?.toFixed(1) ?? "—"}
                  </small>
                  <p>
                    {t(attraction.category)} ·{" "}
                    {money(attraction.localTransport)}{" "}
                    {t("local transfer / person")}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      )}
    </article>
  );
}
