import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cacheLife } from "next/cache";
import { cardGradients, cards } from "../../data/sections";
import { isLocale, locales, type Locale } from "../../i18n/config";
import { getLocalizedCards } from "../../i18n/sections";
import { messages } from "../../i18n/messages";
import { SITE_NAME } from "../../lib/seo";
import { SectionContent } from "../../section-detail/SectionContent";

const detailSections = cards.filter((card) => card.id !== "resume");

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    detailSections.map((card) => ({ locale, section: card.id })),
  );
}

function localizedSections(locale: Locale) {
  return getLocalizedCards(locale).filter((card) => card.id !== "resume");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; section: string }>;
}): Promise<Metadata> {
  "use cache";
  cacheLife("max");

  const { locale, section } = await params;
  if (!isLocale(locale)) return {};
  const card = localizedSections(locale).find((item) => item.id === section);
  if (!card) return {};

  // Home has no card title (its headline is drawn), so fall back to the
  // site's own title rather than publishing an empty one.
  const title = card.title || messages[locale].metadata.title;

  return {
    title: card.title ? title : { absolute: title },
    description: card.description,
    alternates: {
      canonical: `/${locale}/${card.id}`,
      languages: {
        en: `/en/${card.id}`,
        de: `/de/${card.id}`,
        ar: `/ar/${card.id}`,
        "x-default": `/en/${card.id}`,
      },
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description: card.description,
      type: "article",
      ...(card.image && { images: [{ url: card.image }] }),
    },
  };
}

export default async function SectionPage({
  params,
}: {
  params: Promise<{ locale: string; section: string }>;
}) {
  "use cache";
  cacheLife("max");

  const { locale, section } = await params;
  if (!isLocale(locale)) notFound();
  const sections = localizedSections(locale);
  const card = sections.find((item) => item.id === section);
  if (!card) notFound();

  const position = sections.findIndex((c) => c.id === card.id);
  const gradient = cardGradients[position % cardGradients.length];

  const previous =
    sections[(position - 1 + sections.length) % sections.length];
  const next = sections[(position + 1) % sections.length];

  return (
    <SectionContent
      card={card}
      gradient={gradient}
      previous={previous}
      next={next}
    />
  );
}
