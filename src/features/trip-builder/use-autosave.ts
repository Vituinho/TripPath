"use client";
import { useEffect, useMemo, useState } from "react";
import type { Trip } from "@/types/trip";
import { tripSchema } from "@/lib/validation";
import { persistTrip } from "@/services/trip-storage";
import { AutosaveQueue, type SaveState } from "@/services/autosave-queue";
export function useAutosave(trip: Trip) {
  const [state, setState] = useState<SaveState>({ status: "idle" });
  const queue = useMemo(
    () => new AutosaveQueue<Trip>(persistTrip, setState),
    [],
  );
  useEffect(() => {
    queue.activate();
    const flush = () => {
      void queue.flush();
    };
    const hide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("online", flush);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("online", flush);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", hide);
      queue.dispose();
    };
  }, [queue]);
  useEffect(() => {
    if (trip.destinations.length && tripSchema.safeParse(trip).success)
      queue.schedule(trip);
  }, [trip, queue]);
  return {
    ...state,
    flush: async () => {
      await queue.flush();
      if (queue.state.status === "failed") throw new Error(queue.state.error);
      return queue.state.status === "saved"
        ? ("database" as const)
        : ("local" as const);
    },
  };
}
