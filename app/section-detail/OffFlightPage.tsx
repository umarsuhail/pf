import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftIcon } from "../components/icons/arrow-left";
import { localePath, type Locale } from "../i18n/config";
import { messages } from "../i18n/messages";

// Frame for the pages that are not panels of the flight (/dashboards, /about):
// the same atmosphere, width and way back as a section's detail page.
export function OffFlightPage({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <>
      <div
        aria-hidden="true"
        className="detail-atmosphere pointer-events-none fixed inset-0 z-0"
      />
      <div className="detail-page relative z-10 mx-auto w-full max-w-[80rem] px-4 pb-28 pt-24 sm:px-8 sm:pt-28 lg:px-12">
        <Link
          href={localePath(locale)}
          className="detail-back-link inline-flex items-center gap-2 text-sm font-semibold transition-colors"
        >
          <ArrowLeftIcon size={14} aria-hidden="true" className="rtl:-scale-x-100" />
          {messages[locale].navigation.backToFlight}
        </Link>
        {children}
      </div>
    </>
  );
}

export const PRIMARY_ACTION =
  "detail-action-primary inline-flex min-h-11 items-center rounded-full px-6 py-3 text-sm font-semibold hover:-translate-y-0.5";
export const SECONDARY_ACTION =
  "detail-action-secondary inline-flex min-h-11 items-center rounded-full px-6 py-3 text-sm font-semibold hover:-translate-y-0.5";
export const PAGE_TITLE =
  "detail-ink text-balance text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl";
export const SECTION_TITLE =
  "detail-ink text-balance text-2xl font-semibold leading-tight sm:text-3xl";
