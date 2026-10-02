import { attractionById, cityById } from "@/data/travel-core";
import type { CityCore, AttractionCore } from "@/types/travel-core";
import {
  catalogProvenance,
  type QuoteProvenance,
} from "@/services/provider-contracts";
import {
  flightSearch,
  hotelSearch,
  transportSearch,
  searchKey,
  type CostQuotes,
} from "@/services/price-queries";
export interface CostCatalog {
  cities: Record<string, CityCore>;
  attractions: Record<string, AttractionCore>;
}
import {
  mockTravelProvider,
  type TravelProvider,
} from "@/services/travel-provider";
import type {
  CostBreakdown,
  Trip,
  TripCost,
  TripDestination,
  TransportSegment,
} from "@/types/trip";
export const costLabels: Record<keyof CostBreakdown, string> = {
  flights: "Flights",
  accommodation: "Accommodation",
  intercityTransport: "Intercity transport",
  localTransport: "Local transport",
  food: "Food & cafés",
  attractions: "Attractions",
  insurance: "Insurance",
  miscellaneous: "Miscellaneous",
};
export function destinationDailyCost(
  destination: TripDestination,
  travelers = 1,
) {
  const rates = cityById[destination.cityId].rates[destination.style];
  return (
    rates.accommodation * Math.ceil(travelers / 2) +
    (rates.food +
      rates.transport +
      18 +
      cityById[destination.cityId].miscellaneousDaily) *
      travelers
  );
}
export function calculateTrip(
  trip: Trip,
  provider: TravelProvider = mockTravelProvider,
  options: {
    catalog?: CostCatalog;
    includeEstimationAllowances?: boolean;
    quotes?: CostQuotes;
  } = {},
): TripCost {
  const catalog = options.catalog ?? {
    cities: cityById,
    attractions: attractionById,
  };
  const breakdown: CostBreakdown = {
    flights: 0,
    accommodation: 0,
    intercityTransport: 0,
    localTransport: 0,
    food: 0,
    attractions: 0,
    insurance: 0,
    miscellaneous: 0,
  };
  const days = trip.destinations.reduce((sum, d) => sum + d.days, 0);
  const sourceInfo: Record<keyof CostBreakdown, QuoteProvenance[]> = {
    flights: [],
    accommodation: [],
    intercityTransport: [],
    localTransport: [],
    food: [],
    attractions: [],
    insurance: [],
    miscellaneous: [],
  };
  const segments: TransportSegment[] = [];
  trip.destinations.forEach((destination, index) => {
    const city = catalog.cities[destination.cityId];
    const rates = city.rates[destination.style];
    // Every destination day has a night except the final day of the entire trip.
    const nights =
      destination.days - (index === trip.destinations.length - 1 ? 1 : 0);
    const hotel = options.quotes?.hotels.find(
      (quote) => quote.searchKey === searchKey(hotelSearch(trip, index)),
    );
    breakdown.accommodation +=
      (hotel?.amountBRL ?? rates.accommodation) *
      nights *
      Math.ceil(trip.travelers / 2);
    if (nights)
      sourceInfo.accommodation.push(
        hotel?.quote.provenance ?? catalogProvenance,
      );
    for (const category of ["food", "miscellaneous", "localTransport"] as const)
      sourceInfo[category].push(catalogProvenance);
    breakdown.food += rates.food * destination.days * trip.travelers;
    breakdown.miscellaneous +=
      city.miscellaneousDaily * destination.days * trip.travelers;
    breakdown.localTransport +=
      rates.transport * destination.days * trip.travelers;
    let selectedTickets = 0;
    destination.attractionIds.forEach((id) => {
      const attraction = catalog.attractions[id];
      if (attraction?.cityId === destination.cityId) {
        breakdown.attractions += attraction.cost * trip.travelers;
        sourceInfo.attractions.push(catalogProvenance);
        selectedTickets += attraction.cost * trip.travelers;
        breakdown.localTransport += attraction.localTransport * trip.travelers;
      }
    });
    if (options.includeEstimationAllowances) {
      sourceInfo.attractions.push(catalogProvenance);
      sourceInfo.intercityTransport.push(catalogProvenance);
      breakdown.attractions += Math.max(
        0,
        city.attractionsAverage * destination.days * trip.travelers -
          selectedTickets,
      );
      breakdown.intercityTransport +=
        city.regionalTransportDaily * destination.days * trip.travelers;
    }
    if (index > 0) {
      const from = trip.destinations[index - 1].cityId,
        to = destination.cityId,
        key = `${from}:${to}`;
      const quoted = options.quotes?.transport.filter(
        (quote) => quote.searchKey === searchKey(transportSearch(trip, index)),
      );
      const transportOptions = quoted?.length
        ? quoted.map((quote) => ({
            mode: quote.quote.mode,
            cost: quote.amountBRL,
            minutes: quote.quote.durationMinutes,
          }))
        : provider.transport(from, to);
      const option =
        transportOptions.find(
          (o) => o.mode === trip.transportPreferences[key],
        ) ?? transportOptions[0];
      sourceInfo.intercityTransport.push(
        quoted?.find((quote) => quote.quote.mode === option.mode)?.quote
          .provenance ?? catalogProvenance,
      );
      segments.push({ ...option, from, to, key, options: transportOptions });
      breakdown.intercityTransport += option.cost * trip.travelers;
    }
  });
  if (trip.destinations.length) {
    const flights = provider.flights(
      trip.origin,
      trip.destinations[0].cityId,
      trip.destinations.at(-1)!.cityId,
    );
    const outbound = options.quotes?.flights.find(
      (quote) => quote.searchKey === searchKey(flightSearch(trip, "outbound")),
    );
    const inbound = options.quotes?.flights.find(
      (quote) => quote.searchKey === searchKey(flightSearch(trip, "inbound")),
    );
    breakdown.flights =
      ((outbound?.amountBRL ?? flights.outbound) +
        (inbound?.amountBRL ?? flights.inbound)) *
      trip.travelers;
    sourceInfo.flights.push(
      outbound?.quote.provenance ?? catalogProvenance,
      inbound?.quote.provenance ?? catalogProvenance,
    );
    breakdown.insurance = 18 * days * trip.travelers;
    sourceInfo.insurance.push(catalogProvenance);
  }
  const total = Object.values(breakdown).reduce((sum, cost) => sum + cost, 0);
  return {
    total,
    remaining: trip.budget - total,
    days,
    nights: Math.max(0, days - 1),
    breakdown,
    segments,
    sourceInfo,
  };
}
