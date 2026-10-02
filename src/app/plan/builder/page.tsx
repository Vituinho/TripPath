import { CatalogGate } from "@/features/trip-builder/catalog-gate";
import { Suspense } from "react";
import { BuilderEntry } from "@/features/trip-builder/builder";
export const metadata = { title: "Build your trip" };
export default function BuilderPage() {
  return (
    <Suspense
      fallback={<div className="loading-state">Getting your trip ready…</div>}
    >
      <CatalogGate>
        <BuilderEntry />
      </CatalogGate>
    </Suspense>
  );
}
