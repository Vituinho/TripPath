import type { Metadata } from "next";
import { countries, routeTemplates } from "@/data/travel";
import { CountryCard, RouteCard } from "@/components/ui";
export const metadata: Metadata = { title: "Explore Europe" };
export default function Explore() {
  const collections = [
    { title: "Budget-friendly trips", ids: ["iberian-budget", "spanish-sun"] },
    {
      title: "Multi-country itineraries",
      ids: ["portugal-spain", "europe-adventure"],
    },
    { title: "Nature trips", ids: ["alpine-escape"] },
    { title: "Food trips", ids: ["italian-days", "portugal-spain"] },
    { title: "City trips", ids: ["city-stories"] },
  ];
  return (
    <div className="container page-content">
      <div className="page-heading">
        <p className="eyebrow">FOLLOW YOUR CURIOSITY</p>
        <h1>A whole continent of possibilities.</h1>
        <p>Find a destination, borrow a route, and make the journey yours.</p>
      </div>
      <div className="collection-nav">
        {[
          "countries",
          "routes",
          "budget-friendly-trips",
          "multi-country-itineraries",
          "nature-trips",
          "food-trips",
          "city-trips",
        ].map((id) => (
          <a className="chip" key={id} href={`#${id}`}>
            {id.replaceAll("-", " ")}
          </a>
        ))}
      </div>
      <section id="countries" className="section compact-section">
        <div className="section-heading">
          <h2>Popular countries</h2>
          <span className="muted">10 places to fall in love with</span>
        </div>
        <div className="country-grid explore-countries">
          {countries.map((country) => (
            <CountryCard country={country} key={country.id} />
          ))}
        </div>
      </section>
      <section id="routes" className="section compact-section">
        <h2>Popular European routes</h2>
        <div className="route-grid">
          {routeTemplates.slice(0, 3).map((route, index) => (
            <RouteCard key={route.id} templateId={route.id} index={index} />
          ))}
        </div>
      </section>
      {collections.map((collection) => (
        <section
          className="section compact-section"
          id={collection.title.toLowerCase().replaceAll(" ", "-")}
          key={collection.title}
        >
          <h2>{collection.title}</h2>
          <div className="route-grid">
            {collection.ids.map((id, index) => (
              <RouteCard key={id} templateId={id} index={index} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
