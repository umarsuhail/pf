'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { bake, decodeDots, encodeDots, restPose, slug, type Pose } from '@/lib/dots'
import type { LoadedModel } from '@/lib/loadModel'
import { site } from '@/lib/site'
import { World } from '@/lib/world'
import { withBase } from '@/lib/base'
import './studio.css'

const DOTS = 80000
const accept = '.glb,.gltf,.obj,.fbx,.stl,.ply,.zip,.mtl,.bin,.png,.jpg,.jpeg,.webp'
/** Turned like the sculpted head, so the light catches the front edge. */
const start: Pose = { ...restPose, turn: -50 }

const sliders: { key: keyof Pose; label: string; min: number; max: number; step: number }[] = [
  { key: 'turn', label: 'Turn', min: -180, max: 180, step: 1 },
  { key: 'tilt', label: 'Tilt', min: -180, max: 180, step: 1 },
  { key: 'roll', label: 'Roll', min: -180, max: 180, step: 1 },
  { key: 'size', label: 'Size', min: 0.4, max: 2.5, step: 0.01 },
  { key: 'height', label: 'Height', min: -2, max: 2, step: 0.01 },
  { key: 'fade', label: 'Fade the bottom', min: 0, max: 1, step: 0.01 },
]

type Shelf = { current: string; models: string[] }
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180

