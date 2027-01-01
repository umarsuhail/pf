/* Living fish, in a few haunts along the dive.
   Loads .glb or .gltf models. A model with its own swim (two morph targets) plays it;
   any other is swum with code, so it needs no animation or rig. */

import { Program } from './gl'
import { withBase } from './base'

/* ---------- Settings ---------- */

export const fishSettings = {
  /** Set to true if the code-swum fish swims tail first. */
  flip: false,
  /** Extra rotation in degrees [x, y, z], if that model lies on its side. */
  rotate: [0, 0, 0] as [number, number, number],
  /** 1 is a calm cruise. */
  speed: 1,
}

type Species = {
  /** The first of these that exists is used. */
  files: string[]
  /** Body length. The scene is about 16 wide. */
  size: number
  /** How fast it cruises next to the others. */
  pace: number
  /** How much of the model's own colour survives the blue water, 0 to 1. */
  colour: number
  /** Share of plain daylight in place of the water's blue light, so reds and oranges survive. */
  warmth: number
  /** The model looks along +x, as the files in LiveFish do. Otherwise the head is guessed. */
  facesX?: boolean
}

const species = {
  mullet: {
    files: [
      '/models/fish/fish.glb', '/models/fish/scene.gltf', '/models/fish/scene.glb',
      '/models/fish/fish.gltf', '/models/fish/model.glb', '/models/fish/model.gltf',
      '/models/fish.glb', '/models/fish.gltf',
    ],
    size: 2.5, pace: 1, colour: 0.75, warmth: 0,
  },
  clownfish: { files: ['/models/LiveFish/Clownfish.glb'], size: 1.15, pace: 0.7, colour: 1, warmth: 0.72, facesX: true },
  tang: { files: ['/models/LiveFish/BlueTang.glb'], size: 1.75, pace: 0.9, colour: 0.95, warmth: 0.45, facesX: true },
  goldfish: { files: ['/models/LiveFish/Goldfish.glb'], size: 1.4, pace: 0.6, colour: 1, warmth: 0.68, facesX: true },
} satisfies Record<string, Species>

export type SpeciesName = keyof typeof species

/** A stretch of water some fish keep to. */
export type Haunt = {
  /** Its middle, in the world. */
  at: number[]
  /** Half its width. */
  reach: number
  /** How far they go below and above the middle, then behind and in front of it. */
  box: [number, number, number, number]
  /** When it can be seen, on the page's timeline: fading in from, to, fading out from, to. */
  seen: [number, number, number, number]
  /** How many of each live there, on a wide screen and on a small one. */
  wide: Partial<Record<SpeciesName, number>>
  small: Partial<Record<SpeciesName, number>>
  /** A tight group of one small kind, following a leader. */
  school?: { kind: SpeciesName; wide: number; small: number; size: number }
  /** The stream rises through its middle and they swim round it. */
  stream?: boolean
}

/* ---------- Shaders ---------- */

const vert = `
in vec3 aPos; in vec3 aNormal; in vec2 aUv; in vec3 aTint;
in vec3 aSwimA, aSwimB, aTurnA, aTurnB;
uniform mat4 uView, uProj, uModel; uniform float uBeat, uSway, uCurve, uTime, uMorph;
out vec2 vUv; out vec3 vN, vW, vTint; out float vAlong;
void main(){
  // The body lies along z: +.5 is the nose, -.5 the tail.
  // The model's own swim is a loop of two shapes; it is zero for models without one.
  float cb = cos(uBeat), sb = sin(uBeat);
  vec3 p = aPos + (cb * aSwimA + sb * aSwimB) * uMorph;
  vec3 n = aNormal + (cb * aTurnA + sb * aTurnB) * uMorph;
  float s = clamp(.5 - p.z, 0., 1.);
  // A wave travels from head to tail and grows on the way, as in a real swimmer.
  float k = 5.4, grow = .10 - .28 * s + 1.18 * s * s;
  float a = uBeat - k * s;
  float slope = uSway * ((-.28 + 2.36 * s) * sin(a) - grow * k * cos(a));
  float bend = uSway * grow * sin(a) + uCurve * p.z * p.z;
  slope = -slope + 2. * uCurve * p.z;
  // Turn each slice of the body to follow the bend, instead of shearing it.
  float c = 1. / sqrt(1. + slope * slope), q = slope * c;
  float x = p.x;
  p.x = bend + x * c; p.z -= x * q;
  n = vec3(n.x * c + n.z * q, n.y, n.z * c - n.x * q);
  // Fin edges ripple a little on their own.
  float edge = smoothstep(.10, .30, abs(aPos.y)) + smoothstep(.09, .22, abs(aPos.x));
  edge *= 1. - uMorph;
  p.x += edge * .010 * sin(uTime * 5. + aPos.z * 22. + aPos.y * 14.);
  p.y += (1. - uMorph) * smoothstep(.09, .22, abs(aPos.x)) * .022 * sin(uTime * 3.1 + aPos.z * 6.);
  vec4 w = uModel * vec4(p, 1.);
  vW = w.xyz; vN = mat3(uModel) * n; vUv = aUv; vTint = aTint; vAlong = s;
  gl_Position = uProj * uView * w;
}`

