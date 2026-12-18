"use client";

import { useSyncExternalStore } from "react";

// Where the opening panel (PageLoader) is, published so the rest of the app
// can keep its own start-up work out of the loader's way.
//
//   assembling  the US mark is forming out of particles. The loader's sky is
//               opaque, so nothing behind it can be seen, and every frame the
//               main thread spends on anything else is a frame the particles
//               drop.
//   formed      the mark is whole and holding (HOLD_FORMED_MS). It is nearly
//               still, so this is where deferred work is cheapest to absorb.
//   shattering  the mark bursts into the starfield and the sky fades out.
//   done        the loader is gone.
//
// Before PageLoader has said anything, the phase is read off the DOM: the
// loader is server-rendered, so if its markup is on the page the flight is
// still behind it. A route without the loader therefore reads as "done".
export type LoaderPhase = "assembling" | "formed" | "shattering" | "done";

const ORDER: Record<LoaderPhase, number> = {
  assembling: 0,
  formed: 1,
  shattering: 2,
  done: 3,
};

export const LOADER_PHASE_EVENT = "loader-phase";
export const LOADER_MARKER_ATTR = "data-page-loader";

let phase: LoaderPhase | null = null;

export function getLoaderPhase(): LoaderPhase {
  if (phase) return phase;
  if (typeof document === "undefined") return "assembling";
  return document.querySelector(`[${LOADER_MARKER_ATTR}]`) ? "assembling" : "done";
}

export function setLoaderPhase(next: LoaderPhase) {
  // Phases only move forward; a remount cannot replay the intro's timeline.
  if (phase && ORDER[next] <= ORDER[phase]) return;
  phase = next;
  window.dispatchEvent(new CustomEvent<LoaderPhase>(LOADER_PHASE_EVENT, { detail: next }));
}

export function loaderPhaseAtLeast(target: LoaderPhase) {
  return ORDER[getLoaderPhase()] >= ORDER[target];
}

function subscribe(onChange: () => void) {
  window.addEventListener(LOADER_PHASE_EVENT, onChange);
  return () => window.removeEventListener(LOADER_PHASE_EVENT, onChange);
}

/**
 * True once the loader has reached `target`. On the server and during
 * hydration it is false, so gated UI is never in the server HTML and never
 * mismatches.
 */
export function useLoaderPhaseAtLeast(target: LoaderPhase) {
  return useSyncExternalStore(
    subscribe,
    () => loaderPhaseAtLeast(target),
    () => false,
  );
}
