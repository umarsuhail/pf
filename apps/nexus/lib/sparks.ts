/* Sparkles thrown off by the cursor. Each one is written once, when it is born, and the
   graphics card works out where it is from its age. */

import { makeMesh, Program, type Mesh } from './gl'

/** How many can be alive at once, and how many a full sweep across the screen throws off. */
const MOST = 7000
const PER_SWEEP = 1900
const STRIDE = 8

export class Sparks {
  private data = new Float32Array(MOST * STRIDE).fill(-99)
  private mesh: Mesh
  private program: Program
  private next = 0
  private last?: number[]

  constructor(private gl: WebGL2RenderingContext) {
    this.program = new Program(gl, vert, frag)
    this.mesh = makeMesh(gl, this.program, this.data, [['aFrom', 2], ['aGo', 2], ['aBorn', 1], ['aRand', 3]])
  }

  /** Scatters sparkles along the way the cursor came since the last frame. */
  follow([x, y, down]: number[], aspect: number, time: number, dt: number) {
    const from = this.last
    this.last = down ? [x, y] : undefined
    if (!down || !from || dt <= 0) return
    const dx = (x - from[0]) * aspect, dy = y - from[1]
    const far = Math.hypot(dx, dy)
    if (far < 0.001) return
    const count = Math.min(420, Math.ceil((far / (2 * aspect)) * PER_SWEEP + Math.random()))
    // Some of the hand's speed is carried along, the rest bursts outwards.
    const push = Math.min(1, 0.9 / (far / dt)) * 0.16 / dt
    for (let i = 0; i < count; i++) {
      const k = Math.random(), a = Math.random() * Math.PI * 2, burst = 0.015 + 0.24 * Math.random() ** 4
      const off = 0.022 * Math.random() ** 2
      this.data.set([
        from[0] + (x - from[0]) * k + (Math.cos(a) * off) / aspect,
        from[1] + dy * k + Math.sin(a) * off,
        dx * push * Math.random() + Math.cos(a) * burst,
        dy * push * Math.random() + Math.sin(a) * burst,
        time - dt * (1 - k),
        Math.random(), Math.random(), Math.random(),
      ], this.next * STRIDE)
      this.next = (this.next + 1) % MOST
    }
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.mesh.buffer)
    this.gl.bufferSubData(this.gl.ARRAY_BUFFER, 0, this.data)
  }

  draw(time: number, aspect: number, dpr: number) {
    this.program.use({ uTime: time, uAspect: aspect, uDpr: dpr })
    this.gl.bindVertexArray(this.mesh.vao)
    this.gl.drawArrays(this.gl.POINTS, 0, MOST)
  }
}

const vert = `
in vec2 aFrom, aGo; in float aBorn; in vec3 aRand;
uniform float uTime, uAspect, uDpr;
out float vA, vStar; out vec3 vC;
void main(){
  float age = uTime - aBorn, life = .7 + 1.7 * aRand.x * aRand.x, k = age / life;
  if(k < 0. || k > 1.){ gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; }
  // Water stops them quickly; then they waver and float up.
  vec2 p = aGo * (1. - exp(-age * 3.2)) / 3.2;
  p += vec2(sin(age * 3.4 + aRand.y * 40.) * .010 * age, age * age * .016 + age * .012);
  gl_Position = vec4(aFrom + p / vec2(uAspect, 1.), 0., 1.);
  // Each one flashes at its own moment instead of glowing evenly.
  float flash = pow(.5 + .5 * sin(uTime * (7. + 9. * aRand.y) + aRand.z * 60.), 5.);
  vStar = step(.94, aRand.z);
  vA = (.55 + 2.2 * flash) * smoothstep(0., .04, k) * pow(1. - k, 1.3);
  vC = aRand.y < .5 ? vec3(.38,.72,1.) : aRand.y < .94 ? vec3(.86,.96,1.) : vec3(1.,.66,.78);
  gl_PointSize = mix(1.3 + 1.1 * aRand.x, 5. + 6. * flash, vStar) * uDpr;
}`

const frag = `
in float vA, vStar; in vec3 vC; out vec4 o;
void main(){
  vec2 p = abs(gl_PointCoord - .5) * 2.;
  float dot_ = smoothstep(1.1, .4, length(p));
  // The few larger ones are a pinprick with four hair-thin rays.
  float rays = (exp(-p.x * 11.) * exp(-p.y * 2.4) + exp(-p.y * 11.) * exp(-p.x * 2.4)) * smoothstep(1., .5, max(p.x, p.y)) * 1.5 + exp(-dot(p, p) * 22.);
  o = vec4(vC * vA * mix(dot_, rays, vStar), 0.);
}`