const frag = `
in vec2 vUv; in vec3 vN, vW, vTint; in float vAlong; out vec4 o;
uniform sampler2D uTex; uniform vec3 uCam, uLight, uBase; uniform float uBaseA;
uniform float uHasTex, uCutoff, uFade, uTime, uColour, uWarmth, uAspect; uniform vec2 uRes; uniform vec3 uTrail[8];
float web(vec2 p){
  float a = sin(p.x * 3.1 + uTime * .9 + sin(p.y * 2.3 - uTime * .6) * 1.7);
  float b = sin(p.y * 3.7 - uTime * .7 + sin(p.x * 2.9 + uTime * .5) * 1.5);
  return pow(1. - abs(a * b), 5.);
}
void main(){
  vec4 tex = uHasTex > .5 ? texture(uTex, vUv) : vec4(1.);
  if(tex.a * uBaseA < uCutoff) discard;
  vec3 skin = pow(tex.rgb, vec3(2.2)) * uBase * vTint;
  vec3 toCam = uCam - vW; float d = length(toCam); vec3 v = toCam / d;
  vec3 n = normalize(vN); if(dot(n, v) < 0.) n = -n;

  // Water eats red first; keep as much of the fish's colour as asked.
  float grey = dot(skin, vec3(.3, .59, .11));
  skin = mix(vec3(grey) * vec3(.45, .85, 1.25), skin * mix(vec3(.8, .95, 1.1), vec3(1.12, .84, .8), uWarmth), uColour);

  // Lit by the stream in the middle, a trace of light from above and the cursor.
  vec3 l = vec3(uLight.x, vW.y, uLight.z) - vW; float ld = length(l); l /= ld;
  float key = max(dot(n, l) * .75 + .25, 0.) * 26. / (9. + ld * ld);
  float above = .5 + .5 * n.y;
  vec2 at = gl_FragCoord.xy / uRes * 2. - 1.; float g = 0.;
  for(int i = 0; i < 8; i++){ vec2 e = (at - uTrail[i].xy) * vec2(uAspect, 1.); g += uTrail[i].z * exp(-dot(e, e) * 6.); }
  g = 1. - exp(-g * .6);
  vec3 c = skin * (vec3(.10,.17,.34) + vec3(.22,.52,.90) * above * above + vec3(.45,.75,1.25) * key + vec3(.75,.95,1.1) * g * 1.3);
  c = mix(c, skin * (.30 + .80 * max(dot(n, normalize(v + vec3(0., .6, 0.))), 0.)), uWarmth);
  c += skin * web(vW.xz * 1.1 + vW.y * .4) * above * vec3(.25,.62,.85);

  // Wet scales: a tight highlight from the stream, and a cool rim.
  vec3 h = normalize(l + v);
  c += vec3(.5,.8,1.) * pow(max(dot(n, h), 0.), 42.) * key * .9;
  c += vec3(.6,.9,1.) * pow(max(dot(n, normalize(v + vec3(0.,.35,0.))), 0.), 60.) * g * .5;
  c += vec3(.05,.24,.62) * pow(1. - max(dot(n, v), 0.), 3.) * (.45 + key * .5);

  // Distance hides them in the murk.
  float clear = exp(-max(d - 8., 0.) * .062);
  c = mix(vec3(.006,.022,.085), pow(c, vec3(1. / 2.2)), clear);
  float a = uFade * smoothstep(1.2, 3.2, d) * smoothstep(34., 20., d);
  o = vec4(c * a, a);
}`

/* ---------- glTF loading ---------- */

type Part = {
  vao: WebGLVertexArrayObject
  count: number
  texture: WebGLTexture | null
  base: number[]
  cutoff: number
}
type RawPart = { data: Float32Array<ArrayBuffer>; index: Uint32Array<ArrayBuffer>; material: number }
/* eslint-disable @typescript-eslint/no-explicit-any */
type Json = any

