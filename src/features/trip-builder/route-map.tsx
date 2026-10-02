"use client";
import { useMemo, useState } from "react";
import { cityById, countryById } from "@/data/travel-core";
import { TravelMap } from "@/features/maps/map";
import type { Trip } from "@/types/trip";
export function RouteMap({
  trip,
  selectedCity,
  onSelectCity,
}: {
  trip: Trip;
  selectedCity?: string;
  onSelectCity?: (id: string) => void;
}) {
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
          <h3>Your path, on the map.</h3>
          <p>Select a stop to explore its surroundings.</p>
        </div>
        <button
          className="chip"
          onClick={() => {
            setLocalSelection(undefined);
            onSelectCity?.("");
            setFitVersion(fitVersion + 1);
          }}
        >
          Fit whole route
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
              {index + 1}. {point.name} · {point.days} days
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
