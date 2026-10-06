"use client";
import { useMemo, useState } from "react";
import { cityById, countryById } from "@/data/travel-core";
import { TravelMap } from "@/features/maps/map";
import type { Trip } from "@/types/trip";
import { useT } from "@/i18n/client";
export function RouteMap({
  trip,
  selectedCity,
  onSelectCity,
}: {
  trip: Trip;
  selectedCity?: string;
  onSelectCity?: (id: string) => void;
}) {
  const t = useT();
  const [localSelection, setLocalSelection] = useState<string>();
  const [fitVersion, setFitVersion] = useState(0);
  const points = useMemo(
    () =>
      trip.destinations.map((destination) => {
        const city = cityById[destination.cityId];
        return {
          id: city.id,
          name: city.name,
          latitude: city.latitude,
          longitude: city.longitude,
          country: countryById[city.countryId].name,
          days: destination.days,
        };
      }),
    [trip.destinations],
  );
  const selected = selectedCity || localSelection;
  const select = (id: string) => {
    setLocalSelection(id);
    onSelectCity?.(id);
  };
  return (
    <div className="route-map-panel">
      <div className="section-subheading">
        <div>
          <h3>{t("Your path, on the map.")}</h3>
          <p>{t("Select a stop to explore its surroundings.")}</p>
        </div>
        <button
          className="chip"
          onClick={() => {
            setLocalSelection(undefined);
            onSelectCity?.("");
            setFitVersion(fitVersion + 1);
          }}
        >
          {t("Fit whole route")}
        </button>
      </div>
      <TravelMap
        key={fitVersion}
        points={points}
        selectedId={selected}
        onSelect={select}
      />
      <ol className="map-stop-list">
        {points.map((point, index) => (
          <li key={point.id}>
            <button
              className={`chip ${selected === point.id ? "selected" : ""}`}
              aria-pressed={selected === point.id}
              onClick={() => select(point.id)}
            >
              {index + 1}. {point.name} ·{" "}
              {t("{days} days", { days: point.days })}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
