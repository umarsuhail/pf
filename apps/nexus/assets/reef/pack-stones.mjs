/* Packs a few of the beach stones into public/models/stones.bin.
   Run after changing the source model: node scripts/pack-stones.mjs

   Layout, little endian: uint16 stones; for each, uint16 vertices, uint16 indices,
   then int16 positions (x, y, z) and uint16 indices. Each stone is centred and fits
   in a cube from -1 to 1. Normals are worked out when it loads. */
import { readFileSync, writeFileSync } from 'node:fs'
import { MeshoptSimplifier } from 'meshoptimizer'

/** Which stones to keep, by their group number in the file, and how detailed. */
const KEEP = ['01', '04', '05', '08', '12', '15']
const TRIANGLES = 600

const source = readFileSync(new URL('../assets/models/Beach_stones_0014.obj', import.meta.url), 'utf8')
const points = []
const groups = new Map()
let group = ''
for (const line of source.split(/\r?\n/)) {
  const [kind, ...rest] = line.trim().split(/\s+/)
  if (kind === 'v') points.push(rest.map(Number))
  else if (kind === 'g') group = rest[0]?.split('_').pop()
  else if (kind === 'f') {
    const corners = rest.map((c) => parseInt(c, 10) - 1)
    const faces = groups.get(group) ?? groups.set(group, []).get(group)
    for (let i = 2; i < corners.length; i++) faces.push(corners[0], corners[i - 1], corners[i])
  }
}

await MeshoptSimplifier.ready
const chunks = [new Uint16Array([KEEP.length])]
for (const name of KEEP) {
  const faces = groups.get(name)
  if (!faces) throw new Error(`No stone ${name} in the model`)
  const used = [...new Set(faces)]
  const local = new Map(used.map((v, i) => [v, i]))
  const positions = Float32Array.from(used.flatMap((v) => points[v]))
  const [thin] = MeshoptSimplifier.simplify(Uint32Array.from(faces, (v) => local.get(v)), positions, 3, TRIANGLES * 3, 0.1)

  const left = [...new Set(thin)]
  const renumber = new Map(left.map((v, i) => [v, i]))
  const at = left.map((v) => [0, 1, 2].map((k) => positions[v * 3 + k]))
  const mid = [0, 1, 2].map((k) => (Math.min(...at.map((p) => p[k])) + Math.max(...at.map((p) => p[k]))) / 2)
  const radius = Math.max(...at.flatMap((p) => p.map((x, k) => Math.abs(x - mid[k]))))
  chunks.push(
    new Uint16Array([left.length, thin.length]),
    Int16Array.from(at.flatMap((p) => p.map((x, k) => Math.round(((x - mid[k]) / radius) * 32767)))),
    Uint16Array.from(thin, (v) => renumber.get(v)),
  )
}
const out = Buffer.concat(chunks.map((c) => Buffer.from(c.buffer, c.byteOffset, c.byteLength)))
writeFileSync(new URL('../public/models/stones.bin', import.meta.url), out)
console.log(`${KEEP.length} stones, ${(out.length / 1024).toFixed(0)} KB`)
