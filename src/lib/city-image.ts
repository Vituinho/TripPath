import type { City, Country } from "@/types/trip";

export interface ImageCredit {
  attribution: string;
  source: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
}

type CityImageData = Pick<
  City,
  | "id"
  | "name"
  | "image"
  | "imageAlt"
  | "imageAttribution"
  | "imageSource"
  | "imageSourceUrl"
  | "imageLicense"
  | "imageLicenseUrl"
  | "imageFocalPoint"
>;

export function cityImageProps(
  city: CityImageData,
  country: Pick<Country, "name">,
) {
  const credit: ImageCredit | undefined =
    city.imageSourceUrl && city.imageLicense
      ? {
          attribution: city.imageAttribution,
          source: city.imageSource,
          sourceUrl: city.imageSourceUrl,
          license: city.imageLicense,
          licenseUrl: city.imageLicenseUrl,
        }
      : undefined;
  return {
    src: city.image,
    alt: city.imageAlt || `View of ${city.name}, ${country.name}`,
    fallbackAlt: `TripPath destination placeholder for ${city.name}, ${country.name}`,
    focalPoint: city.imageFocalPoint || "50% 50%",
    sizes: "(max-width: 600px) 100vw, (max-width: 950px) 50vw, 33vw",
    credit,
  };
}
