import { cityAttractions, cityById, routeTemplates } from "@/data/travel";
import { calculateTrip } from "@/features/budget/cost-engine";
import type { Trip } from "@/types/trip";
export function newTrip(overrides: Partial<Trip> = {}): Trip {
  return { id: crypto.randomUUID(), name: "My European escape", origin: "São Paulo", startDate: "", travelers: 1, budget: 15000, style: "Comfort", pace: "Balanced", interests: ["food", "architecture"], destinations: [], transportPreferences: {}, updatedAt: new Date().toISOString(), status: "Draft", ...overrides };
}
export function templateTrip(templateId: string, overrides: Partial<Trip> = {}, requestedDays?: number): Trip {
  const template = routeTemplates.find(route => route.id === templateId) ?? routeTemplates[0];
  const trip = newTrip({ name: template.name, ...overrides });
  const days = template.cityIds.map(id => cityById[id].recommendedDays);
  if (requestedDays) {
    while (days.reduce((a, b) => a + b, 0) > requestedDays && days.some(day => day > 1)) {
      const index = days.indexOf(Math.max(...days)); days[index]--;
    }
    let i = 0;
    while (days.reduce((a, b) => a + b, 0) < requestedDays) { days[i++ % days.length]++; }
  }
  return { ...trip, destinations: template.cityIds.map((cityId, index) => ({ cityId, days: days[index], style: trip.style, attractionIds: cityAttractions(cityId).filter(a => trip.interests.includes(a.category)).slice(0, trip.pace === "Relaxed" ? 1 : 2).map(a => a.id) })) };
}
export function generateSuggestions(preferences: Partial<Trip>, days: number, countryIds: string[]) {
  return routeTemplates.filter(template => template.cityIds.length <= days && (!countryIds.length || template.cityIds.every(id => countryIds.includes(cityById[id].countryId))))
    .map(template => templateTrip(template.id, preferences, days))
    .sort((a, b) => {
      const score = (trip: Trip) => {
        const cost = calculateTrip(trip).total;
        const matches = trip.destinations.reduce((sum, d) => sum + cityById[d.cityId].tags.filter(tag => trip.interests.includes(tag)).length, 0);
        return Math.max(0, cost - trip.budget) * 2 - matches * 180 + Math.abs(cost - trip.budget) * .05;
      };
      return score(a) - score(b);
    }).slice(0, 3);
}
