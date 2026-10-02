import { CatalogGate } from "@/features/trip-builder/catalog-gate";
import { Suspense } from "react";
import { CompareTrips } from "@/features/trip-builder/compare-trips";
export const metadata = { title: "Compare trips" };
export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="loading-state">Loading your possibilities…</div>
      }
    >
      <CatalogGate>
        <CompareTrips />
      </CatalogGate>
    </Suspense>
  );
}
