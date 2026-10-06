"use client";
import { ArrowDown, Info, Sparkles, Wallet } from "lucide-react";
import { costLabels } from "./cost-engine";
import { useCostCalculator } from "./quote-context";
import { SourceBadge } from "@/components/source-badge";
import { useMoney } from "@/components/currency-provider";
import type { CostBreakdown, Trip } from "@/types/trip";
import { useT } from "@/i18n/client";
export function BudgetPanel({
  trip,
  onOptimize,
}: {
  trip: Trip;
  onOptimize: () => void;
}) {
  const t = useT();
  const { money } = useMoney();
  const calculateTrip = useCostCalculator();
  const cost = calculateTrip(trip),
    over = cost.remaining < 0;
  return (
    <>
      <aside
        id="budget-panel"
        className="panel budget-panel"
        aria-label={t("Live trip budget")}
      >
        <div className="budget-heading">
          <h2>{t("Your trip, in numbers.")}</h2>
          <Wallet size={19} />
        </div>
        <div className="budget-total" aria-live="polite">
          <small>
            {t("ESTIMATED TOTAL · {count} {travelers}", {
              count: trip.travelers,
              travelers: t(trip.travelers === 1 ? "TRAVELER" : "TRAVELERS"),
            })}
          </small>
          <strong>{money(cost.total)}</strong>
          <span>
            {t("of your {amount} budget", { amount: money(trip.budget) })}
          </span>
        </div>
        <div
          className={`progress-track ${over ? "over" : ""}`}
          role="progressbar"
          aria-label={t("Budget used")}
          aria-valuenow={Math.round((cost.total / trip.budget) * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span
            style={{
              width: `${Math.min(100, (cost.total / trip.budget) * 100)}%`,
            }}
          />
        </div>
        <div className={`remaining ${over ? "over" : ""}`}>
          <span>{t(over ? "Over budget" : "Room for more memories")}</span>
          <strong>{money(Math.abs(cost.remaining))}</strong>
        </div>
        {(Object.keys(costLabels) as (keyof CostBreakdown)[]).map((key) => (
          <div className="cost-row" key={key}>
            <span>
              {t(costLabels[key])}{" "}
              {cost.breakdown[key] > 0 && (
                <SourceBadge sources={cost.sourceInfo?.[key]} />
              )}
            </span>
            <strong>{money(cost.breakdown[key])}</strong>
          </div>
        ))}
        <div className="cost-row total">
          <span>
            {t("{days} days · {nights} nights", {
              days: cost.days,
              nights: cost.nights,
            })}
          </span>
          <strong>
            {cost.days ? money(cost.total / cost.days) : money(0)} / {t("day")}
          </strong>
        </div>
        <button
          onClick={onOptimize}
          disabled={!trip.destinations.length}
          className="button button-outline button-full"
        >
          <Sparkles size={15} /> {t("Find ways to save")}
        </button>
        <p className="estimate-note">
          <Info size={11} style={{ display: "inline", marginRight: 4 }} />
          {t(
            "Price sources are shown above; reference quotes are not reservations. Rooms shared by up to 2 travelers. {nights} paid nights. Insurance: {insurance} and miscellaneous: {miscellaneous}",
            {
              nights: cost.nights,
              insurance: money(18),
              miscellaneous: money(
                cost.days
                  ? cost.breakdown.miscellaneous / cost.days / trip.travelers
                  : 0,
              ),
            },
          )}{" "}
          {t(
            "per person/day on average, based on your cities. Tickets follow your selected attractions; regional allowances shown in discovery are replaced by your route segments here.",
          )}
        </p>
      </aside>
      <div className="mobile-budget">
        <div>
          <strong>{money(cost.total)}</strong>
          <small>
            {t("{days} days", { days: cost.days })} ·{" "}
            {over
              ? `${money(-cost.remaining)} ${t("over")}`
              : `${money(cost.remaining)} ${t("left")}`}
          </small>
        </div>
        <a href="#budget-panel">
          {t("View budget")}
          <ArrowDown size={16} />
        </a>
      </div>
    </>
  );
}
