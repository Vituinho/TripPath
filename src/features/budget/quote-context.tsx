"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { z } from "zod";
import { calculateTrip as calculateBase } from "./cost-engine";
import {
  flightQuoteSchema,
  hotelQuoteSchema,
  transportQuoteSchema,
} from "@/services/provider-contracts";
import type { CostQuotes } from "@/services/price-queries";
import type { Trip } from "@/types/trip";
const price = {
  searchKey: z.string(),
  amountBRL: z.number().int().nonnegative(),
};
const quotesSchema = z.object({
  flights: z.array(z.object({ ...price, quote: flightQuoteSchema })),
  hotels: z.array(z.object({ ...price, quote: hotelQuoteSchema })),
  transport: z.array(z.object({ ...price, quote: transportQuoteSchema })),
});
export const QuoteContext = createContext<CostQuotes | undefined>(undefined);
export function useCostCalculator() {
  const quotes = useContext(QuoteContext);
  return (trip: Trip) => calculateBase(trip, undefined, { quotes });
}
export function useCostQuotes() {
  return useContext(QuoteContext);
}
export function useQuoteLoader(trip: Trip) {
  const latest = useRef(trip);
  const [loaded, setLoaded] = useState<{
    key: string;
    quotes?: CostQuotes;
    error?: string;
  }>();
  const key = JSON.stringify({
    origin: trip.origin,
    startDate: trip.startDate,
    travelers: trip.travelers,
    destinations: trip.destinations.map(({ cityId, style, days }) => ({
      cityId,
      style,
      days,
    })),
  });
  useEffect(() => {
    latest.current = trip;
  }, [trip]);
  useEffect(() => {
    if (!latest.current.destinations.length) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch("/api/quotes", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(latest.current),
      })
        .then((response) => {
          if (!response.ok)
            throw new Error(
              "Quotes unavailable; catalog estimates remain available.",
            );
          return response.json();
        })
        .then((result) => {
          if (!controller.signal.aborted)
            setLoaded({ key, quotes: quotesSchema.parse(result.quotes) });
        })
        .catch(() => {
          if (!controller.signal.aborted)
            setLoaded({
              key,
              error: "Quotes unavailable; using catalog estimates.",
            });
        });
    }, 650);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key]);
  return {
    quotes: loaded?.quotes,
    loading: trip.destinations.length > 0 && loaded?.key !== key,
    error: loaded?.error,
  };
}
