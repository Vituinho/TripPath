import { Suspense } from "react";
import { CatalogGate } from "@/features/trip-builder/catalog-gate";
import { TripsLibrary } from "@/features/trip-builder/trips-library";
import { TranslatedLoading } from "@/components/translated-loading";
import { normalizeLocale } from "@/i18n/locale";
import { translate } from "@/i18n/messages";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return { title: translate(normalizeLocale(lang), "My trips") };
}
export default function TripsPage() {
  return (
    <Suspense fallback={<TranslatedLoading message="Loading trips…" />}>
      <CatalogGate>
        <TripsLibrary />
      </CatalogGate>
    </Suspense>
  );
}
