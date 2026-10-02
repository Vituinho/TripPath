import { cityById, origins, seededRoutes } from "@/data/travel";
import type { TransportOption } from "@/types/trip";

// Provider boundary: replace this seeded implementation with real travel APIs.
export interface TravelProvider {
  flights(
    origin: string,
    firstCity: string,
    lastCity: string,
  ): { outbound: number; inbound: number };
  transport(from: string, to: string): TransportOption[];
}
function distanceKm(from: string, to: string) {
  const a = cityById[from],
    b = cityById[to];
  const rad = Math.PI / 180;
  const lat = (b.latitude - a.latitude) * rad,
    lon = (b.longitude - a.longitude) * rad;
  const h =
    Math.sin(lat / 2) ** 2 +
    Math.cos(a.latitude * rad) *
      Math.cos(b.latitude * rad) *
      Math.sin(lon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
export const mockTravelProvider: TravelProvider = {
  flights(origin, firstCity, lastCity) {
    const base = origins[origin] ?? origins["São Paulo"];
    const surcharge = (id: string) =>
      cityById[id].countryId === "switzerland"
        ? 300
        : cityById[id].countryId === "united-kingdom"
          ? 200
          : 0;
    return {
      outbound: base.outbound + surcharge(firstCity),
      inbound: base.inbound + surcharge(lastCity),
    };
  },
  transport(from, to) {
    const seeded =
      seededRoutes[`${from}:${to}`] ?? seededRoutes[`${to}:${from}`];
    if (seeded) return seeded;
    const km = distanceKm(from, to);
    // Unseeded pairs use a documented distance-based estimate, never random prices.
    const bus = {
      mode: "Bus" as const,
      cost: Math.round(55 + km * 0.23),
      minutes: Math.round(45 + (km / 65) * 60),
    };
    return km > 700
      ? [
          {
            mode: "Flight",
            cost: Math.round(260 + km * 0.32),
            minutes: Math.round(45 + (km / 700) * 60),
          },
          bus,
        ]
      : [
          {
            mode: "Train",
            cost: Math.round(75 + km * 0.48),
            minutes: Math.round(25 + (km / 140) * 60),
          },
          bus,
        ];
  },
};
