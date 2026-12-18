export const CSS_PERSPECTIVE_Z = 1100;

export const CAMERA_TRAVEL = { mobile: 23400, desktop: 25200 } as const;

export const CARD_READING_DEPTH = 80;

export const CARD_PASS_THROUGH_Z = CSS_PERSPECTIVE_Z * 0.82;

export const CARD_DEPART_NEAR_Z = 340;

export const PARKED_OPACITY = 0.01;
export const PARKED_OFFSET = "-300vh";

export const MAX_CARD_CAMERA_Z = CSS_PERSPECTIVE_Z * 0.4;

export function cameraTravelFor(isMobile: boolean) {
  return isMobile ? CAMERA_TRAVEL.mobile : CAMERA_TRAVEL.desktop;
}

export function cardDepthFor(slot: number, isMobile: boolean) {
  return CARD_READING_DEPTH - slot * cameraTravelFor(isMobile);
}

export function passThroughSpanFor(isMobile: boolean) {
  return MAX_CARD_CAMERA_Z / cameraTravelFor(isMobile);
}

// Fitting a card on a compact screen.
//
// On a phone the cards keep a little of their desktop sway left or right
// (`card.x` scaled down), but at the reading slot a card sits
// `CARD_READING_DEPTH` in front of the perspective plane, so it is drawn
// larger than its CSS width — and its bezel, a few px further forward,
// larger still. On a portrait phone an 82vw card magnified that way has
// almost no room left either side, so the sway alone pushed Skills and
// Experience off the left edge and Projects off the right while the
// flight was held there to read.
//
// The card's `animate.width` in `MultiverseFlight.tsx` comes from
// `compactCardWidthCss`, so the width it is drawn at and the width fitted
// here are the same numbers.

export const CARD_SCREEN_MARGIN = 12;

const COMPACT_CARD_WIDTH = {
  stacked: { share: 0.82, max: 400 },
  landscape: { share: 0.66, max: 500 },
} as const;

export function compactCardWidth(viewportWidth: number, stacked: boolean) {
  const { share, max } = stacked
    ? COMPACT_CARD_WIDTH.stacked
    : COMPACT_CARD_WIDTH.landscape;
  return Math.min(viewportWidth * share, max);
}

/** The same width as CSS, for the card's `animate.width`. */
export function compactCardWidthCss(stacked: boolean) {
  const { share, max } = stacked
    ? COMPACT_CARD_WIDTH.stacked
    : COMPACT_CARD_WIDTH.landscape;
  return `min(${Math.round(share * 100)}vw, ${max}px)`;
}

export function compactOffsetScale(viewportWidth: number) {
  return (
    Math.round(
      Math.min(0.45, Math.max(0.16, (viewportWidth / 900) * 0.45)) * 200,
    ) / 200
  );
}

/** How much larger than its CSS size a layer `extraDepth` in front of a reading card is drawn. */
export function readingMagnification(extraDepth = 0) {
  return CSS_PERSPECTIVE_Z / (CSS_PERSPECTIVE_Z - CARD_READING_DEPTH - extraDepth);
}

/**
 * The sideways offset a card can keep at its reading slot and still be
 * drawn fully on screen, `margin` px clear of each edge. An offset that
 * already fits is returned unchanged; one that does not is cut down on its
 * own side, and a card with no room to spare is centred.
 */
export function fitCardOffset(
  offset: number,
  cardWidth: number,
  viewportWidth: number,
  extraDepth = 0,
  margin = CARD_SCREEN_MARGIN,
) {
  const magnification = readingMagnification(extraDepth);
  const room = Math.max(
    0,
    (viewportWidth / magnification - cardWidth) / 2 - margin / magnification,
  );
  // `+ 0` turns the -0 a centred left-side card would get into 0.
  return Math.max(-room, Math.min(room, offset)) + 0;
}
