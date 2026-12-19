// Checks that the Skills panel's planet (public/space/earth2.png) is a whole
// round disc that sits inside its own canvas. The scene spins the whole
// frame, so any straight edge in the file — a cut through the planet or the
// canvas edge running through it — turns into view as a hard-edged shape.
// Run with `npm run test:earth-art`; it needs nothing installed.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { inflateSync } from "node:zlib";

// Decodes an 8-bit, non-interlaced RGBA PNG, which is what the file is.
function readRgbaPng(path) {
  const data = readFileSync(path);
  let offset = 8;
  let width = 0;
  let height = 0;
  const idat = [];
  while (offset < data.length) {
    const length = data.readUInt32BE(offset);
    const type = data.toString("ascii", offset + 4, offset + 8);
    const body = data.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      assert.equal(body[8], 8, "8-bit");
      assert.equal(body[9], 6, "RGBA");
      assert.equal(body[12], 0, "not interlaced");
    } else if (type === "IDAT") {
      idat.push(body);
    }
    offset += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * 4;
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const value = raw[y * (stride + 1) + 1 + x];
      const left = x >= 4 ? pixels[y * stride + x - 4] : 0;
      const up = y > 0 ? pixels[(y - 1) * stride + x] : 0;
      const upLeft = x >= 4 && y > 0 ? pixels[(y - 1) * stride + x - 4] : 0;
      let predictor = 0;
      if (filter === 1) predictor = left;
      else if (filter === 2) predictor = up;
      else if (filter === 3) predictor = (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - upLeft;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - upLeft);
        predictor = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
      }
      pixels[y * stride + x] = (value + predictor) & 0xff;
    }
  }
  return { width, height, alpha: (x, y) => pixels[y * stride + x * 4 + 3] };
}

const art = readRgbaPng(new URL("../public/space/earth2.png", import.meta.url));

// The planet's disc, measured from its sunlit limb. The canvas is padded
// evenly round the original 800px frame, so its middle — the point the
// scene spins about — has not moved relative to the planet.
const PLANET = { cx: 534.3, cy: 552.9, r: 398.7 };

test("the canvas is a square padded evenly round the original frame", () => {
  assert.equal(art.width, 960);
  assert.equal(art.height, 960);
});

test("the planet's disc lies wholly inside the canvas", () => {
  assert.ok(PLANET.cx - PLANET.r >= 2 && PLANET.cy - PLANET.r >= 2);
  assert.ok(PLANET.cx + PLANET.r <= art.width - 2);
  assert.ok(PLANET.cy + PLANET.r <= art.height - 2);
});

test("the planet is solid all the way round, night side included", () => {
  const failures = [];
  for (let degree = 0; degree < 360; degree += 2) {
    const angle = (degree * Math.PI) / 180;
    for (const depth of [8, 60, 200]) {
      const x = Math.round(PLANET.cx + (PLANET.r - depth) * Math.cos(angle));
      const y = Math.round(PLANET.cy + (PLANET.r - depth) * Math.sin(angle));
      if (art.alpha(x, y) < 250) failures.push(`${degree}° at ${depth}px in`);
    }
  }
  assert.deepEqual(failures, []);
});

test("outside the planet the canvas is clear", () => {
  const failures = [];
  for (let degree = 0; degree < 360; degree += 2) {
    const angle = (degree * Math.PI) / 180;
    // 10px out: the sunlit limb is the artwork's own, and it bulges a few
    // px past a perfect circle in the lower left.
    const x = Math.round(PLANET.cx + (PLANET.r + 10) * Math.cos(angle));
    const y = Math.round(PLANET.cy + (PLANET.r + 10) * Math.sin(angle));
    if (art.alpha(x, y) > 5) failures.push(`${degree}°`);
  }
  assert.deepEqual(failures, []);
  for (const [x, y] of [[0, 0], [959, 0], [0, 959], [959, 959]]) {
    assert.equal(art.alpha(x, y), 0, `corner ${x},${y}`);
  }
});

// The page serves the WebP copy, not the PNG. A WebP with alpha starts with
// a VP8X chunk whose header holds the canvas size and an alpha flag, which
// is enough to tell a re-encode of this file from one of the old 800px cut.
function readWebpCanvas(path) {
  const data = readFileSync(path);
  assert.equal(data.toString("ascii", 0, 4), "RIFF");
  assert.equal(data.toString("ascii", 8, 12), "WEBP");
  assert.equal(data.toString("ascii", 12, 16), "VP8X", "extended WebP");
  const flags = data[20];
  const width = 1 + data.readUIntLE(24, 3);
  const height = 1 + data.readUIntLE(27, 3);
  return { width, height, alpha: (flags & 0x10) !== 0 };
}

test("the served WebP is the same padded canvas, with alpha", () => {
  const webp = readWebpCanvas(new URL("../public/space/earth2.webp", import.meta.url));
  assert.deepEqual(webp, { width: 960, height: 960, alpha: true });
});
