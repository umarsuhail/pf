<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# The flight is a comic

`/` is not a scrolling portfolio with a space theme on top of it. It is one
continuous journey, and every screen is a panel of it. Written down here
because none of it is derivable from the code: the code can tell you a card
fades between two progress values, not that the card is a place the traveller
arrives at.

**The story is Umar's, and Umar writes it.** This section records the frame it
gets written into and the facts already fixed by the build. Do not invent
plot, dialogue or captions — if a panel needs words that are not yet written,
leave the placeholder and say so.

## The panels, in order

The route is fixed by `sectionProgressMap` in `app/data/sections.ts`. Progress
is flight *time*, normalised 0..1, and every visual in the flight is a pure
function of it. How much scrolling each leg of that time costs is a separate
question, answered in `app/data/flightTimeline.ts` — see "Two clocks" below.

| # | id | progress | scene | portal motif | accent | hue | space region |
|---|----|----------|-------|--------------|--------|-----|--------------|
| 01 | `home` | 0.00 | the mark, then the astronaut | earth | `#7dd3fc` sky | 199° | `departure` |
| 02 | `skills` | 0.17 | `earth2` turning over `space` — home falling away | nodes | `#2dd4bf` teal | 172° | `teal` |
| 03 | `projects` | 0.68 | `ship` over `earth` — another crew passes | worlds | `#60a5fa` blue | 217° | `azure` |
| 04 | `experience` | 0.80 | `crew` — the two of them, flag between | timeline | `#5b8db1` steel | 205° | `steel` |
| 05 | `contact` | 0.92 | `landing` — down, flag planted, waving | calm | `#7dd3fc` sky | 199° | `void` |

The hues sweep outward and come home — sky, teal, blue, steel, sky — and
stay in the cold half of the wheel throughout, because the sky the flight
travels through is cold. Contact returning to the departure accent is the
same gesture as the flight's loop.

The corridor passes through coloured volumes of space (`SPACE_REGIONS` in
`MultiverseFlight.tsx`) anchored to those same stops, each taking its hue from
the section's own portal accent. The colour of the sky around a card and the
colour inside its window are the same decision. Keep them that way: a new
section means a new region *and* a new atmosphere, or the panel will read as
belonging to someone else's story.

`dusk` at 0.85 is a region with no card — a stretch of travel between
Experience and Contact, where the sky goes to black and stays there through
Contact and the tail. It is deliberate breathing room, not an oversight:
Experience is the last of the panels with a colour of its own, and the void
beyond it is the rest of the way home.

