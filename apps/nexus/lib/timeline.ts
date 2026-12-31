/* The page is one trip through four stops. `t` runs from 0 to 7:
     0-1 hero     1-2 travel   2-3 about   3-4 travel
     4-5 work     5-6 travel   6-7 contact, which rises from the floor to the surface
   Even stretches are pinned sections, odd stretches are the flight between them.
   Without projects there is no work stop: one long flight joins 3 to 6. */

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const smooth = (a: number, b: number, x: number) => {
  const k = clamp((x - a) / (b - a))
  return k * k * (3 - 2 * k)
}

/** How far down the page we are: 0-1 in the first section, 1-2 on the way to the next, and so on. */
export function readScroll(sections: HTMLElement[]) {
  const vh = window.innerHeight
  for (let i = 0; i < sections.length; i++) {
    const box = sections[i].getBoundingClientRect()
    const pin = Math.max(1, box.height - vh)
    if (-box.top <= pin || i === sections.length - 1) {
      return i * 2 + clamp(-box.top / pin)
    }
    const flown = -box.top - pin
    const way = vh + sections[i + 1].getBoundingClientRect().top - box.bottom
    if (flown < way) return i * 2 + 1 + flown / way
  }
  return 0
}

/** Where the long flight steps over the work stop, as a share of the way. */
const STEP = 0.4

/** Turns the scroll position into `t`. */
export function toTime(scroll: number, work: boolean) {
  if (work || scroll <= 3) return scroll
  if (scroll >= 4) return scroll + 2
  const k = smooth(3, 4, scroll)
  return k < STEP ? 3 + k / STEP : 5 + (k - STEP) / (1 - STEP)
}

/** Progress of that long flight at time t, from 0 to 1. */
export const flight = (t: number) =>
  t <= 3 ? 0 : t >= 6 ? 1 : t < 5 ? Math.min(1, t - 3) * STEP : STEP + (t - 5) * (1 - STEP)

/** Depth shown to the visitor, in metres. */
export const metres = (t: number, work = true) => {
  if (!work && t > 3 && t < 6) t = 3 + flight(t) * 3
  return Math.round(t > 6 ? mix(200, 3, ascent(t)) : 3 + (clamp(t, 0, 6) / 6) ** 1.35 * 197)
}

/** The way back up during the last section, from 0 on the sea floor to 1 under the surface. */
export const ascent = (t: number) => smooth(6.08, 6.86, t)

/** The name rises to full light once on arrival, then settles back. */
export const surfacing = (seconds: number) => smooth(0.7, 2.4, seconds) * (1 - smooth(3.6, 6, seconds))

/** How visible each section's text is at time t. */
export function visibility(i: number, t: number) {
  const inn = i === 0 ? 1 : i === 3 ? smooth(6.66, 6.88, t) : smooth(i * 2 - 0.32, i * 2 + 0.06, t)
  const out = i === 3 ? 0 : smooth(i * 2 + (i === 0 ? 0.55 : 0.93), i * 2 + 1.3, t)
  return inn * (1 - out)
}

/** Position along the row of projects, resting on each one. */
export function projectPosition(t: number, count: number) {
  const f = clamp(t - 4) * (count - 1)
  const i = Math.min(Math.floor(f), count - 2)
  if (count < 2) return 0
  return i + smooth(0.22, 0.78, f - i)
}
