"use client";

import Image from "next/image";
import { useState, type ImgHTMLAttributes } from "react";
import type { ImageCredit } from "@/lib/city-image";

const fallback =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="#edf0e9"/><circle cx="600" cy="330" r="78" fill="#d9e2d4"/><path d="M535 330h130v18H535zM591 270h18v138h-18z" fill="#6b8775"/><text x="600" y="500" text-anchor="middle" fill="#405646" font-family="Arial,sans-serif" font-size="38" letter-spacing="2">TripPath</text></svg>',
  );
const loadingPlaceholder =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 27"><rect width="40" height="27" fill="#e8ece5"/></svg>',
  );

type TravelImageProps = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "src" | "alt" | "onError"
> & {
  src: string;
  alt: string;
  fallbackAlt?: string;
  focalPoint?: string;
  credit?: ImageCredit;
};

export function TravelImage({
  src,
  alt,
  className,
  fallbackAlt,
  focalPoint = "50% 50%",
  credit,
  loading = "lazy",
  sizes = "(max-width: 768px) 100vw, 33vw",
  style,
  ...props
}: TravelImageProps) {
  const [failed, setFailed] = useState(false);
  const showFallback = failed || !src;
  return (
    <span className={`travel-image-frame${className ? ` ${className}` : ""}`}>
      <Image
        {...props}
        className={className}
        src={showFallback ? fallback : src}
        alt={showFallback ? fallbackAlt || `TripPath destination placeholder for ${alt}` : alt}
        width={1920}
        height={1280}
        sizes={sizes}
        quality={75}
        loading={loading}
        placeholder="blur"
        blurDataURL={loadingPlaceholder}
        unoptimized={showFallback}
        style={{ ...style, objectPosition: focalPoint }}
        onError={() => setFailed(true)}
      />
      {credit && !showFallback && (
        <span
          className="photo-credit"
          title={`${credit.attribution || "Author not listed"} · ${credit.license} · ${credit.source}`}
        >
          {credit.attribution ? `${credit.attribution} · ` : ""}
          {credit.license}
        </span>
      )}
    </span>
  );
}
