import { cityById, countryById, routeTemplates } from "@/data/travel";
import { templateTrip } from "@/features/trip-builder/trip-factory";
import { mockTravelProvider } from "@/services/travel-provider";
import {
  defaultPreferences,
  estimateTrip,
  type EstimatePreferences,
} from "./estimates";
export function describeRoute(
  id: string,
  p: EstimatePreferences = defaultPreferences,
  requestedDays?: number,
) {
  const template = routeTemplates.find((r) => r.id === id)!;
  const trip = templateTrip(
    id,
    {
      origin: p.origin,
      travelers: p.travelers,
      budget: p.budget,
      style: p.style,
      interests: template.tags,
    },
    requestedDays,
  );
  const estimate = estimateTrip(trip);
  const flights = mockTravelProvider.flights(
    p.origin,
    template.cityIds[0],
    template.cityIds.at(-1)!,
  );
  return {
    template,
    trip,
    ...estimate,
    regions: [...new Set(template.cityIds.map((id) => cityById[id].regionId))],
    countries: [
      ...new Set(template.cityIds.map((id) => cityById[id].countryId)),
    ].map((id) => countryById[id]),
    cities: template.cityIds.map((id) => cityById[id]),
    recommendedDuration: template.cityIds.reduce(
      (sum, id) => sum + cityById[id].recommendedDays,
      0,
    ),
    transportSegments: estimate.cost.segments,
    tags: template.tags,
    dailyCost:
      (estimate.cost.total - estimate.cost.breakdown.flights) /
      estimate.cost.days,
    travelMinutes:
      (flights.outboundMinutes ?? 0) +
      (flights.inboundMinutes ?? 0) +
      estimate.cost.segments.reduce((sum, s) => sum + s.minutes, 0),
  };
}
export function longestRouteStay(id: string, p: EstimatePreferences) {
  const minimum = routeTemplates.find((r) => r.id === id)!.cityIds.length;
  let low = minimum - 1,
    high = 30;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (describeRoute(id, p, mid).high <= p.budget) low = mid;
    else high = mid - 1;
  }
  return low < minimum ? 0 : low;
}
