import { attractionById, cityById } from "@/data/travel-core";
import { calculateTrip } from "@/features/budget/cost-engine";
import type { Trip } from "@/types/trip";
export interface Optimization {
  id: string;
  title: string;
  description: string;
  savings: number;
  trip: Trip;
}
export function optimizeTrip(
  trip: Trip,
  calculate = calculateTrip,
): Optimization[] {
  const current = calculate(trip),
    suggestions: Optimization[] = [];
  const add = (
    id: string,
    title: string,
    description: string,
    candidate: Trip,
  ) => {
    const savings = current.total - calculate(candidate).total;
    if (savings > 0)
      suggestions.push({ id, title, description, savings, trip: candidate });
  };
  for (const destination of trip.destinations) {
    const city = cityById[destination.cityId];
    const replace = (patch: Partial<typeof destination>) => ({
      ...trip,
      destinations: trip.destinations.map((d) =>
        d.cityId === destination.cityId ? { ...d, ...patch } : d,
      ),
    });
    if (destination.style !== "Budget")
      add(
        `style-${city.id}`,
        `Try ${destination.style === "Premium" ? "Comfort" : "Budget"} in ${city.name}`,
        "Adjust accommodation, food, and local transport together.",
        replace({
          style: destination.style === "Premium" ? "Comfort" : "Budget",
        }),
      );
    if (destination.days > 1)
      add(
        `day-${city.id}`,
        `One less day in ${city.name}`,
        `${destination.days} → ${destination.days - 1} days. Keep your selected attractions and review their schedule.`,
        replace({ days: destination.days - 1 }),
      );
    const expensive = destination.attractionIds
      .map((id) => attractionById[id])
      .filter(Boolean)
      .sort((a, b) => b.cost - a.cost)[0];
    if (expensive?.cost > 0)
      add(
        `attraction-${expensive.id}`,
        `Skip ${expensive.name}`,
        "Leave more time for the free discoveries nearby.",
        replace({
          attractionIds: destination.attractionIds.filter(
            (id) => id !== expensive.id,
          ),
        }),
      );
    if (current.remaining < -trip.budget * 0.2 && trip.destinations.length > 1)
      add(
        `remove-${city.id}`,
        `Leave ${city.name} for another trip`,
        "Remove this stop and recalculate connecting transport and flights.",
        {
          ...trip,
          destinations: trip.destinations.filter((d) => d.cityId !== city.id),
        },
      );
  }
  for (const segment of current.segments) {
    const cheapest = [...segment.options].sort((a, b) => a.cost - b.cost)[0];
    if (cheapest.cost < segment.cost)
      add(
        `transport-${segment.key}`,
        `Take the ${cheapest.mode.toLowerCase()} to ${cityById[segment.to].name}`,
        `Journey time: ${Math.floor(cheapest.minutes / 60)}h ${cheapest.minutes % 60}m.`,
        {
          ...trip,
          transportPreferences: {
            ...trip.transportPreferences,
            [segment.key]: cheapest.mode,
          },
        },
      );
  }
  return suggestions.sort((a, b) => b.savings - a.savings).slice(0, 8);
}
