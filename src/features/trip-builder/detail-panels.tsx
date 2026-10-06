import { TravelImage } from "@/components/travel-image";
import { cityImageProps } from "@/lib/city-image";
import {
  ArrowRight,
  BedDouble,
  Bus,
  Coffee,
  Info,
  Plane,
  TrainFront,
} from "lucide-react";
import { cityById, countryById } from "@/data/travel-core";
import { costLabels } from "@/features/budget/cost-engine";
import {
  useCostCalculator,
  useCostQuotes,
} from "@/features/budget/quote-context";
import { hotelSearch, searchKey } from "@/services/price-queries";
import { SourceBadge } from "@/components/source-badge";
import { generateItinerary } from "@/features/itinerary/schedule";
import { useMoney } from "@/components/currency-provider";
import type { CostBreakdown, TransportMode, Trip } from "@/types/trip";
export function Overview({ trip }: { trip: Trip }) {
  const calculateTrip = useCostCalculator();
  const { money } = useMoney();
  const cost = calculateTrip(trip),
    countries = [
      ...new Set(trip.destinations.map((d) => cityById[d.cityId].countryId)),
    ];
  return (
    <>
      <div className="overview-stats">
        <div className="stat-box">
          <small>ESTIMATED TRIP COST</small>
          <strong>{money(cost.total)}</strong>
        </div>
        <div className="stat-box">
          <small>
            {cost.remaining < 0 ? "OVER YOUR BUDGET" : "BUDGET REMAINING"}
          </small>
          <strong
            style={{
              color: cost.remaining < 0 ? "var(--danger)" : "var(--brand)",
            }}
          >
            {money(Math.abs(cost.remaining))}
          </strong>
        </div>
        <div className="stat-box">
          <small>TIME TO MAKE MEMORIES</small>
          <strong>
            {cost.days} days · {trip.destinations.length} cities
          </strong>
        </div>
      </div>
      <div className="detail-list">
        <span>
          {trip.travelers} traveler{trip.travelers !== 1 && "s"}
        </span>
        <span>{trip.pace} pace</span>
        <span>
          {[...new Set(trip.destinations.map((d) => d.style))].join(" / ")}{" "}
          stays
        </span>
        <span>
          {trip.destinations.reduce(
            (sum, d) => sum + d.attractionIds.length,
            0,
          )}{" "}
          attractions
        </span>
      </div>
      <h2 style={{ fontSize: 26, marginBottom: 20 }}>The journey ahead.</h2>
      {trip.destinations.map((destination, index) => (
        <div
          className="panel"
          style={{ marginBottom: 12, padding: 19 }}
          key={destination.cityId}
        >
          <div className="stop-top">
            <span className="stop-number">{index + 1}</span>
            <TravelImage
              {...cityImageProps(
                cityById[destination.cityId],
                countryById[cityById[destination.cityId].countryId],
              )}
              alt=""
              sizes="72px"
            />
            <div>
              <h3>{cityById[destination.cityId].name}</h3>
              <p>
                {countryById[cityById[destination.cityId].countryId].flag}{" "}
                {destination.days} days · {destination.style} ·{" "}
                {destination.attractionIds.length} attractions
              </p>
            </div>
          </div>
          {cost.segments[index] && (
            <div
              className="transport-link"
              style={{ padding: "15px 0 0", justifyContent: "start" }}
            >
              <ArrowRight size={13} />
              {cost.segments[index].mode} to{" "}
              {cityById[cost.segments[index].to].name} ·{" "}
              {duration(cost.segments[index].minutes)} ·{" "}
              {money(cost.segments[index].cost)} / person
            </div>
          )}
        </div>
      ))}
      <div className="notice">
        <Info size={15} />
        {countries.map((id) => countryById[id].name).join(" · ")} · Starting
        from {trip.origin}
      </div>
    </>
  );
}
export function ItineraryPanel({
  trip,
  onSelectCity,
}: {
  trip: Trip;
  onSelectCity?: (id: string) => void;
}) {
  const schedule = generateItinerary(trip);
  return (
    <>
      <div className="section-subheading">
        <div>
          <h2>A plan for each day.</h2>
          <p>Selected attractions, visit times, and a little breathing room.</p>
        </div>
      </div>
      {schedule.unscheduled.length > 0 && (
        <div className="notice error">
          There isn’t enough time for {schedule.unscheduled.join(", ")}. Add a
          day or reduce selected attractions.
        </div>
      )}
      {schedule.days.map((day) => (
        <div className="panel itinerary-day" key={day.day}>
          <h3>
            Day {day.day} · {day.city}
            <span>{day.date ?? "Dates are flexible"}</span>
          </h3>
          {onSelectCity && (
            <button
              className="text-link map-itinerary-link"
              onClick={() => onSelectCity(day.cityId)}
            >
              View {day.city} on map →
            </button>
          )}
          {day.events.map((event, index) => (
            <div className="itinerary-event" key={`${event.name}-${index}`}>
              <time>{event.time}</time>
              <div>
                <strong>{event.name}</strong>
                <small>
                  {event.minutes} min
                  {event.attractionId
                    ? " · selected attraction"
                    : " · flexible time"}
                </small>
              </div>
            </div>
          ))}
        </div>
      ))}
      <p className="estimate-note">
        A suggested schedule, not a reservation. Confirm opening hours and
        availability before traveling.
      </p>
    </>
  );
}
export function duration(minutes: number) {
  return `${Math.floor(minutes / 60) ? `${Math.floor(minutes / 60)}h ` : ""}${minutes % 60 ? `${minutes % 60}m` : ""}`.trim();
}
export function TransportPanel({
  trip,
  onChange,
}: {
  trip: Trip;
  onChange: (key: string, mode: TransportMode) => void;
}) {
  const calculateTrip = useCostCalculator();
  const { money } = useMoney();
  const cost = calculateTrip(trip);
  return (
    <>
      <div className="section-subheading">
        <div>
          <h2>Connect the dots.</h2>
          <p>Choose how you move. Prices below are per traveler.</p>
        </div>
      </div>
      <div className="panel transport-card">
        <h3>
          <Plane size={17} style={{ display: "inline", marginRight: 9 }} />
          {trip.origin} → {cityById[trip.destinations[0].cityId].name} · return
          from {cityById[trip.destinations.at(-1)!.cityId].name}
        </h3>
        <p className="muted" style={{ fontSize: 11, marginTop: 8 }}>
          International flights · outbound + return
        </p>
        <strong>
          {money(cost.breakdown.flights / trip.travelers)} / person
        </strong>
      </div>
      {cost.segments.map((segment) => (
        <div className="panel transport-card" key={segment.key}>
          <h3>
            {cityById[segment.from].name} → {cityById[segment.to].name}
          </h3>
          <div className="transport-options">
            {segment.options.map((option) => (
              <button
                className={`transport-option ${option.mode === segment.mode ? "selected" : ""}`}
                key={option.mode}
                aria-pressed={option.mode === segment.mode}
                onClick={() => onChange(segment.key, option.mode)}
              >
                <span>
                  {option.mode === "Train" ? (
                    <TrainFront size={15} />
                  ) : option.mode === "Flight" ? (
                    <Plane size={15} />
                  ) : (
                    <Bus size={15} />
                  )}
                  {option.mode}
                  {option.mode === segment.mode && " · selected"}
                </span>
                <strong>{money(option.cost)}</strong>
                <small>{duration(option.minutes)} · seeded estimate</small>
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
export function HotelsPanel({ trip }: { trip: Trip }) {
  const quotes = useCostQuotes();
  const { money } = useMoney();
  return (
    <>
      <div className="section-subheading">
        <div>
          <h2>A place to land.</h2>
          <p>
            Accommodation allowances by city. Choose a style in Your route to
            adjust.
          </p>
        </div>
      </div>
      {trip.destinations.map((destination, index) => {
        const city = cityById[destination.cityId],
          nights =
            destination.days - (index === trip.destinations.length - 1 ? 1 : 0),
          rooms = Math.ceil(trip.travelers / 2);
        const quote = quotes?.hotels.find(
          (quote) => quote.searchKey === searchKey(hotelSearch(trip, index)),
        );
        const nightlyPrice =
          quote?.amountBRL ?? city.rates[destination.style].accommodation;
        return (
          <div className="panel transport-card" key={city.id}>
            <h3>
              <BedDouble
                size={18}
                style={{ display: "inline", marginRight: 8 }}
              />
              {city.name} · {destination.style}
            </h3>
            <p style={{ fontSize: 11, marginTop: 9 }}>
              {destination.style === "Budget"
                ? "Simple private room / guesthouse"
                : destination.style === "Comfort"
                  ? "Well-located midrange hotel"
                  : "Upscale boutique hotel"}
            </p>
            <div className="cost-row">
              <span>
                {rooms} room{rooms > 1 && "s"} × {nights} nights ×{" "}
                {money(nightlyPrice)}
              </span>
              <strong>{money(rooms * nights * nightlyPrice)}</strong>
            </div>
            <SourceBadge
              sources={
                quote
                  ? [quote.quote.provenance]
                  : [
                      {
                        source: "estimated",
                        provider: "TripPath catalog",
                        updatedAt: null,
                        checkedAt: null,
                      },
                    ]
              }
            />
            {quote?.quote.bookingUrl && (
              <a
                className="text-link"
                href={quote.quote.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                View {quote.quote.name} →
              </a>
            )}
          </div>
        );
      })}
      <div className="notice">
        <Info size={15} />
        Accommodation profiles are estimates unless a live or cached hotel quote
        is shown. Confirm availability before reserving.
      </div>
    </>
  );
}
export function FoodPanel({ trip }: { trip: Trip }) {
  const { money } = useMoney();
  return (
    <>
      <div className="section-subheading">
        <div>
          <h2>Make time for a good meal.</h2>
          <p>Daily allowances for meals, snacks, and café stops.</p>
        </div>
      </div>
      {trip.destinations.map((destination) => {
        const city = cityById[destination.cityId],
          rate = city.rates[destination.style].food;
        return (
          <div className="panel transport-card" key={city.id}>
            <h3>
              <Coffee size={17} style={{ display: "inline", marginRight: 8 }} />
              {city.name}
            </h3>
            <p style={{ fontSize: 11, marginTop: 8 }}>
              {destination.style === "Budget"
                ? "Market lunches, bakeries, and casual local dinners."
                : destination.style === "Comfort"
                  ? "Neighborhood restaurants, café breaks, and relaxed dinners."
                  : "Specialty cafés, upscale dining, and a little indulgence."}
            </p>
            <div className="cost-row">
              <span>
                {money(rate)} × {destination.days} days × {trip.travelers}{" "}
                travelers
              </span>
              <strong>{money(rate * destination.days * trip.travelers)}</strong>
            </div>
          </div>
        );
      })}
    </>
  );
}
export function BudgetDetail({ trip }: { trip: Trip }) {
  const calculateTrip = useCostCalculator();
  const { money } = useMoney();
  const cost = calculateTrip(trip),
    colors = [
      "#466e53",
      "#9aab6e",
      "#ddb985",
      "#8aafa9",
      "#ab8967",
      "#ccb996",
      "#95a9c5",
      "#cdb6a5",
    ];
  return (
    <div className="panel budget-detail-table">
      <h2 style={{ fontSize: 27 }}>Every part of your budget.</h2>
      <p style={{ fontSize: 12, marginTop: 12 }}>
        Your estimates include {trip.travelers} travelers and {cost.nights}{" "}
        accommodation nights.
      </p>
      <div className="budget-detail-bars">
        {Object.entries(cost.breakdown).map(([key, amount], index) => (
          <span
            key={key}
            title={`${costLabels[key as keyof CostBreakdown]}: ${money(amount)}`}
            style={{
              width: `${(amount / cost.total) * 100}%`,
              background: colors[index],
            }}
          />
        ))}
      </div>
      {Object.entries(cost.breakdown).map(([key, amount], index) => (
        <div className="cost-row" key={key}>
          <span>
            <i
              style={{
                display: "inline-block",
                width: 8,
                height: 8,
                borderRadius: 2,
                background: colors[index],
                marginRight: 9,
              }}
            />
            {costLabels[key as keyof CostBreakdown]}
            {amount > 0 && (
              <SourceBadge
                sources={cost.sourceInfo?.[key as keyof CostBreakdown]}
              />
            )}
          </span>
          <strong>{money(amount)}</strong>
        </div>
      ))}
      <div className="cost-row">
        <strong>Total estimate</strong>
        <strong>{money(cost.total)}</strong>
      </div>
      <div className="cost-row">
        <span>Your budget</span>
        <strong>{money(trip.budget)}</strong>
      </div>
      <div className="cost-row">
        <span>{cost.remaining >= 0 ? "Remaining" : "Over budget"}</span>
        <strong>{money(Math.abs(cost.remaining))}</strong>
      </div>
    </div>
  );
}