The stretch between Skills and Projects (0.19–0.57, derived from those two
stops rather than hard-coded) belongs to the toolkit: `RadarCard.tsx`, a card
*inside* the corridor's own perspective group whose window is a radar
(`RadarScope.tsx`, assembled from Umar's artwork in `public/radar/`). It comes
up out of the distance as the Skills card clears, and at the first tool's
stop it holds at reading distance — its depth follows the camera, while the
sky, stars and speed trail keep moving round it — until the last tool's stop,
where it lets go and the flight passes through it into Projects. The radar
finds one tool per technology focus stop and the copy beside it names that
tool; which tool is showing is `technologyFocusWindow` (`flightStops.ts`), a
pure function of progress shared with the history rail, so the dial and the
autopilot's per-tool stops both land on the tool on screen, and scrolling back
steps the list backwards. The bezel and glass are the
artwork as drawn; the face, its line art (`radar_lines.svg` — `radar_base.svg`
without its background disc, used as a mask), the beam and the title holder
take `--radar-face` / `--radar-beam`, i.e. the theme's accent and second
colour, so NIGHT is the artwork's own amber and green.
Before the radar, the toolkit was a helix of tool tiles in the corridor, and
before that a screen-space panel, three times over. Whatever it becomes next,
it stays in the corridor. A section that pauses the journey to show a diagram
reads as a different website wearing the same colours.

The layover owns that stretch outright, and the two cards either side are
clamped out of it — `getDepartWindow` pulls the Skills card's fade forward so
it is gone before the first tool lights, and `getRevealWindow` holds the
Projects card back until after the last one fades. Skills and Projects sit at
0.17 and 0.68 rather than 0.22 and 0.56 to make that room — a 0.51 leg, which
is 4284 of corridor and ~103 of depth per tool. Progress is the only thing
that buys depth, and it sums to 1, so the room has to be taken from a
neighbour. It comes from experience→contact (0.18 → 0.12), the one stretch
that is pure travel. Not from home→skills, which is the approach into the
first billboard and was widened for the same reason (0.17, 1428 of corridor);
and not from projects→experience, which is at its floor — below 0.12 the
Projects departure starts after its own clamped end and the card snaps off
instead of passing. Without the clamps
the generic depart maths ran the Skills billboard's fade to 0.509, leaving it
on screen at pass-through size across most of the toolkit — which is what
"the tools are gone before I see them" actually was: they were behind a card.

`atmospheres` in `CardPortal.tsx` is indexed by card index and must stay the
same length and order as `cards`. It once carried a sixth `resume` entry for a
deleted card, which silently handed Contact the wrong grade and made the last
entry unreachable.

## Where a panel's parts live

- **The words** — `app/data/sections.ts`. `eyebrow` carries the panel number
  (`"02 / Skills"`), and the dial, the cards and this table all agree on that
  numbering. Comic copy for a panel belongs here, not inlined in a component.
- **The window** — `CardPortal.tsx`. Each panel looks out at its own scene:
  `atmospheres` sets the tint and motif, `Space` draws the starfield behind
  it, and the drawn `PortalMotif` is the fallback where a panel has no art.
- **The sky** — `SPACE_REGIONS` in `MultiverseFlight.tsx`.
- **The cast** — `public/space/` (the astronaut, his rocket and the aliens
  he meets), `public/astr.svg`, and the `US` mark in `public/us.png`. The
  `US` mark opens the story in the loader and closes it at the end of the
  flight; the astronaut appears in the Home portal when the bio expands. Treat them as recurring characters: the
  same figure, not decoration chosen per panel.
- **The scene in a window** — `scenes` in `CardPortal.tsx`, one entry per
  panel that has one, keyed by card index. Each crosses its window on
  `getCardLifeWindow` (`flightStops.ts`): in its starting corner as the panel
  lights, mid-crossing at the reading slot, leaving the far corner as the
  panel is flown past. Time a scene against the card's raw progress *stop*
  instead and it spends the panel's whole readable life parked in a corner —
  which is what an empty-looking portal window means. Read in order the four are a
  departure, an encounter, a partnership and an arrival, which is the shape
  the sections already had. The art is full-colour and composited normally —
  the accent reaches it as `sceneTintStyle`, the section's light masked to
  the figure's own silhouette and screened over it, which is how rule 3 is
  satisfied without hue-rotating the cast into different people per panel.
  The drawn `PortalMotif` stays *behind* every scene, so a panel keeps its
  signature; a panel with no scene shows the motif alone. The exception is
  a scene with a `backdrop` (Projects: the ship over `earth.jpg`) — a photo
  that fills the window is the panel's place, so it replaces the motif and
  gets the section's `overlay` laid back over it to keep the accent.

## The opening panel

`PageLoader.tsx` is panel zero and should be read as part of the story rather
than as chrome. It opens on a night sky with the Milky Way laid diagonally
across it, turning very slowly, and the `US` mark assembles itself out of
particles in the middle of it, Umar's signature (`SignatureName`, the same
one that closes the flight) arriving under it as the last particles land — drawn by the same
engine (`HeroLogo.tsx`) as the mark the flight closes on. The assembly runs
on its own clock (`ASSEMBLE_MS` in `app/lib/loader-settle.ts`), started when

never stuck half-built on a slow connection. Once it is whole it holds,
sparkling, until the page behind it has settled: the window `load` event,
the fonts, every start-up hold released (`holdLoader` in
`app/lib/loader-phase.ts`), then a run of frames with no long one. Only then
does it shatter, so the shatter and Home's first seconds have the main thread
to themselves (`MIN_FORMED_MS` and `MAX_SETTLE_MS` bound the hold). Then it
shatters: the particles burst
outward past the camera, and the ones that survive settle as the starfield
(`SpaceParticles`) the whole flight is flown through. That is not a lookalike
crossfade — the loader hands their exact positions to the field
(`lib/starfield.ts`, the `starfield-seed` event), which puts its own stars
there before the loader's canvas goes. The dots on screen when the loader
lifts *are* the app's particles. Umar's line sits along the loader's bottom
edge:

> Loading his world. thanks for visiting.

