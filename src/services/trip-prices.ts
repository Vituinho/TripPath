import {
  flightQuoteSchema,
  hotelQuoteSchema,
  transportQuoteSchema,
  placeQuoteSchema,
  type ProviderSuite,
  type FlightQuote,
  type HotelQuote,
  type TransportQuote,
  type QuoteProvenance,
} from "./provider-contracts";
import { loadCatalog } from "./catalog-repository";
import { createSeedProviders } from "./seed-providers";
import { travelProviders } from "./provider-registry";
import { resolveQuotes } from "./quote-cache";
import { cacheTTL, publicCache, type CacheStore } from "./cache";
import {
  flightSearch,
  hotelSearch,
  transportSearch,
  searchKey,
  type CostQuotes,
} from "./price-queries";
import { getExchangeRates } from "./exchange-provider";
import { convertMoney, type Currency } from "@/lib/currency";
import { calculateTrip } from "@/features/budget/cost-engine";
import { createMockTravelProvider } from "./travel-provider";
import type { Trip } from "@/types/trip";
async function amountInBRL(
  price: number,
  currency: Currency,
  provenance: QuoteProvenance,
) {
  if (currency === "BRL") return { amountBRL: Math.round(price), provenance };
  const exchange = await getExchangeRates();
  return {
    amountBRL: Math.round(convertMoney(price, currency, "BRL", exchange.rates)),
    provenance: {
      ...provenance,
      conversion: `${currency} to BRL · ${exchange.source} FX · ${exchange.provider} · ${exchange.updatedAt ?? "indicative"}`,
    },
  };
}
async function cheapestInBRL<
  T extends { currency: Currency; provenance: QuoteProvenance },
