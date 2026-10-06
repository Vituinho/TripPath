"use client";
import { LocalizedLink as Link } from "@/components/localized-link";
import { usePathname, useRouter } from "next/navigation";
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
import { useLocale, useT } from "@/i18n/client";
import { localizePath, localeNames, type Locale } from "@/i18n/locale";
const subscribeTheme = (listener: () => void) => {
  window.addEventListener("trippath-theme", listener);
  return () => window.removeEventListener("trippath-theme", listener);
};
export function Header() {
  const path = usePathname() ?? "/";
  const routePath = path.replace(/^\/(pt-BR|en|es)(?=\/|$)/i, "") || "/";
  const locale = useLocale();
  const router = useRouter();
  const t = useT();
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
  const changeLocale = (nextLocale: Locale) => {
    const nextPath = localizePath(path, nextLocale);
    router.push(`${nextPath}${window.location.search}${window.location.hash}`);
    setMenu(false);
  };
  return (
    <>
      <a className="skip-link" href="#main-content">
        {t("Skip to content")}
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label={t("TripPath home")}>
            <span className="brand-icon">
              <Route size={23} strokeWidth={2.3} />
            </span>
            TripPath<span className="brand-dot">.</span>
          </Link>
          <nav className="desktop-nav" aria-label={t("Main navigation")}>
            {[
              ["/explore", t("Explore")],
              ["/price-explorer", t("By budget")],
              ["/routes", t("Routes")],
              ["/plan", t("Plan a trip")],
              ["/trips", t("My trips")],
            ].map(([href, label]) => (
              <Link
                className={routePath.startsWith(href) ? "active" : ""}
                href={href}
                key={href}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <select
              className="language-selector"
              aria-label={t("Select language")}
              value={locale}
              onChange={(event) => changeLocale(event.target.value as Locale)}
            >
              {(["pt-BR", "en", "es"] as const).map((option) => (
                <option key={option} value={option}>
                  {localeNames[option]}
                </option>
              ))}
            </select>
            <CurrencySelector />
            <button
              className="icon-button"
              onClick={toggleTheme}
              aria-label={t("Toggle color theme")}
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button
              className="profile-button"
              onClick={() => setProfile(!profile)}
              aria-label={t("Your profile")}
            >
              <UserRound size={18} />
              <span>{t("Your space")}</span>
            </button>
            <Link className="button button-small header-cta" href="/plan">
              {t("Start planning")} <ArrowUpRight size={16} />
            </Link>
            <button
              className="icon-button mobile-menu"
              aria-expanded={menu}
              aria-label={t(menu ? "Close navigation" : "Open navigation")}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menu && (
          <nav className="mobile-nav" aria-label={t("Main navigation")}>
            {[
              ["/explore", t("Explore")],
              ["/price-explorer", t("By budget")],
              ["/routes", t("Routes")],
              ["/plan", t("Plan a trip")],
              ["/trips", t("My trips")],
            ].map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setMenu(false)}>
                {label}
              </Link>
            ))}
          </nav>
        )}
        {profile && (
          <div className="profile-popover">
            <strong>{t("A space for your next escape")}</strong>
            <p>
              {t(
                "Your drafts are saved on this device. Account sign-in will arrive with live booking integrations.",
              )}
            </p>
            <Link href="/trips" onClick={() => setProfile(false)}>
              {t("View my trips →")}
            </Link>
          </div>
        )}
      </header>
    </>
  );
}
