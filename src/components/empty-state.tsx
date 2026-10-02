import { ArrowUpRight, MapPin } from "lucide-react";
import Link from "next/link";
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
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <MapPin size={32} />
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      <Link href={href} className="button">
        {action}
        <ArrowUpRight size={17} />
      </Link>
    </div>
  );
}
