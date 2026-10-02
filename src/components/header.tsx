"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CurrencySelector } from "./currency-provider";
import {
  ArrowUpRight,
  Menu,
  Moon,
  Route,
  Sun,
  UserRound,
  X,
} from "lucide-react";
const subscribeTheme = (listener: () => void) => {
  window.addEventListener("trippath-theme", listener);
  return () => window.removeEventListener("trippath-theme", listener);
};
export function Header() {
  const path = usePathname();
  const [menu, setMenu] = useState(false),
    [profile, setProfile] = useState(false);
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.dataset.theme === "dark",
    () => false,
  );
  useEffect(() => {
    try {
      if (localStorage.getItem("trippath-theme") === "dark") {
        document.documentElement.dataset.theme = "dark";
        window.dispatchEvent(new Event("trippath-theme"));
      }
    } catch {
      /* The theme still works when browser storage is disabled. */
    }
  }, []);
  const toggleTheme = () => {
    const next = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = next ? "dark" : "light";
    window.dispatchEvent(new Event("trippath-theme"));
    try {
      localStorage.setItem("trippath-theme", next ? "dark" : "light");
    } catch {
      /* Preference remains active for this session. */
    }
  };
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="TripPath home">
            <span className="brand-icon">
              <Route size={23} strokeWidth={2.3} />
            </span>
            TripPath<span className="brand-dot">.</span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {[
              ["/explore", "Explore"],
              ["/price-explorer", "By budget"],
              ["/routes", "Routes"],
              ["/plan", "Plan a trip"],
              ["/trips", "My trips"],
            ].map(([href, label]) => (
              <Link
                className={path.startsWith(href) ? "active" : ""}
                href={href}
                key={href}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <CurrencySelector />
            <button
              className="icon-button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button
              className="profile-button"
              onClick={() => setProfile(!profile)}
              aria-label="Your profile"
            >
              <UserRound size={18} />
              <span>Your space</span>
            </button>
            <Link className="button button-small header-cta" href="/plan">
              Start planning <ArrowUpRight size={16} />
            </Link>
            <button
              className="icon-button mobile-menu"
              aria-expanded={menu}
              aria-label="Open navigation"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menu && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {[
              ["/explore", "Explore"],
              ["/price-explorer", "By budget"],
              ["/routes", "Routes"],
              ["/plan", "Plan a trip"],
              ["/trips", "My trips"],
            ].map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setMenu(false)}>
                {label}
              </Link>
            ))}
          </nav>
        )}
        {profile && (
          <div className="profile-popover">
            <strong>A space for your next escape</strong>
            <p>
              Your drafts are saved on this device. Account sign-in will arrive
              with live booking integrations.
            </p>
            <Link href="/trips" onClick={() => setProfile(false)}>
              View my trips →
            </Link>
          </div>
        )}
      </header>
    </>
  );
}
