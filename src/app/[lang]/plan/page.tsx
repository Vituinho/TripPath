import { Suspense } from "react";
import { CatalogGate } from "@/features/trip-builder/catalog-gate";
import { PlanningForm } from "@/features/trip-builder/planning-form";
import { TranslatedLoading } from "@/components/translated-loading";
import { normalizeLocale } from "@/i18n/locale";
import { translate } from "@/i18n/messages";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return { title: translate(normalizeLocale(lang), "Plan a trip") };
}
export default function PlanPage() {
  return (
    <Suspense fallback={<TranslatedLoading message="Loading possibilities…" />}>
      <CatalogGate>
        <PlanningForm />
      </CatalogGate>
    </Suspense>
  );
}
