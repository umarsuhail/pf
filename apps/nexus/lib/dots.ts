/* Turns surfaces into dots and dots into a small file. No imports, so it runs anywhere.
   A dot is seven floats: position (3), normal (3), brightness (1). */

export const STRIDE = 7
export type Vec3 = [number, number, number]

/** A mesh the sampler can read without copying it. */
export type Part = {
  triangles: number
  /** Writes corner k (0 to 2) of a triangle: position, then normal. A zero normal means "use the face". */
  corner(triangle: number, k: number, out: Float64Array): void
  /** Surface brightness from 0 to 1 at a point inside the triangle. */
  shade?(triangle: number, a: number, b: number, c: number): number
}

/** Spreads dots evenly over the surface, so big triangles get more of them. */
export function sampleSurface(parts: Part[], count: number, random: () => number = Math.random) {
  const total = parts.reduce((n, p) => n + p.triangles, 0)
  const sums = new Float64Array(total)
  const c = [new Float64Array(6), new Float64Array(6), new Float64Array(6)]
  const face = new Float64Array(3)
  const cross = () => {
    const [p, q, r] = c
    const ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2]
    const bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2]
    face[0] = ay * bz - az * by
    face[1] = az * bx - ax * bz
    face[2] = ax * by - ay * bx
    return Math.hypot(face[0], face[1], face[2])
  }
  const read = (part: Part, t: number) => {
    for (let k = 0; k < 3; k++) part.corner(t, k, c[k])
  }
  let sum = 0
  let at = 0
  for (const part of parts)
    for (let t = 0; t < part.triangles; t++) {
      read(part, t)
      const area = cross()
      if (Number.isFinite(area)) sum += area
      sums[at++] = sum
    }
  if (!(sum > 0)) throw new Error('This model has no visible surface.')

  const out = new Float32Array(count * STRIDE)
  let bright = 0
  for (let n = 0; n < count; n++) {
    const goal = random() * sum
    let lo = 0, hi = total - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (sums[mid] > goal) hi = mid
      else lo = mid + 1
    }
    let t = lo, i = 0
    while (t >= parts[i].triangles) t -= parts[i++].triangles
    read(parts[i], t)
    const l = cross() || 1
    const r = Math.sqrt(random()), s = random()
    const w = [1 - r, r * (1 - s), r * s]
    const o = n * STRIDE
    for (let k = 0; k < 6; k++) out[o + k] = c[0][k] * w[0] + c[1][k] * w[1] + c[2][k] * w[2]
    const m = Math.hypot(out[o + 3], out[o + 4], out[o + 5])
    for (let k = 0; k < 3; k++) out[o + 3 + k] = m > 1e-6 ? out[o + 3 + k] / m : face[k] / l
    out[o + 6] = parts[i].shade?.(t, w[0], w[1], w[2]) ?? 1
    bright += out[o + 6]
  }
  // Keep the contrast of the texture but not its overall darkness.
  const mean = bright / count || 1
  for (let n = 6; n < out.length; n += STRIDE) out[n] = Math.min(1.5, Math.max(0.2, out[n] / mean))
  return out
}

/** Dots for a model that is only points: normals face away from the middle. */
export function sampleCloud(positions: ArrayLike<number>, count: number, random: () => number = Math.random) {
  const n = Math.floor(positions.length / 3)
  if (!n) throw new Error('This model has no visible surface.')
  const out = new Float32Array(count * STRIDE)
  for (let i = 0; i < count; i++) {
    const p = Math.floor(random() * n) * 3
    out.set([positions[p], positions[p + 1], positions[p + 2], 0, 0, 0, 1], i * STRIDE)
  }
  const mid = bounds(out).mid
  for (let o = 0; o < out.length; o += STRIDE) {
    const d = mid.map((m, k) => out[o + k] - m)
    const l = Math.hypot(...d) || 1
    for (let k = 0; k < 3; k++) out[o + 3 + k] = d[k] / l
  }
  return out
}

/** Middle and size, ignoring the stray specks that scans leave floating about. */
export function bounds(points: Float32Array) {
  const n = points.length / STRIDE
  const mid: Vec3 = [0, 0, 0]
  const size: Vec3 = [0, 0, 0]
  const column = new Float32Array(n)
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < n; i++) column[i] = points[i * STRIDE + k]
    column.sort()
    const lo = column[Math.floor((n - 1) * 0.002)], hi = column[Math.ceil((n - 1) * 0.998)]
    mid[k] = (lo + hi) / 2
    size[k] = hi - lo
  }
  return { mid, size }
}

/** Turns inside-out models the right way round. Says whether the surface is an open sheet,
    which has to be drawn from both sides. */
export function orient(points: Float32Array) {
  const { mid } = bounds(points)
  let out = 0, far = 0
  for (let o = 0; o < points.length; o += STRIDE) {
    const x = points[o] - mid[0], y = points[o + 1] - mid[1], z = points[o + 2] - mid[2]
    out += x * points[o + 3] + y * points[o + 4] + z * points[o + 5]
    far += Math.hypot(x, y, z)
  }
  const ratio = far ? out / far : 0
  if (ratio < 0) for (let o = 0; o < points.length; o += STRIDE) for (let k = 3; k < 6; k++) points[o + k] *= -1
  return Math.abs(ratio) < 0.12
}

