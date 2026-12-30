// When the opening mark lets go.
//
// The mark assembles on its own clock (ASSEMBLE_MS), so it is always seen
// whole, however slow the network is. Then it holds, whole and sparkling,
// until the page behind it has settled:
//
//   - the window `load` event has fired (every asset in the HTML is in),
//   - the fonts are ready,
//   - nothing that starts behind the mark still has a hold on it
//     (`holdLoader` in loader-phase.ts: the starfield compiling its shaders,
//     the cockpit's chunks arriving), and
//   - the main thread has then run CALM_FRAMES frames in a row with no long
//     one, so the first paint of the flight, the first frames of the WebGL
//     field and whatever mounted last have all been absorbed.
//
// Only then does the mark shatter, so the shatter and the first seconds of
// Home get the main thread to themselves. MIN_FORMED_MS keeps a fast, cached
// visit from cutting the whole mark short; MAX_SETTLE_MS keeps a page that
// never goes quiet (a stalled asset, a slow phone) from holding forever.

export const ASSEMBLE_MS = 1700;
export const MIN_FORMED_MS = 700;
export const CALM_FRAMES = 12;
// A frame this long is a dropped frame on any screen, 30Hz included.
export const JANK_FRAME_MS = 50;
export const MAX_SETTLE_MS = 6000;
// If us2.png never decodes, the clock starts anyway.
export const LOGO_WAIT_MS = 2500;

export type SettleInput = {
  pageLoaded: boolean;
  fontsReady: boolean;
  holds: number;
};

export function assemblyProgress(elapsedMs: number) {
  return Math.min(1, Math.max(0, elapsedMs / ASSEMBLE_MS));
}

export function createSettleTracker(formedAt: number) {
  let calm = 0;
  let settled = false;

  return {
    /** Feed one animation frame; true once the mark may let go. */
    frame(now: number, dt: number, input: SettleInput) {
      if (settled) return true;
      if (now - formedAt >= MAX_SETTLE_MS) {
        settled = true;
        return true;
      }
      const quiet = input.pageLoaded && input.fontsReady && input.holds === 0;
      calm = quiet && dt < JANK_FRAME_MS ? calm + 1 : 0;
      settled = calm >= CALM_FRAMES && now - formedAt >= MIN_FORMED_MS;
      return settled;
    },
  };
}
