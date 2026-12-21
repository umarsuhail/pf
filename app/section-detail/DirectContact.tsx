import type { Locale } from "../i18n/config";
import { messages } from "../i18n/messages";
import { getLocalizedContactMethods } from "../i18n/sections";

export function DirectContact({ locale }: { locale: Locale }) {
  const methods = getLocalizedContactMethods(locale).filter(
    ({ href }) => href.startsWith("mailto:") || href.startsWith("tel:+971"),
  );

  return (
    <ul
      aria-label={messages[locale].sections.contact}
      className="mt-4 flex flex-wrap gap-x-5 text-sm font-semibold"
    >
      {methods.map(({ label, value, href }) => (
        <li key={href}>
          <a
            href={href}
            className="detail-accent inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <span className="sr-only">{label}: </span>
            <bdi dir="ltr">{value}</bdi>
          </a>
        </li>
      ))}
    </ul>
  );
}
