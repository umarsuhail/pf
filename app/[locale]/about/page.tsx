import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, localePath } from "../../i18n/config";
import { messages } from "../../i18n/messages";
import { aboutCopy } from "../../i18n/pages";
import { jsonLdHtml, pageMetadata, PERSON_ID, SITE_URL } from "../../lib/seo";
import { DirectContact } from "../../section-detail/DirectContact";
import {
  OffFlightPage,
  PAGE_TITLE,
  PRIMARY_ACTION,
  SECONDARY_ACTION,
  SECTION_TITLE,
} from "../../section-detail/OffFlightPage";

const PATH = "/about";
const PORTRAIT = { url: "/images/umar-suhail.jpg", width: 480, height: 480 };

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  "use cache";
  cacheLife("max");

  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = aboutCopy[locale];
  return pageMetadata({
    locale,
    path: PATH,
    title: copy.metaTitle,
    description: copy.metaDescription,
    image: { ...PORTRAIT, alt: copy.portraitAlt },
  });
}

export default async function AboutPage({ params }: Props) {
  "use cache";
  cacheLife("max");

  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = aboutCopy[locale];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/${locale}${PATH}`,
    inLanguage: locale,
    mainEntity: { "@type": "Person", "@id": PERSON_ID, name: "Umar Suhail" },
  };

  return (
    <OffFlightPage locale={locale}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />

      <header className="mt-12 grid gap-10 md:grid-cols-[1.5fr_1fr] md:items-center lg:gap-16">
        <div>
          <h1 className={PAGE_TITLE}>{copy.title}</h1>
          <p className="detail-copy mt-6 max-w-[60ch] text-lg leading-relaxed">{copy.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/umar-suhail-resume-2026.pdf" download className={PRIMARY_ACTION}>
              {messages[locale].home.downloadCv}
            </a>
            <Link href={localePath(locale, "/projects")} className={SECONDARY_ACTION}>
              {messages[locale].home.viewWork}
            </Link>
            <Link href={localePath(locale, "/contact")} className={SECONDARY_ACTION}>
              {copy.contactLink}
            </Link>
          </div>
          <DirectContact locale={locale} />
        </div>
        <Image
          src={PORTRAIT.url}
          alt={copy.portraitAlt}
          width={PORTRAIT.width}
          height={PORTRAIT.height}
          sizes="(max-width: 768px) 100vw, 420px"
          priority
          className="detail-line aspect-[4/5] w-full max-w-md rounded-3xl border object-cover"
        />
      </header>

      <section className="mt-20">
        <h2 className={SECTION_TITLE}>{copy.skillsTitle}</h2>
        <ul className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {copy.skills.map(({ title, body }) => (
            <li key={title} className="detail-line border-t pt-5">
              <h3 className="detail-ink text-lg font-semibold">{title}</h3>
              <p className="detail-copy mt-2 max-w-[60ch] leading-relaxed">{body}</p>
            </li>
          ))}
        </ul>
        <Link href={localePath(locale, "/dashboards")} className={`${SECONDARY_ACTION} mt-8`}>
          {copy.dashboardsLink}
        </Link>
      </section>

      <section className="mt-20">
        <h2 className={SECTION_TITLE}>{copy.storyTitle}</h2>
        <ol className="detail-line mt-8 border-t">
          {copy.story.map(({ period, title, body }) => (
            <li
              key={title}
              className="detail-line grid gap-2 border-b py-7 md:grid-cols-[10rem_1fr] md:gap-8"
            >
              <p className="detail-accent text-sm font-semibold tabular-nums md:pt-1">{period}</p>
              <div>
                <h3 className="detail-ink text-lg font-semibold">{title}</h3>
                <p className="detail-copy mt-2 max-w-[64ch] leading-relaxed">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-20">
        <h2 className={SECTION_TITLE}>{copy.personalTitle}</h2>
        <p className="detail-copy mt-3 text-lg leading-relaxed">{copy.personal}</p>
      </section>
    </OffFlightPage>
  );
}
