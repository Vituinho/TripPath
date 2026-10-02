import { cityById } from "@/data/travel-core";
import type { Trip } from "@/types/trip";
export function RouteMap({ trip }: { trip: Trip }) {
  const stops = trip.destinations.map(
    (destination) => cityById[destination.cityId],
  );
  const x = (lon: number) => 45 + ((lon + 13) / 43) * 610,
    y = (lat: number) => 355 - ((lat - 35) / 24) * 320;
  // Schematic Europe outline and coordinates. No external map API is required.
  const land =
    "M40 290 L80 265 L100 220 L145 200 L172 177 L154 140 L180 130 L216 110 L241 120 L257 83 L287 70 L294 42 L350 15 L398 30 L429 68 L415 95 L463 103 L499 123 L546 126 L590 160 L620 210 L602 252 L553 263 L520 290 L484 278 L445 280 L419 256 L394 266 L389 310 L369 331 L351 298 L328 279 L321 261 L291 260 L267 270 L246 294 L240 320 L213 350 L153 357 L120 340 L80 350 L48 330 Z";
  return (
    <>
      <div className="route-map">
        <svg
          viewBox="0 0 700 400"
          role="img"
          aria-label={`Schematic route: ${stops.map((city) => city.name).join(" to ")}`}
        >
          <defs>
            <pattern
              id="map-grid"
              width="30"
              height="30"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 30 0 L 0 0 0 30"
                fill="none"
                stroke="currentColor"
                strokeWidth=".3"
                opacity=".12"
              />
            </pattern>
          </defs>
          <rect width="700" height="400" fill="url(#map-grid)" />
          <path
            d={land}
            fill="var(--surface)"
            stroke="var(--line)"
            strokeWidth="2"
          />
          <text
            x="38"
            y="40"
            fill="var(--muted)"
            fontSize="10"
            letterSpacing="2"
          >
            YOUR EUROPEAN PATH
          </text>
          <text x="50" y="235" fill="var(--muted)" fontSize="9" opacity=".6">
            ATLANTIC OCEAN
          </text>
          <text x="390" y="365" fill="var(--muted)" fontSize="9" opacity=".6">
            MEDITERRANEAN SEA
          </text>
          <polyline
            points={stops
              .map((city) => `${x(city.longitude)},${y(city.latitude)}`)
              .join(" ")}
            fill="none"
            stroke="var(--brand)"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
          {stops.map((city, index) => (
            <g key={city.id}>
              <circle
                cx={x(city.longitude)}
                cy={y(city.latitude)}
                r="11"
                fill="var(--brand)"
                stroke="var(--surface)"
                strokeWidth="2"
              />
              <text
                x={x(city.longitude)}
                y={y(city.latitude) + 3.5}
                textAnchor="middle"
                fill="var(--bg)"
                fontSize="9"
              >
                {index + 1}
              </text>
              <text
                x={x(city.longitude) + 15}
                y={y(city.latitude) + (index % 2 ? 17 : -11)}
                fill="var(--ink)"
                fontSize="11"
                fontWeight="600"
                stroke="var(--surface)"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {city.name}
              </text>
            </g>
          ))}
          <text x="35" y="380" fontSize="9" fill="var(--muted)">
            Schematic map · approximate geography
          </text>
        </svg>
      </div>
      <div className="map-city-list">
        {stops.map((city, index) => (
          <span key={city.id}>
            {index + 1}. {city.name}
          </span>
        ))}
      </div>
    </>
  );
}
