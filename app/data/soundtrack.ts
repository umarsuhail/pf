// The soundtrack, and the contract the autopilot keeps with it.
//
// One track, one journey. The tour is flown to this file: the song is the
// clock (lib/soundtrack-clock.ts) and data/flightBeats.ts says where in it
// each panel lands, so the closing US mark forms with LOGO_LEAD_SECONDS of
// music still to run and the journey ends on both at once.
//
// There used to be a second track and a shuffle bag between them. Two songs
// meant two beat maps to keep measured, a preloader and a bag that only ever
// mattered on a loop the tour has already finished by. One song the tour is
// actually cut to is the useful version.
//
// CockpitTray checks the file's real duration against SOUNDTRACK_SECONDS on
// load and warns if they disagree, because nothing else would tell you — the
// tour would simply drift.

export const SOUNDTRACK_SRC = "/music/tomoon.webm";

/** Measured, not guessed: the file is 80.008s. */
export const SOUNDTRACK_SECONDS = 80.008;

/**
 * How much track is left when the tour's clock stops.
 *
 * Not when the mark *appears* — it is armed at progress 0.955 and is on
 * screen for the whole of the final hold. This is the margin after the last
 * beat, so the track is still playing when the flight has finished moving.
 */
export const LOGO_LEAD_SECONDS = 1.1;

/**
 * What one autopilot tour should last, from the moment the soundtrack starts
 * — which is the narration handover, not the press of play. A first-time
 * visitor hears the narration first and the music begins after it, so the
 * narration's length never enters this.
 */
export const AUTOPILOT_TARGET_SECONDS = SOUNDTRACK_SECONDS - LOGO_LEAD_SECONDS;

/** Tolerance before the mismatch warning fires. */
export const SOUNDTRACK_LENGTH_TOLERANCE = 0.25;
