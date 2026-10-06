import { loadCatalog } from "@/services/catalog-repository";
import { TravelImage } from "@/components/travel-image";
import Link from "next/link";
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
export default async function Home() {
  await loadCatalog();
  const preview = calculateTrip(
    templateTrip("spanish-sun", { style: "Budget" }),
  );
  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <div className="eyebrow hero-kicker">
            <span /> LESS GUESSWORK. MORE GETTING THERE.
          </div>
          <h1>
            Your trip.
            <br />
            Your path.
            <br />
            <em>Your budget.</em>
          </h1>
          <p>
            That trip you keep thinking about?
            <br className="desktop-only" /> Let’s turn it into a plan that feels
            like you.
          </p>
          <div className="hero-buttons">
            <Link href="/plan?mode=suggest" className="button">
              <Sparkles size={17} />
              Build a trip for me
              <ArrowUpRight size={18} />
            </Link>
            <Link href="/plan/builder" className="button button-outline">
              Build my own trip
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
              <strong>One journey. Every detail connected.</strong>
              <small>
                Real possibilities. Clear estimates. Your decisions.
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
            GO SOMEWHERE
            <br />
            <span>that stays with you.</span>
            <Compass size={32} />
          </div>
          <div className="trip-preview">
            <div className="preview-header">
              <span className="preview-icon">
                <Route size={19} />
              </span>
              <div>
                <strong>A little Spanish sunshine</strong>
                <small>
                  {preview.days} days · 3 cities · a thousand possibilities
                </small>
              </div>
              <span className="tag green">Your kind of trip</span>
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
                <small>Estimated total</small>
                <strong>{<Money value={preview.total} />}</strong>
              </div>
              <div className="preview-remaining">
                <Check size={14} /> {<Money value={preview.remaining} />} under
                budget
              </div>
            </div>
            <div className="progress-track">
              <span style={{ width: `${(preview.total / 15000) * 100}%` }} />
            </div>
            <div className="preview-bottom">
              <span>Built around a {<Money value={15000} />} budget</span>
              <Link href="/plan/builder?template=spanish-sun">
                Make it yours <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <div className="trust-strip">
        <div className="container">
          <span>
            <Wallet size={19} />
            Know your costs as you go
          </span>
          <span>
            <Globe2 size={19} />
            One trip, multiple countries
          </span>
          <span>
            <SlidersHorizontal size={19} />
            Change anything, anytime
          </span>
          <span>
            <Check size={19} />
            No booking commitment
          </span>
        </div>
      </div>
      <HomeDiscovery />
      <section className="container section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A PLACE TO START</p>
            <h2>Where’s calling you?</h2>
            <p>Pick a place. We’ll help you connect the dots.</p>
          </div>
          <Link className="text-link" href="/explore">
            Explore all destinations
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
              <p className="eyebrow">GOOD ROUTES. GREAT STORIES.</p>
              <h2>A few paths worth taking.</h2>
              <p>A starting point for your next “remember when”.</p>
            </div>
            <Link href="/routes" className="text-link">
              Find your route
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
            Illustrative travel estimates in your display currency. Flights
            included. Your final choices shape the total.
          </p>
        </div>
      </section>
      <section className="container section how-section">
        <div>
          <p className="eyebrow">FROM SOMEDAY TO LET’S GO</p>
          <h2>
            A great trip starts
            <br />
            with a clear path.
          </h2>
          <p>
            No twenty open tabs. No mystery total.
            <br />
            Just a plan that grows with your ideas.
          </p>
          <Link className="text-link" href="/plan">
            Let’s get you somewhere
            <ArrowRight size={18} />
          </Link>
        </div>
        <div className="steps">
          {[
            [
              "01",
              "Start with your kind of trip",
              "Tell us your budget and interests, or choose your own destinations.",
              Compass,
            ],
            [
              "02",
              "Make the little decisions",
              "Add a city, stay another day, find that must-see spot. See every cost change.",
              SlidersHorizontal,
            ],
            [
              "03",
              "Leave with a plan, not a guess",
              "Fine-tune your budget and save a daily itinerary you can come back to.",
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
              THE WORLD ISN’T GOING TO EXPLORE ITSELF
            </p>
            <h2>Your next chapter starts here.</h2>
            <p>Pick a direction. We’ll figure out the details together.</p>
          </div>
          <Link href="/plan" className="button button-lime">
            Plan my next trip
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
