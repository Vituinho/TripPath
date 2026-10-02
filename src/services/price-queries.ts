import type { Trip } from "@/types/trip";
import { endDate } from "@/lib/trip-dates";
import type {
  FlightSearch,
  HotelSearch,
  TransportSearch,
  FlightQuote,
  HotelQuote,
  TransportQuote,
} from "./provider-contracts";
export function searchKey(input: object) {
  return JSON.stringify(
    Object.entries(input).sort(([a], [b]) => a.localeCompare(b)),
  );
}
export function flightSearch(
  trip: Trip,
  leg: "outbound" | "inbound",
): FlightSearch {
  return {
    origin: trip.origin,
    destination: (leg === "outbound"
      ? trip.destinations[0]
      : trip.destinations.at(-1))!.cityId,
    departureDate:
      leg === "outbound"
        ? trip.startDate
        : endDate(
            trip.startDate,
            trip.destinations.reduce(
              (sum, destination) => sum + destination.days,
              0,
            ),
          ),
    travelers: trip.travelers,
    currency: "BRL",
    leg,
  };
}
export function hotelSearch(trip: Trip, index: number): HotelSearch {
  const destination = trip.destinations[index],
    previousDays = trip.destinations
      .slice(0, index)
      .reduce((sum, stop) => sum + stop.days, 0),
    nights =
      destination.days - (index === trip.destinations.length - 1 ? 1 : 0);
  const checkIn = endDate(trip.startDate, previousDays + 1);
  return {
    cityId: destination.cityId,
    style: destination.style,
    checkIn,
    checkOut: endDate(checkIn, nights + 1),
    nights,
    rooms: Math.ceil(trip.travelers / 2),
    travelers: trip.travelers,
    currency: "BRL",
  };
}
export function transportSearch(trip: Trip, index: number): TransportSearch {
  const previousDays = trip.destinations
    .slice(0, index)
    .reduce((sum, destination) => sum + destination.days, 0);
  return {
    fromCityId: trip.destinations[index - 1].cityId,
    toCityId: trip.destinations[index].cityId,
    departureDate: endDate(trip.startDate, previousDays + 1),
    travelers: trip.travelers,
    currency: "BRL",
  };
}
export interface ResolvedPrice<T> {
  searchKey: string;
  amountBRL: number;
  quote: T;
}
export interface CostQuotes {
  flights: ResolvedPrice<FlightQuote>[];
  hotels: ResolvedPrice<HotelQuote>[];
  transport: ResolvedPrice<TransportQuote>[];
}
