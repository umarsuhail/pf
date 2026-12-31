"use client";

import { useSyncExternalStore } from "react";

// One permission for sound, asked once.
//
// The site used to make noise on its own: a tick every few centimetres of
// scroll, a whoosh on a fast fling, a click on every detent of the dial —
// none of it asked for, and the tray's mute button only silenced the music,
// not the rest. Starting the tour is now the one moment the visitor is asked
// about sound (AutopilotPrompt), and the answer covers everything: the
// narration, the soundtrack and the interface sounds. Until then the site is
// silent. The tray's speaker button is the same switch, for someone who
// wants the sounds without the tour.
//
// Kept for the browser session, not longer: a yes given tonight is not a yes
// for whoever opens the laptop next week.

const ALLOWED_KEY = "pf_sound";
const EVENT = "flight-sound-change";

let allowed: boolean | null = null;
let muted = false;

function readAllowed() {
  if (allowed !== null) return allowed;
  if (typeof window === "undefined") return false;
  try {
    allowed = sessionStorage.getItem(ALLOWED_KEY) === "1";
  } catch {
    allowed = false;
  }
  return allowed;
}

function emit() {
  window.dispatchEvent(new CustomEvent(EVENT));
}

/** The visitor said yes to sound. Called inside the gesture that said it. */
export function allowSound() {
  allowed = true;
  muted = false;
  try {
    sessionStorage.setItem(ALLOWED_KEY, "1");
  } catch {
    /* storage blocked: the yes still holds until the page closes */
  }
  emit();
}

export function isSoundAllowed() {
  return readAllowed();
}

export function setSoundMuted(next: boolean) {
  muted = next;
  emit();
}

/** Whether anything at all may make a noise right now. */
export function isSoundOn() {
  return readAllowed() && !muted;
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

export function useSoundOn() {
  return useSyncExternalStore(subscribe, isSoundOn, () => false);
}
