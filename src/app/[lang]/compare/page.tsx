import { CatalogGate } from "@/features/trip-builder/catalog-gate";
import { Suspense } from "react";
import { CompareTrips } from "@/features/trip-builder/compare-trips";
import { TranslatedLoading } from "@/components/translated-loading";
import { normalizeLocale } from "@/i18n/locale";
import { translate } from "@/i18n/messages";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return { title: translate(normalizeLocale(lang), "Compare trips") };
}
export default function ComparePage() {
  return (
    <Suspense
      fallback={<TranslatedLoading message="Loading your possibilities…" />}
    >
      <CatalogGate>
        <CompareTrips />
      </CatalogGate>
    </Suspense>
  );
}
