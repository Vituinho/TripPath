"use client";
import { TravelImage } from "@/components/travel-image";
import { cityImageProps } from "@/lib/city-image";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LocalizedLink as Link } from "@/components/localized-link";
import {
  ArrowRight,
  Check,
  Compass,
  GitCompareArrows,
  Map,
  Plus,
  Save,
  Sparkles,
  TrainFront,
  X,
} from "lucide-react";
import { cityById, countries, countryById, origins } from "@/data/travel-core";
import { useMoney } from "@/components/currency-provider";
import {
  calculateTrip as calculateBase,
  destinationDailyCost,
} from "@/features/budget/cost-engine";
import { BudgetPanel } from "@/features/budget/budget-panel";
import { optimizeTrip } from "@/features/optimization/optimize";
import { CityStop } from "./city-stop";
import { RouteMap } from "./route-map";
import {
  BudgetDetail,
  duration,
  FoodPanel,
  HotelsPanel,
  ItineraryPanel,
  Overview,
  TransportPanel,
} from "./detail-panels";
import { newTrip, templateTrip } from "./trip-factory";
import {
  readDraft,
  saveDraft,
  storeTrip,
  syncTrips,
  useTrips,
} from "@/services/trip-storage";
import { EmptyState } from "@/components/empty-state";
import type { Trip, TripDestination } from "@/types/trip";
import { useCityDetails } from "./use-city-details";
import { fetchCatalog } from "./catalog-gate";
import { useAutosave } from "./use-autosave";
import { QuoteContext, useQuoteLoader } from "@/features/budget/quote-context";
import { styles } from "@/types/trip";
import { useLocale, useT } from "@/i18n/client";
import { localizePath } from "@/i18n/locale";
const subscribeHydration = () => () => {};
export function BuilderEntry({ id }: { id?: string }) {
  const t = useT();
  const params = useSearchParams(),
    trips = useTrips();
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );
  const [synced, setSynced] = useState(false);
  useEffect(() => {
    syncTrips()
      .catch(() => {})
      .finally(() => setSynced(true));
  }, []);
  const existing = id ? trips.find((trip) => trip.id === id) : undefined;
  const template = params.get("template"),
    cityId = params.get("city"),
    country = params.get("country");
  const initial = useMemo(() => {
    if (!hydrated) return undefined;
    if (id) {
      const draft = readDraft();
      return existing &&
        draft?.id === id &&
        draft.updatedAt > existing.updatedAt
        ? draft
        : existing;
    }
    const requestedOrigin = params.get("origin"),
      requestedStyle = params.get("style");
    const preferences: Partial<Trip> = {
      origin:
        requestedOrigin && Object.hasOwn(origins, requestedOrigin)
          ? requestedOrigin
          : "São Paulo",
      style: styles.includes(requestedStyle as never)
        ? (requestedStyle as Trip["style"])
        : "Comfort",
      travelers: Math.max(
        1,
        Math.min(12, Math.floor(Number(params.get("travelers"))) || 1),
      ),
      budget: Math.max(
        1000,
        Math.min(1000000, Math.floor(Number(params.get("budget"))) || 15000),
      ),
    };
    const requestedDays = Math.max(
      1,
      Math.min(30, Math.floor(Number(params.get("days"))) || 0),
    );
    if (template)
      return templateTrip(
        template,
        preferences,
        params.has("days") ? requestedDays : undefined,
      );
    if (cityId && Object.hasOwn(cityById, cityId))
      return newTrip({
        ...preferences,
        destinations: [
          {
            cityId,
            days: params.has("days")
              ? requestedDays
              : cityById[cityId].recommendedDays,
            style: preferences.style!,
            attractionIds: [],
          },
        ],
      });
    if (!country) {
      const draft = readDraft();
      if (draft) return draft;
    }
    return newTrip();
  }, [hydrated, id, existing, template, cityId, country, params]);
  if (!hydrated || (id && !existing && !synced))
    return <div className="loading-state">{t("Getting your trip ready…")}</div>;
  if (!initial)
    return (
      <div className="container page-content">
        <EmptyState
          title="This path is still waiting."
          description="This trip isn’t available on this device. Create a new journey or open one from My trips."
          href="/trips"
          action="Go to my trips"
        />
      </div>
    );
  return (
    <Builder
      key={initial.id}
      initial={initial}
      initialCountry={country ?? "all"}
      editing={Boolean(id)}
    />
  );
}
type Tab =
  | "route"
  | "discover"
  | "overview"
  | "itinerary"
  | "map"
  | "budget"
  | "hotels"
  | "transport"
  | "food"
  | "attractions"
  | "optimize";