/** Centres the model and scales it to stand between the two panels. */
export function fit(points: Float32Array) {
  const { mid, size } = bounds(points)
  const s = Math.min(3.9 / (size[1] || 1e-6), 3.6 / (Math.max(size[0], size[2]) || 1e-6))
  for (let o = 0; o < points.length; o += STRIDE) for (let k = 0; k < 3; k++) points[o + k] = (points[o + k] - mid[k]) * s
  return points
}

export type Pose = {
  /** Degrees. */
  turn: number
  tilt: number
  roll: number
  size: number
  height: number
  /** Share of the model, from the bottom, that dissolves into the dark. 0 to 1. */
  fade: number
}

export const restPose: Pose = { turn: 0, tilt: 0, roll: 0, size: 1, height: 0, fade: 0 }

/** Column-major 3x3 for the shader: roll, then tilt, then turn, then size. */
export function poseMatrix({ turn, tilt, roll, size }: Pose) {
  const [a, b, c] = [turn, tilt, roll].map((d) => (d * Math.PI) / 180)
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c)
  return [
    ca * cc + sa * sb * sc, cb * sc, -sa * cc + ca * sb * sc,
    -ca * sc + sa * sb * cc, cb * cc, sa * sc + ca * sb * cc,
    sa * cb, -sb, ca * cb,
  ].map((v) => v * size)
}

/** Heights between which the bottom of the figure appears. */
export function fadeBand(pose: Pose): [number, number] {
  if (pose.fade <= 0) return [-99, -98]
  const top = -BASE + (pose.fade * 2 - 1) * 1.95 * pose.size + pose.height
  return [top - 1.1, top + 0.15]
}

/** The figure stands a little below eye level. */
export const BASE = 0.45

const step = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

/** Fixes the pose into the dots, dropping the ones that faded away. */
export function bake(points: Float32Array, pose: Pose) {
  const m = poseMatrix(pose)
  const [lo, hi] = fadeBand(pose)
  const out = new Float32Array(points.length)
  let n = 0
  for (let o = 0; o < points.length; o += STRIDE) {
    const turnBy = (i: number, k: number) => m[k] * points[o + i] + m[3 + k] * points[o + i + 1] + m[6 + k] * points[o + i + 2]
    const y = turnBy(0, 1) + pose.height - BASE
    const lum = points[o + 6] * step(lo, hi, y)
    if (lum < 0.01) continue
    out.set([turnBy(0, 0), y, turnBy(0, 2), turnBy(3, 0) / pose.size, turnBy(3, 1) / pose.size, turnBy(3, 2) / pose.size, lum], n)
    n += STRIDE
  }
  return out.slice(0, n)
}

/* File: a 16 byte header, then 10 bytes per dot. In the header's flags, bit 0 says whether
   the figure is two-sided and the other 15 hold its colour, 5 bits each. All zero: the sea's blue. */
const MAGIC = 0x53544f44 // "DOTS"

export function encodeDots(points: Float32Array, twoSided: boolean, tint?: Vec3) {
  const n = points.length / STRIDE
  const view = new DataView(new ArrayBuffer(16 + n * 10))
  let reach = 1e-6
  for (let o = 0; o < points.length; o += STRIDE) for (let k = 0; k < 3; k++) reach = Math.max(reach, Math.abs(points[o + k]))
  view.setUint32(0, MAGIC, true)
  view.setUint16(4, 1, true)
  const [r, g, b] = (tint ?? [0, 0, 0]).map((c) => Math.round(Math.min(1, Math.max(0, c)) * 31))
  view.setUint16(6, (twoSided ? 1 : 0) | (r << 1) | (g << 6) | (b << 11), true)
  view.setUint32(8, n, true)
  view.setFloat32(12, reach, true)
  for (let i = 0; i < n; i++) {
    const o = i * STRIDE, b = 16 + i * 10
    for (let k = 0; k < 3; k++) {
      view.setInt16(b + k * 2, Math.round((points[o + k] / reach) * 32767), true)
      view.setInt8(b + 6 + k, Math.round(Math.min(1, Math.max(-1, points[o + 3 + k])) * 127))
    }
    view.setUint8(b + 9, Math.round((Math.min(1.5, Math.max(0, points[o + 6])) / 1.5) * 255))
  }
  return view.buffer as ArrayBuffer
}

export function decodeDots(buffer: ArrayBuffer, limit = Infinity) {
  const view = new DataView(buffer)
  if (buffer.byteLength < 16 || view.getUint32(0, true) !== MAGIC || view.getUint16(4, true) !== 1)
    throw new Error('Not a dots file')
  const saved = view.getUint32(8, true)
  if (!saved || buffer.byteLength !== 16 + saved * 10) throw new Error('The dots file is cut short')
  const reach = view.getFloat32(12, true)
  const n = Math.min(saved, limit)
  const points = new Float32Array(n * STRIDE)
  for (let i = 0; i < n; i++) {
    const o = i * STRIDE, b = 16 + i * 10
    for (let k = 0; k < 3; k++) {
      points[o + k] = (view.getInt16(b + k * 2, true) / 32767) * reach
      points[o + 3 + k] = view.getInt8(b + 6 + k) / 127
    }
    points[o + 6] = (view.getUint8(b + 9) / 255) * 1.5
  }
  const flags = view.getUint16(6, true)
  const tint = flags >> 1 ? ([1, 6, 11].map((at) => ((flags >> at) & 31) / 31) as Vec3) : undefined
  return { points, twoSided: (flags & 1) === 1, tint }
}

/** A safe file name from whatever the model was called. */
export const slug = (name: string) =>
  name.normalize('NFKD').toLowerCase().replace(/\.[a-z0-9]{2,4}$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'model'
