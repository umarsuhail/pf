import type { MetadataRoute } from "next";
import { cards } from "./data/sections";
import { locales } from "./i18n/config";
import { languageAlternates, SITE_URL } from "./lib/seo";

const paths = ["", "/dashboards", "/about", "/new-year", ...cards.map((card) => `/${card.id}`)];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...paths.flatMap((path) =>
      locales.map((locale) => ({
        url: `${SITE_URL}/${locale}${path}`,
        alternates: { languages: languageAlternates(path, SITE_URL) },
      })),
    ),
    // Nexus is its own app (a zone, see next.config.ts) with one language.
    { url: `${SITE_URL}/nexus` },
  ];
}
