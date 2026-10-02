"use client";
import { useEffect, useState } from "react";
import type { City, Attraction } from "@/types/trip";
type CityDetails = City & { attractions: Attraction[] };
const cache = new Map<string, CityDetails>();
export function useCityDetails(ids: string[], enabled = true) {
  const key = [...new Set(ids)].sort().join(",");
  const [loaded, setLoaded] = useState<{
    key: string;
    data: Record<string, CityDetails>;
  }>();
  useEffect(() => {
    if (!enabled || !key) return;
    const controller = new AbortController();
    const wanted = key.split(",");
    const missing = wanted.filter((id) => !cache.has(id));
    const pending = missing.length
      ? fetch(
          `/api/catalog/cities?ids=${encodeURIComponent(missing.join(","))}`,
          { signal: controller.signal },
        )
          .then((response) => {
            if (!response.ok) throw new Error("Catalog details unavailable");
            return response.json() as Promise<{ cities: CityDetails[] }>;
          })
          .then((result) =>
            result.cities.forEach((city) => cache.set(city.id, city)),
          )
      : Promise.resolve();
    pending
      .then(() =>
        setLoaded({
          key,
          data: Object.fromEntries(wanted.map((id) => [id, cache.get(id)!])),
        }),
      )
      .catch(() => {
        /* Compact names and ticket prices remain available offline. */
      });
    return () => controller.abort();
  }, [key, enabled]);
  return loaded?.key === key ? loaded.data : {};
}