const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
/** Floats per vertex: position, normal, uv, tint, then the swim's two shapes and their normals. */
const STRIDE = 23
/** Where the vectors sit in a vertex; all of them turn with the fish. */
const VECTORS = [0, 3, 11, 14, 17, 20]
const SIZES: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }

function times(a: ArrayLike<number>, b: ArrayLike<number>) {
  const o = new Array<number>(16).fill(0)
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]
  return o
}

function nodeMatrix(node: Json): number[] {
  if (node.matrix) return node.matrix
  const [x, y, z, w] = node.rotation ?? [0, 0, 0, 1]
  const [a, b, c] = node.scale ?? [1, 1, 1]
  const [i, j, k] = node.translation ?? [0, 0, 0]
  return [
    (1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0,
    2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0,
    2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0,
    i, j, k, 1,
  ]
}

async function readBytes(url: string): Promise<ArrayBuffer> {
  if (url.startsWith('data:')) {
    const text = atob(url.slice(url.indexOf(',') + 1))
    return Uint8Array.from(text, (ch) => ch.charCodeAt(0)).buffer
  }
  const reply = await fetch(withBase(url))
  if (!reply.ok) throw new Error(`${url} answered ${reply.status}`)
  return reply.arrayBuffer()
}

async function openModel(url: string) {
  const file = await readBytes(url)
  const view = new DataView(file)
  let json: Json
  let packed: ArrayBuffer | undefined
  if (view.getUint32(0, true) === 0x46546c67) {
    for (let at = 12; at < file.byteLength; ) {
      const size = view.getUint32(at, true)
      const kind = view.getUint32(at + 4, true)
      const chunk = file.slice(at + 8, at + 8 + size)
      if (kind === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(chunk))
      else if (kind === 0x004e4942) packed = chunk
      at += 8 + size
    }
  } else json = JSON.parse(new TextDecoder().decode(file))

  const blocked = (json.extensionsRequired ?? []).filter((e: string) => /draco|meshopt|basisu/i.test(e))
  if (blocked.length)
    throw new Error(`The fish uses ${blocked.join(', ')} compression. Export it again without compression.`)

  const near = (uri: string) =>
    uri.startsWith('data:') ? uri : url.slice(0, url.lastIndexOf('/') + 1) + uri
  const buffers: ArrayBuffer[] = await Promise.all(
    (json.buffers ?? []).map((b: Json) => (b.uri ? readBytes(near(b.uri)) : packed!)),
  )
  return { json, buffers, near }
}

type Model = Awaited<ReturnType<typeof openModel>>

function readAccessor({ json, buffers }: Model, id: number): Float32Array<ArrayBuffer> {
  const acc = json.accessors[id]
  const n = SIZES[acc.type]
  const out = new Float32Array(acc.count * n)
  if (acc.bufferView === undefined) return out
  const bv = json.bufferViews[acc.bufferView]
  const view = new DataView(buffers[bv.buffer])
  const type = acc.componentType
  const bytes = type === 5120 || type === 5121 ? 1 : type === 5122 || type === 5123 ? 2 : 4
  const start = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0)
  const stride = bv.byteStride ?? n * bytes
  const top = ({ 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 } as Record<number, number>)[type]
  const scale = acc.normalized && top ? 1 / top : 1
  for (let i = 0; i < acc.count; i++)
    for (let k = 0; k < n; k++) {
      const at = start + i * stride + k * bytes
      const x =
        type === 5126 ? view.getFloat32(at, true)
        : type === 5125 ? view.getUint32(at, true)
        : type === 5123 ? view.getUint16(at, true)
        : type === 5122 ? view.getInt16(at, true)
        : type === 5121 ? view.getUint8(at)
        : view.getInt8(at)
      out[i * n + k] = x * scale
    }
  return out
}

