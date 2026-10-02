"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { cityById, countryById } from "@/data/travel-core";
import { calculateTrip as calculateEstimate } from "@/features/budget/cost-engine";
import { duration } from "./detail-panels";
import { useMoney } from "@/components/currency-provider";
import { syncTrips, useTrips } from "@/services/trip-storage";
import { EmptyState } from "@/components/empty-state";
import type { Trip } from "@/types/trip";
export function CompareTrips() {
  const calculateTrip = (trip: Trip) =>
    trip.costSnapshot ?? calculateEstimate(trip);
  const { money } = useMoney();
  const params = useSearchParams(),
    trips = useTrips(),
    ids = (params.get("ids") ?? "").split(",").filter(Boolean).slice(0, 3),
    [notice, setNotice] = useState("");
  useEffect(() => {
    syncTrips().catch((error) =>
      setNotice(
        error instanceof Error ? error.message : "Could not sync trips.",
      ),
    );
  }, []);
  const selected = ids.flatMap((id) => {
    const trip = trips.find((trip) => trip.id === id);
    return trip ? [trip] : [];
  });
  const rows: { label: string; value: (trip: Trip) => string }[] = [
    {
      label: "Total estimate",
      value: (trip) => money(calculateTrip(trip).total),
    },
    {
      label: "Duration",
      value: (trip) =>
        `${calculateTrip(trip).days} days · ${calculateTrip(trip).nights} nights`,
    },
    {
      label: "Countries",
      value: (trip) =>
        [
          ...new Set(
            trip.destinations.map(
              (d) => countryById[cityById[d.cityId].countryId].name,
            ),
          ),
        ].join(" · "),
    },
    {
      label: "Cities",
      value: (trip) =>
        trip.destinations.map((d) => cityById[d.cityId].name).join(" → "),
    },
    {
      label: "Accommodation",
      value: (trip) =>
        [...new Set(trip.destinations.map((d) => d.style))].join(" / "),
    },
    {
      label: "Attractions",
      value: (trip) =>
        `${trip.destinations.reduce((sum, d) => sum + d.attractionIds.length, 0)} selected`,
    },
    {
      label: "Travel time",
      value: (trip) =>
        `${duration(calculateTrip(trip).segments.reduce((sum, segment) => sum + segment.minutes, 0)) || "0m"} between cities`,
    },
    {
      label: "Average / day",
      value: (trip) =>
        money(calculateTrip(trip).total / (calculateTrip(trip).days || 1)),
    },
    {
      label: "Budget remaining",
      value: (trip) =>
        `${calculateTrip(trip).remaining < 0 ? "Over by " : "Remaining "}${money(Math.abs(calculateTrip(trip).remaining))}`,
    },
    {
      label: "Travelers",
      value: (trip) => `${trip.travelers} · from ${trip.origin}`,
    },
    { label: "Travel dates", value: (trip) => trip.startDate || "Flexible" },
  ];
  return (
    <div className="container page-content">
      <div className="page-heading">
        <p className="eyebrow">DIFFERENT PATHS. YOUR DECISION.</p>
        <h1>See your trips side by side.</h1>
        <p>
          Compare the places, pace, and prices. Choose what fits the journey you
          want.
        </p>
      </div>
      {notice && <div className="notice">{notice}</div>}
      <div className="comparison-bar">
        <span>{selected.length} of 3 trips selected</span>
        <Link href="/trips" className="text-link">
          <Plus size={15} />
          Choose trips from my library
        </Link>
      </div>
      {selected.length < 2 && (
        <div className="notice">
          Choose at least two saved trips to compare. You can also compare
          generated suggestions on Plan a trip.
        </div>
      )}
      {!selected.length ? (
        <EmptyState
          title="A few paths are better than one."
          description="Save two or three trips, then select them in your library to explore the differences."
          href="/trips"
          action="Choose my trips"
        />
      ) : (
        <div className="comparison-table-wrap">
          <table className="comparison-table">
            <caption className="sr-only">
              Trip cost and itinerary comparison
            </caption>
            <thead>
              <tr>
                <th scope="col">Your possibilities</th>
                {selected.map((trip) => (
                  <td key={trip.id}>
                    <h3>{trip.name}</h3>
                    <Link
                      className="button button-small button-outline"
                      href={`/trip/${trip.id}`}
                    >
                      Open trip
                      <ArrowUpRight size={14} />
                    </Link>
                  </td>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {selected.map((trip) => (
                    <td key={trip.id}>
                      {index === 0 ? (
                        <strong>{row.value(trip)}</strong>
                      ) : (
                        row.value(trip)
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
