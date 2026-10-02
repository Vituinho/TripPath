import { EmptyState } from "@/components/empty-state";
export default function NotFound() {
  return (
    <div className="container page-content">
      <EmptyState
        title="A little off the beaten path."
        description="We couldn’t find that page. There are plenty of other places to explore."
        href="/explore"
        action="Explore destinations"
      />
    </div>
  );
}
