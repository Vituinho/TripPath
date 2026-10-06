"use client";
import { TravelImage } from "@/components/travel-image";
import { cityImageProps } from "@/lib/city-image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LocalizedLink as Link } from "@/components/localized-link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowUpRight,
  Check,
  Compass,
  GitCompareArrows,
  Route,
  Sparkles,
  Wallet,
} from "lucide-react";
import { countries, cityById, origins } from "@/data/travel-core";
import { photo } from "@/data/images";
import { regions } from "@/data/regions";
import { preferencesSchema, type PreferencesForm } from "@/lib/validation";
import { installCatalog, type CatalogSnapshot } from "@/data/travel-core";
import { calculateTrip } from "@/features/budget/cost-engine";
import { storeTrip } from "@/services/trip-storage";
import { useMoney } from "@/components/currency-provider";
import { interests, type Interest, type Trip } from "@/types/trip";
import { useLocale, useT } from "@/i18n/client";
import { localizePath } from "@/i18n/locale";
export function PlanningForm() {
  const t = useT();
  const locale = useLocale();
  const { money } = useMoney();
  const [region, setRegion] = useState("");
  const router = useRouter(),
    [selectedInterests, setInterests] = useState<Interest[]>([
      "food",
      "architecture",
    ]),
    [selectedCountries, setCountries] = useState<string[]>([]),
    [suggestions, setSuggestions] = useState<Trip[]>([]),
    [compareIds, setCompareIds] = useState<string[]>([]),
    [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PreferencesForm>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: {
      origin: "São Paulo",
      days: 12,
      travelers: 1,
      budget: 15000,
      startDate: "",
      endDate: "",
      style: "Comfort",
      pace: "Balanced",
    },
  });
  async function submit(values: PreferencesForm) {
    let days = values.days;
    if (values.startDate && values.endDate)
      days =
        Math.round(
          (Date.parse(values.endDate) - Date.parse(values.startDate)) /
            86400000,
        ) + 1;
    if (days < 3 || days > 30) {
      setError(t("Choose a trip between 3 and 30 days."));
      return;
    }
    setGenerating(true);
    try {
      const response = await fetch("/api/catalog/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferences: values,
          interests: selectedInterests,
          days,
          countries: selectedCountries.length
            ? selectedCountries
            : countries
                .filter((country) => !region || country.regionId === region)
                .map((country) => country.id),
        }),
      });
      if (!response.ok)
        throw new Error(t("Suggestions could not be generated. Please retry."));
      const result = (await response.json()) as {
        trips: Trip[];
        catalog: CatalogSnapshot;
      };
      installCatalog(result.catalog);
      setSuggestions(result.trips);
    } catch (error) {
      setError(
        error instanceof Error
          ? t(error.message)
          : t("Suggestions unavailable"),
      );
      return;
    } finally {
      setGenerating(false);
    }
    setCompareIds([]);
    setError("");
    requestAnimationFrame(() =>
      document
        .getElementById("suggestions")
        ?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }
  function open(trip: Trip) {
    try {
      storeTrip(trip);
      router.push(localizePath(`/trip/${trip.id}`, locale));
    } catch {
      setError(
        t(
          "Browser storage isn’t available. Enable it to open and save suggestions.",
        ),
      );
    }
  }
  function compare() {
    try {
      suggestions
        .filter((trip) => compareIds.includes(trip.id))
        .forEach(storeTrip);
      router.push(localizePath(`/compare?ids=${compareIds.join(",")}`, locale));
    } catch {
      setError(t("Could not save the comparison on this device."));
    }
  }
  return (
    <div className="container page-content">
      <div className="page-heading">
        <p className="eyebrow">{t("LET’S TURN SOMEDAY INTO A PLAN")}</p>
        <h1>{t("What does your next trip look like?")}</h1>
        <p>
          {t(
            "A few details. A few great routes. A starting point that’s yours to change.",
          )}
        </p>
      </div>
      <div className="plan-layout">
        <form
          className="panel plan-form"
          onSubmit={handleSubmit(submit)}
          noValidate
        >
          <div className="form-grid">
            <label className="field">
              {t("Where are you starting?")}
              <select {...register("origin")}>
                {Object.keys(origins).map((origin) => (
                  <option key={origin}>{origin}</option>
                ))}
              </select>
            </label>
            <label className="field">
              {t("Trip length · days")}
              <input
                type="number"
                min={3}
                max={30}
                {...register("days", { valueAsNumber: true })}
              />
              {errors.days && (
                <span className="field-error">{errors.days.message}</span>
              )}
            </label>
            <label className="field">
              {t("Start date · optional")}
              <input type="date" {...register("startDate")} />
            </label>
            <label className="field">
              {t("End date · optional")}
              <input type="date" {...register("endDate")} />
              {errors.endDate && (
                <span className="field-error">{errors.endDate.message}</span>
              )}
            </label>
            <label className="field">
              {t("Travelers")}
              <input
                type="number"
                min={1}
                max={12}
                {...register("travelers", { valueAsNumber: true })}
              />
              {errors.travelers && (
                <span className="field-error">{errors.travelers.message}</span>
              )}
            </label>
            <label className="field">
              {t("Total budget · BRL")}
              <input
                type="number"
                min={1000}
                max={1000000}
                step={500}
                {...register("budget", { valueAsNumber: true })}
              />
              {errors.budget && (
                <span className="field-error">{errors.budget.message}</span>
              )}
              <small>{t("For everyone, including flights.")}</small>
            </label>
            <label className="field">
              {t("Travel style")}
              <select {...register("style")}>
                <option value="Budget">{t("Budget")}</option>
                <option value="Comfort">{t("Comfort")}</option>
                <option value="Premium">{t("Premium")}</option>
              </select>
            </label>
            <label className="field">
              {t("Your kind of pace")}
              <select {...register("pace")}>
                <option value="Relaxed">{t("Relaxed")}</option>
                <option value="Balanced">{t("Balanced")}</option>
                <option value="Fast">{t("Fast")}</option>
              </select>
            </label>
          </div>
          <div className="form-section">
            <h3>{t("What draws you in?")}</h3>
            <div className="tag-row">
              {interests.map((interest) => (
                <button
                  className={`chip ${selectedInterests.includes(interest) ? "selected" : ""}`}
                  aria-pressed={selectedInterests.includes(interest)}
                  type="button"
                  key={interest}
                  onClick={() =>
                    setInterests(
                      selectedInterests.includes(interest)
                        ? selectedInterests.filter((i) => i !== interest)
                        : [...selectedInterests, interest],
                    )
                  }
                >
                  {selectedInterests.includes(interest) && <Check size={11} />}
                  {t(interest)}
                </button>
              ))}
            </div>
          </div>
          <div className="form-section">
            <h3>
              {t("Where in the world?")}{" "}
              <span className="muted" style={{ fontWeight: 400 }}>
                {t("Optional · leave open to possibilities")}
              </span>
            </h3>
            <label className="field">
              {t("Region")}
              <select
                value={region}
                onChange={(e) => {
                  setRegion(e.target.value);
                  setCountries([]);
                }}
              >
                <option value="">{t("All regions")}</option>
                {regions.map((r) => (
                  <option value={r.id} key={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="tag-row">
              {countries
                .filter((c) => !region || c.regionId === region)
                .map((country) => (
                  <button
                    className={`chip ${selectedCountries.includes(country.id) ? "selected" : ""}`}
                    aria-pressed={selectedCountries.includes(country.id)}
                    type="button"
                    key={country.id}
                    onClick={() =>
                      setCountries(
                        selectedCountries.includes(country.id)
                          ? selectedCountries.filter((id) => id !== country.id)
                          : [...selectedCountries, country.id],
                      )
                    }
                  >
                    {country.flag} {country.name}
                  </button>
                ))}
            </div>
          </div>
          {error && (
            <div className="notice error" role="alert">
              {error}
            </div>
          )}
          <button
            className="button button-full"
            style={{ marginTop: 27 }}
            type="submit"
            disabled={generating}
          >
            <Sparkles size={16} />
            {generating
              ? t("Finding your possible paths…")
              : t("Find my possible paths")}
            <ArrowUpRight size={17} />
          </button>
          <p className="estimate-note" style={{ marginTop: 14 }}>
            {t("Prefer to start with a blank map?")}{" "}
            <Link className="text-link" href="/plan/builder">
              {t("Build my own trip →")}
            </Link>
          </p>
        </form>
        <aside className="plan-aside">
          <p className="eyebrow">
            {t("A LITTLE STRUCTURE. A LOT OF FREEDOM.")}
          </p>
          <h2>{t("A plan that leaves room for you.")}</h2>
          <p>
            {t(
              "These are starting points, not packages. You can change every city, day, and little detail.",
            )}
          </p>
          <div className="feature-row">
            <Wallet size={17} />
            {t("Clear costs, including flights")}
          </div>
          <div className="feature-row">
            <Route size={17} />
            {t("Thoughtful multi-city routes")}
          </div>
          <div className="feature-row">
            <Compass size={17} />
            {t("Your interests set the direction")}
          </div>
          <TravelImage
            src={photo("photo-1555881400-74d7acaacd8b")}
            alt={t("Colorful Lisbon streets")}
          />
          <p className="estimate-note">
            {t(
              "Built with curated seed data and transparent pricing rules. No live bookings or paid APIs.",
            )}
          </p>
        </aside>
      </div>
      {suggestions.length > 0 && (
        <section id="suggestions" className="suggestions">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t("A FEW WAYS YOUR STORY COULD GO")}</p>
              <h2>{t("Your possible paths.")}</h2>
              <p>
                {t(
                  "Open one to make it yours, or select two or three to compare.",
                )}
              </p>
            </div>
            <button
              className="button button-outline button-small"
              disabled={compareIds.length < 2}
              onClick={compare}
            >
              <GitCompareArrows size={15} />
              {t("Compare ({count}/3)", { count: compareIds.length })}
            </button>
          </div>
          <div className="suggestion-grid">
            {suggestions.map((trip) => {
              const cost = calculateTrip(trip);
              const city = cityById[trip.destinations[0].cityId];
              const country = countries.find(
                (row) => row.id === city.countryId,
              )!;
              return (
                <article className="panel suggestion-card" key={trip.id}>
                  <TravelImage
                    {...cityImageProps(city, country)}
                    loading="lazy"
                  />
                  <div className="card-body">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <span className="tag">
                        {t("{days} days · {cities} cities", {
                          days: cost.days,
                          cities: trip.destinations.length,
                        })}
                      </span>
                      <label
                        style={{
                          fontSize: 10,
                          display: "flex",
                          gap: 5,
                          alignItems: "center",
                        }}
                      >
                        <input
                          type="checkbox"
                          aria-label={t("Compare {trip}", { trip: trip.name })}
                          checked={compareIds.includes(trip.id)}
                          disabled={
                            !compareIds.includes(trip.id) &&
                            compareIds.length >= 3
                          }
                          onChange={() =>
                            setCompareIds(
                              compareIds.includes(trip.id)
                                ? compareIds.filter((id) => id !== trip.id)
                                : [...compareIds, trip.id],
                            )
                          }
                        />
                        {t("Compare")}
                      </label>
                    </div>
                    <h3 style={{ marginTop: 15 }}>{t(trip.name)}</h3>
                    <p>
                      {trip.destinations
                        .map((d) => cityById[d.cityId].name)
                        .join(" → ")}
                    </p>
                    <strong>{money(cost.total)}</strong>
                    <span
                      className={
                        cost.remaining >= 0 ? "budget-ok" : "budget-over"
                      }
                    >
                      {money(Math.abs(cost.remaining))}{" "}
                      {t(cost.remaining >= 0 ? "under" : "over")} {t("budget")}
                    </span>
                    <button
                      className="button button-full"
                      onClick={() => open(trip)}
                    >
                      {t("Make this trip mine")}
                      <ArrowUpRight size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
