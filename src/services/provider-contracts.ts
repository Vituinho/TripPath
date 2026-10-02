import { z } from "zod";
import { currencies } from "@/lib/currency";
import { styles, interests } from "@/types/trip";
export const provenanceSchema = z.object({
  source: z.enum(["estimated", "live", "cached"]),
  provider: z.string().min(1),
  updatedAt: z.string().nullable(),
  checkedAt: z.string().nullable(),
  basis: z.enum(["estimated", "live"]).optional(),
  stale: z.boolean().optional(),
  reason: z.string().optional(),
  conversion: z.string().optional(),
});
export type QuoteProvenance = z.infer<typeof provenanceSchema>;
const optionalUrl = z
  .url()
  .refine((value) => {
    const url = new URL(value);
    return (
      ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password &&
      ![...url.searchParams.keys()].some((key) =>
        /token|api.?key|secret|authorization/i.test(key),
      )
    );
  }, "Unsafe booking URL")
  .nullable();
const coordinates = {
  latitude: z.number().min(-90).max(90).nullable(),
  longitude: z.number().min(-180).max(180).nullable(),
};
const price = {
  price: z.number().finite().nonnegative(),
  currency: z.enum(currencies),
};
const common = {
  id: z.string().min(1),
  provenance: provenanceSchema,
  bookingUrl: optionalUrl,
};
export const flightQuoteSchema = z.object({
  ...common,
  ...price,
  origin: z.string().min(1),
  destination: z.string().min(1),
  departureDate: z.string().nullable(),
  arrivalDate: z.string().nullable(),
  durationMinutes: z.number().int().nonnegative(),
  stops: z.number().int().nonnegative().nullable(),
  airline: z.string().nullable(),
});
export const hotelQuoteSchema = z.object({
  ...common,
  ...coordinates,
  cityId: z.string(),
  name: z.string(),
  style: z.enum(styles),
  rating: z.number().min(0).max(5).nullable(),
  stars: z.number().int().min(0).max(5).nullable(),
  nightlyPrice: z.number().finite().nonnegative(),
  currency: z.enum(currencies),
  image: optionalUrl,
});
export const transportQuoteSchema = z.object({
  ...common,
  ...price,
  fromCityId: z.string(),
  toCityId: z.string(),
  departureDate: z.string().nullable(),
  mode: z.enum(["Train", "Flight", "Bus"]),
  durationMinutes: z.number().int().nonnegative(),
});
export const placeQuoteSchema = z.object({
  id: z.string(),
  cityId: z.string(),
  name: z.string(),
  category: z.enum(interests),
  ...coordinates,
  rating: z.number().min(0).max(5).nullable(),
  image: optionalUrl,
  provenance: provenanceSchema,
});
export type FlightQuote = z.infer<typeof flightQuoteSchema>;
export type HotelQuote = z.infer<typeof hotelQuoteSchema>;
export type TransportQuote = z.infer<typeof transportQuoteSchema>;
export type PlaceQuote = z.infer<typeof placeQuoteSchema>;
export interface FlightSearch {
  origin: string;
  destination: string;
  departureDate: string;
  travelers: number;
  currency: "BRL";
  leg: "outbound" | "inbound";
}
export interface HotelSearch {
  cityId: string;
  style: (typeof styles)[number];
  checkIn: string;
  checkOut: string;
  nights: number;
  rooms: number;
  travelers: number;
  currency: "BRL";
}
export interface TransportSearch {
  fromCityId: string;
  toCityId: string;
  departureDate: string;
  travelers: number;
  currency: "BRL";
}
export interface PlacesSearch {
  cityId: string;
}
export interface FlightProvider {
  id: string;
  search(input: FlightSearch, signal?: AbortSignal): Promise<FlightQuote[]>;
}
export interface HotelProvider {
  id: string;
  search(input: HotelSearch, signal?: AbortSignal): Promise<HotelQuote[]>;
}
export interface TransportProvider {
  id: string;
  search(
    input: TransportSearch,
    signal?: AbortSignal,
  ): Promise<TransportQuote[]>;
}
export interface PlacesProvider {
  id: string;
  search(input: PlacesSearch, signal?: AbortSignal): Promise<PlaceQuote[]>;
}
export interface ProviderSuite {
  flights?: FlightProvider;
  hotels?: HotelProvider;
  transport?: TransportProvider;
  places?: PlacesProvider;
}
export class ProviderUnavailableError extends Error {
  constructor(
    public code:
      | "missing_credentials"
      | "rate_limit"
      | "network"
      | "invalid_response"
      | "timeout",
    message = "Travel provider unavailable",
  ) {
    super(message);
  }
}
export const catalogProvenance: QuoteProvenance = {
  source: "estimated",
  provider: "TripPath catalog",
  updatedAt: null,
  checkedAt: null,
  reason: "Catalog estimate; no live price provider configured.",
};
