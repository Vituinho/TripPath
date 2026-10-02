import { Suspense } from "react";
import { CatalogGate } from "@/features/trip-builder/catalog-gate";
import { PlanningForm } from "@/features/trip-builder/planning-form";
export const metadata = { title: "Plan a trip" };
export default function PlanPage() {
  return (
    <Suspense
      fallback={<div className="loading-state">Loading possibilities…</div>}
    >
      <CatalogGate>
        <PlanningForm />
      </CatalogGate>
    </Suspense>
  );
}
