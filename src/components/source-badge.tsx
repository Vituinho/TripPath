import type { QuoteProvenance } from "@/services/provider-contracts";
export function SourceBadge({ sources }: { sources?: QuoteProvenance[] }) {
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
  const label = labels.length === 1 ? labels[0] : "Mixed";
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
      className={`source-badge ${label.toLowerCase()}`}
      title={title}
      aria-label={`${label} price source`}
    >
      {label}
      {sources.some((source) => source.stale) ? " · stale" : ""}
    </span>
  );
}