/** Flattens every mesh in the file into one resting pose. */
function collectParts(model: Model): RawPart[] {
  const { json } = model
  const world: number[][] = []
  const walk = (id: number, parent: ArrayLike<number>) => {
    world[id] = times(parent, nodeMatrix(json.nodes[id]))
    for (const child of json.nodes[id].children ?? []) walk(child, world[id])
  }
  const roots: number[] = json.scenes?.[json.scene ?? 0]?.nodes ?? json.nodes.map((_: Json, i: number) => i)
  roots.forEach((id) => walk(id, IDENTITY))

  const parts: RawPart[] = []
  json.nodes.forEach((node: Json, id: number) => {
    if (node.mesh === undefined || !world[id]) return
    const skin = node.skin === undefined ? null : json.skins[node.skin]
    const binds = skin && skin.inverseBindMatrices !== undefined ? readAccessor(model, skin.inverseBindMatrices) : null
    const bones: number[][] | null = skin
      ? skin.joints.map((j: number, i: number) =>
          times(world[j] ?? IDENTITY, binds ? binds.subarray(i * 16, i * 16 + 16) : IDENTITY))
      : null

    for (const prim of json.meshes[node.mesh].primitives) {
      if ((prim.mode ?? 4) !== 4 || prim.attributes.POSITION === undefined) continue
      const get = (name: string) =>
        prim.attributes[name] === undefined ? null : readAccessor(model, prim.attributes[name])
      const pos = get('POSITION')!
      const nor = get('NORMAL'), uv = get('TEXCOORD_0'), col = get('COLOR_0')
      const joints = get('JOINTS_0'), weights = get('WEIGHTS_0')
      const total = pos.length / 3
      const shape = (i: number, name: string) => {
        const id = prim.targets?.[i]?.[name]
        return id === undefined ? null : readAccessor(model, id)
      }
      const shapes = [shape(0, 'POSITION'), shape(1, 'POSITION'), shape(0, 'NORMAL'), shape(1, 'NORMAL')]
      const wide = col ? col.length / total : 0
      const index = new Uint32Array(
        prim.indices === undefined ? Array.from({ length: total }, (_, i) => i) : readAccessor(model, prim.indices))
      const data = new Float32Array(total * STRIDE)
      for (let i = 0; i < total; i++) {
        let m: ArrayLike<number> = world[id]
        if (bones && joints && weights) {
          const sum = new Array<number>(16).fill(0)
          for (let k = 0; k < 4; k++) {
            const weight = weights[i * 4 + k]
            if (weight) bones[joints[i * 4 + k]].forEach((x, n) => (sum[n] += x * weight))
          }
          m = sum
        }
        const [x, y, z] = pos.subarray(i * 3, i * 3 + 3)
        const [a, b, c] = nor ? nor.subarray(i * 3, i * 3 + 3) : [0, 0, 0]
        for (let r = 0; r < 3; r++) {
          data[i * STRIDE + r] = m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]
          data[i * STRIDE + 3 + r] = m[r] * a + m[4 + r] * b + m[8 + r] * c
          data[i * STRIDE + 8 + r] = col ? col[i * wide + r] : 1
          shapes.forEach((d, k) => {
            if (d) data[i * STRIDE + 11 + k * 3 + r] = m[r] * d[i * 3] + m[4 + r] * d[i * 3 + 1] + m[8 + r] * d[i * 3 + 2]
          })
        }
        if (uv) data.set(uv.subarray(i * 2, i * 2 + 2), i * STRIDE + 6)
      }
      if (!nor) addNormals(data, index)
      parts.push({ data, index, material: prim.material ?? -1 })
    }
  })
  if (!parts.length) throw new Error('The fish file has no mesh in it')
  return parts
}

function addNormals(data: Float32Array, index: Uint32Array) {
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i] * STRIDE, index[i + 1] * STRIDE, index[i + 2] * STRIDE]
    const u = [0, 1, 2].map((k) => data[b + k] - data[a + k])
    const v = [0, 1, 2].map((k) => data[c + k] - data[a + k])
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    for (const at of [a, b, c]) n.forEach((x, k) => (data[at + 3 + k] += x))
  }
}

