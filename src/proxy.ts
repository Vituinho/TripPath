import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, type Locale } from "@/i18n/locale";

function preferredLocale(acceptLanguage: string | null): Locale {
  for (const preference of (acceptLanguage ?? "").split(",")) {
    const language = preference.split(";")[0].trim().toLowerCase();
    if (language.startsWith("pt")) return "pt-BR";
    if (language.startsWith("es")) return "es";
    if (language.startsWith("en")) return "en";
  }
  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const firstSegment = pathname.split("/")[1] ?? "";
  if (isLocale(firstSegment)) return NextResponse.next();

  const destination = request.nextUrl.clone();
  const locale = preferredLocale(request.headers.get("accept-language"));
  const unknownLocale = /^[a-z]{2}(?:-[a-z]{2})?$/i.test(firstSegment);
  const pathWithoutUnknownLocale = unknownLocale
    ? pathname.slice(firstSegment.length + 1) || "/"
    : pathname;
  destination.pathname = `/${locale}${pathWithoutUnknownLocale === "/" ? "" : pathWithoutUnknownLocale}`;
  return NextResponse.redirect(destination);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)",
  ],
};
