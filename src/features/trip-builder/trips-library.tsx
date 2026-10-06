"use client";
import { TravelImage } from "@/components/travel-image";
import { cityImageProps } from "@/lib/city-image";
import { useEffect, useState } from "react";
import { LocalizedLink as Link } from "@/components/localized-link";
import { Copy, GitCompareArrows, Plus, Trash2 } from "lucide-react";
import { cityById, countryById } from "@/data/travel-core";
import { calculateTrip as calculateEstimate } from "@/features/budget/cost-engine";
import { useMoney } from "@/components/currency-provider";
import {
  deleteTrip,
  persistTrip,
  syncTrips,
  useTrips,
} from "@/services/trip-storage";
import { EmptyState } from "@/components/empty-state";
import type { Trip } from "@/types/trip";
import { useT } from "@/i18n/client";
export function TripsLibrary() {
  const t = useT();
  const calculateTrip = (trip: Trip) =>
    trip.costSnapshot ?? calculateEstimate(trip);
  const { money } = useMoney();
  const trips = useTrips(),
    [selected, setSelected] = useState<string[]>([]),
    [pendingDelete, setPendingDelete] = useState<Trip | null>(null),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [ready, setReady] = useState(false);
  useEffect(() => {
    syncTrips()
      .catch((error) =>
        setNotice(
          error instanceof Error
            ? t(error.message)
            : t("Could not sync trips."),
        ),
      )
      .finally(() => setReady(true));
  }, [t]);
  async function duplicate(trip: Trip) {
    try {
      await persistTrip({
        ...trip,
        id: crypto.randomUUID(),
        name: `${trip.name.slice(0, 85)} (${t("copy")})`,
      });
      setNotice(t("A fresh copy is ready to make your own."));
    } catch (error) {
      setNotice(
        error instanceof Error
          ? t(error.message)
          : t("Could not duplicate trip."),
      );
    }
  }
  async function remove() {
    if (!pendingDelete) return;
    setBusy(true);
    try {
      await deleteTrip(pendingDelete.id);
      setSelected(selected.filter((id) => id !== pendingDelete.id));
      setPendingDelete(null);
      setNotice(t("Trip deleted."));
    } catch (error) {
      setNotice(
        error instanceof Error ? t(error.message) : t("Could not delete trip."),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container page-content">
      <div className="section-heading">
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <p className="eyebrow">{t("YOUR IDEAS, GOING PLACES")}</p>
          <h1>{t("Trips to look forward to.")}</h1>
          <p>
            {t(
              "Saved drafts, future adventures, and paths you can keep shaping.",
            )}
          </p>
        </div>
        <Link className="button" href="/plan">
          <Plus size={16} />
          {t("Plan another trip")}
        </Link>
      </div>
      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}
      {trips.length > 0 && (
        <div className="comparison-bar">
          <span>{t("Select 2 or 3 trips to see their differences.")}</span>
          <Link
            className="button button-outline button-small"
            aria-disabled={selected.length < 2}
            tabIndex={selected.length < 2 ? -1 : 0}
            href={
              selected.length >= 2 ? `/compare?ids=${selected.join(",")}` : "#"
            }
            onClick={(e) => {
              if (selected.length < 2) e.preventDefault();
            }}
            style={{ opacity: selected.length < 2 ? 0.5 : 1 }}
          >
            <GitCompareArrows size={14} />
            {t("Compare ({count}/3)", { count: selected.length })}
          </Link>
        </div>
      )}
      {!trips.length ? (
        ready ? (
          <EmptyState
            title="Your next adventure belongs here."
            description="Plan a trip and save it. Your cities, budget, and daily itinerary will be waiting when you return."
          />
        ) : (
          <div className="loading-state">{t("Loading your saved trips…")}</div>
        )
      ) : (
        <div className="trip-list">
          {trips.map((trip) => {
            const cost = calculateTrip(trip),
              leadCity = trip.destinations[0]
                ? cityById[trip.destinations[0].cityId]
                : undefined,
              countries = [
                ...new Set(
                  trip.destinations.map((d) => cityById[d.cityId].countryId),
                ),
              ];
            return (
              <article className="panel saved-trip" key={trip.id}>
                {leadCity && (
                  <TravelImage
                    {...cityImageProps(
                      leadCity,
                      countryById[leadCity.countryId],
                    )}
                    alt=""
                    loading="lazy"
                  />
                )}
                <label className="compare-check">
                  <input
                    type="checkbox"
                    checked={selected.includes(trip.id)}
                    disabled={
                      !selected.includes(trip.id) && selected.length >= 3
                    }
                    onChange={() =>
                      setSelected(
                        selected.includes(trip.id)
                          ? selected.filter((id) => id !== trip.id)
                          : [...selected, trip.id],
                      )
                    }
                    aria-label={t("Compare {trip}", { trip: trip.name })}
                  />
                  {t("Compare")}
                </label>
                <div className="card-body">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <p className="eyebrow">
                      {t("{days} DAYS · {travelers} TRAVELERS", {
                        days: cost.days,
                        travelers: trip.travelers,
                      })}
                    </p>
                    <span className="tag">{t("Draft")}</span>
                  </div>
                  <h3>{trip.name}</h3>
                  <p>
                    {countries.map((id) => countryById[id].name).join(" · ")}
                  </p>
                  <strong className="trip-price">{money(cost.total)}</strong>
                  <p
                    className={
                      cost.remaining >= 0 ? "budget-ok" : "budget-over"
                    }
                  >
                    {money(Math.abs(cost.remaining))}{" "}
                    {t(cost.remaining >= 0 ? "under" : "over")} {t("budget")}
                  </p>
                  <div className="trip-card-actions">
                    <Link
                      className="button button-small"
                      href={`/trip/${trip.id}`}
                    >
                      {t("Open trip")}
                    </Link>
                    <button
                      className="icon-button"
                      onClick={() => duplicate(trip)}
                      aria-label={t("Duplicate {trip}", { trip: trip.name })}
                    >
                      <Copy size={17} />
                    </button>
                    <button
                      className="icon-button"
                      onClick={() => setPendingDelete(trip)}
                      aria-label={t("Delete {trip}", { trip: trip.name })}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {pendingDelete && (
        <div
          className="delete-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-title"
        >
          <div className="panel">
            <h3 id="delete-title">
              {t("Delete {trip}?", { trip: pendingDelete.name })}
            </h3>
            <p>
              {t(
                "This removes the trip from your device and the connected database.",
              )}
            </p>
            <div>
              <button
                className="button button-outline"
                onClick={() => setPendingDelete(null)}
                disabled={busy}
              >
                {t("Keep trip")}
              </button>
              <button
                className="button danger-button"
                onClick={remove}
                disabled={busy}
              >
                {busy ? t("Deleting…") : t("Delete trip")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
