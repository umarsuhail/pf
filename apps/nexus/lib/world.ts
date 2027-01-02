import { dropMesh, makeMesh, makeTexture, perspective, Program, viewMatrix, type Mesh } from './gl'
import { BASE, decodeDots, fadeBand, poseMatrix, type Pose } from './dots'
import { photoFigure, sculptedFigure } from './figure'
import * as S from './shaders'
import { School, type Haunt } from './fish'
import { ascent, clamp, flight, mix, projectPosition, smooth, surfacing } from './timeline'
import type { Project } from './site'
import { Sparks } from './sparks'
import { withBase } from './base'
import { beam, strands } from './stream'
const ABOUT_Z = -60
const WORK_Z = -130
const CONTACT_Z = -230
/* Each stop lies deeper than the last. */
const SURFACE_Y = 5.5
const ABOUT_Y = -20
const WORK_Y = -42
const CONTACT_Y = -66
const FLOOR_Y = WORK_Y - 2.9

/* Projects hang one below the other, each over its own grid. This is how far apart. */
const levelGap = (count: number) => Math.min(11, 44 / Math.max(1, count - 1))

type Options = {
  wordmark: string
  displayFont: string
  portrait: string
  /** A saved dots file from the studio, or '' for the sculpted head. */
  figure: string
  projects: Project[]
}

type Figure = {
  mesh: Mesh
  /** Column-major 3x3 pose, lift and fade heights: see dots.ts. */
  pose: number[]
  lift: number
  base: number[]
  twoSided: boolean
  /** How far it is turned at rest, in radians. */
  turn: number
  flat: boolean
  /** Half its width, so a wide figure can be made to fit. 0 leaves its size alone. */
  reach: number
  /** A colour of its own, for metal figures. */
  tint?: number[]
}

const upright = [1, 0, 0, 0, 1, 0, 0, 0, 1]

export class World {
  private gl: WebGL2RenderingContext
  private programs
  private quad: Mesh
  private starMesh: Mesh
  private panelMesh: Mesh
  private strandMesh: Mesh
  private streakMesh: Mesh
  private sparks: Sparks
  /** How far the projects reach down. Everything after them lies that much deeper. */
  private fall: number
  private before?: number[]
  private velocity = [0, 0, 0]
  private valleyMesh: Mesh
  private figure?: Figure
  /** Set by the studio: holds the figure still and overrides how gathered it is. */
  posing?: { form: number }
  /** The project screen in the middle of the page, in pixels: left, top, width, height. */
  screen = [0, 0, 0, 0]
  /** Just under the wordmark's letters, in pixels: centre x, y, and how visible the name is (0-1). */
  title = [0, 0, 0]
  /** `below`: how far under the middle the letters end, as a share of the texture's height. */
  private word?: { texture: WebGLTexture; aspect: number; below: number }
  /** What each project's screen shows: its screenshot, or plain glass. */
  private screens: { texture: WebGLTexture; glass: boolean }[] = []
  private scale = Math.min(typeof devicePixelRatio === 'number' ? devicePixelRatio : 1, 2)
  /** Share of the dust that is drawn; drops on machines that cannot keep up. */
  private density = 1
  private slow = 0
  private dead = false
  private school: School
  /** The foot of the stream, where the school lives. */
  private bed: number[]
  private started = performance.now()
  private mouse = [0, 0]
  /** x, y and strength of each spot in the cursor's wake. */
  private trail = new Float32Array(24)
  private born = -1