/** Turns the fish to face +z, centres it and makes it one unit long. */
function straighten(parts: RawPart[], facesX = false) {
  const each = (fn: (d: Float32Array, at: number) => void) =>
    parts.forEach(({ data }) => {
      for (let at = 0; at < data.length; at += STRIDE) fn(data, at)
    })
  const spin = (a: number, b: number, angle: number) => {
    const c = Math.cos(angle), s = Math.sin(angle)
    each((d, at) => {
      for (const v of VECTORS) {
        const o = at + v
        const x = d[o + a], y = d[o + b]
        d[o + a] = c * x - s * y
        d[o + b] = s * x + c * y
      }
    })
  }
  const bounds = () => {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
    each((d, at) => {
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], d[at + k])
        hi[k] = Math.max(hi[k], d[at + k])
      }
    })
    return { lo, size: hi.map((h, k) => h - lo[k]), mid: hi.map((h, k) => (h + lo[k]) / 2) }
  }
  let box
  // A known heading needs one quarter turn; an unknown model is measured.
  if (facesX) spin(2, 0, -Math.PI / 2)
  else {
    const [rx, ry, rz] = fishSettings.rotate.map((d) => (d * Math.PI) / 180)
    spin(1, 2, rx); spin(2, 0, ry); spin(0, 1, rz)

    box = bounds()
    // The longest side is the body. Files that store z as up come out standing; lay them down.
    if (box.size[1] > box.size[0] * 1.15 && box.size[1] > box.size[2] * 1.15) spin(1, 2, Math.PI / 2)
    else if (box.size[0] > box.size[2]) spin(2, 0, Math.PI / 2)
    box = bounds()

    // The head end is thicker than the tail end, measured near the middle line of the body.
    let front = 0, back = 0, frontCount = 0, backCount = 0
    each((d, at) => {
      const z = (d[at + 2] - box!.mid[2]) / box!.size[2]
      const high = Math.abs(d[at + 1] - box!.mid[1]) / box!.size[1]
      if (high > 0.25 || Math.abs(z) < 0.12) return
      const thick = Math.abs(d[at] - box!.mid[0])
      if (z > 0) { front += thick; frontCount++ } else { back += thick; backCount++ }
    })
    const backwards = back / Math.max(1, backCount) > front / Math.max(1, frontCount)
    if (backwards !== fishSettings.flip) spin(2, 0, Math.PI)
  }
  box = bounds()
  each((d, at) => {
    for (let k = 0; k < 3; k++) {
      d[at + k] = (d[at + k] - box.mid[k]) / box.size[2]
      d[at + 11 + k] /= box.size[2]
      d[at + 14 + k] /= box.size[2]
    }
    const l = Math.hypot(d[at + 3], d[at + 4], d[at + 5]) || 1
    for (const v of [3, 17, 20]) for (let k = 0; k < 3; k++) d[at + v + k] /= l
  })
}

/* ---------- Behaviour ---------- */

/** A loaded species. `period` is the length of its own swim in seconds, 0 if it has none. */
type Kind = Species & { parts: Part[]; period: number; triangles: number }

type Fish = {
  kind: Kind
  home: Haunt
  /** Another of its species that it likes to stay near. */
  friend?: Fish
  /** In a school: who to follow, and its place behind them. */
  leader?: Fish
  place: number[]
  p: number[]
  goal: number[]
  yaw: number
  turn: number
  pitch: number
  speed: number
  beat: number
  effort: number
  fear: number
  size: number
  pace: number
  /** Counts down through a spell of swimming (above zero) and then gliding (below). */
  spell: number
  bored: number
}

const pick = (a: number, b: number) => a + Math.random() * (b - a)
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

type Shared = Record<string, number | number[] | Float32Array>

/** How visible a haunt is at time t. */
const showing = ({ seen: [a, b, c, d] }: Haunt, t: number) => {
  const ramp = (from: number, to: number) => {
    const k = Math.min(1, Math.max(0, (t - from) / (to - from)))
    return k * k * (3 - 2 * k)
  }
  return ramp(a, b) * (1 - ramp(c, d))
}

export class School {
  private program: Program
  private fish: Fish[] = []
  private dead = false

  constructor(private gl: WebGL2RenderingContext, private haunts: Haunt[]) {
    this.program = new Program(gl, vert, frag)
    this.load().catch((error) => console.warn('Fish not loaded.', error))
  }

  destroy() {
    this.dead = true
  }

  private async load() {
    const kinds: Partial<Record<SpeciesName, Kind>> = {}
    await Promise.all(
      (Object.keys(species) as SpeciesName[]).map((name) =>
        this.loadSpecies(species[name])
          .then((kind) => void (kinds[name] = kind))
          .catch((error) => console.warn('Fish not loaded.', error)),
      ),
    )
    if (this.dead) return
    const small = window.innerWidth < 700
    for (const home of this.haunts) {
      const cast = small ? home.small : home.wide
      for (const name of Object.keys(cast) as SpeciesName[]) {
        const kind = kinds[name]
        if (!kind) continue
        // A heavy model dropped in as fish.glb gets fewer.
        const count = Math.min(cast[name]!, Math.max(1, Math.floor(300_000 / kind.triangles)))
        let friend: Fish | undefined
        for (let i = 0; i < count; i++) {
          const fish = this.spawn(kind, home, kind.size * pick(0.8, 1.1))
          fish.friend = friend
          friend ??= fish
          this.fish.push(fish)
        }
      }
      const school = home.school
      const kind = school && kinds[school.kind]
      if (!school || !kind) continue
      let leader: Fish | undefined
      const count = small ? school.small : school.wide
      for (let i = 0; i < count; i++) {
        const fish = this.spawn(kind, home, school.size * pick(0.85, 1.15))
        fish.place = [pick(-3, 3), pick(-1.3, 1.3), pick(-2, 2)]
        if (leader) {
          fish.leader = leader
          fish.p = leader.p.map((x, k) => x + fish.place[k])
          fish.yaw = leader.yaw
        }
        leader ??= fish
        this.fish.push(fish)
      }
    }
  }

