"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { localePath, type Locale } from "./config";
import { messages, type Messages } from "./messages";
import { getLocalizedCards, getLocalizedContactMethods } from "./sections";

type LocaleContextValue = {
  locale: Locale;
  messages: Messages;
  cards: ReturnType<typeof getLocalizedCards>;
  contactMethods: ReturnType<typeof getLocalizedContactMethods>;
  href: (pathname?: string) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      messages: messages[locale],
      cards: getLocalizedCards(locale),
      contactMethods: getLocalizedContactMethods(locale),
      href: (pathname = "/") => localePath(locale, pathname),
    }),
    [locale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale must be used inside LocaleProvider");
  return value;
}
