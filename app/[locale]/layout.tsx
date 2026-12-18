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
import { jsonLdHtml, PERSON_ID, SITE_NAME } from "../lib/seo";
import { notFound } from "next/navigation";
import { SpeedInsights } from "@vercel/speed-insights/next";

const marvel = localFont({
  src: [
    { path: "../../public/fonts/Marvel-Regular.ttf", weight: "400", style: "normal" },
    { path: "../../public/fonts/Marvel-Italic.ttf", weight: "400", style: "italic" },
    { path: "../../public/fonts/Marvel-Bold.ttf", weight: "700", style: "normal" },
    { path: "../../public/fonts/Marvel-BoldItalic.ttf", weight: "700", style: "italic" },
  ],
  variable: "--font-marvel",
  display: "swap",
  fallback: ["Segoe UI", "Arial", "sans-serif"],
});

const signLeckerli = localFont({
  src: "../../public/fonts/signs/LeckerliOne-Regular.ttf",
  variable: "--font-sign-leckerli",
  display: "block",
  fallback: ["cursive"],
});
const signPacifico = localFont({
  src: "../../public/fonts/signs/Pacifico-Regular.ttf",
  variable: "--font-sign-pacifico",
  display: "block",
  fallback: ["cursive"],
});
const signSendFlowers = localFont({
  src: "../../public/fonts/signs/SendFlowers-Regular.ttf",
  variable: "--font-sign-sendflowers",
  display: "block",
  fallback: ["cursive"],
});
const signStyleScript = localFont({
  src: "../../public/fonts/signs/StyleScript-Regular.ttf",
  variable: "--font-sign-stylescript",
  display: "block",
  fallback: ["cursive"],
});
const passion = localFont({
  src: "../../public/fonts/signs/PassionsConflict-Regular.ttf",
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
    "Senior Frontend Engineer UAE",
    "Lead Frontend Engineer Abu Dhabi",
    "TypeScript Developer UAE",
    "Hire React Developer Abu Dhabi",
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

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Umar Suhail",
  url: "https://umar.website",
  sameAs: contactMethods
    .filter(({ href }) => href.startsWith("https://"))
    .map(({ href }) => href),
  jobTitle: "Lead Frontend Engineer",
  description: messages.en.metadata.description,
  image: "https://umar.website/images/me-s.jpg",
  email: "mailto:umarsuhail112@gmail.com",
  telephone: "+971551912074",
  worksFor: { "@type": "Organization", name: "Emirates Face Recognition" },
  homeLocation: { "@type": "Place", name: "Thrissur, Kerala, India" },
  hasOccupation: {
    "@type": "Occupation",
    name: "Lead Frontend Engineer",
    occupationLocation: { "@type": "City", name: "Abu Dhabi" },
    skills: "React, Next.js, TypeScript, Redux Toolkit, Tailwind CSS, Design Systems, Dashboards",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Abu Dhabi",
    addressCountry: "UAE",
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
    "Redux",
    "Tailwind CSS",
    "Real-time Monitoring Dashboards",
    "Multi-tenant SaaS",
    "Biometric and KYC Workflows",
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
        className={`${marvel.variable} ${plexSans.variable} ${plexMono.variable} ${sairaCondensed.variable} ${sairaStencil.variable} ${signatureFontVars} relative min-h-screen antialiased`}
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
