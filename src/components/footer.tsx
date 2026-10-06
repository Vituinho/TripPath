import Link from "next/link";
import { Route } from "lucide-react";
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Link className="brand" href="/">
          <Route size={22} /> TripPath<span className="brand-dot">.</span>
        </Link>
        <p>A little planning. A world of possibilities.</p>
        <div>
          <Link href="/explore">Explore</Link>
          <Link href="/trips">My trips</Link>
          <Link href="/image-credits">Image credits</Link>
          <span>Made for the journey · {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
