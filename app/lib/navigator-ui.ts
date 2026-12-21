"use client";

import { useSyncExternalStore } from "react";

// Which instrument the traveller navigates with.
//
// Two presentations of one machine: both read the same progress, both write
// the same `navigate-flight-progress` event, and the flight below them does
// not know or care which is on screen. The bezel is the original — a watch
// crown you turn. The drum is the running order, five panels stacked on a
// cylinder, which names where you are going rather than drawing it.
//
// There was a third for a while: a lemniscate you dragged a handle along,
// the whole route legible at once. It is gone. Two instruments is already
// one more than the flight needs, and a figure-8 that crosses itself needed
// a tie-break on every drag near the middle to stay on the lobe it was on —
// a lot of machinery for a second way to say the same thing.
//
// There is deliberately no "hidden". The collapse button used to remove the
// navigator entirely, which left the flight with no visible way to move
// through it; swapping between the two is a better use of the same press.

export type NavigatorUi = "dial" | "cylinder";

const COOKIE = "pf_navigator_ui";
const YEAR_SECONDS = 60 * 60 * 24 * 365;
const CHANGE_EVENT = "flight-navigator-ui";

export const NAVIGATOR_UI_IDS: NavigatorUi[] = ["dial", "cylinder"];

function isNavigatorUi(value: unknown): value is NavigatorUi {
  return NAVIGATOR_UI_IDS.includes(value as NavigatorUi);
}

function readCookie(name: string) {
  if (typeof document === "undefined") return null;
  try {
    const match = document.cookie.match(
      new RegExp(`(?:^|;\\s*)${name}=([^;]*)`),
    );
    return match ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
}

function writeCookie(name: string, value: string) {
  try {
    document.cookie = `${name}=${value}; path=/; max-age=${YEAR_SECONDS}; SameSite=Lax`;
  } catch {
    /* blocked by policy — the choice still holds for this visit */
  }
}

// A visitor who last left this set to the deleted lemniscate falls back to
// the bezel, because `isNavigatorUi` no longer recognises the stored value.
export function getNavigatorUi(): NavigatorUi {
  const stored = readCookie(COOKIE);
  return isNavigatorUi(stored) ? stored : "dial";
}

export function setNavigatorUi(ui: NavigatorUi) {
  writeCookie(COOKIE, ui);
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

/** One press swaps them: bezel to drum, drum back to bezel. */
export function toggleNavigatorUi() {
  const current = NAVIGATOR_UI_IDS.indexOf(getNavigatorUi());
  const next = NAVIGATOR_UI_IDS[(current + 1) % NAVIGATOR_UI_IDS.length];
  setNavigatorUi(next);
  return next;
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

// The server always answers "dial", which is the default, so the first paint
// is never wrong in a way that matters — at worst the bezel appears for a
// frame before the drum replaces it.
export function useNavigatorUi(): NavigatorUi {
  return useSyncExternalStore(subscribe, getNavigatorUi, () => "dial");
}
