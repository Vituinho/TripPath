import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { TravelImage } from "@/components/travel-image";
import { cityImageProps } from "@/lib/city-image";
import { loadCatalog } from "@/services/catalog-repository";

export const metadata: Metadata = {
  title: "Destination image credits",
  description:
    "Sources, creators, and license details for TripPath destination photography.",
};

export default async function ImageCreditsPage() {
  await connection();
  const { snapshot, countries } = await loadCatalog();
  const countryById = new Map(countries.map((country) => [country.id, country]));
  const cities = snapshot.cities
    .filter((city) => countryById.has(city.countryId))
    .toSorted((left, right) => left.name.localeCompare(right.name));

  return (
    <div className="container page-content">
      <div className="section-heading image-credits-heading">
        <div>
          <p className="eyebrow">IMAGE SOURCES</p>
          <h1>Destination image credits</h1>
          <p>
            TripPath city photography comes from Wikimedia Commons. Each entry
            lists the source file, creator, and license for that destination.
          </p>
        </div>
      </div>
      <div className="image-credit-grid">
        {cities.map((city) => {
          const country = countryById.get(city.countryId)!;
          const hasSource = Boolean(city.imageSourceUrl);
          return (
            <article className="image-credit-card" key={city.id}>
              <Link
                className="image-credit-photo"
                href={`/destinations/cities/${city.slug}`}
                aria-label={`View ${city.name}, ${country.name}`}
              >
                <TravelImage
                  {...cityImageProps(city, country)}
                  loading="lazy"
                  sizes="120px"
                />
              </Link>
              <div className="image-credit-details">
                <h2>
                  <Link href={`/destinations/cities/${city.slug}`}>
                    {city.name}, {country.name}
                  </Link>
                </h2>
                <p>
                  Photo by {city.imageAttribution || "creator not listed"}
                </p>
                {hasSource ? (
                  <div className="image-credit-links">
                    <a
                      href={city.imageSourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Source file ↗
                    </a>
                    {city.imageLicenseUrl ? (
                      <a
                        href={city.imageLicenseUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {city.imageLicense} ↗
                      </a>
                    ) : (
                      <span>{city.imageLicense || "Public domain"}</span>
                    )}
                  </div>
                ) : (
                  <p>Image details will appear after the catalog is seeded.</p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
