import type { QuoteProvenance } from "@/services/provider-contracts";
import { useT } from "@/i18n/client";
export function SourceBadge({ sources }: { sources?: QuoteProvenance[] }) {
  const t = useT();
  if (!sources?.length) return null;
  const labels = [
    ...new Set(
      sources.map((source) =>
        source.source === "estimated" || source.basis === "estimated"
          ? "Estimated"
          : source.source === "live"
            ? "Live"
            : "Cached",
      ),
    ),
  ];
  const rawLabel = labels.length === 1 ? labels[0] : "Mixed";
  const label = t(rawLabel);
  const title = [
    ...new Set(
      sources.map(
        (source) =>
          `${source.provider} · ${source.source}${source.basis ? ` (${source.basis})` : ""}${source.stale ? " · stale" : ""} · ${source.updatedAt ? `updated ${source.updatedAt}` : "no verified price update"}${source.checkedAt ? ` · checked ${source.checkedAt}` : ""}${source.reason ? ` · ${source.reason}` : ""}${source.conversion ? ` · ${source.conversion}` : ""}`,
      ),
    ),
  ].join("\n");
  return (
    <span
      className={`source-badge ${rawLabel.toLowerCase()}`}
      title={title}
      aria-label={t("{label} price source", { label })}
    >
      {label}
      {sources.some((source) => source.stale) ? " · stale" : ""}
    </span>
  );
}
