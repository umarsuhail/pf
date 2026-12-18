// Checks that a flight card held at its reading slot lands fully on a phone
// screen. Run with `npm run test:card-fit` (Node 22.18+ reads the .ts
// directly, so this needs nothing installed).
import assert from "node:assert/strict";
import test from "node:test";

import {
  CARD_SCREEN_MARGIN,
  compactCardWidth,
  compactCardWidthCss,
  compactOffsetScale,
  fitCardOffset,
  readingMagnification,
} from "../app/lib/camera.ts";

// `x` of each card in app/data/sections.ts. Contact is already centred on
// compact screens, so it is left out.
const CARD_OFFSETS = { home: -80, skills: -250, projects: 260, experience: -290 };
const MOBILE_BEZEL_DEPTH = 7;

const PHONES = [360, 375, 390, 412, 430];

function projectedEdges(viewportWidth, stacked, x) {
  const width = compactCardWidth(viewportWidth, stacked);
  const offset = fitCardOffset(
    x * compactOffsetScale(viewportWidth),
    width,
    viewportWidth,
    MOBILE_BEZEL_DEPTH,
  );
  const magnification = readingMagnification(MOBILE_BEZEL_DEPTH);
  const centre = viewportWidth / 2 + offset * magnification;
  const half = (width * magnification) / 2;
  return { left: centre - half, right: centre + half };
}

for (const viewportWidth of PHONES) {
  for (const [id, x] of Object.entries(CARD_OFFSETS)) {
    test(`${id} card fits a ${viewportWidth}px portrait phone`, () => {
      const { left, right } = projectedEdges(viewportWidth, true, x);
      assert.ok(left >= CARD_SCREEN_MARGIN - 0.01, `left edge at ${left.toFixed(1)}px`);
      assert.ok(
        right <= viewportWidth - CARD_SCREEN_MARGIN + 0.01,
        `right edge at ${right.toFixed(1)}px of ${viewportWidth}`,
      );
    });
  }
}

test("an offset that already fits is left alone", () => {
  // A landscape phone has room for Home's small sway.
  const width = compactCardWidth(800, false);
  const offset = -80 * compactOffsetScale(800);
  assert.equal(fitCardOffset(offset, width, 800, MOBILE_BEZEL_DEPTH), offset);
});

test("an offset keeps its side when it is cut down", () => {
  const width = compactCardWidth(768, true);
  assert.ok(fitCardOffset(-500, width, 768, MOBILE_BEZEL_DEPTH) < 0);
  assert.ok(fitCardOffset(500, width, 768, MOBILE_BEZEL_DEPTH) > 0);
});

test("a card wider than the screen is centred", () => {
  assert.equal(fitCardOffset(-100, 500, 300, MOBILE_BEZEL_DEPTH), 0);
  assert.equal(fitCardOffset(100, 500, 300, MOBILE_BEZEL_DEPTH), 0);
});

test("compact widths match the card's CSS", () => {
  assert.equal(compactCardWidth(412, true), Math.min(412 * 0.82, 400));
  assert.equal(compactCardWidth(800, false), 500);
  assert.equal(compactCardWidthCss(true), "min(82vw, 400px)");
  assert.equal(compactCardWidthCss(false), "min(66vw, 500px)");
});

test("the offset scale is unchanged", () => {
  assert.equal(compactOffsetScale(412), 0.205);
  assert.equal(compactOffsetScale(1000), 0.45);
  assert.equal(compactOffsetScale(200), 0.16);
});
