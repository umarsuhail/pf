import { NextRequest, NextResponse } from "next/server";
import { defaultLocale, isLocale, localePath, type Locale } from "./app/i18n/config";

function preferredLocale(request: NextRequest): Locale {
  const saved = request.cookies.get("NEXT_LOCALE")?.value;
  if (saved && isLocale(saved)) return saved;

  const accepted = request.headers.get("accept-language") ?? "";
  const languages = accepted
    .split(",")
    .map((part) => {
      const [tag, quality] = part.trim().split(";q=");
      return { tag: tag.toLowerCase(), quality: quality ? Number(quality) : 1 };
    })
    .filter(({ quality }) => Number.isFinite(quality))
    .sort((a, b) => b.quality - a.quality);

  for (const { tag } of languages) {
    const language = tag.split("-")[0];
    if (isLocale(language)) return language;
  }
  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  if (firstSegment && isLocale(firstSegment)) return NextResponse.next();

  const locale = preferredLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = localePath(locale, pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/((?!api|nexus|_next|serwist|~offline|manifest\\.webmanifest|favicon\\.ico|robots\\.txt|sitemap\\.xml|.*\\..*).*)",
  ],
};
