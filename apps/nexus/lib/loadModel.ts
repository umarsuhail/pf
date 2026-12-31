/* Reads a 3D file in the browser and turns it into dots. Only the studio imports this,
   so visitors to the site never download the loaders. */

import * as THREE from 'three'
import { fit, orient, sampleCloud, sampleSurface, type Part } from './dots'

export const kinds = ['glb', 'gltf', 'obj', 'fbx', 'stl', 'ply']

export type LoadedModel = { name: string; triangles: number; twoSided: boolean; points: Float32Array }

const extension = (name: string) => name.split('.').pop()!.toLowerCase()
const leaf = (path: string) => decodeURIComponent(path).split(/[\\/]/).pop()!.toLowerCase()

async function unpack(files: File[]) {
  const out: File[] = []
  for (const file of files) {
    if (extension(file.name) !== 'zip') {
      out.push(file)
      continue
    }
    const { unzipSync } = await import('three/examples/jsm/libs/fflate.module.js')
    const inside = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: (f: { name: string }) => !/(^|\/)(__MACOSX|\.)/.test(f.name) && !f.name.endsWith('/'),
    }) as Record<string, Uint8Array<ArrayBuffer>>
    for (const path in inside) out.push(new File([inside[path]], path.split('/').pop()!))
  }
  return out
}

export async function loadModel(picked: File[], count: number): Promise<LoadedModel> {
  const files = await unpack(picked)
  const main = kinds.flatMap((k) => files.filter((f) => extension(f.name) === k))[0]
  if (!main) throw new Error(`No 3D model in there. Use one of: ${kinds.join(', ')}, or a zip of them.`)

  // Textures and buffers named inside the model resolve to the files dropped with it.
  const urls = new Map(files.map((f) => [f.name.toLowerCase(), URL.createObjectURL(f)]))
  const manager = new THREE.LoadingManager()
  manager.setURLModifier((url) => (/^(blob|data):/.test(url) && !urls.has(leaf(url)) ? url : urls.get(leaf(url)) ?? url))
  const settled = new Promise<void>((done) => {
    manager.onLoad = () => done()
  })
  try {
    const root = await parse(main, files, manager).catch((cause) => {
      throw new Error('The file may be damaged, or it uses a feature this page cannot read.', { cause })
    })
    // Some loaders hand back the model before its textures have arrived.
    await Promise.race([settled, new Promise((done) => setTimeout(done, 1500))])
    root.updateMatrixWorld(true)
    const { points, triangles, cloud } = toDots(root, count)
    const open = orient(points)
    return { name: main.name, triangles, twoSided: open || cloud, points: fit(points) }
  } finally {
    urls.forEach((url) => URL.revokeObjectURL(url))
  }
}

async function parse(main: File, files: File[], manager: THREE.LoadingManager): Promise<THREE.Object3D> {
  switch (extension(main.name)) {
    case 'glb':
    case 'gltf': {
      const [{ GLTFLoader }, { DRACOLoader }, { MeshoptDecoder }] = await Promise.all([
        import('three/examples/jsm/loaders/GLTFLoader.js'),
        import('three/examples/jsm/loaders/DRACOLoader.js'),
        import('three/examples/jsm/libs/meshopt_decoder.module.js'),
      ])
      const draco = new DRACOLoader()
      const loader = new GLTFLoader(manager).setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder)
      try {
        return (await loader.parseAsync(await main.arrayBuffer(), '')).scene
      } finally {
        draco.dispose()
      }
    }
    case 'obj': {
      const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js')
      const loader = new OBJLoader(manager)
      const mtl = files.find((f) => extension(f.name) === 'mtl')
      if (mtl) {
        const { MTLLoader } = await import('three/examples/jsm/loaders/MTLLoader.js')
        const materials = new MTLLoader(manager).parse(await mtl.text(), '')
        materials.preload()
        loader.setMaterials(materials)
      }
      return loader.parse(await main.text())
    }
    case 'fbx': {
      const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
      return new FBXLoader(manager).parse(await main.arrayBuffer(), '')
    }
    case 'stl': {
      const { STLLoader } = await import('three/examples/jsm/loaders/STLLoader.js')
      const mesh = new THREE.Mesh(new STLLoader().parse(await main.arrayBuffer()))
      mesh.rotation.x = -Math.PI / 2 // Printing files point up along z.
      return mesh
    }
    default: {
      const { PLYLoader } = await import('three/examples/jsm/loaders/PLYLoader.js')
      const geometry = new PLYLoader().parse(await main.arrayBuffer())
      return geometry.index ? new THREE.Mesh(geometry) : new THREE.Points(geometry)
    }
  }
}

function toDots(root: THREE.Object3D, count: number) {
  const parts: Part[] = []
  const loose: number[] = []
  root.traverse((node) => {
    if (node instanceof THREE.Mesh) parts.push(...meshParts(node))
    else if (node instanceof THREE.Points) {
      const at = node.geometry.getAttribute('position')
      const v = new THREE.Vector3()
      for (let i = 0; i < at.count; i++) loose.push(...v.fromBufferAttribute(at, i).applyMatrix4(node.matrixWorld).toArray())
    }
  })
  const triangles = parts.reduce((n, p) => n + p.triangles, 0)
  if (triangles) return { points: sampleSurface(parts, count), triangles, cloud: false }
  return { points: sampleCloud(loose, count), triangles: 0, cloud: true }
}

