import type { Metadata } from "next";
import { locales, type Locale } from "../i18n/config";

export const SITE_URL = "https://umar.website";
export const PERSON_ID = `${SITE_URL}/#umar`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
// The name a search result, a shared link and an installed app show for the
// site as a whole. A recruiter reads it before anything else on the page.
export const SITE_NAME = "Umar Suhail · Senior Frontend Engineer";

const ogLocales: Record<Locale, string> = { en: "en_US", de: "de_DE", ar: "ar_AE" };

// hreflang map for one path, e.g. "/about" → /en/about, /de/about, /ar/about.
export function languageAlternates(path: string, base = ""): Record<string, string> {
  return {
    ...Object.fromEntries(locales.map((locale) => [locale, `${base}/${locale}${path}`])),
    "x-default": `${base}/en${path}`,
  };
}

export function pageMetadata({
  locale,
  path,
  title,
  description,
  image,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  image: { url: string; width: number; height: number; alt: string };
}): Metadata {
  return {
    // Absolute: these titles are what a client sees in search results, so the
    // words they searched for should not compete with the site's own name.
    title: { absolute: title },
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: languageAlternates(path),
    },
    openGraph: {
      title,
      description,
      url: `/${locale}${path}`,
      siteName: SITE_NAME,
      locale: ogLocales[locale],
      type: "website",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export function jsonLdHtml(data: object) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

