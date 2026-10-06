"use client";
import { ArrowUpRight, MapPin } from "lucide-react";
import { LocalizedLink as Link } from "@/components/localized-link";
import { useT } from "@/i18n/client";
export function EmptyState({
  title,
  description,
  href = "/plan",
  action = "Start planning",
}: {
  title: string;
  description: string;
  href?: string;
  action?: string;
}) {
  const t = useT();
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <MapPin size={32} />
      </span>
      <h2>{t(title)}</h2>
      <p>{t(description)}</p>
      <Link href={href} className="button">
        {t(action)}
        <ArrowUpRight size={17} />
      </Link>
    </div>
  );
}
