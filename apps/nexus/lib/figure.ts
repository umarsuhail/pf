/* Points for the About portrait, seven floats each:
   position (3), normal (3), brightness (1). */

type V = [number, number, number]

const len = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z)

const ellipsoid = (p: V, c: V, r: V) => {
  const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2]
  const k0 = len(x / r[0], y / r[1], z / r[2])
  const k1 = len(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]))
  return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1
}

const capsule = (p: V, a: V, b: V, r: number) => {
  const ba: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
  const pa: V = [p[0] - a[0], p[1] - a[1], p[2] - a[2]]
  const dot = pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]
  const h = Math.min(1, Math.max(0, dot / (ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2)))
  return len(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - r
}

const join = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}
const carve = (a: number, b: number, k: number) => -join(-a, b, k)

/** Signed distance to a head and shoulders, symmetric in x. */
function head(px: number, y: number, z: number) {
  const p: V = [Math.abs(px), y, z]
  let d = ellipsoid(p, [0, 0.6, -0.14], [0.8, 0.88, 0.98])
  d = join(d, ellipsoid(p, [0, -0.12, 0.2], [0.6, 0.9, 0.66]), 0.35)
  d = join(d, ellipsoid(p, [0, -0.86, 0.52], [0.26, 0.17, 0.24]), 0.3)
  d = join(d, ellipsoid(p, [0.4, -0.02, 0.5], [0.2, 0.16, 0.2]), 0.25)
  d = join(d, capsule(p, [0, 0.42, 0.74], [0.36, 0.4, 0.62], 0.1), 0.2)
  d = carve(d, ellipsoid(p, [0.29, 0.2, 0.98], [0.19, 0.12, 0.24]), 0.16)
  d = join(d, ellipsoid(p, [0.28, 0.19, 0.68], [0.17, 0.11, 0.14]), 0.13)
  d = join(d, capsule(p, [0, 0.3, 0.8], [0, -0.1, 1.02], 0.075), 0.14)
  d = join(d, ellipsoid(p, [0.09, -0.15, 0.9], [0.08, 0.06, 0.1]), 0.08)
  d = join(d, ellipsoid(p, [0, -0.44, 0.83], [0.21, 0.05, 0.1]), 0.07)
  d = join(d, ellipsoid(p, [0, -0.56, 0.81], [0.17, 0.06, 0.1]), 0.06)
  d = join(d, ellipsoid(p, [0.8, 0.12, -0.1], [0.07, 0.26, 0.17]), 0.08)
  d = join(d, capsule(p, [0, -0.6, -0.2], [0, -1.9, -0.36], 0.42), 0.22)
  d = join(d, capsule(p, [0, -2.0, -0.4], [1.45, -2.42, -0.42], 0.42), 0.5)
  return d - lift(px, y, z)
}

const ramp = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

/** How far inside the hairline a spot is: high on the forehead, down behind the ears. */
const hairline = (px: number, y: number, z: number) => y - 0.98 + (0.72 - z) * 0.56 + 0.05 * Math.sin(px * 9 + 1)

/** Locks combed back from the forehead, -1 to 1. */
const locks = (px: number, y: number, z: number) =>
  0.6 * Math.sin(px * 9 + 1.3 * Math.sin(z * 2.6 + y * 1.4) + z * 1.5) + 0.4 * Math.sin(px * 23 + 2 * Math.sin(z * 4 - y * 3))

/** Hair grows out of the skull, so it has no edge where it meets the face. */
function lift(px: number, y: number, z: number) {
  const line = hairline(px, y, z)
  if (line <= 0) return 0
  const front = Math.exp(-(((z - 0.3) / 0.45) ** 2)) * ramp(0.05, 0.3, line)
  return ramp(0, 0.5, line) * (0.09 + 0.035 * locks(px, y, z)) + front * (0.05 + 0.03 * Math.sin(px * 6 + 0.8))
}

/** Hair is darker than skin, with light along the locks. */
const shine = (px: number, y: number, z: number) => {
  const hair = ramp(0.02, 0.16, hairline(px, y, z))
  return 1 + hair * (-0.62 + 1.1 * Math.max(0, locks(px, y, z)) ** 2)
}

export function sculptedFigure(count: number): Float32Array<ArrayBuffer> {
  const out = new Float32Array(count * 7)
  const e = 0.004
  let n = 0
  while (n < count) {
    const pick = Math.random()
    const face = pick < 0.74, front = pick < 0.3
    let x = (Math.random() * 2 - 1) * (face ? 1.1 : 2)
    let y = front ? -1.05 + Math.random() * 1.9 : face ? -1.1 + Math.random() * 3 : -2.9 + Math.random() * 2
    let z = front ? 0.35 + Math.random() * 0.85 : -1.3 + Math.random() * 2.5
    let nx = 0, ny = 0, nz = 0, d = head(x, y, z)
    if (Math.abs(d) > 0.3) continue
    for (let i = 0; i < 6; i++) {
      nx = head(x + e, y, z) - d
      ny = head(x, y + e, z) - d
      nz = head(x, y, z + e) - d
      const l = len(nx, ny, nz) || 1
      nx /= l; ny /= l; nz /= l
      x -= nx * d; y -= ny * d; z -= nz * d
      d = head(x, y, z)
    }
    if (Math.abs(d) > 0.01) continue
    out.set([x, y, z, nx, ny, nz, shine(x, y, z)], n * 7)
    n++
  }
  return out
}

/** Turns a photo into points: bright pixels get more of them and sit closer. */
export async function photoFigure(src: string, count: number): Promise<Float32Array<ArrayBuffer>> {
  const img = new Image()
  img.src = src
  await img.decode()
  const w = 260
  const h = Math.round((w * img.naturalHeight) / img.naturalWidth)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, w, h)
  const px = ctx.getImageData(0, 0, w, h).data
  const lum = (x: number, y: number) => {
    const i = (y * w + x) * 4
    return (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255
  }
  const out = new Float32Array(count * 7)
  const size = 4.4
  for (let n = 0, tries = 0; n < count && tries < count * 60; tries++) {
    const x = Math.random() * w, y = Math.random() * h
    const l = lum(Math.floor(x), Math.floor(y))
    if (Math.random() > l * l + 0.004) continue
    out.set([(x / w - 0.5) * size * (w / h), (0.5 - y / h) * size - 0.5, l * 0.7, 0, 0, 1, 0.35 + l], n * 7)
    n++
  }
  return out
}
