"use client";
import { useT } from "@/i18n/client";
export default function Loading() {
  const t = useT();
  return (
    <div
      className="container page-content"
      aria-busy="true"
      aria-label={t("Loading page")}
    >
      <div className="loading-state">{t("Finding your next path…")}</div>
      <div className="loading-skeletons">
        {[1, 2, 3].map((id) => (
          <div key={id} className="panel skeleton-card" />
        ))}
      </div>
    </div>
  );
}
