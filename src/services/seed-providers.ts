import type { CatalogSnapshot } from "@/data/travel-core";
import { createMockTravelProvider } from "./travel-provider";
import {
  catalogProvenance,
  type FlightProvider,
  type HotelProvider,
  type TransportProvider,
  type PlacesProvider,
} from "./provider-contracts";
export function createSeedProviders(
  snapshot: CatalogSnapshot,
): Required<import("./provider-contracts").ProviderSuite> {
  const cities = Object.fromEntries(
    snapshot.cities.map((city) => [city.id, city]),
  );
  const estimator = createMockTravelProvider(
    cities,
    snapshot.flightProfiles,
    snapshot.seededRoutes,
  );
  const provenance = () => ({
    ...catalogProvenance,
    checkedAt: new Date().toISOString(),
  });
  const flights: FlightProvider = {
    id: "TripPath catalog",
    async search(input) {
      const estimate = estimator.flights(
          input.origin,
          input.destination,
          input.destination,
        ),
        outbound = input.leg === "outbound";
      return [
        {
          id: `flight-estimate:${input.origin}:${input.destination}:${input.leg}`,
          provenance: provenance(),
          origin: outbound ? input.origin : input.destination,
          destination: outbound ? input.destination : input.origin,
          departureDate: input.departureDate || null,
          arrivalDate: null,
          durationMinutes:
            (outbound ? estimate.outboundMinutes : estimate.inboundMinutes) ??
            0,
          stops: null,
          airline: null,
          price: outbound ? estimate.outbound : estimate.inbound,
          currency: "BRL",
          bookingUrl: null,
        },
      ];
    },
  };
  const hotels: HotelProvider = {
    id: "TripPath catalog",
    async search(input) {
      return [
        {
          id: `stay-profile:${input.cityId}:${input.style}`,
          cityId: input.cityId,
          name: `${input.style} accommodation estimate`,
          style: input.style,
          rating: null,
          stars: null,
          latitude: null,
          longitude: null,
          nightlyPrice: cities[input.cityId].rates[input.style].accommodation,
          currency: "BRL",
          image: null,
          bookingUrl: null,
          provenance: provenance(),
        },
      ];
    },
  };
  const transport: TransportProvider = {
    id: "TripPath catalog",
    async search(input) {
      return estimator
        .transport(input.fromCityId, input.toCityId)
        .map((option) => ({
          id: `${input.fromCityId}:${input.toCityId}:${option.mode}`,
          fromCityId: input.fromCityId,
          toCityId: input.toCityId,
          mode: option.mode,
          price: option.cost,
          currency: "BRL" as const,
          durationMinutes: option.minutes,
          departureDate: input.departureDate || null,
          bookingUrl: null,
          provenance: provenance(),
        }));
    },
  };
  const places: PlacesProvider = {
    id: "TripPath catalog",
    async search(input) {
      return snapshot.attractions
        .filter((attraction) => attraction.cityId === input.cityId)
        .map((attraction) => ({
          id: attraction.id,
          cityId: input.cityId,
          name: attraction.name,
          category: attraction.category,
          latitude: attraction.latitude ?? null,
          longitude: attraction.longitude ?? null,
          rating: null,
          image: null,
          provenance: provenance(),
        }));
    },
  };
  return { flights, hotels, transport, places };
}