const tabs: { id: Tab; label: string }[] = [
  { id: "route", label: "Your route" },
  { id: "overview", label: "Overview" },
  { id: "itinerary", label: "Itinerary" },
  { id: "map", label: "Map" },
  { id: "budget", label: "Budget" },
  { id: "hotels", label: "Hotels" },
  { id: "transport", label: "Transport" },
  { id: "food", label: "Food" },
  { id: "attractions", label: "Attractions" },
];
function Builder({
  initial,
  initialCountry,
  editing,
}: {
  initial: Trip;
  initialCountry: string;
  editing: boolean;
}) {
  const t = useT();
  const locale = useLocale();
  const { money, signedMoney } = useMoney();
  const router = useRouter();
  const [trip, setTrip] = useState(initial),
    [tab, setTab] = useState<Tab>(
      initial.destinations.length ? "route" : "discover",
    );
  const [country, setCountry] = useState(initialCountry),
    [search, setSearch] = useState("");
  const [catalogPage, setCatalogPage] = useState(1);
  const [selectedCity, setSelectedCity] = useState("");
  const [impact, setImpact] = useState<{
      label: string;
      delta: number;
      total: number;
    } | null>(null),
    [notice, setNotice] = useState(""),
    [saving, setSaving] = useState(false);
  const {
    quotes,
    loading: quotesLoading,
    error: quotesError,
  } = useQuoteLoader(trip);
  const calculateTrip = (candidate: Trip) =>
    calculateBase(candidate, undefined, { quotes });
  const cost = calculateTrip(trip);
  const autosave = useAutosave(trip);
  useEffect(() => {
    try {
      saveDraft(trip);
    } catch {
      /* Explicit saves report storage failures to the user. */
    }
  }, [trip]);
  useEffect(() => {
    if (!impact) return;
    const timeout = setTimeout(() => setImpact(null), 5500);
    return () => clearTimeout(timeout);
  }, [impact]);
  function update(next: Trip, label: string) {
    next = { ...next, updatedAt: new Date().toISOString() };
    const nextCost = calculateTrip(next);
    setImpact({
      label,
      delta: nextCost.total - cost.total,
      total: nextCost.total,
    });
    setTrip(next);
    setNotice("");
  }
  function destinationChange(
    cityId: string,
    patch: Partial<TripDestination>,
    label: string,
  ) {
    update(
      {
        ...trip,
        destinations: trip.destinations.map((d) =>
          d.cityId === cityId ? { ...d, ...patch } : d,
        ),
      },
      label,
    );
  }
  async function save() {
    if (!trip.destinations.length) {
      setNotice(t("Add at least one destination before saving your trip."));
      return;
    }
    setSaving(true);
    try {
      const mode = await autosave.flush();
      setNotice(
        mode === "database"
          ? t("Trip saved on this device and synced to the database.")
          : t("Trip saved on this device. Find it in My trips."),
      );
    } catch (error) {
      setNotice(
        error instanceof Error
          ? t(error.message)
          : t("Could not save your trip."),
      );
    } finally {
      setSaving(false);
    }
  }
  const selectedIds = trip.destinations
    .map((destination) => destination.cityId)
    .sort()
    .join(",");
  const [catalogResult, setCatalogResult] = useState<{
    ids: string[];
    pages: number;
    key: string;
  }>();
  const [catalogError, setCatalogError] = useState("");
  const catalogKey = `${country}|${search}|${catalogPage}|${selectedIds}`;
  useEffect(() => {
    if (tab !== "discover") return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchCatalog(
        new URLSearchParams({
          country,
          q: search,
          page: String(catalogPage),
          ids: selectedIds,
        }),
        controller.signal,
      )
        .then((result) => {
          setCatalogResult({
            ids: result.visibleIds,
            pages: result.pages,
            key: catalogKey,
          });
          setCatalogError("");
        })
        .catch((error) => {
          if (!controller.signal.aborted) setCatalogError(error.message);
        });
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [country, search, catalogPage, selectedIds, tab, catalogKey]);
  const catalogPages = catalogResult?.pages ?? 1;
  const visibleCities =
    catalogResult?.key === catalogKey
      ? catalogResult.ids.map((id) => cityById[id])
      : [];
  const cityDetails = useCityDetails(
    visibleCities.map((c) => c.id),
    tab === "discover",
  );
  const discover = (
    <>
      <div className="section-subheading">
        <div>
          <h2>{t("Where to next?")}</h2>
          <p>{t("Every stop shows exactly what it adds to your trip.")}</p>
        </div>
        {trip.destinations.length > 0 && (
          <button
            className="button button-outline button-small"
            onClick={() => setTab("route")}
          >
            {t("View route ({count})", { count: trip.destinations.length })}
            <ArrowRight size={13} />
          </button>
        )}
      </div>
      <div className="search-controls">
        <input
          aria-label={t("Search destinations")}
          placeholder={t("Search cities or interests…")}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCatalogPage(1);
          }}
        />
        <select
          aria-label={t("Filter country")}
          value={country}
          onChange={(e) => {
            setCountry(e.target.value);
            setCatalogPage(1);
          }}
        >
          <option value="all">{t("All countries")}</option>
          {countries.map((c) => (
            <option value={c.id} key={c.id}>
              {c.flag} {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="settings-row">
        <label className="field">
          {t("Style for new destinations")}
          <select
            value={trip.style}
            onChange={(e) =>
              update(
                { ...trip, style: e.target.value as Trip["style"] },
                t("Default style updated"),
              )
            }
          >
            <option value="Budget">{t("Budget")}</option>
            <option value="Comfort">{t("Comfort")}</option>
            <option value="Premium">{t("Premium")}</option>
          </select>
        </label>
        <p style={{ fontSize: 10 }}>
          {t("City styles can be customized individually.")}
        </p>
      </div>
      <div className="builder-destinations">
        {visibleCities.map((city) => {
          const selected = trip.destinations.some((d) => d.cityId === city.id),
            destination: TripDestination = {
              cityId: city.id,
              days: city.recommendedDays,
              style: trip.style,
              attractionIds: [],
            };
          const addition =
            calculateTrip({
              ...trip,
              destinations: [...trip.destinations, destination],
            }).total - cost.total;
          return (
            <article
              className={`add-city-card ${selected ? "selected-city" : ""}`}
              key={city.id}
            >
              <TravelImage
                {...cityImageProps(city, countryById[city.countryId])}
                loading="lazy"
              />
              <div className="card-body">
                <p className="eyebrow">
                  {countryById[city.countryId].flag}{" "}
                  {countryById[city.countryId].name}
                </p>
                <h3>
                  {city.name}
                  {selected && <Check size={15} />}
                </h3>
                <p>
                  {cityDetails[city.id]?.description ?? city.tags.join(" · ")}
                </p>
                <div className="tag-row">
                  {city.tags.map((tag) => (
                    <span key={tag} className="tag">
                      {t(tag)}
                    </span>
                  ))}
                </div>
                <div className="card-price">
                  <strong>
                    {money(destinationDailyCost(destination, trip.travelers))}
                  </strong>
                  <span>
                    / {t("day")} ·{" "}
                    {t("{days} days", { days: city.recommendedDays })}
                  </span>
                </div>
                <div className="addition-line">
                  {selected
                    ? t("Already part of your journey")
                    : t("+ {days} days · {amount} total", {
                        days: city.recommendedDays,
                        amount: signedMoney(addition),
                      })}
                </div>
                <button
                  className={`button ${selected ? "button-outline" : ""}`}
                  disabled={selected}
                  onClick={() =>
                    update(
                      {
                        ...trip,
                        destinations: [...trip.destinations, destination],
                      },
                      t("Added {city}", { city: city.name }),
                    )
                  }
                >
                  {selected ? <Check size={13} /> : <Plus size={13} />}
                  {selected
                    ? t("In your trip")
                    : t("Add {city}", { city: city.name })}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {catalogError && (
        <p className="notice" role="alert">
          {catalogError}
        </p>
      )}
      {catalogResult?.key !== catalogKey && !catalogError && (
        <div className="loading-state">{t("Loading destinations…")}</div>
      )}
      {!visibleCities.length && catalogResult?.key === catalogKey && (
        <div className="notice">
          {t("No destinations match. Try a different country or search.")}
        </div>
      )}
      {catalogPages > 1 && (
        <nav className="pagination" aria-label={t("Builder destination pages")}>
          <button
            className="chip"
            disabled={catalogPage <= 1}
            onClick={() => setCatalogPage(catalogPage - 1)}
          >
            {t("Previous")}
          </button>
          <span>
            {t("Page {page} of {pages}", {
              page: Math.min(catalogPage, catalogPages),
              pages: catalogPages,
            })}
          </span>
          <button
            className="chip"
            disabled={catalogPage >= catalogPages}
            onClick={() => setCatalogPage(catalogPage + 1)}
          >
            {t("Next destinations →")}
          </button>
        </nav>
      )}
    </>
  );
  const cityStops = trip.destinations.map((destination, index) => (
    <div key={destination.cityId}>
      <CityStop
        destination={destination}
        index={index}
        count={trip.destinations.length}
        travelers={trip.travelers}
        onChange={(patch, label) =>
          destinationChange(destination.cityId, patch, label)
        }
        onRemove={() =>
          update(
            {
              ...trip,
              destinations: trip.destinations.filter(
                (d) => d.cityId !== destination.cityId,
              ),
            },
            `Removed ${cityById[destination.cityId].name}`,
          )
        }
        onMove={(direction) => {
          const destinations = [...trip.destinations];
          [destinations[index], destinations[index + direction]] = [
            destinations[index + direction],
            destinations[index],
          ];
          update({ ...trip, destinations }, t("Reordered your route"));
        }}
      />
      {cost.segments[index] && (
        <div className="transport-link">
          <TrainFront size={12} />
          {cost.segments[index].mode} · {duration(cost.segments[index].minutes)}{" "}
          · {money(cost.segments[index].cost)} / person
          <ArrowRight size={12} />
        </div>
      )}
    </div>
  ));
  return (
    <QuoteContext.Provider value={quotes}>
      <div className="builder-wrap">
        <div className="builder-top">
          <div>
            <p className="eyebrow">{t("YOUR NEXT CHAPTER / TRIP BUILDER")}</p>
            <label>
              <span className="sr-only">{t("Trip name")}</span>
              <input
                className="builder-title-input"
                maxLength={100}
                value={trip.name}
                onChange={(e) =>
                  setTrip({
                    ...trip,
                    name: e.target.value,
                    updatedAt: new Date().toISOString(),
                  })
                }
                onBlur={() => {
                  if (!trip.name.trim())
                    setTrip({
                      ...trip,
                      name: t("My next adventure"),
                      updatedAt: new Date().toISOString(),
                    });
                }}
              />
            </label>
            <p>
              {editing
                ? t("Your saved trip, with room for new ideas.")
                : t("Follow your curiosity. Keep your budget in view.")}
            </p>
          </div>
          <div className="builder-top-actions">
            <span
              className={`autosave-status ${autosave.status}`}
              role="status"
              title={autosave.error}
            >
              {autosave.status === "pending"
                ? t("Changes pending…")
                : autosave.status === "saving"
                  ? t("Saving…")
                  : autosave.status === "saved"
                    ? t("Saved")
                    : autosave.status === "local"
                      ? t("Saved on device")
                      : autosave.status === "failed"
                        ? t("Save failed · retry")
                        : t("Local draft")}
            </span>
            <Link className="button button-outline button-small" href="/trips">
              {t("My trips")}
            </Link>
            <button
              className="button button-small"
              onClick={save}
              disabled={saving}
            >
              <Save size={14} />
              {saving ? t("Saving…") : t("Save trip")}
            </button>
          </div>
        </div>
        {notice && (
          <div
            className={`notice ${notice.includes("failed") || notice.includes(t("Could not save your trip.")) ? "error" : ""}`}
            role="status"
          >
            {notice}
            <Link className="text-link" href="/trips">
              {t("My trips →")}
            </Link>
          </div>
        )}
        <p className="quote-status" role="status">
          {quotesLoading ? t("Checking prices…") : t(quotesError ?? "")}
        </p>
        <div className="builder-layout">
          <div className="builder-main">
            <div className="panel trip-settings">
              <label className="field">
                {t("Flying from")}
                <select
                  value={trip.origin}
                  onChange={(e) =>
                    update(
                      { ...trip, origin: e.target.value },
                      t("Changed departure city"),
                    )
                  }
                >
                  {Object.keys(origins).map((origin) => (
                    <option key={origin}>{origin}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                {t("Departure date")}
                <input
                  type="date"
                  value={trip.startDate}
                  onChange={(e) =>
                    update(
                      { ...trip, startDate: e.target.value },
                      t("Dates updated"),
                    )
                  }
                />
              </label>
              <label className="field">
                {t("Travelers")}
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={trip.travelers}
                  onChange={(e) =>
                    update(
                      {
                        ...trip,
                        travelers: Math.max(
                          1,
                          Math.min(12, Math.round(Number(e.target.value) || 1)),
                        ),
                      },
                      t("Updated traveler count"),
                    )
                  }
                />
              </label>
              <label className="field">
                {t("Budget · BRL")}
                <input
                  type="number"
                  min={1000}
                  max={1000000}
                  step={500}
                  value={trip.budget}
                  onChange={(e) =>
                    update(
                      {
                        ...trip,
                        budget: Math.max(
                          1000,
                          Math.min(
                            1000000,
                            Math.round(Number(e.target.value) || 1000),
                          ),
                        ),
                      },
                      t("Budget updated"),
                    )
                  }
                />
              </label>
            </div>
            {trip.destinations.length > 0 && (
              <div className="route-summary">
                <Compass size={14} />
                {trip.destinations.map((d, index) => (
                  <span key={d.cityId}>
                    {index > 0 && <ArrowRight size={11} />}
                    {countryById[cityById[d.cityId].countryId].flag}{" "}
                    {cityById[d.cityId].name}
                  </span>
                ))}
                <span style={{ marginLeft: "auto" }}>
                  {t("{days} days", { days: cost.days })}
                </span>
              </div>
            )}
            <div
              className="builder-tabs"
              role="tablist"
              aria-label={t("Trip sections")}
            >
              {tabs.map((item) => (
                <button
                  key={item.id}
                  role="tab"
                  aria-selected={tab === item.id}
                  className={tab === item.id ? "active" : ""}
                  onClick={() => setTab(item.id)}
                >
                  {t(item.label)}
                </button>
              ))}
              <button
                role="tab"
                aria-selected={tab === "discover"}
                className={tab === "discover" ? "active" : ""}
                onClick={() => setTab("discover")}
              >
                <Plus size={12} />
                {t("Add cities")}
              </button>
              <button
                role="tab"
                aria-selected={tab === "optimize"}
                className={tab === "optimize" ? "active" : ""}
                onClick={() => setTab("optimize")}
              >
                <Sparkles size={12} />
                {t("Optimize")}
              </button>
            </div>
            <div role="tabpanel" aria-label={t(tab)}>
              {tab === "discover" ? (
                discover
              ) : !trip.destinations.length ? (
                <div className="empty-state">
                  <Map size={35} style={{ margin: "0 auto 20px" }} />
                  <h2>{t("Your path starts with a place.")}</h2>
                  <p>
                    {t(
                      "Add a destination to see your route, daily plans, and costs come together.",
                    )}
                  </p>
                  <button className="button" onClick={() => setTab("discover")}>
                    <Plus size={15} />
                    {t("Discover cities")}
                  </button>
                </div>
              ) : (
                <>
                  {tab === "route" && (
                    <>
                      <div className="section-subheading">
                        <div>
                          <h2>{t("Your route. Your rhythm.")}</h2>
                          <p>
                            {t(
                              "Set your days, choose your style, and add the must-sees.",
                            )}
                          </p>
                        </div>
                        <button
                          className="button button-outline button-small"
                          onClick={() => setTab("discover")}
                        >
                          <Plus size={13} />
                          {t("Add a city")}
                        </button>
                      </div>
                      {cityStops}
                    </>
                  )}
                  {tab === "overview" && <Overview trip={trip} />}
                  {tab === "itinerary" && (
                    <>
                      <div className="settings-row">
                        <label className="field">
                          Daily pace
                          <select
                            value={trip.pace}
                            onChange={(e) =>
                              update(
                                {
                                  ...trip,
                                  pace: e.target.value as Trip["pace"],
                                },
                                t("Itinerary pace updated"),
                              )
                            }
                          >
                            <option value="Relaxed">{t("Relaxed")}</option>
                            <option value="Balanced">{t("Balanced")}</option>
                            <option value="Fast">{t("Fast")}</option>
                          </select>
                        </label>
                        <p style={{ fontSize: 11 }}>
                          Relaxed: up to 2 visits · Balanced: 3 · Fast: 4
                        </p>
                      </div>
                      <ItineraryPanel
                        trip={trip}
                        onSelectCity={(id) => {
                          setSelectedCity(id);
                          setTab("map");
                        }}
                      />
                    </>
                  )}
                  {tab === "map" && (
                    <>
                      <div className="section-subheading">
                        <div>
                          <h2>{t("See the bigger picture.")}</h2>
                          <p>
                            {t(
                              "Every stop, connected. Reorder cities in Your route.",
                            )}
                          </p>
                        </div>
                      </div>
                      <RouteMap
                        trip={trip}
                        selectedCity={selectedCity}
                        onSelectCity={setSelectedCity}
                      />
                    </>
                  )}
                  {tab === "budget" && <BudgetDetail trip={trip} />}
                  {tab === "hotels" && <HotelsPanel trip={trip} />}
                  {tab === "food" && <FoodPanel trip={trip} />}
                  {tab === "transport" && (
                    <TransportPanel
                      trip={trip}
                      onChange={(key, mode) =>
                        update(
                          {
                            ...trip,
                            transportPreferences: {
                              ...trip.transportPreferences,
                              [key]: mode,
                            },
                          },
                          `Switched to ${mode.toLowerCase()}`,
                        )
                      }
                    />
                  )}
                  {tab === "attractions" && (
                    <>
                      <div className="section-subheading">
                        <div>
                          <h2>{t("Moments worth making time for.")}</h2>
                          <p>
                            {t(
                              "Open each city’s must-sees to select paid and free attractions.",
                            )}
                          </p>
                        </div>
                      </div>
                      {cityStops}
                    </>
                  )}
                  {tab === "optimize" && (
                    <>
                      <div className="section-subheading">
                        <div>
                          <h2>
                            {t("A little less spend. Just as much trip.")}
                          </h2>
                          <p>
                            {cost.remaining < 0
                              ? t(
                                  "You’re {amount} over budget. Here are some ways to make room.",
                                  { amount: money(-cost.remaining) },
                                )
                              : t(
                                  "Explore the trade-offs. Apply only the changes that suit you.",
                                )}
                          </p>
                        </div>
                      </div>
                      {optimizeTrip(trip, calculateTrip).map((suggestion) => (
                        <div
                          className="panel optimization-card"
                          key={suggestion.id}
                        >
                          <div>
                            <h3>{suggestion.title}</h3>
                            <p>{suggestion.description}</p>
                          </div>
                          <div className="saving">
                            <small>{t("YOU COULD SAVE")}</small>
                            {money(suggestion.savings)}
                          </div>
                          <button
                            className="button button-small"
                            onClick={() =>
                              update(suggestion.trip, suggestion.title)
                            }
                          >
                            Apply
                            <Check size={13} />
                          </button>
                        </div>
                      ))}
                      {!optimizeTrip(trip, calculateTrip).length && (
                        <div className="notice">
                          Your route is already using the lowest available
                          seeded costs.
                        </div>
                      )}
                      <button
                        className="button button-outline"
                        onClick={() => {
                          try {
                            storeTrip(trip);
                            router.push(
                              localizePath(`/compare?ids=${trip.id}`, locale),
                            );
                          } catch {
                            setNotice(
                              t(
                                "Could not save a comparison copy on this device.",
                              ),
                            );
                          }
                        }}
                      >
                        <GitCompareArrows size={15} />
                        {t("Compare with another trip")}
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
          <BudgetPanel
            trip={trip}
            onOptimize={() => {
              setTab("optimize");
              document
                .querySelector(".builder-tabs")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
        </div>
        {impact && (
          <div className="price-toast" role="status">
            <span>{impact.label}</span>
            <strong>
              {impact.delta ? signedMoney(impact.delta) : t("No cost change")}
            </strong>
            <small>
              {t("New total: {amount}", { amount: money(impact.total) })}
            </small>
            <button
              aria-label={t("Dismiss price update")}
              onClick={() => setImpact(null)}
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>
    </QuoteContext.Provider>
  );
}
