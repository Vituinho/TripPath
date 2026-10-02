import { cityById } from "@/data/travel-core";
import type { Trip } from "@/types/trip";
import { routeProjection } from "./map-projection";
// Approximate geographic context. Coordinates and viewport are independent of region.
const continents = [
  [
    [-168, 70],
    [-125, 72],
    [-80, 55],
    [-52, 47],
    [-75, 25],
    [-98, 16],
    [-110, 31],
    [-130, 50],
  ],
  [
    [-81, 12],
    [-50, 3],
    [-35, -8],
    [-43, -23],
    [-69, -55],
    [-78, -30],
  ],
  [
    [-17, 35],
    [10, 37],
    [35, 30],
    [51, 11],
    [40, -17],
    [20, -35],
    [5, -10],
    [-16, 15],
  ],
  [
    [-10, 36],
    [-10, 58],
    [30, 70],
    [60, 66],
    [100, 74],
    [160, 60],
    [179, 48],
    [140, 36],
    [115, 22],
    [104, 1],
    [80, 7],
    [65, 27],
    [35, 32],
    [30, 42],
    [10, 44],
  ],
  [
    [113, -12],
    [143, -11],
    [153, -28],
    [135, -39],
    [115, -32],
  ],
];
export function RouteMap({ trip }: { trip: Trip }) {
  const stops = trip.destinations.map((d) => cityById[d.cityId]),
    { x, y, west, east, south, north } = routeProjection(stops);
  return (
    <>
      <div className="route-map">
        <svg
          viewBox="0 0 700 400"
          role="img"
          aria-label={`Schematic route: ${stops.map((c) => c.name).join(" to ")}`}
        >
          <defs>
            <clipPath id="map-window">
              <rect x="20" y="55" width="660" height="300" rx="10" />
            </clipPath>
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
          <g clipPath="url(#map-window)">
            {continents.map((polygon, index) => (
              <polygon
                key={index}
                points={polygon
                  .map(([lon, lat]) => `${x(lon)},${y(lat)}`)
                  .join(" ")}
                fill="var(--soft)"
                stroke="var(--line)"
                strokeWidth="1"
              />
            ))}
          </g>
          <text
            x="38"
            y="40"
            fill="var(--muted)"
            fontSize="10"
            letterSpacing="2"
          >
            YOUR WORLD. YOUR PATH.
          </text>
          <polyline
            points={stops
              .map((c) => `${x(c.longitude)},${y(c.latitude)}`)
              .join(" ")}
            fill="none"
            stroke="var(--brand)"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
          {stops.map((c, i) => (
            <g key={c.id}>
              <circle
                cx={x(c.longitude)}
                cy={y(c.latitude)}
                r="11"
                fill="var(--brand)"
                stroke="var(--surface)"
                strokeWidth="2"
              />
              <text
                x={x(c.longitude)}
                y={y(c.latitude) + 3.5}
                textAnchor="middle"
                fill="var(--bg)"
                fontSize="9"
              >
                {i + 1}
              </text>
              <text
                x={x(c.longitude) + (x(c.longitude) > 500 ? -15 : 15)}
                textAnchor={x(c.longitude) > 500 ? "end" : "start"}
                y={y(c.latitude) + (i % 2 ? 20 : -16)}
                fill="var(--ink)"
                fontSize="11"
                fontWeight="600"
                stroke="var(--surface)"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {c.name}
              </text>
            </g>
          ))}
          <text x="35" y="380" fontSize="9" fill="var(--muted)">
            Schematic geography · {west.toFixed(0)}° to {east.toFixed(0)}°
            longitude · {south.toFixed(0)}° to {north.toFixed(0)}° latitude
          </text>
        </svg>
      </div>
      <div className="map-city-list">
        {stops.map((c, i) => (
          <span key={c.id}>
            {i + 1}. {c.name}
          </span>
        ))}
      </div>
    </>
  );
}
