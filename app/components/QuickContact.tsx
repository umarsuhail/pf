"use client";

import { useEffect, useId, useRef, useState } from "react";
import { contactMethods } from "../data/sections";
import { PROJECT_WHATSAPP_URL } from "../i18n/pages";
import { useLocale } from "../i18n/LocaleProvider";

// The way to reach Umar from anywhere on the site, in one tap.
//
// Someone who arrives from a search for his name is usually deciding whether
// to call him, and until this existed the only buttons for that were on the
// Contact panel at the far end of the flight. It is cockpit chrome, like the
// language switcher and the dial — not a panel and not a stop — so it sits
// outside the story and never changes the route.
//
// Every number and address comes from `contactMethods` and the WhatsApp link
// already published on /dashboards. Add nothing here that is not there.

const RESUME_PDF_URL = "/umar-suhail-resume-2026.pdf";

const phone = contactMethods.find((m) => m.href.startsWith("tel:") && "featured" in m);
const email = contactMethods.find((m) => m.href.startsWith("mailto:"));
const linkedin = contactMethods.find((m) => m.label === "LinkedIn");
const whatsappNumber = PROJECT_WHATSAPP_URL.split("/").pop() ?? "";
// Shown as the site already writes that number, rather than as raw digits.
const whatsappDisplay =
  contactMethods.find((m) => m.href === `tel:+${whatsappNumber}`)?.value ?? `+${whatsappNumber}`;

type Action = {
  key: string;
  label: string;
  detail: string;
  href: string;
  icon: React.ReactNode;
  external?: boolean;
  download?: boolean;
};

const ICON = "h-4 w-4 shrink-0";

function Icon({ d }: { d: string }) {
  return (
    <svg
      className={ICON}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

const PHONE_PATH =
  "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z";
const CHAT_PATH =
  "M7.9 20A9 9 0 1 0 4 16.1L2 22z";
const MAIL_PATH =
  "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm18 2-10 7L2 6";
const LINKEDIN_PATH =
  "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z";
const FILE_PATH =
  "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M12 18v-6M9 15l3 3 3-3";

export default function QuickContact() {
  const { messages } = useLocale();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const actions: Action[] = [
    phone && {
      key: "call",
      label: messages.common.call,
      detail: phone.value,
      href: phone.href,
      icon: <Icon d={PHONE_PATH} />,
    },
    {
      key: "whatsapp",
      label: messages.flight.whatsapp,
      detail: whatsappDisplay,
      href: PROJECT_WHATSAPP_URL,
      icon: <Icon d={CHAT_PATH} />,
      external: true,
    },
    email && {
      key: "email",
      label: messages.common.email,
      detail: email.value,
      href: email.href,
      icon: <Icon d={MAIL_PATH} />,
    },
    linkedin && {
      key: "linkedin",
      label: "LinkedIn",
      detail: linkedin.value,
      href: linkedin.href,
      icon: <Icon d={LINKEDIN_PATH} />,
      external: true,
    },
    {
      key: "resume",
      label: messages.flight.resume,
      detail: "PDF",
      href: RESUME_PDF_URL,
      icon: <Icon d={FILE_PATH} />,
      download: true,
    },
  ].filter(Boolean) as Action[];

  return (
    <div
      ref={rootRef}
      className="fixed right-[max(0.75rem,env(safe-area-inset-right))] top-[max(0.5rem,env(safe-area-inset-top))] z-[56] sm:right-6 sm:top-4"
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={messages.flight.quickContact}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-sky-300/40 bg-sky-300 px-4 text-xs font-semibold text-slate-950 shadow-[0_12px_32px_rgba(2,8,23,0.5)] transition-colors hover:bg-sky-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200"
      >
        <Icon d={PHONE_PATH} />
        {messages.flight.contactMe}
      </button>

      {open && (
        <ul
          id={menuId}
          className="absolute right-0 mt-2 w-[min(18rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-white/15 bg-slate-950/95 p-1.5 text-sky-50 shadow-[0_24px_60px_rgba(2,8,23,0.7)] backdrop-blur-md"
        >
          {actions.map((action) => (
            <li key={action.key}>
              <a
                href={action.href}
                {...(action.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                {...(action.download ? { download: true } : {})}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none"
              >
                <span className="text-sky-300">{action.icon}</span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-sm font-semibold">{action.label}</span>
                  <span className="truncate text-xs text-sky-100/60" dir="ltr">
                    {action.detail}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
