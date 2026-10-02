import {
  cityById,
  origins,
  seededRoutes,
  flightProfiles,
} from "@/data/travel-core";
import { originLocations } from "@/data/origin-locations";
import type { CityCore } from "@/types/travel-core";
import type { TransportOption } from "@/types/trip";

export interface FlightEstimate {
  outbound: number;
  inbound: number;
  outboundMinutes?: number;
  inboundMinutes?: number;
}
// Replace this boundary with live providers when credentials become available.
export interface TravelProvider {
  flights(origin: string, firstCity: string, lastCity: string): FlightEstimate;
  transport(from: string, to: string): TransportOption[];
}
export function geographicDistance(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
) {
  const rad = Math.PI / 180,
    lat = (b.latitude - a.latitude) * rad,
    lon = (b.longitude - a.longitude) * rad;
  const h =
    Math.sin(lat / 2) ** 2 +
    Math.cos(a.latitude * rad) *
      Math.cos(b.latitude * rad) *
      Math.sin(lon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
export function createMockTravelProvider(
  index: Record<string, CityCore> = cityById,
  profiles = flightProfiles,
  routes: Record<string, TransportOption[]> = seededRoutes,
): TravelProvider {
  return {
    flights(origin, firstCity, lastCity) {
      const location = originLocations[origin] ?? originLocations["São Paulo"];
      const base = origins[origin] ?? origins["São Paulo"];
      const leg = (id: string, returning: boolean) => {
        const city = index[id];
        if (id === location.cityId) return { price: 0, minutes: 0 };
        const km = geographicDistance(location, city);
        if (
          city.regionId === "europe" &&
          ["Lisbon", "London"].includes(origin)
        ) {
          return {
            price:
              (returning ? base.inbound : base.outbound) +
              (city.countryId === "switzerland" ? 300 : 0),
            minutes: Math.round(35 + (km / 750) * 60),
          };
        }
        const profile = profiles[city.countryId];
        const scale =
          location.countryId === "brazil"
            ? location.surcharge
            : Math.min(
                1.3,
                Math.max(
                  0.2,
                  km / geographicDistance(originLocations["São Paulo"], city),
                ),
              );
        return {
          price: Math.round(
            profile.roundTrip * scale * (returning ? 46 / 95 : 49 / 95),
          ),
          minutes:
            location.countryId === "brazil"
              ? profile.minutes
              : Math.round(45 + (km / 750) * 60),
        };
      };
      const out = leg(firstCity, false),
        back = leg(lastCity, true);
      return {
        outbound: out.price,
        inbound: back.price,
        outboundMinutes: out.minutes,
        inboundMinutes: back.minutes,
      };
    },
    transport(from, to) {
      const seeded = routes[`${from}:${to}`] ?? routes[`${to}:${from}`];
      if (seeded) return seeded;
      const a = index[from],
        b = index[to],
        km = geographicDistance(a, b);
      const flight: TransportOption = {
        mode: "Flight",
        cost: Math.round(220 + km * 0.24),
        minutes: Math.round(40 + (km / 750) * 60),
      };
      const islands = new Set([
        "bali",
        "jakarta",
        "cebu",
        "manila",
        "zanzibar",
        "colombo",
      ]);
      if (
        a.regionId !== b.regionId ||
        ((islands.has(from) || islands.has(to)) &&
          a.countryId !== b.countryId) ||
        km > 2500
      )
        return [flight];
      const bus: TransportOption = {
        mode: "Bus",
        cost: Math.round(40 + km * 0.2),
        minutes: Math.round(40 + (km / 65) * 60),
      };
      if (km > 700) return [flight, bus];
      const rail = new Set([
        "japan",
        "south-korea",
        "china",
        "india",
        "egypt",
        "morocco",
        "thailand",
        "vietnam",
      ]);
      if (
        (a.regionId === "europe" && b.regionId === "europe") ||
        (a.countryId === b.countryId && rail.has(a.countryId))
      ) {
        return [
          {
            mode: "Train",
            cost: Math.round(65 + km * 0.4),
            minutes: Math.round(25 + (km / 140) * 60),
          },
          bus,
        ];
      }
      return [bus, flight];
    },
  };
}
export const mockTravelProvider = createMockTravelProvider();
