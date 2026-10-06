export const locales = ["pt-BR", "en", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "pt-BR";

export const localeNames: Record<Locale, string> = {
  "pt-BR": "Português",
  en: "English",
  es: "Español",
};

export function isLocale(value: string): value is Locale {
  return locales.some((locale) => locale.toLowerCase() === value.toLowerCase());
}

export function normalizeLocale(value: string): Locale {
  return (
    locales.find((locale) => locale.toLowerCase() === value.toLowerCase()) ??
    defaultLocale
  );
}

export function localeFromPath(pathname: string): Locale {
  const firstSegment = pathname.split("/")[1] ?? "";
  return isLocale(firstSegment) ? normalizeLocale(firstSegment) : defaultLocale;
}

export function localizePath(pathname: string, locale: Locale): string {
  if (!pathname.startsWith("/") || pathname.startsWith("//")) return pathname;
  const suffixStart = pathname.search(/[?#]/);
  const path = suffixStart < 0 ? pathname : pathname.slice(0, suffixStart);
  const suffix = suffixStart < 0 ? "" : pathname.slice(suffixStart);
  if (path === "/api" || path.startsWith("/api/")) return pathname;
  if (path === "/_next" || path.startsWith("/_next/")) return pathname;
  const segments = path.split("/");
  if (isLocale(segments[1] ?? "")) segments[1] = locale;
  else segments.splice(1, 0, locale);
  const localized = segments.join("/");
  return `${localized === `/${locale}/` ? `/${locale}` : localized}${suffix}`;
}

export function localizeHref(href: string, locale: Locale): string {
  if (
    href.startsWith("#") ||
    href.startsWith("?") ||
    /^[a-z][a-z\d+.-]*:/i.test(href)
  )
    return href;
  return localizePath(href, locale);
}
