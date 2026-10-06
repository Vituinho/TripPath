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
  return { title: translate(normalizeLocale(lang), "Build your trip") };
}
export default function BuilderPage() {
  return (
    <Suspense
      fallback={<TranslatedLoading message="Getting your trip ready…" />}
    >
      <CatalogGate>
        <BuilderEntry />
      </CatalogGate>
    </Suspense>
  );
}
