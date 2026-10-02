import { Suspense } from "react";
import { BuilderEntry } from "@/features/trip-builder/builder";
export const metadata = { title: "Your trip" };
export default async function TripPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense
      fallback={<div className="loading-state">Opening your trip…</div>}
    >
      <BuilderEntry id={id} />
    </Suspense>
  );
}
