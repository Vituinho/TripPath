import { cityById, cityAttractions } from "@/data/travel-core";
import {
  calculateTrip,
  destinationDailyCost,
} from "@/features/budget/cost-engine";
import { classifyPrice } from "@/features/budget/price-levels";
import { mockTravelProvider } from "@/services/travel-provider";
import type { TravelStyle, Trip, TripCost } from "@/types/trip";
export interface EstimatePreferences {
  origin: string;
  days: number;
  travelers: number;
  style: TravelStyle;
  budget: number;
}
export const defaultPreferences: EstimatePreferences = {
  origin: "São Paulo",
  days: 7,
  travelers: 1,
  style: "Budget",
  budget: 8000,
};
export function estimateTrip(trip: Trip) {
  const cost = calculateTrip(trip, undefined, {
    includeEstimationAllowances: true,
  });
  // Editable uncertainty margins on flight and ground estimates, rather than fixed marketing prices.
  const ground = cost.total - cost.breakdown.flights;
  return {
    cost,
    low: Math.round(cost.breakdown.flights * 0.85 + ground * 0.9),
    high: Math.round(cost.breakdown.flights * 1.2 + ground * 1.15),
    priceLevel: classifyPrice(cost.total),
  };
}
export function cityTrip(cityId: string, p: EstimatePreferences): Trip {
  return {
    id: "estimate",
    name: `${p.days} days in ${cityById[cityId].name}`,
    origin: p.origin,
    startDate: "",
    travelers: p.travelers,
    budget: p.budget,
    style: p.style,
    pace: "Balanced",
    interests: [],
    destinations: [
      {
        cityId,
        days: p.days,
        style: p.style,
        attractionIds: cityAttractions(cityId)
          .slice(0, 2)
          .map((a) => a.id),
      },
    ],
    transportPreferences: {},
    updatedAt: "",
    status: "Draft",
  };
}
export function estimateCity(cityId: string, p: EstimatePreferences) {
  const trip = cityTrip(cityId, p),
    result = estimateTrip(trip);
  const city = cityById[cityId],
    daily =
      destinationDailyCost(trip.destinations[0], p.travelers) +
      city.attractionsAverage * p.travelers +
      city.regionalTransportDaily * p.travelers;
  const flights = mockTravelProvider.flights(p.origin, cityId, cityId);
  return {
    ...result,
    cityId,
    dailyLow: Math.round(daily * 0.9),
    dailyHigh: Math.round(daily * 1.15),
    travelMinutes:
      (flights.outboundMinutes ?? 0) + (flights.inboundMinutes ?? 0),
    explanation: explainEstimate(result.cost, daily / p.travelers),
  };
}
export function explainEstimate(cost: TripCost, dailyPerTraveler: number) {
  const share = cost.total
    ? Math.round((cost.breakdown.flights / cost.total) * 100)
    : 0;
  if (share >= 50 && dailyPerTraveler < 500)
    return `Low daily spending; flights account for ${share}% of the estimated total from this origin.`;
  if (share < 30)
    return `Flights account for ${share}% of the total. Daily choices and trip length have the greater effect here.`;
  const biggest = Object.entries(cost.breakdown).sort(
    (a, b) => b[1] - a[1],
  )[0]?.[0];
  return `${biggest === "flights" ? "Flights" : biggest === "accommodation" ? "Accommodation" : "Ground expenses"} drive this estimate; flights represent ${share}% of the total.`;
}
export function longestStay(cityId: string, p: EstimatePreferences) {
  let low = 0,
    high = 30;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (estimateCity(cityId, { ...p, days: mid }).high <= p.budget) low = mid;
    else high = mid - 1;
  }
  return low;
}
export function preferenceParams(p: EstimatePreferences) {
  return new URLSearchParams({
    origin: p.origin,
    days: String(p.days),
    travelers: String(p.travelers),
    style: p.style,
    budget: String(p.budget),
  });
}
