import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import NewYearExperience from "../../components/new-year/NewYearExperience";
import { isLocale } from "../../i18n/config";
import { newYearCopy } from "../../i18n/newYear";
import { pageMetadata } from "../../lib/seo";

const PATH = "/new-year";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  "use cache";
  cacheLife("max");

  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = newYearCopy[locale];
  return pageMetadata({
    locale,
    path: PATH,
    title: copy.metaTitle,
    description: copy.metaDescription,
    image: { url: "/images/umar-suhail.jpg", width: 480, height: 480, alt: "Umar Suhail" },
  });
}

export default async function NewYearPage({ params }: Props) {
  "use cache";
  cacheLife("max");

  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return <NewYearExperience locale={locale} copy={newYearCopy[locale]} />;
}
