import { Suspense } from "react";
import { CatalogGate } from "@/features/trip-builder/catalog-gate";
import { TripsLibrary } from "@/features/trip-builder/trips-library";
export const metadata = { title: "My trips" };
export default function TripsPage() {
  return (
    <Suspense fallback={<div className="loading-state">Loading trips…</div>}>
      <CatalogGate>
        <TripsLibrary />
      </CatalogGate>
    </Suspense>
  );
}
