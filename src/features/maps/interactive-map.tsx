"use client";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  mapCoordinates,
  validCoordinates,
  type MapPoint,
  type RouteGeometry,
} from "./geometry";
export interface InteractiveMapProps {
  points: MapPoint[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  route?: boolean;
  geometry?: RouteGeometry;
}
export default function InteractiveMap({
  points,
  selectedId,
  onSelect,
  route = true,
  geometry,
}: InteractiveMapProps) {
  const container = useRef<HTMLDivElement>(null),
    map = useRef<L.Map>(null),
    layers = useRef<L.LayerGroup>(null),
    select = useRef(onSelect);
  const [tileError, setTileError] = useState(false);
  const valid = points.filter(validCoordinates),
    coordinates = mapCoordinates(valid);
  const pointKey = JSON.stringify(valid),
    geometryKey = JSON.stringify(geometry);
  useEffect(() => {
    select.current = onSelect;
  }, [onSelect]);
  useEffect(() => {
    if (!container.current) return;
    const instance = L.map(container.current, {
      scrollWheelZoom: false,
      worldCopyJump: true,
    }).setView([20, 0], 2);
    map.current = instance;
    let errors = 0;
    L.tileLayer(
      process.env.NEXT_PUBLIC_MAP_TILE_URL ||
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution:
          process.env.NEXT_PUBLIC_MAP_ATTRIBUTION ||
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      },
    )
      .on("tileerror", () => {
        if (++errors >= 3) setTileError(true);
      })
      .on("tileload", () => {
        errors = 0;
        setTileError(false);
      })
      .addTo(instance);
    layers.current = L.layerGroup().addTo(instance);
    const observer = new ResizeObserver(() =>
      instance.invalidateSize({ animate: false }),
    );
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      instance.remove();
      map.current = null;
      layers.current = null;
    };
  }, []);
  useEffect(() => {
    const instance = map.current,
      group = layers.current;
    if (!instance || !group) return;
    const currentPoints = JSON.parse(pointKey) as MapPoint[],
      currentCoordinates = mapCoordinates(currentPoints);
    const currentGeometry = geometryKey
      ? (JSON.parse(geometryKey) as RouteGeometry)
      : undefined;
    group.clearLayers();
    if (route && currentCoordinates.length > 1) {
      L.polyline(currentGeometry?.coordinates ?? currentCoordinates, {
        color: "#29654a",
        weight: 3,
        opacity: 0.85,
        dashArray: currentGeometry?.source === "live" ? undefined : "7 9",
      }).addTo(group);
    }
    currentPoints.forEach((point, index) => {
      const marker = L.marker(currentCoordinates[index], {
        icon: L.divIcon({
          className: "trip-map-pin",
          html: `<span>${route ? index + 1 : "●"}</span>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        }),
        title: point.name,
        keyboard: true,
      });
      const popup = document.createElement("div"),
        title = document.createElement("strong"),
        detail = document.createElement("p");
      title.textContent = point.name;
      detail.textContent = `${point.country ?? ""}${point.days ? ` · ${point.days} days` : ""}`;
      popup.append(title, detail);
      marker
        .bindPopup(popup)
        .on("click", () => select.current?.(point.id))
        .addTo(group);
      marker
        .getElement()
        ?.setAttribute(
          "aria-label",
          `${route ? `${index + 1}. ` : ""}${point.name}${point.country ? `, ${point.country}` : ""}`,
        );
    });
    if (currentCoordinates.length === 1)
      instance.setView(currentCoordinates[0], 11, { animate: false });
    else if (currentCoordinates.length)
      instance.fitBounds(L.latLngBounds(currentCoordinates), {
        padding: [45, 45],
        maxZoom: 8,
        animate: false,
      });
  }, [pointKey, route, geometryKey]);
  useEffect(() => {
    const instance = map.current,
      group = layers.current;
    if (!instance || !group || !selectedId) return;
    const currentPoints = JSON.parse(pointKey) as MapPoint[],
      index = currentPoints.findIndex((point) => point.id === selectedId);
    if (index < 0) return;
    const currentCoordinates = mapCoordinates(currentPoints);
    instance.setView(currentCoordinates[index], 11, { animate: false });
    group.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        const selected = layer
          .getLatLng()
          .equals(L.latLng(currentCoordinates[index]));
        layer.getElement()?.classList.toggle("selected", selected);
        if (selected) layer.openPopup();
        else layer.closePopup();
      }
    });
  }, [selectedId, pointKey]);
  return (
    <>
      <div
        ref={container}
        className="interactive-map"
        role="region"
        aria-label={
          route ? "Interactive trip route map" : "Interactive destination map"
        }
        data-marker-count={valid.length}
      />
      {tileError && (
        <p className="estimate-note" role="status">
          Map tiles are unavailable. Your markers and route remain visible; try
          again when connected.
        </p>
      )}
      {!valid.length && (
        <p className="estimate-note">
          No verified coordinates are available for these places.
        </p>
      )}
      <p className="map-credit">
        <a
          href="https://www.openstreetmap.org/fixthemap"
          target="_blank"
          rel="noreferrer"
        >
          Report a map issue
        </a>{" "}
        · Pan or use +/− to zoom.{" "}
        {route &&
          coordinates.length > 1 &&
          (geometry?.source === "live"
            ? `Route geometry by ${geometry.provider}.`
            : "Dashed lines connect city locations; they are not road, rail or flight paths.")}
      </p>
    </>
  );
}
