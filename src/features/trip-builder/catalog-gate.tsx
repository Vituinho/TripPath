"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import {
  installCatalog,
  type CatalogSnapshot,
  cityById,
} from "@/data/travel-core";
import { readDraft, useTrips } from "@/services/trip-storage";
const subscribe = () => () => {};
export async function fetchCatalog(
  params: URLSearchParams,
  signal?: AbortSignal,
) {
  const response = await fetch(`/api/catalog?${params}`, { signal });
  if (!response.ok)
    throw new Error(
      "Destinations could not be loaded. Check the database and retry.",
    );
  const result = (await response.json()) as {
    catalog: CatalogSnapshot;
    visibleIds: string[];
    pages: number;
    mode: string;
  };
  installCatalog(result.catalog);
  return result;
}
export function CatalogGate({ children }: { children: React.ReactNode }) {
  const params = useSearchParams(),
    trips = useTrips();
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const ids = [
    ...new Set([
      ...trips.flatMap((trip) =>
        trip.destinations.map((destination) => destination.cityId),
      ),
      ...(hydrated
        ? (readDraft()?.destinations.map((destination) => destination.cityId) ??
          [])
        : []),
      ...(params.get("city") ? [params.get("city")!] : []),
    ]),
  ];
  const key = `${ids.sort().join(",")}|${params.get("template") ?? ""}|${params.get("country") ?? ""}`;
  const [loaded, setLoaded] = useState(false),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!hydrated) return;
    const controller = new AbortController();
    const [selected, template, country] = key.split("|");
    fetchCatalog(
      new URLSearchParams({ ids: selected, template, country }),
      controller.signal,
    )
      .then(() => {
        setLoaded(true);
        setError("");
      })
      .catch((error) => {
        if (!controller.signal.aborted) setError(error.message);
      });
    return () => controller.abort();
  }, [key, hydrated, retry]);
  if (error)
    return (
      <div className="container loading-state" role="alert">
        {error}{" "}
        <button
          className="button button-outline"
          onClick={() => setRetry(retry + 1)}
        >
          Retry
        </button>
      </div>
    );
  if (!loaded || ids.some((id) => !Object.hasOwn(cityById, id)))
    return (
      <div className="loading-state" aria-busy="true">
        Loading your destinations…
      </div>
    );
  return children;
}