export default function Studio() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const world = useRef<World>(undefined)
  const gathered = useRef(0)
  const [model, setModel] = useState<LoadedModel>()
  const [pose, setPose] = useState(start)
  const [twoSided, setTwoSided] = useState(false)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const [shelf, setShelf] = useState<Shelf>()
  const [broken, setBroken] = useState(false)

  useEffect(() => {
    let frame = 0
    let last = performance.now()
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let scene: World
    try {
      scene = new World(canvas.current!, {
        wordmark: site.wordmark, displayFont: 'sans-serif', portrait: '', figure: '', projects: site.projects,
      })
    } catch {
      setBroken(true)
      return
    }
    scene.posing = { form: 0 }
    world.current = scene
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      gathered.current = calm ? 1 : Math.min(1, gathered.current + dt * 0.6)
      scene.posing!.form = gathered.current
      scene.render(2.5, calm ? 12 : now / 1000, dt, [0, 0], [0, 0, 0], 0, calm)
    }
    frame = requestAnimationFrame(tick)
    fetch(withBase('/api/models')).then((r) => (r.ok ? r.json() : undefined)).then(setShelf).catch(() => {})
    return () => {
      cancelAnimationFrame(frame)
      scene.destroy()
    }
  }, [])

  useEffect(() => world.current?.setPose(pose, twoSided), [pose, twoSided, model])

  const open = useCallback(async (files: File[]) => {
    if (!files.length) return
    setBusy(true)
    setStatus('Reading the model…')
    try {
      const { loadModel } = await import('@/lib/loadModel')
      const loaded = await loadModel(files, DOTS)
      gathered.current = 0
      world.current?.setFigure(loaded.points)
      setPose(start)
      setTwoSided(loaded.twoSided)
      setModel(loaded)
      setStatus('')
    } catch (error) {
      console.warn(error)
      setStatus(`Could not open that. ${error instanceof Error ? error.message : ''}`)
    } finally {
      setBusy(false)
    }
  }, [])

  const file = () => encodeDots(bake(model!.points, pose), twoSided)

  const send = async (init: RequestInit, query = '') => {
    setBusy(true)
    try {
      const answer = await fetch(withBase(`/api/models${query}`), init)
      const result = await answer.json()
      if (!answer.ok) throw new Error(result.error)
      setShelf(result)
      return true
    } catch (error) {
      setStatus(`Not saved. ${error instanceof Error ? error.message : ''}`)
    } finally {
      setBusy(false)
    }
  }

  const save = async () => {
    if (await send({ method: 'POST', body: file() }, `?name=${encodeURIComponent(slug(model!.name))}`))
      setStatus('Saved. It is now the figure on your site.')
  }

  const use = async (name: string) => {
    if (!(await send({ method: 'PUT', body: JSON.stringify({ model: name }) }))) return
    setModel(undefined)
    gathered.current = 0
    if (name) {
      const { points, twoSided: both, tint } = decodeDots(await (await fetch(withBase(`/models/${name}?v=${Date.now()}`))).arrayBuffer())
      world.current?.setFigure(points, { twoSided: both, tint })
    } else world.current?.showHead()
    setStatus(name ? 'This one is on your site now.' : 'The sculpted head is back on your site.')
  }

  const download = () => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([file()]))
    link.download = `${slug(model!.name)}.dots`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  const drag = (e: PointerEvent) => {
    if (!model || !e.buttons) return
    setPose((p) => ({ ...p, turn: Math.round(wrap(p.turn + e.movementX * 0.4)), tilt: Math.round(wrap(p.tilt + e.movementY * 0.4)) }))
  }

  const live = shelf?.current.replace(/^\/models\/|\?.*$/g, '') ?? ''

  return (
    <main
      className={`studio ${over ? 'over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        open([...e.dataTransfer.files])
      }}
    >
      <div className="stage">
        <canvas
          ref={canvas}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={drag}
          aria-label="Preview of the model as particles"
          role="img"
        />
        {!model && !busy && !live && (
          <p className="invite">{broken ? 'This browser cannot draw the scene. WebGL2 is needed.' : 'Drop a 3D model here'}</p>
        )}
      </div>

      <div className="desk">
        <Link href="/">Back to the site</Link>
        <h1>Model studio</h1>

        <label className={`launch pick ${busy ? 'wait' : ''}`}>
          {busy ? 'Working…' : model ? 'Open another model' : 'Open a model'}
          <input type="file" multiple accept={accept} disabled={busy || broken} onChange={(e) => {
            open([...(e.target.files ?? [])])
            e.target.value = ''
          }} />
        </label>
        <p className="note">
          GLB, GLTF, OBJ, FBX, STL or PLY, or a zip of them. Pick loose textures together with the model. It stays in this browser.
        </p>
        <p className="status" role="status">{status}</p>

        {model && (
          <>
            <h2>{model.name}</h2>
            <p className="note">{model.triangles ? `${model.triangles.toLocaleString('en')} triangles` : 'Point cloud'}. Drag the model to turn it.</p>
            <div className="sliders">
              {sliders.map(({ key, label, ...range }) => (
                <label key={key}>
                  <span>{label}</span>
                  <output>{range.step === 1 ? `${pose[key]}°` : `${Math.round(pose[key] * 100)}%`}</output>
                  <input type="range" {...range} value={pose[key]} onChange={(e) => {
                    const value = Number(e.target.value)
                    setPose((p) => ({ ...p, [key]: value }))
                  }} />
                </label>
              ))}
            </div>
            <label className="tick">
              <input type="checkbox" checked={twoSided} onChange={(e) => setTwoSided(e.target.checked)} />
              Draw both sides, if parts are missing
            </label>
            <div className="row">
              <button onClick={() => setPose((p) => ({ ...p, tilt: wrap(p.tilt - 90) }))}>Stand it up</button>
              <button onClick={() => setPose(start)}>Reset</button>
              <button onClick={download}>Download dots</button>
            </div>
            {shelf && (
              <button className="launch" onClick={save} disabled={busy}>
                Use on the site
              </button>
            )}
          </>
        )}

        {shelf && (
          <section>
            <h2>On the shelf</h2>
            <ul>
              {['', ...shelf.models].map((name) => (
                <li key={name}>
                  <button aria-pressed={live === name} disabled={busy} onClick={() => use(name)}>
                    {name ? name.replace(/\.dots$/, '') : 'Sculpted head'}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  )
}
