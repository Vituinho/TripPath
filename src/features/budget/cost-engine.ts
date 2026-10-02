import { attractionById, cityById } from "@/data/travel-core";
import type { CityCore, AttractionCore } from "@/types/travel-core";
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
  const segments: TransportSegment[] = [];
  trip.destinations.forEach((destination, index) => {
    const city = catalog.cities[destination.cityId];
    const rates = city.rates[destination.style];
    // Every destination day has a night except the final day of the entire trip.
    const nights =
      destination.days - (index === trip.destinations.length - 1 ? 1 : 0);
    breakdown.accommodation +=
      rates.accommodation * nights * Math.ceil(trip.travelers / 2);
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
        selectedTickets += attraction.cost * trip.travelers;
        breakdown.localTransport += attraction.localTransport * trip.travelers;
      }
    });
    if (options.includeEstimationAllowances) {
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
      const options = provider.transport(from, to);
      const option =
        options.find((o) => o.mode === trip.transportPreferences[key]) ??
        options[0];
      segments.push({ ...option, from, to, key, options });
      breakdown.intercityTransport += option.cost * trip.travelers;
    }
  });
  if (trip.destinations.length) {
    const flights = provider.flights(
      trip.origin,
      trip.destinations[0].cityId,
      trip.destinations.at(-1)!.cityId,
    );
    breakdown.flights = (flights.outbound + flights.inbound) * trip.travelers;
    breakdown.insurance = 18 * days * trip.travelers;
  }
  const total = Object.values(breakdown).reduce((sum, cost) => sum + cost, 0);
  return {
    total,
    remaining: trip.budget - total,
    days,
    nights: Math.max(0, days - 1),
    breakdown,
    segments,
  };
}
