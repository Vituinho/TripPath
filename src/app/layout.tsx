import type { Metadata } from "next";
import { connection } from "next/server";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "./globals.css";
import { CurrencyProvider } from "@/components/currency-provider";
import {
  CatalogNotSeededError,
  loadCatalog,
} from "@/services/catalog-repository";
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
  await connection();
  let catalogMode: string = "unavailable";
  try {
    catalogMode = (await loadCatalog()).mode;
  } catch (error) {
    if (!(error instanceof CatalogNotSeededError)) throw error;
    catalogMode = "not seeded";
  }
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body>
        <CurrencyProvider>
          <Header />
          {catalogMode === "not seeded" ? (
            <main id="main-content" className="container page-content">
              <div className="empty-state" role="status">
                <h1>TripPath is getting ready.</h1>
                <p>
                  The database is connected, but the destination catalog has not
                  been seeded yet. Run <code>npm run db:seed</code>, then reload
                  this page.
                </p>
              </div>
            </main>
          ) : (
            <>
              {catalogMode !== "database" && (
                <p className="catalog-mode" role="status">
                  Development catalog · PostgreSQL unavailable. Set DATABASE_URL
                  and run migrations and seed.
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
