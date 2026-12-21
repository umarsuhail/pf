import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CallbackForm from "../../components/CallbackForm";
import { isLocale, localePath } from "../../i18n/config";
import { dashboardsCopy, PROJECT_WHATSAPP_URL } from "../../i18n/pages";
import { jsonLdHtml, pageMetadata, PERSON_ID, SITE_URL } from "../../lib/seo";
import { DirectContact } from "../../section-detail/DirectContact";
import {
  OffFlightPage,
  PAGE_TITLE,
  PRIMARY_ACTION,
  SECONDARY_ACTION,
  SECTION_TITLE,
} from "../../section-detail/OffFlightPage";

const PATH = "/dashboards";
const IMAGE = { url: "/icpdb.png", width: 1672, height: 941 };

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  "use cache";
  cacheLife("max");

  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = dashboardsCopy[locale];
  return pageMetadata({
    locale,
    path: PATH,
    title: copy.metaTitle,
    description: copy.metaDescription,
    image: { ...IMAGE, alt: copy.imageAlt },
  });
}

export default async function DashboardsPage({ params }: Props) {
  "use cache";
  cacheLife("max");

  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = dashboardsCopy[locale];
  const url = `${SITE_URL}/${locale}${PATH}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: copy.title,
        serviceType: "Dashboard development",
        description: copy.metaDescription,
        url,
        inLanguage: locale,
        provider: { "@id": PERSON_ID },
        areaServed: { "@type": "Country", name: "United Arab Emirates" },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: locale,
        mainEntity: copy.faq.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };

  return (
    <OffFlightPage locale={locale}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />

      <header className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-14">
        <div>
          <h1 className={PAGE_TITLE}>{copy.title}</h1>
          <p className="detail-copy mt-6 max-w-[58ch] text-lg leading-relaxed">{copy.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#enquiry" className={PRIMARY_ACTION}>
              {copy.start}
            </a>
            <a
              href={PROJECT_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={SECONDARY_ACTION}
            >
              {copy.whatsapp}
            </a>
          </div>
          <DirectContact locale={locale} />
        </div>
        <Image
          src={IMAGE.url}
          alt={copy.imageAlt}
          width={IMAGE.width}
          height={IMAGE.height}
          sizes="(max-width: 1024px) 100vw, 640px"
          priority
          className="detail-line h-auto w-full rounded-2xl border"
        />
      </header>

      <dl className="detail-line mt-14 grid gap-6 border-y py-8 sm:grid-cols-3">
        {copy.stats.map(({ value, label }) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="detail-copy text-sm">{label}</dt>
            <dd className="detail-ink text-3xl font-semibold" dir="ltr">
              <span className="block rtl:text-right">{value}</span>
            </dd>
          </div>
        ))}
      </dl>

      <section className="mt-20">
        <h2 className={SECTION_TITLE}>{copy.layersTitle}</h2>
        <p className="detail-copy mt-3 max-w-[62ch] leading-relaxed">{copy.layersLead}</p>
        <div className="detail-surface mt-8 overflow-hidden rounded-2xl border">
          {copy.layers.map(({ title, body, tools }) => (
            <div
              key={title}
              className="detail-line grid gap-3 border-b p-6 last:border-b-0 md:grid-cols-[12rem_1fr_14rem] md:gap-8"
            >
              <h3 className="detail-ink text-lg font-semibold">{title}</h3>
              <p className="detail-copy leading-relaxed">{body}</p>
              <p className="detail-accent text-sm leading-relaxed">{tools.join(", ")}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20">
        <h2 className={SECTION_TITLE}>{copy.workTitle}</h2>
        <ul className="mt-8 grid gap-x-12 gap-y-9 md:grid-cols-2">
          {copy.work.map(({ title, body }) => (
            <li key={title}>
              <h3 className="detail-ink text-lg font-semibold">{title}</h3>
              <p className="detail-copy mt-2 max-w-[60ch] leading-relaxed">{body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href={localePath(locale, "/projects")} className={SECONDARY_ACTION}>
            {copy.allWork}
          </Link>
          <Link href={localePath(locale, "/about")} className={SECONDARY_ACTION}>
            {copy.aboutLink}
          </Link>
        </div>
      </section>

      <section className="mt-20">
        <h2 className={SECTION_TITLE}>{copy.faqTitle}</h2>
        <div className="detail-line mt-6 border-t">
          {copy.faq.map(({ question, answer }) => (
            <details key={question} className="detail-line group border-b">
              <summary className="detail-ink flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {question}
                <span
                  aria-hidden="true"
                  className="detail-accent text-2xl font-normal leading-none transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="detail-copy max-w-[68ch] pb-6 leading-relaxed">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section
        id="enquiry"
        className="detail-panel detail-surface mt-20 scroll-mt-20 rounded-3xl border p-6 sm:p-10"
      >
        <h2 className={SECTION_TITLE}>{copy.formTitle}</h2>
        <p className="detail-copy mt-3 max-w-[62ch] leading-relaxed">{copy.formLead}</p>
        <CallbackForm enquiry={{ topic: "dashboard", ...copy.form }} />
      </section>
    </OffFlightPage>
  );
}