  private spawn(kind: Kind, home: Haunt, size: number): Fish {
    const [below, above, behind, front] = home.box
    // Never in the stream itself, where there is one.
    const x = home.stream ? (Math.random() < 0.5 ? -1 : 1) * pick(3, home.reach) : pick(-home.reach, home.reach)
    const p = [x, pick(below, above), pick(behind, front)]
    return {
      kind, home, size, p, place: [0, 0, 0],
      goal: [pick(-home.reach, home.reach), pick(below, above), pick(behind, front)],
      yaw: pick(-3, 3), turn: 0, pitch: 0, speed: 0.6, beat: pick(0, 6), effort: 0.5, fear: 0,
      pace: kind.pace * pick(0.9, 1.1), spell: pick(0, 2), bored: pick(2, 7),
    }
  }

  private async loadSpecies(kind: Species): Promise<Kind> {
    let model: Model | undefined
    const misses: string[] = []
    for (const url of kind.files) {
      try {
        model = await openModel(url)
        break
      } catch (error) {
        if (/compression/.test(String(error))) throw error
        misses.push(url)
      }
    }
    if (!model) throw new Error(`No .glb or .gltf at: ${misses.join(', ')}. Set the name in lib/fish.ts.`)
    const raw = collectParts(model)
    straighten(raw, kind.facesX)
    const triangles = raw.reduce((n, p) => n + p.index.length / 3, 0)
    const parts = await Promise.all(raw.map((p) => this.upload(model, p)))
    const input = model.json.animations?.[0]?.samplers[0].input
    const period = input === undefined ? 0 : model.json.accessors[input].max[0]
    return { ...kind, parts, triangles, period }
  }

