"use client";

import { usePathname } from "next/navigation";
import { localeNames, locales, localePath, stripLocale, type Locale } from "../i18n/config";
import { useLocale } from "../i18n/LocaleProvider";

export default function LanguageSwitcher() {
  const pathname = usePathname();
  const { locale, messages } = useLocale();

  const changeLocale = (nextLocale: Locale) => {
    if (nextLocale === locale) return;
    document.cookie = `NEXT_LOCALE=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    const destination = localePath(nextLocale, stripLocale(pathname));
    window.location.assign(`${destination}${window.location.search}${window.location.hash}`);
  };

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-[55] sm:bottom-6 sm:left-6">
      <label className="sr-only" htmlFor="portfolio-language">
        {messages.navigation.switchLanguage}
      </label>
      <select
        id="portfolio-language"
        value={locale}
        onChange={(event) => changeLocale(event.target.value as Locale)}
        aria-label={messages.navigation.switchLanguage}
        className="mission-language-select min-h-11 cursor-pointer rounded-full border border-white/15 bg-slate-950/85 px-4 text-xs font-semibold text-sky-100 shadow-[0_12px_32px_rgba(2,8,23,0.5)] outline-none backdrop-blur-md transition-colors hover:border-sky-300/45 focus-visible:border-sky-300/70"
      >
        {locales.map((item) => (
          <option key={item} value={item}>
            {localeNames[item]}
          </option>
        ))}
      </select>
    </div>
  );
}