  constructor(private canvas: HTMLCanvasElement, private options: Options) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' })
    if (!gl) throw new Error('WebGL2 is not available')
    this.gl = gl
    this.programs = {
      backdrop: new Program(gl, S.backdrop.vert, S.backdrop.frag),
      stars: new Program(gl, S.stars.vert, S.stars.frag),
      wordmark: new Program(gl, S.wordmark.vert, S.wordmark.frag),
      figure: new Program(gl, S.figure.vert, S.figure.frag),
      valley: new Program(gl, S.valley.vert, S.valley.frag),
      floor: new Program(gl, S.floor.vert, S.floor.frag),
      panel: new Program(gl, S.panel.vert, S.panel.frag),
      strands: new Program(gl, strands.vert, strands.frag),
      beam: new Program(gl, beam.vert, beam.frag),
      streaks: new Program(gl, S.streaks.vert, S.streaks.frag),
    }
    this.sparks = new Sparks(gl)
    this.fall = levelGap(options.projects.length) * Math.max(0, options.projects.length - 1)
    // All programs read the quad through location 0.
    this.quad = makeMesh(gl, this.programs.backdrop, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [['aPos', 2]])
    this.starMesh = this.buildStars(window.innerWidth < 700 ? 34000 : 110000)
    this.panelMesh = this.buildPanel()
    this.streakMesh = this.buildStreaks(window.innerWidth < 700 ? 500 : 1500)
    this.strandMesh = this.buildStrands(window.innerWidth < 1500 ? 110 : 110)
    this.valleyMesh = window.innerWidth < 700 ? this.buildValley(150, 96) : this.buildValley(330, 150)
    this.bed = [0, CONTACT_Y + 1.5 - this.fall, CONTACT_Z]
    this.school = new School(gl, this.haunts())
    this.loadWordmark()
    this.loadFigure(window.innerWidth < 700 ? 34000 : 80000)
    this.loadScreens()
  }

  destroy() {
    this.dead = true
    this.school.destroy()
  }

  /** Where the fish live. All are fixed in the water: the camera passes them. */
  private haunts(): Haunt[] {
    const count = this.options.projects.length
    const gap = levelGap(count)
    return [
      // Only the school of clownfish at the bottom: the sea floor is left clear.
      {
        at: this.bed, reach: 9, box: [-2.1, 2.8, -8, 4], seen: [5.35, 6.05, 6.42, 6.66], stream: true,
        wide: {},
        small: {},
        school: { kind: 'clownfish', wide: 16, small: 8, size: 0.7 },
      },
      // Clownfish about the name on the opening screen.
      {
        at: [0, 0.3, 3], reach: 8, box: [-2, 2.2, -1.5, 2.5], seen: [-1, -0.5, 1.05, 1.4],
        wide: { clownfish: 5 },
        small: { clownfish: 3 },
      },
      // Passed on the way down to About.
      {
        at: [0, -18, -36], reach: 10, box: [-3, 3, -6, 6], seen: [1, 1.35, 2, 2.4],
        wide: { mullet: 2, tang: 2, goldfish: 1 },
        small: { mullet: 1, tang: 1 },
      },
      // One pair behind each project's screen.
      ...Array.from({ length: count }, (_, i): Haunt => ({
        at: [-2.5, WORK_Y - i * gap, WORK_Z - 7], reach: 11, box: [-4, 4, -2, 2], seen: [3.4, 3.9, 5.05, 5.45],
        wide: i % 2 ? { goldfish: 1, tang: 1 } : { clownfish: 2 },
        small: i % 2 ? { tang: 1 } : { clownfish: 1 },
      })),
    ]
  }

  private buildStars(count: number) {
    // Six in ten points sit along wandering threads, which read as drifts of dust.
    const data = new Float32Array(count * 6).map(() => Math.random())
    const bell = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5
    const wrap = (x: number) => x - Math.floor(x)
    let left = 0
    let at = [0, 0, 0], heading = [0, 0, 0], spread = 0
    for (let i = 0; i < count; i++) {
      if (Math.random() > 0.6) continue
      if (left-- <= 0) {
        left = 60 + Math.random() * 260
        at = at.map(() => Math.random())
        heading = heading.map(() => bell())
        spread = 0.012 + Math.random() * 0.05
      }
      heading = heading.map((h) => h * 0.97 + bell() * 0.12)
      const loose = Math.abs(bell()) * spread
      at.forEach((a, k) => {
        at[k] = a + heading[k] * 0.0022
        data[i * 6 + k] = wrap(at[k] + bell() * loose * (k === 0 ? 0.7 : 1))
      })
    }
    // Shuffle, so drawing only part of the buffer thins every drift evenly.
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      for (let k = 0; k < 6; k++) {
        const swap = data[i * 6 + k]
        data[i * 6 + k] = data[j * 6 + k]
        data[j * 6 + k] = swap
      }
    }
    return makeMesh(this.gl, this.programs.stars, data, [['aPos', 3], ['aRand', 3]])
  }

  private buildPanel() {
    const steps = 32
    const data: number[] = []
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * 2 - 1
      data.push(x, -1, x, 1)
    }
    return makeMesh(this.gl, this.programs.panel, new Float32Array(data), [['aPos', 2]])
  }

  /** Short lines, each two points with the same seed. */
  private buildStreaks(count: number) {
    const data = new Float32Array(count * 8)
    for (let i = 0; i < count; i++) {
      const seed = [Math.random(), Math.random(), Math.random()]
      data.set([...seed, 0, ...seed, 1], i * 8)
    }
    return makeMesh(this.gl, this.programs.streaks, data, [['aPos', 3], ['aEnd', 1]])
  }

  private buildValley(across: number, rows: number) {
    const data = new Float32Array(across * rows * 4)
    for (let i = 0; i < across * rows; i++)
      data.set([((i % across) / (across - 1)) * 2 - 1, Math.floor(i / across) / rows, Math.random(), Math.random()], i * 4)
    return makeMesh(this.gl, this.programs.valley, data, [['aPos', 2], ['aRand', 2]])
  }

  /** A plain glass screen with the project's name on it. */
  private makeGlass({ title, tint }: Project, font: string) {
    const c = document.createElement('canvas')
    const ctx = c.getContext('2d')!
    const w = (c.width = 1280)
    const h = (c.height = 768)
    const tone = (light: number) => `rgb(${tint.map((v) => Math.round(v * light * 255)).join()})`
    ctx.fillStyle = '#020718'
    ctx.fillRect(0, 0, w, h)
    // A little of the project's colour, as if light fell on the glass from above.
    const sheen = ctx.createLinearGradient(0, 0, w * 0.35, h)
    sheen.addColorStop(0, tone(0.26))
    sheen.addColorStop(0.55, tone(0.07))
    sheen.addColorStop(1, tone(0.12))
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = sheen
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'
    ctx.font = `700 200px ${font}`
    const size = Math.min(190, (200 * w * 0.76) / ctx.measureText(title).width)
    ctx.font = `700 ${size}px ${font}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const ink = ctx.createLinearGradient(0, h / 2 - size / 2, 0, h / 2 + size / 2)
    ink.addColorStop(0, '#eaf3ff')
    ink.addColorStop(1, tone(0.85))
    ctx.fillStyle = ink
    ctx.fillText(title, w / 2, h / 2 + size * 0.04)
    return makeTexture(this.gl, c)
  }

  /** Every strand is one strip; repeated end points join them into a single draw. */
  private buildStrands(count: number) {
    const steps = 230
    const data: number[] = []
    for (let i = 0; i < count; i++) {
      const seed = [Math.random(), Math.random(), Math.random(), Math.random()]
      data.push(0, -1, ...seed)
      for (let s = 0; s <= steps; s++) data.push(s / steps, -1, ...seed, s / steps, 1, ...seed)
      data.push(1, 1, ...seed)
    }
    return makeMesh(this.gl, this.programs.strands, new Float32Array(data), [['aPos', 2], ['aSeed', 4]])
  }

  private async loadWordmark() {
    const { wordmark, displayFont } = this.options
    const font = `700 300px ${displayFont}`
    await document.fonts.load(font, wordmark).catch(() => { })
    if (this.dead) return
    const c = document.createElement('canvas')
    const ctx = c.getContext('2d')!
    c.width = 2048
    c.height = 1024
    ctx.font = font
    const spacing = 0.06 * 300
    const letters = [...wordmark]
    const width = letters.reduce((w, l) => w + ctx.measureText(l).width + spacing, -spacing)
    const fit = Math.min(1.35, (c.width * 0.62) / width)
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.translate(c.width / 2, c.height / 2)
    ctx.scale(fit, fit)
    ctx.fillStyle = '#fff'
    ctx.textBaseline = 'middle'
    let x = -width / 2
    let descent = 0
    for (const l of letters) {
      ctx.fillText(l, x, 12)
      descent = Math.max(descent, ctx.measureText(l).actualBoundingBoxDescent)
      x += ctx.measureText(l).width + spacing
    }
    this.word = { texture: makeTexture(this.gl, c), aspect: c.width / c.height, below: ((12 + descent) * fit) / c.height }
  }

  private async loadFigure(count: number) {
    // Let the opening scene draw first.
    await new Promise((done) => setTimeout(done, 300))
    if (this.dead || this.posing) return
    const { figure, portrait } = this.options
    try {
      if (figure) {
        const file = await fetch(withBase(figure))
        if (!file.ok) throw new Error(`${figure} is missing`)
        const { points, twoSided, tint } = decodeDots(await file.arrayBuffer(), count)
        let reach = 0
        for (let i = 0; i < points.length; i += 7) reach = Math.max(reach, Math.abs(points[i]))
        if (!this.dead) this.setFigure(points, { twoSided, tint, reach })
        return
      }
      if (portrait) {
        const points = await photoFigure(withBase(portrait), count)
        if (!this.dead) this.setFigure(points, { flat: true, base: [-2.75, -1.5] })
        return
      }
    } catch (error) {
      console.warn('Using the sculpted head instead.', error)
    }
    if (!this.dead) this.showHead(count)
  }

  showHead(count = 80000) {
    this.setFigure(sculptedFigure(count), { turn: -0.95, base: [-2.75, -1.5] })
  }

  /** Replaces the figure in the About scene. */
  setFigure(points: Float32Array, look: Partial<Omit<Figure, 'mesh'>> = {}) {
    if (this.figure) dropMesh(this.gl, this.figure.mesh)
    const count = points.length / 7
    const data = new Float32Array(count * 10)
    for (let i = 0; i < count; i++) {
      data.set(points.subarray(i * 7, i * 7 + 7), i * 10)
      for (let k = 7; k < 10; k++) data[i * 10 + k] = Math.random()
    }
    const mesh = makeMesh(this.gl, this.programs.figure, data, [
      ['aPos', 3], ['aNormal', 3], ['aLum', 1], ['aRand', 3],
    ])
    this.figure = { mesh, pose: upright, lift: 0, base: [-99, -98], twoSided: false, turn: 0, flat: false, reach: 0, ...look }
  }

  /** Turns and sizes the figure without touching its dots. */
  setPose(pose: Pose, twoSided: boolean) {
    if (!this.figure) return
    Object.assign(this.figure, { pose: poseMatrix(pose), lift: pose.height - BASE, base: fadeBand(pose), twoSided })
  }

  private async loadScreens() {
    const { projects, displayFont } = this.options
    const show = (i: number, texture: WebGLTexture, glass: boolean) => {
      if (this.screens[i]) this.gl.deleteTexture(this.screens[i].texture)
      this.screens[i] = { texture, glass }
    }
    // The name needs the font, so draw the glass again once it is there.
    projects.forEach((project, i) => show(i, this.makeGlass(project, displayFont), true))
    const names = projects.map((p) => p.title).join('')
    await document.fonts.load(`700 200px ${displayFont}`, names).catch(() => {})
    if (this.dead) return
    projects.forEach((project, i) => {
      show(i, this.makeGlass(project, displayFont), true)
      if (!project.image) return
      const img = new Image()
      img.onload = () => {
        if (!this.dead) show(i, makeTexture(this.gl, img), false)
      }
      img.src = withBase(project.image)
    })
  }

  private draw(mesh: Mesh, mode: number) {
    this.gl.bindVertexArray(mesh.vao)
    this.gl.drawArrays(mode, 0, mesh.count)
  }

  private resize() {
    const w = Math.max(1, Math.round(this.canvas.clientWidth * this.scale))
    const h = Math.max(1, Math.round(this.canvas.clientHeight * this.scale))
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w
      this.canvas.height = h
    }
  }

  /** Lowers the resolution on machines that cannot keep up. */
  private adapt(dt: number) {
    if (performance.now() - this.started < 2500) return
    this.slow = dt > 0.026 ? this.slow + 1 : Math.max(0, this.slow - 1)
    if (this.slow < 45) return
    this.slow = 0
    if (this.scale > 1) this.scale = Math.max(1, this.scale * 0.8)
    else if (this.density > 0.35) this.density *= 0.75
    else this.scale = Math.max(0.75, this.scale * 0.9)
  }

  /** Each spot chases the one before it, so a quick sweep leaves a long tail. */
  private follow(touch: number[], dt: number) {
    const t = this.trail
    const [x, y, down] = touch
    // A new touch starts where the finger lands instead of flying in from the last one.
    if (down && t[2] < 0.02) for (let i = 0; i < 8; i++) t.set([x, y, 0], i * 3)
    const moved = Math.hypot(x - t[0], y - t[1])
    const strength = down ? Math.min(1.25, 0.6 + moved * 2.5) : 0
    for (let i = 0; i < 8; i++) {
      const k = 1 - Math.exp(-dt * (i ? 13 : 20))
      const from = i ? [t[i * 3 - 3], t[i * 3 - 2], t[i * 3 - 1]] : [x, y, strength]
      if (i || down) {
        t[i * 3] += (from[0] - t[i * 3]) * k
        t[i * 3 + 1] += (from[1] - t[i * 3 + 1]) * k
      }
      t[i * 3 + 2] += (from[2] - t[i * 3 + 2]) * (i ? k : 1 - Math.exp(-dt * (down ? 9 : 2.6)))
    }
  }

  private cameraAt(t: number, aspect: number) {
    const count = this.options.projects.length
    const { fall } = this
    const wide = aspect > 1.05
    const side = wide ? 2.5 : 0
    const drop = wide ? 0 : -1.1
    const workZ = wide ? 9.6 : 11
    const stops = [
      [0, 0, 15],
      [0, -3.2, 10.5],
      [0, ABOUT_Y + (wide ? -0.55 : -1.1), ABOUT_Z + (wide ? 8.4 : 10)],
      [0, ABOUT_Y + (wide ? -0.4 : -1), ABOUT_Z + (wide ? 7 : 9)],
      [-side, WORK_Y + drop, WORK_Z + workZ],
      [-side, WORK_Y + drop - fall, WORK_Z + workZ],
      [0, CONTACT_Y + 1.5 - fall, CONTACT_Z + 15],
      // Back where the dive began: just under the surface.
      [wide ? 0 : -2, -1.4, CONTACT_Z + 15],
    ]
    const i = Math.min(6, Math.floor(t))
    let k = t - i
    const pos = projectPosition(t, count)
    if (i === 4) k = pos / Math.max(1, count - 1)
    else if (i % 2) k = smooth(0, 1, k)
    else if (i === 6) k = ascent(t)
    const p = stops[i].map((a, n) => mix(a, stops[i + 1][n], k))
    // Between stops the camera noses down and sinks before it glides forward.
    let dive = i % 2 ? Math.sin(k * Math.PI) : 0
    if (i % 2) p[1] = mix(stops[i][1], stops[i + 1][1], 1 - (1 - k) ** 1.6)
    // On the way to the apps it first flies level through the figure, then dives.
    if (i === 3 && count) {
      const s = t - 3
      const after = smooth(0.5, 1, s)
      const beyond = ABOUT_Z - 4
      p[0] = mix(stops[3][0], stops[4][0], after)
      p[1] = mix(stops[3][1], stops[4][1], after)
      p[2] = mix(stops[3][2], beyond, smooth(0, 0.75, s)) + (stops[4][2] - beyond) * smooth(0.5, 1, s)
      dive = Math.sin(after * Math.PI)
    }
    // Without projects it is one long flight from the figure to the sea floor.
    if (!count && t > 3 && t < 6) {
      const far = flight(t)
      const way = stops[3].map((a, n) => mix(a, stops[6][n], n === 1 ? 1 - (1 - far) ** 1.6 : far))
      return { p: way, dive: Math.sin(far * Math.PI), climb: 0, plunge: 0, bank: 0 }
    }
    // On the way up it looks towards the light and drifts around the stream.
    const climb = i === 6 ? Math.sin(k * Math.PI) : 0
    p[0] += climb * (wide ? 2.4 : 1)
    // From one project to the next: nose down, through the grid, and level again.
    const plunge = i === 4 ? Math.sin((pos % 1) * Math.PI) : 0
    const bank = plunge * (Math.floor(pos) % 2 ? -1 : 1)
    p[0] += bank * (wide ? 1.3 : 0.5)
    p[2] -= plunge * 2.2
    return { p, dive, climb, plunge, bank }
  }

  render(t: number, time: number, dt: number, pointer: number[], touch: number[], speed: number, still: boolean) {
    const { gl, programs: P } = this
    if (gl.isContextLost()) return
    if (!still) this.adapt(dt)
    this.resize()
    if (this.born < 0 && this.word) this.born = time
    const { width, height } = this.canvas
    const aspect = width / height
    const ease = 1 - Math.exp(-dt * 4)
    this.mouse = this.mouse.map((m, i) => m + (pointer[i] - m) * ease)
    const [mx, my] = this.mouse
    this.follow(touch, dt)

    const { p: cam, dive, climb, plunge, bank } = this.cameraAt(t, aspect)
    // The camera's speed, for the streaks of a dive.
    if (this.before && dt > 0) {
      const settle = 1 - Math.exp(-dt * 14)
      this.velocity = this.velocity.map((v, n) => v + ((cam[n] - this.before![n]) / dt - v) * settle)
    }
    this.before = [...cam]
    cam[0] += mx * 0.45
    cam[1] += my * 0.25
    // Buoyancy: a slow rise and fall, as if hanging in the water.
    const sway = still ? 0 : 1
    cam[1] += Math.sin(time * 0.55) * 0.13 * sway
    cam[0] += Math.sin(time * 0.37) * 0.1 * sway
    const depth = clamp(-cam[1] / -CONTACT_Y)
    const pitch = -my * 0.02 - dive * 0.3 - plunge * 0.62 + climb * 0.34 + Math.sin(time * 0.43) * 0.007 * sway
    const fov = Math.PI / 4
    const uProj = perspective(fov, aspect, 0.1, 120)
    const uView = viewMatrix(cam, mx * 0.03, pitch, Math.sin(time * 0.31) * 0.012 * sway + bank * 0.13)
    const uPx = height / (2 * Math.tan(fov / 2))
    const shared = { uProj, uView, uCam: cam, uTime: time, uPx, uDpr: this.scale, uAspect: aspect, uRes: [width, height], 'uTrail[0]': this.trail }
    const span = 2 * Math.tan(fov / 2) * aspect
    const uWell = [0, CONTACT_Z, smooth(5.1, 6, t)]
    const uDeep = t < 4.5 ? 0 : this.fall
    const work = this.options.projects.length > 0
    const uStraight = work ? 0 : 1

    gl.viewport(0, 0, width, height)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    P.backdrop.use({
      ...shared,
      uDepth: depth,
      uPitch: pitch,
      uPool: [0, CONTACT_Z, smooth(6.2, 6.8, t)],
      uSurface: Math.max(0.5, SURFACE_Y - cam[1]),
      uGlow: !work && t > 3 && t < 6 ? mix(0.55, 0.95, flight(t)) : 0.75 + 0.2 * Math.cos(t * Math.PI),
      uCenter: [mx * 0.15 + (work && aspect > 1.05 ? 0.35 * smooth(3.4, 4, t) * (1 - smooth(5, 5.6, t)) : 0), 0.12 + my * 0.1],
    })
    this.draw(this.quad, gl.TRIANGLE_STRIP)

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    const rush = still ? 0 : smooth(3, 26, Math.hypot(...this.velocity)) * smooth(3.9, 4.02, t) * (1 - smooth(4.98, 5.1, t))
    P.stars.use({ ...shared, uSpeed: Math.max(speed, rush) })
    this.draw({ ...this.starMesh, count: Math.floor(this.starMesh.count * this.density) }, gl.POINTS)

    if (rush > 0.01) {
      P.streaks.use({ ...shared, uVel: this.velocity, uFade: rush })
      this.draw(this.streakMesh, gl.LINES)
    }

    // Ground under the whole dive. It gives way to the grid while the projects are on show.
    const ground = smooth(0.75, 1.35, t) * (1 - smooth(6.35, 6.7, t)) * (work ? 1 - smooth(3.6, 4, t) + smooth(5, 5.3, t) : 1)
    if (ground > 0.01) {
      P.valley.use({ ...shared, uDeep, uStraight, uWell, uFade: ground * (aspect > 1.05 ? 1 : 0.7) })
      this.draw(this.valleyMesh, gl.POINTS)
    }

    if (!still) this.school.update(dt, t, shared)
    // Fish away from the stream go in before the screens and the figure, which lie over them.
    if (this.school.open(t)) {
      gl.depthMask(true)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      this.school.draw('open', t, shared)
    }

    if (t > 4.95) {
      const fade = smooth(4.95, 5.35, t) * (aspect > 1.05 ? 1 : 0.6)
      const uAt = [0, cam[1], CONTACT_Z]
      // The school stays on the sea floor: on the climb you leave it below.
      gl.depthMask(true)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      this.school.draw('behind', t, shared)
      P.beam.use({ ...shared, uAt, uFade: fade * smooth(5.8, 6.5, t) })
      this.draw(this.quad, gl.TRIANGLE_STRIP)
P.strands.use({ ...shared, uAt, uDeep, uStraight, uWell, uFade: fade, uGrow: smooth(5.25, 6.3, t) })
      this.draw(this.strandMesh, gl.TRIANGLE_STRIP)
      this.school.draw('front', t, shared)
    }

    if (work && t > 3.1 && t < 5.7) this.drawWork(t, cam, aspect, span, shared)

    const figure = this.figure
    if (figure && t > 1.02 && t < 3.95) {
      const reach = Math.abs(cam[2] - ABOUT_Z) * Math.tan(fov / 2)
      // Keep it between the panels, or inside a narrow screen.
      const room = (aspect > 1.05 ? 7 * Math.min(0.29, 0.1 + 0.1 * aspect) : 9 * 0.72) * Math.tan(fov / 2) * aspect
      const fit = figure.reach > room ? room / figure.reach : 1
      // The near side looks bigger, so nudge it back to the middle.
      const aside = figure.reach && aspect > 1.05 ? room * 0.13 : 0
      // Until the pointer moves, and on touch screens, nothing presses on it.
      const untouched = pointer[0] === 0 && pointer[1] === 0
      const sway = figure.flat ? mx * 0.2 : mx * 0.35 + Math.sin(time * 0.25) * 0.06
      // The figure breaks up as the camera reaches it, and fades out behind.
      const shatter = smooth(2.98, 3.92, t)
      const values = {
        ...shared,
        uAt: [aside, ABOUT_Y, ABOUT_Z],
        uForm: this.posing ? this.posing.form : smooth(1.2, 1.95, t),
        uShatter: this.posing ? 0 : shatter,
        uTurn: figure.turn + (this.posing ? 0 : sway),
        uMouse: still || untouched || this.posing ? [99, 99] : [cam[0] - aside + mx * reach * aspect, cam[1] - ABOUT_Y + my * reach],
        uFlat: figure.flat ? 1 : 0,
        uPose: fit < 1 ? figure.pose.map((v) => v * fit) : figure.pose,
        uLift: [0, figure.lift, 0],
        uBase: figure.base,
        uBoth: figure.twoSided ? 1 : 0,
        uTint: figure.tint ?? [0, 0, 0],
        uMetal: figure.tint ? 1 : 0,
      }
      if (!figure.flat) {
        // Lay down depth first, so the far side and any inner parts stay hidden.
        gl.enable(gl.DEPTH_TEST)
        gl.depthMask(true)
        gl.clear(gl.DEPTH_BUFFER_BIT)
        gl.colorMask(false, false, false, false)
        P.figure.use({ ...values, uVeil: 1 })
        this.draw(figure.mesh, gl.POINTS)
        gl.colorMask(true, true, true, true)
        gl.depthMask(false)
      }
      P.figure.use({ ...values, uVeil: 0 })
      this.draw(figure.mesh, gl.POINTS)
      gl.disable(gl.DEPTH_TEST)
    }

    this.title[2] = 0
    if (this.word && t < 1.75 && cam[2] > 0.3) {
      const w = Math.min(26, (span * 15 * 0.9) / 0.64)
      // Tell the page where the letters end, so the byline can sit under them.
      {
        const v = [0, -this.word.below * (w / this.word.aspect), 0, 1]
        const m = [shared.uView, shared.uProj] as Float32Array[]
        const [cx, cy, , cw] = m.reduce((p, k) => [0, 1, 2, 3].map((r) => k[r] * p[0] + k[4 + r] * p[1] + k[8 + r] * p[2] + k[12 + r] * p[3]), v)
        this.title = [
          ((cx / cw + 1) / 2) * this.canvas.clientWidth,
          ((1 - cy / cw) / 2) * this.canvas.clientHeight,
          (still ? 1 : smooth(0, 3.2, time - this.born)) * smooth(0.3, 5, cam[2]) * (1 - smooth(1.1, 1.7, t)),
        ]
      }
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, this.word.texture)
      P.wordmark.use({
        ...shared,
        uTex: 0,
        uSize: [w, w / this.word.aspect],
        uLight: [0.5 + mx * 0.3 + Math.sin(time * 0.21) * 0.05, 0.56 + my * 0.16],
        uIn: still ? 1 : smooth(0, 3.2, time - this.born),
        uFade: smooth(0.3, 5, cam[2]),
        // The name surfaces once on arrival. With reduced motion it simply stays up.
        uRest: still ? 0.7 : surfacing(time - this.born) * 0.95,
      })
      this.draw(this.quad, gl.TRIANGLE_STRIP)
    }

    if (!still && !this.posing) {
      gl.blendFunc(gl.ONE, gl.ONE)
      this.sparks.follow(touch, aspect, time, dt)
      this.sparks.draw(time, aspect, this.scale)
    }
  }

  private drawWork(t: number, cam: number[], aspect: number, span: number, shared: Record<string, number | number[] | Float32Array>) {
    const { gl, programs: P } = this
    const { projects } = this.options
    const pos = projectPosition(t, projects.length)
    const fade = smooth(3.15, 3.8, t) * (1 - smooth(5.05, 5.5, t))
    const wide = aspect > 1.05
    const w = Math.min(wide ? 7.6 : 9, span * (wide ? 9.6 : 11) * (wide ? 0.52 : 0.88))
    const size = [w, w * 0.6]
    const y = WORK_Y + (wide ? 0.1 : 0.75)

    const last = projects.length - 1
    const gap = levelGap(projects.length)
    const place = (i: number) => {
      const off = i - pos
      const away = smooth(0, 1, Math.abs(off))
      // Each keeps its own depth, set back in the murk until you come level with it.
      return {
        away,
        at: [0, y - i * gap, WORK_Z - away * 3],
        turn: (wide ? 0.16 : 0) * (1 - away),
      }
    }

    const drawPanel = (i: number, mirror: boolean) => {
      const { away, at, turn } = place(i)
      if (mirror && away > 0.5) return
      const { texture, glass } = this.screens[i]
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      P.panel.use({
        ...shared,
        uTex: 0,
        uAt: at,
        uTurn: turn,
        uSize: size,
        uTint: projects[i].tint,
        uGlass: glass ? 1 : 0,
        uActive: 1 - away,
        uBlur: away,
        uFade: fade * (mirror ? 1 - smooth(0, 0.35, away) : 1),
        uMirror: mirror ? i * gap - FLOOR_Y : 0,
      })
      this.draw(this.panelMesh, gl.TRIANGLE_STRIP)
    }

    // Tell the page where the screen is, so it can be clicked.
    const active = clamp(Math.round(pos), 0, last)
    const focus = place(active)
    const spin = Math.cos(focus.turn)
    const project = (sx: number, sy: number) => {
      const v = [focus.at[0] + sx * spin * w * 0.5, focus.at[1] + sy * size[1] * 0.5, focus.at[2], 1]
      const m = [shared.uView, shared.uProj] as Float32Array[]
      const [cx, cy, , cw] = m.reduce((p, k) => [0, 1, 2, 3].map((r) => k[r] * p[0] + k[4 + r] * p[1] + k[8 + r] * p[2] + k[12 + r] * p[3]), v)
      return [((cx / cw + 1) / 2) * this.canvas.clientWidth, ((1 - cy / cw) / 2) * this.canvas.clientHeight]
    }
    const [left, top] = project(-1, 1)
    const [right, bottom] = project(1, -1)
    this.screen = [left, top, right - left, bottom - top]

    if (wide) projects.forEach((_, i) => drawPanel(i, true))
    // Every project has its own grid. You fall through one and the next comes up to meet you.
    projects.forEach((project, i) => {
      const off = pos - i
      const seen = off < 0 ? smooth(-1, -0.45, off) : 1 - smooth(0.6, 1, off)
      if (seen < 0.01) return
      P.floor.use({
        ...shared,
        uAt: [cam[0], FLOOR_Y - i * gap, WORK_Z - 8],
        uFocus: [0, WORK_Z],
        uTint: project.tint,
        // The ripple of your arrival, done by the time you are level.
        uHit: clamp((off + 0.62) / 0.6),
        uFade: fade * seen * (wide ? 1 : 0.45),
      })
      this.draw(this.quad, gl.TRIANGLE_STRIP)
    })

    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    projects
      .map((_, i) => i)
      .sort((a, b) => place(a).at[2] - place(b).at[2])
      .forEach((i) => drawPanel(i, false))
    gl.blendFunc(gl.ONE, gl.ONE)
  }
}
