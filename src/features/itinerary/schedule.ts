import { attractionById, cityById } from "@/data/travel-core";
import type { Trip } from "@/types/trip";
export interface ItineraryEvent {
  time: string;
  name: string;
  minutes: number;
  attractionId?: string;
}
export interface ItineraryDay {
  day: number;
  city: string;
  cityId: string;
  date?: string;
  events: ItineraryEvent[];
}
const time = (minutes: number) =>
  `${Math.floor(minutes / 60)
    .toString()
    .padStart(2, "0")}:${(minutes % 60).toString().padStart(2, "0")}`;
export function generateItinerary(trip: Trip): {
  days: ItineraryDay[];
  unscheduled: string[];
} {
  const days: ItineraryDay[] = [],
    unscheduled: string[] = [];
  for (const destination of trip.destinations) {
    const queue = destination.attractionIds
      .map((id) => attractionById[id])
      .filter(Boolean);
    for (let localDay = 0; localDay < destination.days; localDay++) {
      let cursor = 540,
        lunch = false,
        visits = 0;
      const events: ItineraryEvent[] = [];
      const maxVisits =
        trip.pace === "Relaxed" ? 2 : trip.pace === "Fast" ? 4 : 3;
      const dailyVisits = Math.min(
        maxVisits,
        Math.max(1, Math.ceil(queue.length / (destination.days - localDay))),
      );
      while (queue.length && visits < dailyVisits) {
        const next = queue[0];
        if (
          !lunch &&
          (cursor >= 720 ||
            (cursor >= 660 &&
              next.durationMinutes <= 240 &&
              cursor + next.durationMinutes > 750))
        ) {
          events.push({
            time: time(Math.max(cursor, 750)),
            name: "Lunch & a little downtime",
            minutes: 60,
          });
          cursor = Math.max(cursor, 750) + 60;
          lunch = true;
        }
        if (cursor + next.durationMinutes > 1080) break;
        queue.shift();
        events.push({
          time: time(cursor),
          name: next.name,
          minutes: next.durationMinutes,
          attractionId: next.id,
        });
        cursor += next.durationMinutes + 30;
        visits++;
      }
      if (!visits)
        events.unshift({
          time: "09:00",
          name: "Neighborhood wandering & free time",
          minutes: 150,
        });
      if (!lunch)
        events.push({
          time: time(Math.max(cursor, 750)),
          name: "Lunch & a little downtime",
          minutes: 60,
        });
      events.push({
        time: "19:00",
        name: "Dinner & explore at your own pace",
        minutes: 90,
      });
      const date = trip.startDate
        ? new Date(`${trip.startDate}T12:00:00Z`)
        : undefined;
      date?.setUTCDate(date.getUTCDate() + days.length);
      days.push({
        day: days.length + 1,
        city: cityById[destination.cityId].name,
        cityId: destination.cityId,
        date: date?.toISOString().slice(0, 10),
        events,
      });
    }
    unscheduled.push(...queue.map((attraction) => attraction.name));
  }
  return { days, unscheduled };
}