While the mark assembles, it has the main thread to itself.
`app/lib/loader-phase.ts` publishes the loader's phases (assembling, formed,
shattering, done). Until the mark has formed, the flight behind the opaque sky
is not painted (`data-loader-covering`, in `globals.css`), and the starfield,
the cockpit chrome and HoloChat are not built. They start in the formed hold,
where the mark is holding still, and each keeps the mark up until it is done:
the starfield compiles every shader it will use (the glaze's included, which
used to compile a few seconds into Home) and uploads its textures, and the
cockpit and HoloChat chunks arrive and mount (`useHoldLoaderFor`). Anything
new that does start-up work behind the loader should wait for
`useLoaderPhaseAtLeast("formed")` and take a hold for it as well.

The flight closes the same loop from the other end. The closing mark forms
out of the stars on screen (`gatherFromStars` on its ParticleLogo, the
`starfield-gather` event): the field hides them and the mark's particles
start from exactly where they were, so the stars stream in and become the US
again. They are returned to the field if the mark disperses. For that to be
seen, the starfield rises above the closing void as the void fades in, and
the closing mark's canvas covers the viewport rather than just the mark.

The flight also loops: pushing past the end wraps back to the beginning
(`runLoop`). The story closes where it opened — on the US, made of the same
particles. And the way back is a real stretch of travel (~3500px of wheel, shown as a
progress ring round the dial, whose label reads "The end is the beginning"
once the push is available — `flight-loop-progress`):
arriving, the US sits in the dark; keep pushing and it scatters back into
the field; only then does a dawn form, slowly — an indigo sky with a teal
light rising from below (`dawn`, `DAWN_SKY`/`DAWN_GLOW` in MultiverseFlight)
— and the loop's veil is that same sky, not black, so the end crossfades
into the beginning instead of cutting to it. The push only starts once the
US has formed and held (`END_MARK_HOLD_MS`), so someone who never stops
scrolling still sees it. Arriving back at the start is at speed: the speed
trail bursts, the starfield rushes forward, and a one-off blur sharpens into
the first panel (`loopRush`) — the only full-frame blur the flight allows,
and it exists for about a second.

## Two clocks

Progress is flight time. The timeline is scroll distance. They are separate on
purpose, and `app/data/flightTimeline.ts` is the only place they meet.

Everything tuned in the flight — where a panel sits, each card's depth, the
slot lead, reveal and depart windows, the closing beat's arming thresholds —
is priced in progress. So lengthening the track changes the *meaning* of every
one of those constants at once. That was tried: to give the technology helix
room, the track went to 2200svh and Skills moved 0.22 → 0.18. It worked for
the helix and broke everything else — cards read from 22% further away, fades
spread over 22% more depth, the closing beat out of step with the card it was
tuned against.

The timeline gives a leg more scroll without moving any panel. Skills to
Projects is 2050vh against the ~680vh it would get from an even split, which
is ~49vh of scroll per tool; the camera still crosses the same depth there, so
nothing in the corridor changes size or spacing — you simply spend longer with
each tool on the radar. Every other leg keeps its original length.

The conversion runs one way at the top of `MultiverseFlight` (scroll →
progress, once) and the other way in everything that *writes* a scroll
position from a progress: nav and dial flights, the autopilot's rAF clock and
the route-map drum, all of which go out through `flightScrollTo`. Anything new
that turns a progress into a scrollTop
needs `scrollFromProgress`; forgetting it lands you at the right moment of the
flight in the wrong place in the page.

## How the traveller moves

Two inputs move the flight and they are deliberately not the same instrument.
The wheel is travel; the dial (`ScrollDial.tsx`) is navigation — a bezel you
turn, where one full revolution is one section and the 36 detents count out
the distance on the way.

Both run on one scroll system, `app/lib/smooth-scroll.ts`, mounted once for
the whole app (`SmoothScroll`, in `ChromeBeforeMain`) so the detail routes
scroll like `/` does. Lenis animates the *real* scroll position rather than
transforming a content wrapper — which is why it can be used here at all,
since a transform on an ancestor of the corridor's `position: sticky` child
would become the containing block for it and every fixed overlay. GSAP's
ScrollSmoother works that way and was ruled out for it. Everything that
*writes* a scroll position goes through `flightScrollTo`, because a bare
`window.scrollTo` is overwritten on Lenis's next frame.

`syncTouch` is off, so a finger keeps native momentum — handled on the
compositor at the device's own refresh rate, where a main-thread lerp only
makes it worse. The instance still runs on phones, because Lenis emits
`virtual-scroll` before the syncTouch branch decides whether to animate
anything, so the snap plugin hears a gesture it is not smoothing.

