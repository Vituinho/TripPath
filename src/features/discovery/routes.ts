import { cityById, countryById, routeTemplates } from "@/data/travel";
import { templateTrip } from "@/features/trip-builder/trip-factory";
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
  };
}
