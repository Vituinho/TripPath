"use client";
import { LocalizedLink as Link } from "@/components/localized-link";
import { useT } from "@/i18n/client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useT();
  return (
    <div className="container page-content">
      <div className="empty-state">
        <h2>{t("A brief detour.")}</h2>
        <p>
          {t(
            "This page couldn’t load. If PostgreSQL is unavailable, start it and run migrations and seed. Your saved device copies are kept locally.",
          )}
        </p>
        <Link className="button button-outline" href="/trips">
          {t("Open saved trips")}
        </Link>
        <button className="button" onClick={reset}>
          {t("Try again")}
        </button>
      </div>
    </div>
  );
}
