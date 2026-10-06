import { loadCatalog } from "@/services/catalog-repository";
import { TravelImage } from "@/components/travel-image";
import { LocalizedLink as Link } from "@/components/localized-link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  Globe2,
  MapPin,
  Route,
  SlidersHorizontal,
  Sparkles,
  Wallet,
} from "lucide-react";
import { countries, photo } from "@/data/travel";
import { CountryCard, RouteCard } from "@/components/ui";
import { calculateTrip } from "@/features/budget/cost-engine";
import { templateTrip } from "@/features/trip-builder/trip-factory";
import { Money } from "@/components/money";
import { HomeDiscovery } from "@/features/discovery/home-sections";
import { getT } from "@/i18n/server";
export default async function Home() {
  const t = await getT();
  await loadCatalog();
  const preview = calculateTrip(
    templateTrip("spanish-sun", { style: "Budget" }),
  );
  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <div className="eyebrow hero-kicker">
            <span /> {t("LESS GUESSWORK. MORE GETTING THERE.")}
          </div>
          <h1>
            {t("Your trip.")}
            <br />
            {t("Your path.")}
            <br />
            <em>{t("Your budget.")}</em>
          </h1>
          <p>
            {t("That trip you keep thinking about?")}
            <br className="desktop-only" />{" "}
            {t("Let’s turn it into a plan that feels like you.")}
          </p>
          <div className="hero-buttons">
            <Link href="/plan?mode=suggest" className="button">
              <Sparkles size={17} />
              {t("Build a trip for me")}
              <ArrowUpRight size={18} />
            </Link>
            <Link href="/plan/builder" className="button button-outline">
              {t("Build my own trip")}
              <ArrowRight size={18} />
            </Link>
          </div>
          <div className="hero-proof">
            <span className="proof-icons">
              <span>✈</span>
              <span>⌁</span>
              <span>☀</span>
            </span>
            <div>
              <strong>{t("One journey. Every detail connected.")}</strong>
              <small>
                {t("Real possibilities. Clear estimates. Your decisions.")}
              </small>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <TravelImage
            className="hero-photo"
            src={photo("photo-1539037116277-4db20889f2d4")}
            alt="Barcelona rooftops and the Mediterranean in warm afternoon light"
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 950px) 100vw, 50vw"
          />
          <div className="photo-caption">
            <MapPin size={15} /> Barcelona, Spain{" "}
            <span>41.3851° N · 2.1734° E</span>
          </div>
          <div className="hero-stamp">
            {t("GO SOMEWHERE")}
            <br />
            <span>{t("that stays with you.")}</span>
            <Compass size={32} />
          </div>
          <div className="trip-preview">
            <div className="preview-header">
              <span className="preview-icon">
                <Route size={19} />
              </span>
              <div>
                <strong>{t("A little Spanish sunshine")}</strong>
                <small>
                  {t("{days} days · 3 cities · a thousand possibilities", {
                    days: preview.days,
                  })}
                </small>
              </div>
              <span className="tag green">{t("Your kind of trip")}</span>
            </div>
            <div className="mini-route">
              <span>
                <i />
                Madrid
              </span>
              <b />
              <span>
                <i />
                Barcelona
              </span>
              <b />
              <span>
                <i />
                Valencia
              </span>
            </div>
            <div className="preview-budget">
              <div>
                <small>{t("Estimated total")}</small>
                <strong>{<Money value={preview.total} />}</strong>
              </div>
              <div className="preview-remaining">
                <Check size={14} /> {<Money value={preview.remaining} />}{" "}
                {t("under budget")}
              </div>
            </div>
            <div className="progress-track">
              <span style={{ width: `${(preview.total / 15000) * 100}%` }} />
            </div>
            <div className="preview-bottom">
              <span>
                {t("Built around a")} {<Money value={15000} />} {t("budget")}
              </span>
              <Link href="/plan/builder?template=spanish-sun">
                {t("Make it yours")} <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <div className="trust-strip">
        <div className="container">
          <span>
            <Wallet size={19} />
            {t("Know your costs as you go")}
          </span>
          <span>
            <Globe2 size={19} />
            {t("One trip, multiple countries")}
          </span>
          <span>
            <SlidersHorizontal size={19} />
            {t("Change anything, anytime")}
          </span>
          <span>
            <Check size={19} />
            {t("No booking commitment")}
          </span>
        </div>
      </div>
      <HomeDiscovery />
      <section className="container section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t("A PLACE TO START")}</p>
            <h2>{t("Where’s calling you?")}</h2>
            <p>{t("Pick a place. We’ll help you connect the dots.")}</p>
          </div>
          <Link className="text-link" href="/explore">
            {t("Explore all destinations")}
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="country-grid">
          {["argentina", "thailand", "mexico", "morocco"]
            .map((id) => countries.find((c) => c.id === id)!)
            .map((country) => (
              <CountryCard key={country.id} country={country} />
            ))}
        </div>
      </section>
      <section className="routes-section">
        <div className="container section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t("GOOD ROUTES. GREAT STORIES.")}</p>
              <h2>{t("A few paths worth taking.")}</h2>
              <p>{t("A starting point for your next “remember when”.")}</p>
            </div>
            <Link href="/routes" className="text-link">
              {t("Find your route")}
              <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="route-grid">
            {[
              "river-plate",
              "southeast-asia-budget",
              "central-europe-budget",
            ].map((id, index) => (
              <RouteCard key={id} templateId={id} index={index} />
            ))}
          </div>
          <p className="estimate-note">
            {t(
              "Illustrative travel estimates in your display currency. Flights included. Your final choices shape the total.",
            )}
          </p>
        </div>
      </section>
      <section className="container section how-section">
        <div>
          <p className="eyebrow">{t("FROM SOMEDAY TO LET’S GO")}</p>
          <h2>
            {t("A great trip starts")}
            <br />
            {t("with a clear path.")}
          </h2>
          <p>
            {t("No twenty open tabs. No mystery total.")}
            <br />
            {t("Just a plan that grows with your ideas.")}
          </p>
          <Link className="text-link" href="/plan">
            {t("Let’s get you somewhere")}
            <ArrowRight size={18} />
          </Link>
        </div>
        <div className="steps">
          {[
            [
              "01",
              t("Start with your kind of trip"),
              t(
                "Tell us your budget and interests, or choose your own destinations.",
              ),
              Compass,
            ],
            [
              "02",
              t("Make the little decisions"),
              t(
                "Add a city, stay another day, find that must-see spot. See every cost change.",
              ),
              SlidersHorizontal,
            ],
            [
              "03",
              t("Leave with a plan, not a guess"),
              t(
                "Fine-tune your budget and save a daily itinerary you can come back to.",
              ),
              Route,
            ],
          ].map(([number, title, description, Icon]) => {
            const StepIcon = Icon as typeof Compass;
            return (
              <div className="step" key={String(number)}>
                <span className="step-number">{String(number)}</span>
                <StepIcon size={23} />
                <div>
                  <h3>{String(title)}</h3>
                  <p>{String(description)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <section className="container">
        <div className="final-cta">
          <div className="cta-route-art">
            <Route size={110} strokeWidth={0.8} />
          </div>
          <div>
            <p className="eyebrow light">
              {t("THE WORLD ISN’T GOING TO EXPLORE ITSELF")}
            </p>
            <h2>{t("Your next chapter starts here.")}</h2>
            <p>
              {t("Pick a direction. We’ll figure out the details together.")}
            </p>
          </div>
          <Link href="/plan" className="button button-lime">
            {t("Plan my next trip")}
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
