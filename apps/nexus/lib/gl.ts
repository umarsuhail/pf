/* Small WebGL2 helpers, so the site needs no 3D library. */

export type Mat4 = Float32Array

export function perspective(fov: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1 / Math.tan(fov / 2)
  const m = new Float32Array(16)
  m[0] = f / aspect
  m[5] = f
  m[10] = (far + near) / (near - far)
  m[11] = -1
  m[14] = (2 * far * near) / (near - far)
  return m
}

/** View matrix for a camera at `p` that looks down -z, turned by yaw, pitch and roll. */
export function viewMatrix(p: number[], yaw: number, pitch: number, roll: number): Mat4 {
  const cy = Math.cos(yaw), sy = Math.sin(yaw)
  const cx = Math.cos(pitch), sx = Math.sin(pitch)
  const cz = Math.cos(roll), sz = Math.sin(roll)
  const right = [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz]
  const up = [-cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz]
  const back = [sy * cx, -sx, cy * cx]
  const m = new Float32Array(16)
  ;[right, up, back].forEach((axis, r) => {
    for (let c = 0; c < 3; c++) m[c * 4 + r] = axis[c]
    m[12 + r] = -(axis[0] * p[0] + axis[1] * p[1] + axis[2] * p[2])
  })
  m[15] = 1
  return m
}

export function multiply(a: Mat4, b: Mat4): Mat4 {
  const o = new Float32Array(16)
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]
  return o
}

type Value = number | number[] | Float32Array

export class Program {
  private program: WebGLProgram
  private uniforms = new Map<string, { loc: WebGLUniformLocation; type: number }>()

  constructor(private gl: WebGL2RenderingContext, vert: string, frag: string) {
    const head = '#version 300 es\nprecision highp float;\n'
    const program = gl.createProgram()!
    for (const [type, source] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, head + source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost())
        throw new Error(gl.getShaderInfoLog(shader) || 'Shader failed to compile')
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost())
      throw new Error(gl.getProgramInfoLog(program) || 'Program failed to link')
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) || 0
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(program, i)!
      this.uniforms.set(info.name, { loc: gl.getUniformLocation(program, info.name)!, type: info.type })
    }
    this.program = program
  }

  attribute(name: string) {
    return this.gl.getAttribLocation(this.program, name)
  }

  use(values: Record<string, Value>) {
    const gl = this.gl
    gl.useProgram(this.program)
    for (const key in values) {
      const u = this.uniforms.get(key)
      if (!u) continue
      const v = values[key]
      if (u.type === gl.SAMPLER_2D) gl.uniform1i(u.loc, v as number)
      else if (u.type === gl.FLOAT) gl.uniform1f(u.loc, v as number)
      else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.loc, v as number[])
      else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.loc, v as number[])
      else if (u.type === gl.FLOAT_MAT3) gl.uniformMatrix3fv(u.loc, false, v as number[])
      else if (u.type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(u.loc, false, v as Float32Array)
    }
  }
}

export type Mesh = { vao: WebGLVertexArrayObject; buffer: WebGLBuffer; count: number }

/** Interleaved float buffer to vertex array. `layout` lists [attribute, size]. */
export function makeMesh(
  gl: WebGL2RenderingContext,
  program: Program,
  data: Float32Array,
  layout: [string, number][],
): Mesh {
  const vao = gl.createVertexArray()!
  const buffer = gl.createBuffer()
  const stride = layout.reduce((n, [, size]) => n + size, 0)
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  let offset = 0
  for (const [name, size] of layout) {
    const loc = program.attribute(name)
    if (loc >= 0) {
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, offset * 4)
    }
    offset += size
  }
  gl.bindVertexArray(null)
  return { vao, buffer, count: data.length / stride }
}

export function dropMesh(gl: WebGL2RenderingContext, mesh: Mesh) {
  gl.deleteVertexArray(mesh.vao)
  gl.deleteBuffer(mesh.buffer)
}

export function makeTexture(gl: WebGL2RenderingContext, source: TexImageSource) {
  const texture = gl.createTexture()!
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return texture
}
