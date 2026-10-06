import { CatalogGate } from "@/features/trip-builder/catalog-gate";
import { Suspense } from "react";
import { BuilderEntry } from "@/features/trip-builder/builder";
import { TranslatedLoading } from "@/components/translated-loading";
import { normalizeLocale } from "@/i18n/locale";
import { translate } from "@/i18n/messages";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return { title: translate(normalizeLocale(lang), "Your trip") };
}
export default async function TripPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<TranslatedLoading message="Opening your trip…" />}>
      <CatalogGate>
        <BuilderEntry id={id} />
      </CatalogGate>
    </Suspense>
  );
}
