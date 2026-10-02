"use client";
import { useSyncExternalStore } from "react";
import { tripSchema } from "@/lib/validation";
import type { Trip } from "@/types/trip";
const KEY = "trippath-trips-v1",
  DRAFT = "trippath-draft-v1";
const empty: Trip[] = [];
let cache: Trip[] = empty,
  lastRaw: string | null | undefined;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
function snapshot() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== lastRaw) {
      lastRaw = raw;
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      cache = Array.isArray(parsed)
        ? parsed.flatMap((value) => {
            const result = tripSchema.safeParse(value);
            return result.success ? [result.data] : [];
          })
        : [];
    }
  } catch {
    return cache;
  }
  return cache;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
export function useTrips() {
  return useSyncExternalStore(subscribe, snapshot, () => empty);
}
export function storeTrip(trip: Trip) {
  const validated = tripSchema.parse({
    ...trip,
    updatedAt: new Date().toISOString(),
  });
  const next = [
    validated,
    ...snapshot().filter((saved) => saved.id !== trip.id),
  ];
  localStorage.setItem(KEY, JSON.stringify(next));
  lastRaw = undefined;
  notify();
  return validated;
}
export function removeLocalTrip(id: string) {
  localStorage.setItem(
    KEY,
    JSON.stringify(snapshot().filter((trip) => trip.id !== id)),
  );
  if (readDraft()?.id === id) localStorage.removeItem(DRAFT);
  lastRaw = undefined;
  notify();
}
export function saveDraft(trip: Trip) {
  localStorage.setItem(DRAFT, JSON.stringify(trip));
}
export function readDraft() {
  try {
    const result = tripSchema.safeParse(
      JSON.parse(localStorage.getItem(DRAFT) ?? "null"),
    );
    return result.success ? result.data : undefined;
  } catch {
    return undefined;
  }
}
export async function persistTrip(trip: Trip): Promise<"local" | "database"> {
  const saved = storeTrip(trip);
  const response = await fetch("/api/trips", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(saved),
    keepalive: JSON.stringify(saved).length < 50000,
  }).catch(() => {
    throw new Error(
      "Saved on this device. You’re offline; try syncing again when connected.",
    );
  });
  if (!response.ok) {
    const result = (await response.json().catch(() => ({}))) as {
      error?: string;
    };
    throw new Error(
      `Saved on this device. ${result.error ?? "Database sync failed; you can retry."}`,
    );
  }
  const result: { mode: "local" | "database"; trip?: unknown } =
    await response.json();
  const parsed = tripSchema.safeParse(result.trip);
  if (parsed.success) {
    const local = snapshot().find((trip) => trip.id === saved.id);
    if (local?.updatedAt === saved.updatedAt) {
      localStorage.setItem(
        KEY,
        JSON.stringify([
          parsed.data,
          ...snapshot().filter((trip) => trip.id !== saved.id),
        ]),
      );
      lastRaw = undefined;
      notify();
    }
  }
  return result.mode;
}
export async function syncTrips() {
  const response = await fetch("/api/trips");
  if (!response.ok)
    throw new Error(
      "Database trips could not be loaded. Your device copies are still available.",
    );
  const result: { trips: unknown[] } = await response.json();
  for (const value of result.trips) {
    const parsed = tripSchema.safeParse(value);
    if (!parsed.success) continue;
    const local = snapshot().find((trip) => trip.id === parsed.data.id);
    if (!local || parsed.data.updatedAt > local.updatedAt) {
      const next = [
        parsed.data,
        ...snapshot().filter((trip) => trip.id !== parsed.data.id),
      ];
      localStorage.setItem(KEY, JSON.stringify(next));
      lastRaw = undefined;
      notify();
    }
  }
}
export async function deleteTrip(id: string) {
  const response = await fetch(`/api/trips/${id}`, { method: "DELETE" });
  if (!response.ok)
    throw new Error(
      "Could not delete this trip from the database. Please retry.",
    );
  removeLocalTrip(id);
}
