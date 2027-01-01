import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import {
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Saira_Condensed,
  Saira_Stencil,
} from "next/font/google";
import { SerwistProvider } from "@serwist/turbopack/react";
import "../globals.css";
import PageLoader from "../components/PageLoader";
import ChromeBeforeMain from "../components/ChromeBeforeMain";
import ChromeAfterMain from "../components/ChromeAfterMain";
import { MISSION_THEME_INIT_SCRIPT } from "../lib/mission-theme";
import { LocaleProvider } from "../i18n/LocaleProvider";
import { isLocale, localeDirection, locales, type Locale } from "../i18n/config";
import { messages } from "../i18n/messages";
import { contactMethods } from "../data/sections";
import { jsonLdHtml, PERSON_ID, SITE_NAME, SITE_URL, WEBSITE_ID } from "../lib/seo";
import { notFound } from "next/navigation";
import { SpeedInsights } from "@vercel/speed-insights/next";

// The signature faces only ever set "Umar Suhail", so each is subset to
// printable ASCII and shipped as WOFF2 (~110 KB for all five, against ~955 KB
// of TTF). They are preloaded and `display: block`, so every byte here sat on
// the loader's critical path: the loader waits on `document.fonts.ready`.
const signLeckerli = localFont({
  src: "../../public/fonts/signs/LeckerliOne-Regular.latin.woff2",
  variable: "--font-sign-leckerli",
  display: "block",
  fallback: ["cursive"],
});
const signPacifico = localFont({
  src: "../../public/fonts/signs/Pacifico-Regular.latin.woff2",
  variable: "--font-sign-pacifico",
  display: "block",
  fallback: ["cursive"],
});
const signSendFlowers = localFont({
  src: "../../public/fonts/signs/SendFlowers-Regular.latin.woff2",
  variable: "--font-sign-sendflowers",
  display: "block",
  fallback: ["cursive"],
});
const signStyleScript = localFont({
  src: "../../public/fonts/signs/StyleScript-Regular.latin.woff2",
  variable: "--font-sign-stylescript",
  display: "block",
  fallback: ["cursive"],
});
const passion = localFont({
  src: "../../public/fonts/signs/PassionsConflict-Regular.latin.woff2",
  variable: "--font-sign-passion",
  display: "block",
  fallback: ["cursive"],
});
const signatureFontVars = [
  signLeckerli.variable,
  signPacifico.variable,
  signSendFlowers.variable,
  signStyleScript.variable,
  passion.variable,
].join(" ");

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
  display: "swap",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});
const sairaCondensed = Saira_Condensed({
  subsets: ["latin"],
  weight: ["600", "800"],
  variable: "--font-saira-condensed",
  display: "swap",
});
const sairaStencil = Saira_Stencil({
  subsets: ["latin"],
  weight: "400",
  // Next.js has no fallback font metrics for Saira Stencil.
  adjustFontFallback: false,
  variable: "--font-saira-stencil",
  display: "swap",
});

const baseMetadata: Metadata = {
  metadataBase: new URL("https://umar.website"),
  title: {
    default: messages.en.metadata.title,
    template: `%s | ${SITE_NAME}`,
  },
  description: messages.en.metadata.description,
  keywords: [
    "Dashboard Developer Abu Dhabi",
    "Dashboard Development UAE",
    "Admin Panel Developer",
    "Full Stack Dashboard Developer",
    "Umar Suhail",
    "Umar Suhail Abu Dhabi",
    "Frontend Engineer Abu Dhabi",
    "Next.js Developer UAE",
    "React Developer Abu Dhabi",
    "umar.website",
  ],
  authors: [{ name: "Umar Suhail", url: "https://umar.website" }],
  creator: "Umar Suhail",
  applicationName: SITE_NAME,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: SITE_NAME,
  },
  icons: {
    icon: [
      { url: "/pwa-icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/pwa-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  alternates: {
    canonical: "https://umar.website",
  },
  openGraph: {
    title: messages.en.metadata.title,
    description: messages.en.metadata.description,
    url: "https://umar.website",
    siteName: SITE_NAME,
    locale: "en_US",
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: messages.en.metadata.title,
    description: messages.en.metadata.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { title, description } = messages[locale].metadata;
  return {
    ...baseMetadata,
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    alternates: {
      canonical: `/${locale}`,
      languages: { en: "/en", de: "/de", ar: "/ar", "x-default": "/en" },
    },
    openGraph: {
      ...baseMetadata.openGraph,
      title,
      description,
      url: `https://umar.website/${locale}`,
      locale: locale === "de" ? "de_DE" : locale === "ar" ? "ar_AE" : "en_US",
    },
    twitter: { ...baseMetadata.twitter, title, description },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#020617",
  viewportFit: "cover",
};

// Structured data Google reads to tell this Umar Suhail apart from his
// namesakes (an AI Overview once merged him with a New York banker). Every
// fact here is one the site already states; `sameAs` ties the page to the
// profiles that are unmistakably his.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: `${SITE_URL}/`,
      // The name Google shows above the result instead of "umar.website".
      name: "Umar Suhail",
      alternateName: [SITE_NAME, "umar.website"],
      inLanguage: ["en", "de", "ar"],
      publisher: { "@id": PERSON_ID },
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Umar Suhail",
      givenName: "Umar",
      familyName: "Suhail",
      alternateName: ["Umer Suhail", "Omer Suhail", "Umar Sohail"],
      url: `${SITE_URL}/`,
      sameAs: contactMethods
        .filter(({ href }) => href.startsWith("https://"))
        .map(({ href }) => href),
      jobTitle: "Senior Frontend Engineer",
      description: messages.en.metadata.description,
      image: `${SITE_URL}/images/umar-suhail.jpg`,
      email: "mailto:umarsuhail112@gmail.com",
      telephone: "+971551912074",
      worksFor: {
        "@type": "Organization",
        name: "Emirates Face Recognition",
        address: { "@type": "PostalAddress", addressLocality: "Abu Dhabi", addressCountry: "AE" },
      },
      hasOccupation: {
        "@type": "Occupation",
        name: "Senior Frontend Engineer",
        occupationLocation: { "@type": "City", name: "Abu Dhabi" },
        skills: "React, Next.js, TypeScript, Redux Toolkit, Tailwind CSS, Design Systems, Dashboards",
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Abu Dhabi",
        addressRegion: "Abu Dhabi",
        addressCountry: "AE",
      },
      knowsAbout: [
        "Dashboard Development",
        "React",
        "Next.js",
        "TypeScript",
        "Node.js",
        "MongoDB",
        "Frontend Engineering",
        "UI/UX Design",
        "Web Development",
      ],
    },
  ],
};

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale: Locale = localeParam;

  return (
    <html
      lang={locale}
      dir={localeDirection(locale)}
      data-locale={locale}
      data-mission-theme="flight"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: MISSION_THEME_INIT_SCRIPT,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLdHtml(jsonLd)}
        />
      </head>
      <body
        className={`${plexSans.variable} ${plexMono.variable} ${sairaCondensed.variable} ${sairaStencil.variable} ${signatureFontVars} relative min-h-screen antialiased`}
      >
        <LocaleProvider locale={locale}>
          <SerwistProvider swUrl="/serwist/sw.js">
            <PageLoader />
            <ChromeBeforeMain />
            <main className="relative z-10">{children}</main>
            <ChromeAfterMain />
            <SpeedInsights />
          </SerwistProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
