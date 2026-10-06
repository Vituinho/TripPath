"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { installCatalog, cityById } from "@/data/travel-core";
import { readDraft, useTrips } from "@/services/trip-storage";
import { useT } from "@/i18n/client";
import {
  cachedCatalogResult,
  catalogResponseSchema,
  readCatalogCache,
  storeCatalogCache,
} from "@/lib/catalog-cache";
const subscribe = () => () => {};
export async function fetchCatalog(
  params: URLSearchParams,
  signal?: AbortSignal,
) {
  try {
    const response = await fetch(`/api/catalog?${params}`, { signal });
    if (!response.ok)
      throw new Error(
        "Destinations could not be loaded. Check the database and retry.",
      );
    const result = catalogResponseSchema.parse(await response.json());
    installCatalog(result.catalog);
    storeCatalogCache(localStorage, result.catalog);
    return result;
  } catch (error) {
    if (signal?.aborted) throw error;
    const cached = readCatalogCache(localStorage);
    const result = cached && cachedCatalogResult(cached, params);
    if (!result) throw error;
    installCatalog(result.catalog);
    return result;
  }
}
export function CatalogGate({ children }: { children: React.ReactNode }) {
  const t = useT();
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
  const [loadedKey, setLoadedKey] = useState(""),
    [error, setError] = useState(""),
    [offline, setOffline] = useState(false),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!hydrated) return;
    const controller = new AbortController();
    const [selected, template, country] = key.split("|");
    fetchCatalog(
      new URLSearchParams({ ids: selected, template, country }),
      controller.signal,
    )
      .then((result) => {
        setLoadedKey(key);
        setOffline(result.mode === "device cache");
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
        {t(error)}{" "}
        <button
          className="button button-outline"
          onClick={() => setRetry(retry + 1)}
        >
          {t("Retry")}
        </button>
      </div>
    );
  if (!loadedKey || ids.some((id) => !Object.hasOwn(cityById, id)))
    return (
      <div className="loading-state" aria-busy="true">
        {t("Loading your destinations…")}
      </div>
    );
  return (
    <>
      {offline && (
        <p className="catalog-mode" role="status">
          {t(
            "Connection unavailable · showing previously loaded destinations and estimates. Changes are kept on this device.",
          )}
        </p>
      )}
      {children}
    </>
  );
}
