"use client";
import { useState, type ImgHTMLAttributes } from "react";
const fallback =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#e8eee3"/><stop offset="1" stop-color="#f6f4e9"/></linearGradient></defs><rect width="1200" height="800" fill="url(#sky)"/><circle cx="920" cy="200" r="82" fill="#d9e5a8"/><path d="M0 600 270 300 520 580 780 380 1200 660V800H0Z" fill="#b1c4b4"/><path d="M0 710 400 520 670 690 950 490 1200 670V800H0Z" fill="#789d89"/><path d="M0 760Q400 630 700 780T1200 700V800H0Z" fill="#426d5b"/></svg>',
  );
export function TravelImage({
  src,
  alt,
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState<string | undefined>();
  return (
    <img
      {...props}
      src={typeof src === "string" && failed === src ? fallback : src}
      alt={alt}
      onError={() => {
        if (typeof src === "string") setFailed(src);
      }}
    />
  );
}
