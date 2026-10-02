import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "./globals.css";
import { loadCatalog } from "@/services/catalog-repository";
import { CurrencyProvider } from "@/components/currency-provider";
import { DatabaseUnavailableError } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: {
    default: "TripPath — Your trip. Your path. Your budget.",
    template: "%s | TripPath",
  },
  description:
    "Discover global destinations for every budget, with a clear route, instant cost estimates, and room for the unexpected.",
};
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  let catalogMode: string = "unavailable";
  try {
    catalogMode = (await loadCatalog()).mode;
  } catch (error) {
    if (!(error instanceof DatabaseUnavailableError)) throw error;
  }
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body>
        <CurrencyProvider>
          <Header />
          {catalogMode !== "database" && (
            <p className="catalog-mode" role="status">
              {catalogMode === "development seed"
                ? "Development catalog"
                : "Catalog unavailable"}{" "}
              · PostgreSQL unavailable. Set DATABASE_URL and run migrations and
              seed.
            </p>
          )}
          <main id="main-content">{children}</main>
          <Footer />
        </CurrencyProvider>
      </body>
    </html>
  );
}
