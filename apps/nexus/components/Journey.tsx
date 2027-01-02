'use client'

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import CaseStudy from '@/components/CaseStudy'
import figure from '@/content/figure.json'
import { site } from '@/lib/site'
import { clamp, metres, projectPosition, readScroll, smooth, toTime, visibility } from '@/lib/timeline'
import { World } from '@/lib/world'

const { hero, about, projects, contact } = site

/** With an empty project list the Apps section and its menu entry disappear. */
const work = projects.length > 0

/** `at` is the stop's place in the timeline: see timeline.ts. */
const stops = [
  { id: 'home', label: 'Home', at: 0 },
  { id: 'about', label: 'About', at: 1 },
  { id: 'work', label: 'Apps', at: 2 },
  { id: 'contact', label: 'Contact', at: 3 },
].filter((s) => work || s.id !== 'work')

export default function Journey() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const main = useRef<HTMLElement>(null)
  const track = useRef<HTMLSpanElement>(null)
  const depth = useRef<HTMLSpanElement>(null)
  const index = useRef<HTMLDivElement>(null)
  const [stop, setStop] = useState(0)
  const [project, setProject] = useState(0)
  const [live, setLive] = useState(false)
  const [reading, setReading] = useState<number>()

  useEffect(() => startJourney(canvas, main, track, depth, setStop, setProject, setLive), [])

  // With many projects the row of names scrolls sideways; keep the current one in view.
  useEffect(() => {
    const now = index.current?.children[project] as HTMLElement | undefined
    if (now) index.current!.scrollTo({ left: now.offsetLeft - (index.current!.clientWidth - now.offsetWidth) / 2 })
  }, [project])

  const goToProject = (i: number) => {
    const work = document.getElementById('work')!
    const pin = work.offsetHeight - window.innerHeight
    window.scrollTo({
      top: work.offsetTop + (pin * i) / Math.max(1, projects.length - 1),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  return (
    <>
      <canvas ref={canvas} className="scene" aria-hidden="true" />

      <header className="bar">
        <a className="mark" href="#home">
          {site.name}
        </a>
        <nav aria-label="Main">
          {stops.map((s) => (
            <a key={s.id} href={`#${s.id}`} aria-current={stop === s.at ? 'true' : undefined}>
              {s.label}
            </a>
          ))}
          <span ref={track} className="track" aria-hidden="true" />
        </nav>
      </header>

      <p className="depth" aria-hidden="true">
        <span ref={depth}>3</span> m deep
      </p>

      <main ref={main}>
        <section id="home" className="stop home">
          <div className="pin">
            <div className="layer">
              <h1>
                <span className="fallback">{site.wordmark}</span>
                <span className="sr">{site.title}</span>
              </h1>
              <p className="byline">{hero.byline}</p>
              <a className="launch" href="#about">
                {hero.button}
              </a>
              <p className="hint">{hero.hint}</p>
            </div>
          </div>
        </section>

        <section id="about" className="stop about">
          <div className="pin">
            <div className="layer">
              <div className="panel left">
                <h2>{about.heading}</h2>
                <p>{about.body}</p>
              </div>
              <div className="panel right">
                <ul>
                  {about.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
                <dl>
                  {about.facts.map((fact) => (
                    <div key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>

        {work && (
          <section
            id="work"
            className="stop work"
            style={{ '--count': projects.length } as CSSProperties}
          >
            <div className="pin">
              <div className="layer">
                <h2 className="sr">Apps and packages</h2>
                <div className="captions">
                  {projects.map((p, i) => (
                    <article key={p.title} className={i === project ? 'on' : ''} inert={live && i !== project}>
                      <h3>{p.title}</h3>
                      <p>{p.summary}</p>
                      <dl>
                        {p.facts.map((fact) => (
                          <div key={fact.label}>
                            <dt>{fact.label}</dt>
                            <dd>{fact.value}</dd>
                          </div>
                        ))}
                      </dl>
                      <div className="actions">
                        {p.launch && (
                          <a className="launch" href={p.launch} target="_blank" rel="noreferrer">
                            Open app<span className="sr">: {p.title}</span>
                          </a>
                        )}
                        <button className="launch" onClick={() => setReading(i)}>
                          What it does<span className="sr">: {p.title}</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
                {/* Sits over the 3D screen, for the mouse. The button beside it does the same. */}
                <button className="screen" tabIndex={-1} aria-hidden="true" onClick={() => setReading(project)} />
                <div ref={index} className="index" role="group" aria-label="Apps">
                  {projects.map((p, i) => (
                    <button key={p.title} aria-pressed={i === project} onClick={() => goToProject(i)}>
                      {p.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        <section className={`stop contact ${work ? '' : 'after-flight'}`}>
          {/* The menu goes to the top of the climb, where the text is. */}
          <span id="contact" className="landing" />
          <div className="pin">
            <div className="layer">
              <div className="ask">
                <h2>{contact.heading}</h2>
                <p>{contact.body}</p>
              </div>
              <div className="reach">
                <a className="mail" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
                <ul>
                  {contact.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} target="_blank" rel="noreferrer">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <CaseStudy project={reading === undefined ? undefined : projects[reading]} onClose={() => setReading(undefined)} />
    </>
  )
}

/** Runs the scene and keeps the text in step with it. Returns the clean-up. */
function startJourney(
  canvas: RefObject<HTMLCanvasElement | null>,
  main: RefObject<HTMLElement | null>,
  track: RefObject<HTMLSpanElement | null>,
  depth: RefObject<HTMLSpanElement | null>,
  setStop: (i: number) => void,
  setProject: (i: number) => void,
  setLive: (on: boolean) => void,
) {
  const root = document.documentElement
  const sections = [...main.current!.querySelectorAll<HTMLElement>('.stop')]
  const layers = sections.map((s) => s.querySelector<HTMLElement>('.layer')!)
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const pointer = [0, 0]
  // x, y and whether something is touching the scene: this drives the glaze.
  const touch = [0, 0, 0]
  let world: World | undefined
  let frame = 0
  let last = performance.now()
  let scroll = readScroll(sections)

  const open = () => {
    try {
      world = new World(canvas.current!, {
        wordmark: site.wordmark,
        displayFont: getComputedStyle(root).getPropertyValue('--display') || 'sans-serif',
        portrait: site.portrait,
        figure: figure.src,
        projects,
      })
      root.classList.add('live')
      setLive(true)
    } catch (error) {
      // Without WebGL the page stays a plain, readable site.
      console.warn(error)
    }
  }
  open()

  // Phones and sleeping laptops can take the graphics away. Build the scene again when they return.
  const onLost = (e: Event) => {
    e.preventDefault()
    world?.destroy()
    world = undefined
    root.classList.remove('live')
    setLive(false)
  }
  const scene = canvas.current!
  scene.addEventListener('webglcontextlost', onLost)
  scene.addEventListener('webglcontextrestored', open)

  const place = (at: { clientX: number; clientY: number }) => {
    touch[0] = (at.clientX / window.innerWidth) * 2 - 1
    touch[1] = 1 - (at.clientY / window.innerHeight) * 2
    touch[2] = 1
  }
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    place(e)
    pointer[0] = touch[0]
    pointer[1] = touch[1]
  }
  // Touch events keep coming while the page scrolls; pointer events do not.
  const onTouch = (e: TouchEvent) => place(e.touches[0])
  const release = () => {
    touch[2] = 0
  }

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    const target = readScroll(sections)
    const before = scroll
    scroll = calm.matches ? target : scroll + (target - scroll) * (1 - Math.exp(-dt * 6))
    if (Math.abs(target - scroll) < 0.0004) scroll = target
    const speed = calm.matches || dt === 0 ? 0 : Math.abs(scroll - before) / dt
    const t = toTime(scroll, work)

    layers.forEach((layer, i) => {
      const v = world ? visibility(stops[i].at, t) : 1
      layer.style.setProperty('--v', v.toFixed(3))
      layer.classList.toggle('off', v < 0.35)
    })
    if (world) {
      // The byline follows the underwater name: placed under its letters and
      // fading with it (World.title is updated by render, a frame behind).
      const [tx, ty, ta] = world.title
      layers[0].style.setProperty('--tx', `${tx.toFixed(1)}px`)
      layers[0].style.setProperty('--ty', `${ty.toFixed(1)}px`)
      layers[0].style.setProperty('--ta', ta.toFixed(3))
    }
    layers[1].style.setProperty('--k', clamp(t - 2).toFixed(3))
    // Past the middle of About the panels sink away into the water as the
    // camera presses on to the figure, and they are gone by the time it
    // bursts (the shatter runs 2.98 to 3.92 in world.ts).
    layers[1].style.setProperty('--sink', (world ? smooth(2.45, 3.05, t) : 0).toFixed(3))
    layers[1].style.setProperty('--burst', (world ? smooth(2.98, 3.28, t) : 0).toFixed(3))
    layers[1].style.setProperty('--mx', String(calm.matches ? 0 : pointer[0]))
    track.current?.style.setProperty('--t', (scroll / (stops.length * 2 - 1)).toFixed(4))
    if (depth.current) depth.current.textContent = String(metres(t, work))
    setStop(stops[Math.min(stops.length - 1, Math.floor((scroll + 0.6) / 2))].at)
    if (work) {
      const at = projectPosition(t, projects.length)
      setProject(Math.round(at))
      layers[2].style.setProperty('--settled', smooth(0.34, 0.08, Math.abs(at - Math.round(at))).toFixed(3))
      if (world && t > 3.1 && t < 5.7)
        world.screen.forEach((v, i) => layers[2].style.setProperty(`--s${i}`, `${v.toFixed(1)}px`))
    }
    world?.render(t, calm.matches ? 12 : now / 1000, dt, calm.matches ? [0, 0] : pointer, calm.matches ? [0, 0, 0] : touch, speed, calm.matches)
  }

  window.addEventListener('pointermove', onPointer, { passive: true })
  window.addEventListener('touchstart', onTouch, { passive: true })
  window.addEventListener('touchmove', onTouch, { passive: true })
  window.addEventListener('touchend', release)
  window.addEventListener('touchcancel', release)
  root.addEventListener('pointerleave', release)
  frame = requestAnimationFrame(tick)

  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('pointermove', onPointer)
    window.removeEventListener('touchstart', onTouch)
    window.removeEventListener('touchmove', onTouch)
    window.removeEventListener('touchend', release)
    window.removeEventListener('touchcancel', release)
    root.removeEventListener('pointerleave', release)
    scene.removeEventListener('webglcontextlost', onLost)
    scene.removeEventListener('webglcontextrestored', open)
    world?.destroy()
    root.classList.remove('live')
  }
}