>(quotes: T[], price: (quote: T) => number) {
  const converted = await Promise.all(
    quotes.map(async (quote) => {
      const amount = await amountInBRL(
        price(quote),
        quote.currency,
        quote.provenance,
      );
      return {
        amountBRL: amount.amountBRL,
        quote: { ...quote, provenance: amount.provenance },
      };
    }),
  );
  return converted.sort((a, b) => a.amountBRL - b.amountBRL)[0];
}
async function mapLimited<T, R>(
  items: T[],
  mapper: (item: T) => Promise<R>,
  concurrency = 4,
) {
  const result: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, async () => {
      while (next < items.length) {
        const index = next++;
        result[index] = await mapper(items[index]);
      }
    }),
  );
  return result;
}
export async function getTripPrices(
  trip: Trip,
  suite: ProviderSuite = travelProviders,
  cache: CacheStore = publicCache,
) {
  const { snapshot } = await loadCatalog(),
    seed = createSeedProviders(snapshot);
  const cityIndex = Object.fromEntries(
    snapshot.cities.map((city) => [city.id, city]),
  );
  const attractionIndex = Object.fromEntries(
    snapshot.attractions.map((attraction) => [attraction.id, attraction]),
  );
  if (
    trip.destinations.some(
      (destination) =>
        !Object.hasOwn(cityIndex, destination.cityId) ||
        destination.attractionIds.some(
          (id) =>
            !Object.hasOwn(attractionIndex, id) ||
            attractionIndex[id].cityId !== destination.cityId,
        ),
    )
  )
    throw new Error("Invalid catalog selection");
  const quotes: CostQuotes = { flights: [], hotels: [], transport: [] };
  if (trip.destinations.length) {
    const flights = Promise.all(
      (["outbound", "inbound"] as const).map(async (leg) => {
        const input = flightSearch(trip, leg),
          adapter = suite.flights;
        const expectedOrigin =
            leg === "outbound" ? input.origin : input.destination,
          expectedDestination =
            leg === "outbound" ? input.destination : input.origin;
        const schema = flightQuoteSchema
          .array()
          .refine(
            (rows) =>
              rows.every(
                (row) =>
                  row.origin === expectedOrigin &&
                  row.destination === expectedDestination &&
                  (!input.departureDate ||
                    !row.departureDate ||
                    row.departureDate.startsWith(input.departureDate)),
              ),
            "Flight search mismatch",
          );
        const resolved = await resolveQuotes<FlightQuote>({
          provider: adapter?.id ?? seed.flights.id,
          kind: "flights",
          input,
          ttl: cacheTTL.flights,
          schema,
          live:
            adapter && input.departureDate
              ? (signal) => adapter.search(input, signal)
              : undefined,
          fallbackReason:
            adapter && !input.departureDate ? "dates-required" : undefined,
          fallback: () => seed.flights.search(input),
          cache,
        });
        return {
          searchKey: searchKey(input),
          ...(await cheapestInBRL(resolved, (quote) => quote.price)),
        };
      }),
    );
    const hotels = mapLimited(
      trip.destinations.map((_, index) => index),
      async (index) => {
        const input = hotelSearch(trip, index),
          adapter = suite.hotels;
        const schema = hotelQuoteSchema
          .array()
          .refine(
            (rows) =>
              rows.every(
                (row) =>
                  row.cityId === input.cityId && row.style === input.style,
              ),
            "Hotel search mismatch",
          );
        const resolved = await resolveQuotes<HotelQuote>({
          provider: adapter?.id ?? seed.hotels.id,
          kind: "hotels",
          input,
          ttl: cacheTTL.hotels,
          schema,
          live:
            adapter && input.checkIn && input.nights > 0
              ? (signal) => adapter.search(input, signal)
              : undefined,
          fallbackReason:
            adapter && !input.checkIn ? "dates-required" : undefined,
          fallback: () => seed.hotels.search(input),
          cache,
        });
        return {
          searchKey: searchKey(input),
          ...(await cheapestInBRL(resolved, (quote) => quote.nightlyPrice)),
        };
      },
    );
    const transport = mapLimited(
      trip.destinations.slice(1).map((_, index) => index + 1),
      async (index) => {
        const input = transportSearch(trip, index),
          adapter = suite.transport;
        const schema = transportQuoteSchema
          .array()
          .refine(
            (rows) =>
              rows.every(
                (row) =>
                  row.fromCityId === input.fromCityId &&
                  row.toCityId === input.toCityId,
              ),
            "Transport search mismatch",
          );
        const resolved = await resolveQuotes<TransportQuote>({
          provider: adapter?.id ?? seed.transport.id,
          kind: "transport",
          input,
          ttl: cacheTTL.transport,
          schema,
          live:
            adapter && input.departureDate
              ? (signal) => adapter.search(input, signal)
              : undefined,
          fallbackReason:
            adapter && !input.departureDate ? "dates-required" : undefined,
          fallback: () => seed.transport.search(input),
          cache,
        });
        const modes = [...new Set(resolved.map((quote) => quote.mode))];
        return Promise.all(
          modes.map(async (mode) => {
            return {
              searchKey: searchKey(input),
              ...(await cheapestInBRL(
                resolved.filter((quote) => quote.mode === mode),
                (quote) => quote.price,
              )),
            };
          }),
        );
      },
    );
    const [resolvedFlights, resolvedHotels, resolvedTransport] =
      await Promise.all([flights, hotels, transport]);
    quotes.flights = resolvedFlights;
    quotes.hotels = resolvedHotels;
    quotes.transport = resolvedTransport.flat();
  }
  const cost = calculateTrip(
    trip,
    createMockTravelProvider(
      cityIndex,
      snapshot.flightProfiles,
      snapshot.seededRoutes,
    ),
    { catalog: { cities: cityIndex, attractions: attractionIndex }, quotes },
  );
  return { cost, quotes };
}
export async function getPlaces(
  cityId: string,
  suite: ProviderSuite = travelProviders,
  cache: CacheStore = publicCache,
) {
  const { snapshot } = await loadCatalog();
  if (!snapshot.cities.some((city) => city.id === cityId))
    throw new Error("Unknown city");
  const seed = createSeedProviders(snapshot),
    adapter = suite.places,
    input = { cityId };
  return resolveQuotes({
    provider: adapter?.id ?? seed.places.id,
    kind: "places",
    input,
    ttl: cacheTTL.places,
    schema: placeQuoteSchema
      .array()
      .refine(
        (rows) => rows.every((row) => row.cityId === cityId),
        "Place search mismatch",
      ),
    live: adapter ? (signal) => adapter.search(input, signal) : undefined,
    fallback: () => seed.places.search(input),
    cache,
  });
}