**The landings are `lenis/snap`, not CSS scroll-snap.** The difference is the
whole reason snapping is bearable: `scroll-snap-stop: always` had to catch a
fling mid-flight to work, and that is what made scrolling feel like a fight.
`lenis/snap` is proximity-based and debounced — nothing moves until the
gesture has been over for ~480ms, and a landing only claims you if you
stopped within 45% of a viewport of it. Park mid-layover to read and you stay
there.

The flight publishes its own landings as absolute scroll positions through
`setFlightSnapPoints` — every panel plus every tool on the radar, 24 of them.
It is the only thing that can, since the mapping runs through
`scrollFromProgress` and the track's measured height, and they are republished
on resize because a pixel position is only true for the viewport that made
it. Leaving the flight clears them, so a detail route does not inherit stops
that mean nothing on it. The closing beat is deliberately not a landing: one
on the last frame would pull against the push that wraps the flight round.
Snapping is suspended while the autopilot runs and while a hand is on the dial
(`flight-dial-turn`), because both drive the scroll position themselves.

This was a gearbox for a while — three ratios in `app/lib/travel-gear.ts`,
paired with three CSS scroll-snap modes, stepped through by a three-second
hold on the middle of the dial. It existed to let someone turn the landings
down when they caught too hard, which `lenis/snap` no longer does. With one
snapping behaviour there was no second axis for a ratio to pair against, so
the middle ratio (360°) became the only one and the gearbox came out —
`travel-gear.ts`, `buildSnapPoints` and the snap markers with it.

The middle of the dial face is the way in to the assistant now
(`DialChatButton.tsx`). It has held the page number, then the gear, and now
one click opens HoloChat — which still owns the panel and its state; the
button only dispatches `toggle-holochat` and reads `holochat-state` back. The
panel number is still spoken in the dial's `aria-valuetext`; on screen it is
the card above the dial that names where you are.

## The pages off the flight

`/dashboards` (what a client can hire Umar for, with an enquiry form) and
`/about` are ordinary pages, not panels: no number, stop, region or
atmosphere, and the dial and autopilot do not know about them. They are
reached from the Home and Projects panels (`OFF_FLIGHT_LINKS`), the cockpit
tray (`offFlightPages`) and search. Their copy is in `app/i18n/pages.ts`, in
all three languages; every claim in it traces to `profile.ts`, `sections.ts`
or `resume.tex`, and must keep doing so. VEGA reads the English copy. A new
page like these also goes in `app/sitemap.ts`.

`/nexus` is NEX.US, the UI work — not a page of this app but a second Next
app (`apps/nexus`) built with `basePath: "/nexus"`. In production it is a
static export: `npm run build`'s prebuild runs `scripts/build-nexus-static.mjs`,
which exports Nexus into `public/nexus` (gitignored), and two rewrites map
`/nexus` and `/nexus/studio` onto its HTML — one Vercel project serves both.
In development (or with `NEXUS_URL` set) `/nexus/*` is instead rewritten to a
running Nexus server, a Next multi-zone; `npm run dev` starts one on :3020.
`proxy.ts` leaves the path alone so it is never given a locale. The export
cannot hold `apps/nexus/app/api` (the studio's local model saving), so the
script moves it aside for the build and always restores it. Links to it are plain `<a>` (the `zone` entries in
`OFF_FLIGHT_LINKS`, and the featured block that leads the Projects log),
because `<Link>` would try to soft-navigate into a route this app lacks.
Inside Nexus, any root-relative URL built by hand goes through `withBase`
(`apps/nexus/lib/base.ts`). The Nexus names and lines shown on the portfolio
(`app/data/nexus.ts`) are copied from `apps/nexus/lib/site.ts`.

## Rules for adding to it

1. **A panel is a place.** New content goes in an existing panel, or it gets
   its own stop, region and atmosphere. Nothing lives between panels except
   travel.
2. **Numbering is shared.** `eyebrow`, the dial's page number and the table
   above must not drift.
3. **Comic, not clip art.** Art is a window onto the scene the traveller is
   passing, tinted to that section's accent. No per-panel illustration that
   ignores the colour it sits in.
4. **The copy is the narration.** It is spoken by someone travelling, and the
   Home panel's `description` is literally the narration script (see
   `app/data/narration.ts`, which splits it into timed spans). Copy written
   for Home has to survive being read aloud.
5. **Reading order is the DOM order.** The portal leads visually but comes
   last in markup on purpose, so screen readers and search engines get the
   words first. Keep it that way when laying out a new panel.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