  private async upload(model: Model, raw: RawPart): Promise<Part> {
    const { gl } = this
    const material = model.json.materials?.[raw.material] ?? {}
    const pbr = material.pbrMetallicRoughness ?? {}
    const old = material.extensions?.KHR_materials_pbrSpecularGlossiness
    const slot = old?.diffuseTexture ?? pbr.baseColorTexture
    let texture: WebGLTexture | null = null
    if (slot) {
      const source = model.json.textures[slot.index]
      const image = model.json.images[source.source ?? source.extensions?.EXT_texture_webp?.source]
      try {
        texture = await this.loadTexture(model, image)
      } catch (error) {
        console.warn('A fish texture could not be read.', error)
      }
    }
    const vao = gl.createVertexArray()!
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, raw.data, gl.STATIC_DRAW)
    let offset = 0
    for (const [name, size] of [['aPos', 3], ['aNormal', 3], ['aUv', 2], ['aTint', 3], ['aSwimA', 3], ['aSwimB', 3], ['aTurnA', 3], ['aTurnB', 3]] as const) {
      const loc = this.program.attribute(name)
      if (loc >= 0) {
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE * 4, offset * 4)
      }
      offset += size
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, raw.index, gl.STATIC_DRAW)
    gl.bindVertexArray(null)
    const cutoff = material.alphaMode === 'MASK' ? (material.alphaCutoff ?? 0.5) : material.alphaMode === 'BLEND' ? 0.35 : 0
    return { vao, count: raw.index.length, texture, base: old?.diffuseFactor ?? pbr.baseColorFactor ?? [1, 1, 1, 1], cutoff }
  }

  private async loadTexture({ json, buffers, near }: Model, image: Json) {
    let src: string
    let made = ''
    if (image.uri) src = near(image.uri)
    else {
      const bv = json.bufferViews[image.bufferView]
      const bytes = new Uint8Array(buffers[bv.buffer], bv.byteOffset ?? 0, bv.byteLength)
      src = made = URL.createObjectURL(new Blob([bytes.slice()], { type: image.mimeType }))
    }
    const img = new Image()
    img.src = withBase(src)
    await img.decode()
    const { gl } = this
    const texture = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    if (made) URL.revokeObjectURL(made)
    return texture
  }

  /** Moves on, by dt seconds, the fish that can be seen. Positions are relative to their haunt. */
  update(dt: number, t: number, shared: Shared) {
    dt = Math.min(dt, 0.05)
    const view = shared.uView as Float32Array
    const proj = shared.uProj as Float32Array
    const trail = shared['uTrail[0]'] as Float32Array | undefined
    const aspect = shared.uAspect as number
    const awake = this.fish.filter((f) => showing(f.home, t) > 0.01)

    for (const f of awake) {
      const { at, box: [below, above, behind, front], stream } = f.home
      // A narrow screen keeps them closer in.
      const reach = Math.min(f.home.reach, 3 + aspect * 4)
      // A quick cursor or finger close by startles it.
      if (trail) {
        const w = f.p.map((x, i) => x + at[i])
        const v = [0, 1, 2].map((r) => view[r] * w[0] + view[4 + r] * w[1] + view[8 + r] * w[2] + view[12 + r])
        const sx = (v[0] * proj[0]) / -v[2], sy = (v[1] * proj[5]) / -v[2]
        const dx = (sx - trail[0]) * aspect, dy = sy - trail[1]
        const dash = Math.hypot((trail[0] - trail[6]) * aspect, trail[1] - trail[7])
        if (v[2] < 0 && trail[2] > 0.3 && dash > 0.12 && Math.hypot(dx, dy) < 0.3 && f.fear < 0.3) {
          f.fear = 1
          const away = Math.hypot(dx, dy) || 1
          f.goal = [f.p[0] + (dx / away) * 6, f.p[1] + (dy / away) * 2.5, f.p[2] - pick(1, 4)]
          f.bored = 2.5
        }
      }
      f.fear *= Math.exp(-dt * 0.9)

      // New place to go: when it arrives, or simply loses interest. A school member keeps its
      // place beside the leader instead, unless something has just startled it.
      f.bored -= dt
      const leader = f.leader
      if (leader && f.fear < 0.3) {
        const sin = Math.sin(leader.yaw), cos = Math.cos(leader.yaw)
        const [side, up, along] = f.place
        const wander = Math.sin(f.beat * 0.11 + side * 3) * 0.6
        f.goal = [
          leader.p[0] + cos * (side + wander) + sin * (along + 1.6),
          leader.p[1] + up + wander * 0.5,
          leader.p[2] - sin * (side + wander) + cos * (along + 1.6),
        ]
      }
      const left = f.goal.map((g, i) => g - f.p[i])
      const away = Math.hypot(left[0], left[1], left[2])
      if (!leader && (f.bored < 0 || away < 1.2)) {
        const near = f.friend?.p
        f.goal = near
          ? [near[0] + pick(-2.5, 2.5), near[1] + pick(-1, 1), near[2] + pick(-1.5, 1.5)]
          : [pick(-reach, reach), pick(below, above), pick(behind, front)]
        f.bored = near ? pick(2, 5) : pick(5, 12)
      }

      // Steer: towards the goal, round the stream, apart from the others, inside its space.
      const want = left.map((x) => x / (away || 1))
      const ring = Math.hypot(f.p[0], f.p[2])
      if (stream && ring < 3) {
        want[0] += (f.p[0] / (ring || 1)) * (3 - ring) * 1.1
        want[2] += (f.p[2] / (ring || 1)) * (3 - ring) * 1.1
      }
      for (const other of awake) {
        if (other === f || other.home !== f.home) continue
        const gap = f.p.map((x, i) => x - other.p[i])
        const far = Math.hypot(gap[0], gap[1], gap[2]) || 1
        const schooling = (f.leader ?? f) === (other.leader ?? other)
        const room = (f.size + other.size) * (schooling ? 0.7 : other.kind === f.kind ? 0.85 : 1.25)
        if (far < room) gap.forEach((g, i) => (want[i] += (g / far) * (1 - far / room) * 1.8))
      }
      // The school points the way its leader does.
      if (leader) {
        want[0] += Math.sin(leader.yaw) * 0.8
        want[2] += Math.cos(leader.yaw) * 0.8
      }
      if (f.p[1] < below) want[1] += below - f.p[1]
      if (f.p[1] > above) want[1] -= f.p[1] - above
      if (f.p[2] > front) want[2] -= (f.p[2] - front) * 0.8
      if (f.p[2] < behind) want[2] += (behind - f.p[2]) * 0.8
      if (Math.abs(f.p[0]) > reach) want[0] -= Math.sign(f.p[0]) * (Math.abs(f.p[0]) - reach)

      // Swim a few strokes, then glide.
      f.spell -= dt
      if (f.spell < -pick(0.5, 1.4)) f.spell = pick(1.2, 3.4)
      const stroking = f.spell > 0 || f.fear > 0.25 || !!leader
      const steer = wrap(Math.atan2(want[0], want[2]) - f.yaw)
      const effort = (stroking ? 0.65 : 0.12) + f.fear * 1.1 + Math.min(Math.abs(steer) * 0.25, 0.4)
      f.effort += (effort - f.effort) * (1 - Math.exp(-dt * 4))
      // Followers close up when they fall behind.
      const catchUp = leader ? Math.min(1.9, 0.75 + away * 0.3) : 1
      const goalSpeed = fishSettings.speed * f.pace * catchUp * (0.25 + f.effort * 1.35 + f.fear * 2.6)
      f.speed += (goalSpeed - f.speed) * (1 - Math.exp(-dt * (goalSpeed > f.speed ? 2.6 : 0.8)))

      // Turning has inertia, so paths come out as curves.
      const limit = (leader ? 1.8 : 0.9) + f.fear * 3.5
      const spin = Math.max(-limit, Math.min(limit, steer * 1.3))
      f.turn += (spin - f.turn) * (1 - Math.exp(-dt * (2.2 + f.fear * 6)))
      f.yaw += f.turn * dt
      const climb = Math.max(-0.5, Math.min(0.5, Math.atan2(want[1], Math.hypot(want[0], want[2]))))
      f.pitch += (climb - f.pitch) * (1 - Math.exp(-dt * 1.4))

      const flat = Math.cos(f.pitch) * f.speed * dt
      f.p[0] += Math.sin(f.yaw) * flat
      f.p[1] += Math.sin(f.pitch) * f.speed * dt
      f.p[2] += Math.cos(f.yaw) * flat
      f.beat += f.kind.period
        ? (dt * Math.PI * 2 * (0.55 + f.effort * 0.7 + f.fear * 1.6)) / f.kind.period
        : (dt * (1.6 + f.effort * 7.5 + f.fear * 10)) / Math.sqrt(f.size / f.kind.size)
    }
  }

  /** Whether any fish away from the stream can be seen. */
  open(t: number) {
    return this.haunts.some((home) => !home.stream && showing(home, t) > 0.01)
  }

  /** Draws the fish behind the stream, those in front of it, or all that are away from it.
      The caller clears the depth buffer first. */
  draw(side: 'behind' | 'front' | 'open', t: number, shared: Shared) {
    const list = this.fish
      .filter((f) => (side === 'open' ? !f.home.stream : f.home.stream && f.p[2] < 0 === (side === 'behind')))
      .map((f) => ({ f, fade: showing(f.home, t) }))
      .filter(({ fade }) => fade > 0.01)
      .sort((a, b) => a.f.home.at[2] + a.f.p[2] - b.f.home.at[2] - b.f.p[2])
    if (!list.length) return
    const { gl } = this
    gl.enable(gl.DEPTH_TEST)
    gl.depthMask(true)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.activeTexture(gl.TEXTURE0)
    for (const { f, fade } of list) {
      const { at } = f.home
      const fwd = [Math.sin(f.yaw) * Math.cos(f.pitch), Math.sin(f.pitch), Math.cos(f.yaw) * Math.cos(f.pitch)]
      const flat = [Math.cos(f.yaw), 0, -Math.sin(f.yaw)]
      const lift = [fwd[1] * flat[2] - fwd[2] * flat[1], fwd[2] * flat[0] - fwd[0] * flat[2], fwd[0] * flat[1] - fwd[1] * flat[0]]
      const bank = Math.max(-0.6, Math.min(0.6, f.turn * 0.3))
      const c = Math.cos(bank) * f.size, s = Math.sin(bank) * f.size
      const right = flat.map((x, i) => x * c - lift[i] * s)
      const up = lift.map((x, i) => x * c + flat[i] * s)
      const uModel = new Float32Array([
        ...right, 0, ...up, 0, ...fwd.map((x) => x * f.size), 0, ...f.p.map((x, i) => x + at[i]), 1,
      ])
      for (const part of f.kind.parts) {
        gl.bindTexture(gl.TEXTURE_2D, part.texture)
        this.program.use({
          ...shared,
          uModel,
          uBeat: f.beat,
          uSway: f.kind.period ? 0 : 0.035 + Math.min(f.effort, 1.5) * 0.075,
          uMorph: f.kind.period ? 1 : 0,
          uCurve: Math.max(-0.55, Math.min(0.55, f.turn * 0.34)),
          uLight: at,
          uTex: 0,
          uHasTex: part.texture ? 1 : 0,
          uBase: part.base.slice(0, 3),
          uBaseA: part.base[3] ?? 1,
          uCutoff: part.cutoff,
          uColour: f.kind.colour,
          uWarmth: f.kind.warmth,
          uFade: fade,
        })
        gl.bindVertexArray(part.vao)
        gl.drawElements(gl.TRIANGLES, part.count, gl.UNSIGNED_INT, 0)
      }
    }
    gl.bindVertexArray(null)
    gl.disable(gl.DEPTH_TEST)
    gl.blendFunc(gl.ONE, gl.ONE)
  }
}
