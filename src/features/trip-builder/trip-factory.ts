import {
  cities,
  cityAttractions,
  cityById,
  routeTemplates,
} from "@/data/travel-core";
import { calculateTrip } from "@/features/budget/cost-engine";
import type { Trip } from "@/types/trip";
export function newTrip(overrides: Partial<Trip> = {}): Trip {
  return {
    id: crypto.randomUUID(),
    name: "My next adventure",
    origin: "São Paulo",
    startDate: "",
    travelers: 1,
    budget: 15000,
    style: "Comfort",
    pace: "Balanced",
    interests: ["food", "architecture"],
    destinations: [],
    transportPreferences: {},
    updatedAt: new Date().toISOString(),
    status: "Draft",
    ...overrides,
  };
}
export function templateTrip(
  templateId: string,
  overrides: Partial<Trip> = {},
  requestedDays?: number,
): Trip {
  const template =
    routeTemplates.find((route) => route.id === templateId) ??
    routeTemplates[0];
  return routeTrip(template.name, template.cityIds, overrides, requestedDays);
}
function routeTrip(
  name: string,
  cityIds: string[],
  overrides: Partial<Trip>,
  requestedDays?: number,
) {
  const trip = newTrip({ name, ...overrides });
  const days = cityIds.map((id) => cityById[id].recommendedDays);
  if (requestedDays) {
    while (
      days.reduce((a, b) => a + b, 0) > requestedDays &&
      days.some((day) => day > 1)
    ) {
      const index = days.indexOf(Math.max(...days));
      days[index]--;
    }
    let i = 0;
    while (days.reduce((a, b) => a + b, 0) < requestedDays) {
      days[i++ % days.length]++;
    }
  }
  return {
    ...trip,
    destinations: cityIds.map((cityId, index) => ({
      cityId,
      days: days[index],
      style: trip.style,
      attractionIds: cityAttractions(cityId)
        .filter((a) => trip.interests.includes(a.category))
        .slice(0, trip.pace === "Relaxed" ? 1 : trip.pace === "Fast" ? 3 : 2)
        .map((a) => a.id),
    })),
  };
}
export function generateSuggestions(
  preferences: Partial<Trip>,
  days: number,
  countryIds: string[],
) {
  const templates = routeTemplates.filter(
    (template) =>
      template.cityIds.length <= days &&
      (!countryIds.length ||
        template.cityIds.every((id) =>
          countryIds.includes(cityById[id].countryId),
        )),
  );
  const candidates = templates.map((template) =>
    templateTrip(template.id, preferences, days),
  );
  const available = cities
    .filter((city) => !countryIds.length || countryIds.includes(city.countryId))
    .sort(
      (a, b) =>
        b.tags.filter((tag) => preferences.interests?.includes(tag)).length -
          a.tags.filter((tag) => preferences.interests?.includes(tag)).length ||
        a.rates.Budget.accommodation - b.rates.Budget.accommodation,
    );
  const maxStops = Math.max(
    1,
    Math.min(
      available.length,
      Math.floor(
        days /
          (preferences.pace === "Relaxed"
            ? 4
            : preferences.pace === "Fast"
              ? 2
              : 3),
      ),
    ),
  );
  for (
    let i = 0;
    i < Math.min(3, available.length) && candidates.length < 3;
    i++
  ) {
    const selected = [...available.slice(i), ...available.slice(0, i)]
      .slice(0, maxStops)
      .map((city) => city.id);
    const route = routeTrip(
      `${cityById[selected[0]].name} & a little beyond`,
      selected,
      preferences,
      days,
    );
    if (
      !candidates.some(
        (candidate) =>
          candidate.destinations.map((d) => d.cityId).join() ===
          selected.join(),
      )
    )
      candidates.push(route);
  }
  return candidates
    .sort((a, b) => {
      const score = (trip: Trip) => {
        const cost = calculateTrip(trip).total;
        const matches = trip.destinations.reduce(
          (sum, d) =>
            sum +
            cityById[d.cityId].tags.filter((tag) =>
              trip.interests.includes(tag),
            ).length,
          0,
        );
        return (
          Math.max(0, cost - trip.budget) * 2 -
          matches * 180 +
          Math.abs(cost - trip.budget) * 0.05
        );
      };
      return score(a) - score(b);
    })
    .slice(0, 3);
}
