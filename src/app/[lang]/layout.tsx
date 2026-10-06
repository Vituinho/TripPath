import type { Metadata } from "next";
import { connection } from "next/server";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "../globals.css";
import { CurrencyProvider } from "@/components/currency-provider";
import {
  CatalogNotSeededError,
  loadCatalog,
} from "@/services/catalog-repository";
import { isLocale, normalizeLocale } from "@/i18n/locale";
import { translate } from "@/i18n/messages";
import { notFound } from "next/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = normalizeLocale(lang);
  return {
    title: {
      default: translate(
        locale,
        "TripPath — Your trip. Your path. Your budget.",
      ),
      template: "%s | TripPath",
    },
    description: translate(
      locale,
      "Discover global destinations for every budget, with a clear route, instant cost estimates, and room for the unexpected.",
    ),
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = normalizeLocale(lang);
  const t = (message: string) => translate(locale, message);
  await connection();
  let catalogMode: string = "unavailable";
  try {
    catalogMode = (await loadCatalog()).mode;
  } catch (error) {
    if (!(error instanceof CatalogNotSeededError)) throw error;
    catalogMode = "not seeded";
  }
  return (
    <html lang={locale} suppressHydrationWarning data-scroll-behavior="smooth">
      <body>
        <CurrencyProvider>
          <Header />
          {catalogMode === "not seeded" ? (
            <main id="main-content" className="container page-content">
              <div className="empty-state" role="status">
                <h1>{t("TripPath is getting ready.")}</h1>
                <p>
                  {t(
                    "The database is connected, but the destination catalog has not been seeded yet. Run npm run db:seed, then reload this page.",
                  )}
                </p>
              </div>
            </main>
          ) : (
            <>
              {catalogMode !== "database" && (
                <p className="catalog-mode" role="status">
                  {t(
                    "Development catalog · PostgreSQL unavailable. Set DATABASE_URL and run migrations and seed.",
                  )}
                </p>
              )}
              <main id="main-content">{children}</main>
            </>
          )}
          <Footer />
        </CurrencyProvider>
      </body>
    </html>
  );
}