function meshParts(mesh: THREE.Mesh): Part[] {
  const geometry = mesh.geometry as THREE.BufferGeometry
  const position = geometry.getAttribute('position')
  if (!position) return []
  const normal = geometry.getAttribute('normal')
  const index = geometry.index
  const corners = index ? index.count : position.count
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
  // Posed characters move their vertices, so their stored normals no longer fit.
  const posed = mesh instanceof THREE.SkinnedMesh || !!mesh.morphTargetInfluences?.some(Boolean)
  const groups = geometry.groups.length && Array.isArray(mesh.material)
    ? geometry.groups
    : [{ start: 0, count: corners, materialIndex: 0 }]
  const copies = mesh instanceof THREE.InstancedMesh ? mesh.count : 1
  const vertex = (i: number) => (index ? index.getX(i) : i)
  const v = new THREE.Vector3()
  const parts: Part[] = []

  for (let copy = 0; copy < copies; copy++) {
    const world = mesh.matrixWorld.clone()
    if (mesh instanceof THREE.InstancedMesh) {
      const own = new THREE.Matrix4()
      mesh.getMatrixAt(copy, own)
      world.multiply(own)
    }
    const turn = new THREE.Matrix3().getNormalMatrix(world)
    // A mirrored part has its winding reversed; swapping two corners puts it back.
    const mirrored = world.determinant() < 0
    for (const group of groups) {
      const material = materials[group.materialIndex ?? 0]
      if (!material || material.visible === false) continue
      const end = Math.min(corners, group.start + group.count)
      const pick = (t: number, k: number) => vertex(group.start + t * 3 + (mirrored && k ? 3 - k : k))
      const light = brightness(geometry, material)
      parts.push({
        triangles: Math.max(0, Math.floor((end - group.start) / 3)),
        corner(t, k, out) {
          const i = pick(t, k)
          mesh.getVertexPosition(i, v).applyMatrix4(world)
          out[0] = v.x; out[1] = v.y; out[2] = v.z
          if (normal && !posed) v.fromBufferAttribute(normal, i).applyMatrix3(turn).normalize()
          else v.set(0, 0, 0)
          out[3] = v.x; out[4] = v.y; out[5] = v.z
        },
        shade: light && ((t, a, b, c) => light(pick(t, 0), pick(t, 1), pick(t, 2), a, b, c)),
      })
    }
  }
  return parts
}

/** How bright the material is at a spot, from its texture, vertex colours and base colour. */
function brightness(geometry: THREE.BufferGeometry, material: THREE.Material) {
  const { map, color, vertexColors } = material as THREE.MeshStandardMaterial
  const base = color ? luma(color.r, color.g, color.b) : 1
  const uv = geometry.getAttribute(map && map.channel > 0 ? `uv${map.channel}` : 'uv')
  const paint = geometry.getAttribute('color')
  const texture = map && uv ? readPixels(map) : undefined
  map?.updateMatrix()
  return (i: number, j: number, k: number, a: number, b: number, c: number) => {
    let l = base
    if (paint && (vertexColors || !map))
      l *= luma(
        paint.getX(i) * a + paint.getX(j) * b + paint.getX(k) * c,
        paint.getY(i) * a + paint.getY(j) * b + paint.getY(k) * c,
        paint.getZ(i) * a + paint.getZ(j) * b + paint.getZ(k) * c,
      )
    if (texture && map) {
      const at = new THREE.Vector2(
        uv.getX(i) * a + uv.getX(j) * b + uv.getX(k) * c,
        uv.getY(i) * a + uv.getY(j) * b + uv.getY(k) * c,
      )
      l *= texture(map.transformUv(at))
    }
    return 0.25 + 0.75 * Math.sqrt(Math.max(0, l))
  }
}

const luma = (r: number, g: number, b: number) => r * 0.3 + g * 0.59 + b * 0.11

function readPixels(map: THREE.Texture) {
  const image = map.image as CanvasImageSource & { width: number; height: number }
  if (!image?.width) return undefined
  const canvas = document.createElement('canvas')
  const w = (canvas.width = Math.min(1024, image.width))
  const h = (canvas.height = Math.max(1, Math.round((w * image.height) / image.width)))
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  try {
    ctx.drawImage(image, 0, 0, w, h)
  } catch {
    return undefined // Compressed textures cannot be read; the shape still can.
  }
  const px = ctx.getImageData(0, 0, w, h).data
  // transformUv has already wrapped and flipped the coordinates.
  return (at: THREE.Vector2) => {
    const x = Math.min(w - 1, Math.max(0, Math.floor(at.x * w)))
    const y = Math.min(h - 1, Math.max(0, Math.floor(at.y * h)))
    const i = (y * w + x) * 4
    return luma(px[i], px[i + 1], px[i + 2]) / 255
  }
}
