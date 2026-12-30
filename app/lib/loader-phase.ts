"use client";

import { useEffect, useSyncExternalStore } from "react";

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

// Start-up work that begins in the formed hold can keep the mark up until it
// is done, so it lands behind the whole mark rather than on Home's first
// seconds (see loader-settle.ts). Take a hold when the work starts and call
// the returned release when it has finished and drawn; releasing twice is
// harmless. Once the mark is shattering, a hold is a no-op.
const holds = new Set<symbol>();

export function holdLoader(): () => void {
  if (typeof window === "undefined" || loaderPhaseAtLeast("shattering")) {
    return () => {};
  }
  const token = Symbol("loader-hold");
  holds.add(token);
  return () => {
    holds.delete(token);
  };
}

export function loaderHoldCount() {
  return holds.size;
}

/** Calls `fn` after `frames` animation frames, so a release follows a paint. */
export function afterFrames(frames: number, fn: () => void) {
  let left = frames;
  let raf = 0;
  const step = () => {
    if (--left <= 0) fn();
    else raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

/**
 * Holds the mark while `active` and until `load` (a module-level function,
 * so it is stable) has resolved and a couple of frames have been drawn
 * after it: for lazy chunks that mount in the formed hold.
 */
export function useHoldLoaderFor(active: boolean, load: () => Promise<unknown>) {
  useEffect(() => {
    if (!active) return;
    const release = holdLoader();
    let cancelled = false;
    let stopFrames = () => {};
    load()
      .catch(() => undefined)
      .then(() => {
        if (!cancelled) stopFrames = afterFrames(2, release);
      });
    return () => {
      cancelled = true;
      stopFrames();
      release();
    };
  }, [active, load]);
}
