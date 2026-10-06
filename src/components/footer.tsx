import { LocalizedLink as Link } from "@/components/localized-link";
import { Route } from "lucide-react";
import { getT } from "@/i18n/server";

export async function Footer() {
  const t = await getT();
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Link className="brand" href="/">
          <Route size={22} /> TripPath<span className="brand-dot">.</span>
        </Link>
        <p>{t("A little planning. A world of possibilities.")}</p>
        <div>
          <Link href="/explore">{t("Explore")}</Link>
          <Link href="/trips">{t("My trips")}</Link>
          <Link href="/image-credits">{t("Image credits")}</Link>
          <span>
            {t("Made for the journey · {year}", {
              year: new Date().getFullYear(),
            })}
          </span>
        </div>
      </div>
    </footer>
  );
}
