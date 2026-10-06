"use client";
import { useState } from "react";
import { TravelMap } from "./map";
import type { MapPoint } from "./geometry";
import { useT } from "@/i18n/client";
export function DestinationMap({
  points,
  title,
}: {
  points: MapPoint[];
  title: string;
}) {
  const t = useT();
  const [open, setOpen] = useState(false),
    [selected, setSelected] = useState<string>();
  return (
    <section className="section compact-section destination-map">
      <div className="section-heading">
        <h2>{title}</h2>
        <button
          className="button button-outline button-small"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? t("Hide map") : t("Show destination map")}
        </button>
      </div>
      {open && (
        <>
          <TravelMap
            points={points}
            route={false}
            selectedId={selected}
            onSelect={setSelected}
          />
          <div className="map-stop-list">
            {points
              .filter((point) => point.kind !== "attraction")
              .map((point) => (
                <button
                  key={point.id}
                  className="chip"
                  aria-pressed={selected === point.id}
                  onClick={() => setSelected(point.id)}
                >
                  {point.name}
                </button>
              ))}
          </div>
        </>
      )}
    </section>
  );
}
