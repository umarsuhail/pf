import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bake, bounds, decodeDots, encodeDots, fit, orient, poseMatrix, restPose, sampleCloud, sampleSurface, slug, type Part } from '../lib/dots.ts'

const seeded = () => {
  let s = 7
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/** Unit cube, 12 triangles, no normals of its own. `inward` flips the winding. */
const cube = (inward = false): Part => {
  const tris: number[][][] = []
  for (let axis = 0; axis < 3; axis++)
    for (const side of [-1, 1]) {
      const at = (u: number, v: number) => {
        const p = [0, 0, 0]
        p[axis] = side; p[(axis + 1) % 3] = u; p[(axis + 2) % 3] = v
        return p
      }
      const quad = [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)]
      if ((side < 0) !== inward) quad.reverse()
      tris.push([quad[0], quad[1], quad[2]], [quad[0], quad[2], quad[3]])
    }
  return { triangles: 12, corner: (t, k, out) => out.set([...tris[t][k], 0, 0, 0]) }
}
const outward = (p: Float32Array) => {
  for (let o = 0; o < p.length; o += 7) if (p[o] * p[o + 3] + p[o + 1] * p[o + 4] + p[o + 2] * p[o + 5] <= 0) return false
  return true
}

test('dots lie on the surface and face outwards', () => {
  const p = sampleSurface([cube()], 2000, seeded())
  for (let o = 0; o < p.length; o += 7) assert.ok(Math.abs(Math.max(...[0, 1, 2].map((k) => Math.abs(p[o + k]))) - 1) < 1e-5)
  assert.ok(outward(p))
})

test('bigger triangles get more dots', () => {
  const tri = (s: number, z: number): Part => ({ triangles: 1, corner: (_, k, out) => out.set([k === 1 ? s : 0, k === 2 ? s : 0, z, 0, 0, 1]) })
  const p = sampleSurface([tri(1, 0), tri(3, 5)], 5000, seeded())
  let big = 0
  for (let o = 2; o < p.length; o += 7) if (p[o] === 5) big++
  assert.ok(Math.abs(big / 5000 - 0.9) < 0.03)
})

test('inside-out models are turned the right way round', () => {
  const p = sampleSurface([cube(true)], 1000, seeded())
  assert.ok(!outward(p))
  assert.equal(orient(p), false)
  assert.ok(outward(p))
})

test('a flat sheet is marked as two-sided', () => {
  const sheet: Part = { triangles: 1, corner: (_, k, out) => out.set([k === 1 ? 1 : 0, k === 2 ? 1 : 0, 0, 0, 0, 1]) }
  assert.equal(orient(sampleSurface([sheet], 500, seeded())), true)
})

test('empty and broken models are refused in plain words', () => {
  assert.throws(() => sampleSurface([], 10), /no visible surface/)
  assert.throws(() => sampleSurface([{ triangles: 1, corner: (_, __, out) => out.fill(NaN) }], 10), /no visible surface/)
  assert.throws(() => sampleCloud([], 10), /no visible surface/)
})

test('fit ignores stray specks', () => {
  const p = sampleSurface([cube()], 5000, seeded())
  p[0] = 900
  const { size } = bounds(fit(p))
  assert.ok(Math.abs(size[0] - 3.6) < 0.05)
})

test('pose turns the front towards +x and stays a pure rotation times size', () => {
  const m = poseMatrix({ ...restPose, turn: 90, size: 2 })
  assert.deepEqual([m[6], m[7], m[8]].map((v) => Math.round(v * 1e6) / 1e6 + 0), [2, 0, 0])
  const k = poseMatrix({ ...restPose, turn: 30, tilt: 40, roll: 50 })
  for (let c = 0; c < 9; c += 3) assert.ok(Math.abs(Math.hypot(k[c], k[c + 1], k[c + 2]) - 1) < 1e-9)
  assert.ok(Math.abs(k[0] * k[3] + k[1] * k[4] + k[2] * k[5]) < 1e-9)
})

test('fading the bottom drops dots from the bottom only', () => {
  const p = fit(sampleSurface([cube()], 4000, seeded()))
  const whole = bake(p, restPose), cut = bake(p, { ...restPose, fade: 0.5 })
  assert.equal(whole.length, p.length)
  assert.ok(cut.length < p.length)
  const top = (a: Float32Array) => Math.max(...a.filter((_, i) => i % 7 === 1))
  assert.ok(Math.abs(top(whole) - top(cut)) < 1e-6)
})

test('a saved file comes back the same', () => {
  const p = bake(fit(sampleSurface([cube()], 3000, seeded())), restPose)
  const { points, twoSided } = decodeDots(encodeDots(p, true))
  assert.equal(twoSided, true)
  assert.equal(points.length, p.length)
  points.forEach((v, i) => assert.ok(Math.abs(v - p[i]) < 0.01, `${i}: ${v} vs ${p[i]}`))
  assert.equal(decodeDots(encodeDots(p, false), 100).points.length, 700)
})

test('a colour survives saving, and older files have none', () => {
  const p = sampleSurface([cube()], 50, seeded())
  assert.equal(decodeDots(encodeDots(p, true)).tint, undefined)
  const { tint, twoSided } = decodeDots(encodeDots(p, false, [1, 0.6, 0.1]))
  assert.equal(twoSided, false)
  tint!.forEach((c, i) => assert.ok(Math.abs(c - [1, 0.6, 0.1][i]) < 0.02))
})

test('damaged files are refused', () => {
  const whole = encodeDots(sampleSurface([cube()], 100, seeded()), false)
  assert.throws(() => decodeDots(whole.slice(0, 500)), /cut short/)
  assert.throws(() => decodeDots(new ArrayBuffer(4)), /Not a dots file/)
})

test('file names cannot leave the folder', () => {
  assert.equal(slug('../../My Head (final).glb'), 'my-head-final')
  assert.equal(slug('..'), 'model')
})
