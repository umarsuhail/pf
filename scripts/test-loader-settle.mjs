// Checks when the opening mark lets go. Run with `npm run test:loader-settle`
// (Node 22.18+ reads the .ts directly, so this needs nothing installed).
import assert from "node:assert/strict";
import test from "node:test";

import {
  ASSEMBLE_MS,
  CALM_FRAMES,
  JANK_FRAME_MS,
  MAX_SETTLE_MS,
  MIN_FORMED_MS,
  assemblyProgress,
  createSettleTracker,
} from "../app/lib/loader-settle.ts";

const ALL_READY = { pageLoaded: true, fontsReady: true, holds: 0 };

// Feeds frames of `dt` ms until `ready` or `untilMs` after formed.
function run(tracker, { from = 0, dt = 16, untilMs = MAX_SETTLE_MS + 1000, at = () => ALL_READY }) {
  for (let now = from + dt; now <= from + untilMs; now += dt) {
    if (tracker.frame(now, dt, at(now))) return now;
  }
  return null;
}

test("the mark forms on its own clock, whole at ASSEMBLE_MS", () => {
  assert.equal(assemblyProgress(0), 0);
  assert.ok(assemblyProgress(ASSEMBLE_MS / 2) > 0 && assemblyProgress(ASSEMBLE_MS / 2) < 1);
  assert.equal(assemblyProgress(ASSEMBLE_MS), 1);
  assert.equal(assemblyProgress(ASSEMBLE_MS * 3), 1);
  assert.equal(assemblyProgress(-50), 0);
});

test("a page that is already settled still shows the whole mark for MIN_FORMED_MS", () => {
  const tracker = createSettleTracker(0);
  const readyAt = run(tracker, {});
  assert.ok(readyAt >= MIN_FORMED_MS, `let go at ${readyAt}`);
  assert.ok(readyAt < MIN_FORMED_MS + 100, `let go at ${readyAt}`);
});

test("it holds while the page is still loading", () => {
  const tracker = createSettleTracker(0);
  const loadsAt = 3000;
  const readyAt = run(tracker, {
    at: (now) => ({ ...ALL_READY, pageLoaded: now >= loadsAt }),
  });
  assert.ok(readyAt >= loadsAt + (CALM_FRAMES - 1) * 16, `let go at ${readyAt}`);
});

test("it holds while start-up work is still pending", () => {
  const tracker = createSettleTracker(0);
  const doneAt = 2200;
  const readyAt = run(tracker, {
    at: (now) => ({ ...ALL_READY, holds: now >= doneAt ? 0 : 2 }),
  });
  assert.ok(readyAt >= doneAt + (CALM_FRAMES - 1) * 16, `let go at ${readyAt}`);
});

test("a long frame restarts the calm count", () => {
  const tracker = createSettleTracker(0);
  let now = 0;
  for (; now < MIN_FORMED_MS + 200; now += 16) tracker.frame(now, 16, { ...ALL_READY, holds: 1 });
  // Work finishes, then the first frame after it is a long one (a paint, a compile).
  for (let i = 0; i < CALM_FRAMES - 1; i++) {
    now += 16;
    assert.equal(tracker.frame(now, 16, ALL_READY), false);
  }
  now += JANK_FRAME_MS + 20;
  assert.equal(tracker.frame(now, JANK_FRAME_MS + 20, ALL_READY), false);
  for (let i = 0; i < CALM_FRAMES - 1; i++) {
    now += 16;
    assert.equal(tracker.frame(now, 16, ALL_READY), false);
  }
  now += 16;
  assert.equal(tracker.frame(now, 16, ALL_READY), true);
});

test("a page that never settles still lets go at MAX_SETTLE_MS", () => {
  const tracker = createSettleTracker(500);
  const readyAt = run(tracker, {
    from: 500,
    at: () => ({ pageLoaded: false, fontsReady: true, holds: 1 }),
  });
  assert.ok(readyAt >= 500 + MAX_SETTLE_MS && readyAt < 500 + MAX_SETTLE_MS + 20, `let go at ${readyAt}`);
});

test("once it has let go it stays let go", () => {
  const tracker = createSettleTracker(0);
  const readyAt = run(tracker, {});
  assert.equal(tracker.frame(readyAt + 16, 200, { ...ALL_READY, holds: 3 }), true);
});
