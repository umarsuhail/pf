import MultiverseFlight from "../components/MultiverseFlight";
import { isLocale } from "../i18n/config";
import { messages } from "../i18n/messages";
import { jsonLdHtml, PERSON_ID, SITE_URL, WEBSITE_ID } from "../lib/seo";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const copy = messages[isLocale(locale) ? locale : "en"];

  // The home page is a profile of one person, which is what lets Google show
  // it as his page rather than as a site that merely mentions the name.
  const profilePage = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${SITE_URL}/${locale}#profile`,
    url: `${SITE_URL}/${locale}`,
    name: copy.metadata.title,
    description: copy.metadata.description,
    inLanguage: locale,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: { "@id": PERSON_ID },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(profilePage)} />
      {/* The flight draws its headline ("I build …"), so the page's one real
          heading — the name and role a search engine files it under — is
          spoken but not drawn. */}
      <h1 className="sr-only">
        Umar Suhail, {copy.flight.meta[0]}, {copy.flight.meta[2]}
      </h1>
      <MultiverseFlight />
    </>
  );
}
