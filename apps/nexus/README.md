# Portfolio

A scroll-driven 3D portfolio: name under water, particle portrait, project
screens over a glowing grid, column of light. Next.js App Router, TypeScript
and plain WebGL2. `three` is used only to read model files in the studio;
visitors to the site never download it.

## Run it

Needs Node 20.9 or newer.

From the repository root:

    npm install
    npm run dev:nexus

Then open http://localhost:3020. For production: `npm run build:nexus && npm run start:nexus`.

Tests: `npm run test:nexus` (Node 22.18 or newer).

## Put a 3D model in it

1. Run `npm run dev:nexus` and open http://localhost:3020/studio.
2. Drop in a GLB, GLTF, OBJ, FBX, STL or PLY, or a zip of them.
3. Turn and size it, then press **Use on the site**.

This saves a small file of dots in `public/models` and points
`content/figure.json` at it. The model itself is never saved or uploaded.
Commit both files to publish the figure. On a deployed site the studio can
still open and download models, but not save them.

## Make it yours

Everything on the page is set in `lib/site.ts`.

| To change            | Edit                                                               |
| -------------------- | ------------------------------------------------------------------ |
| App addresses        | `NEXT_PUBLIC_WORKSPACE_URL`, `NEXT_PUBLIC_ANIMATOR_URL`           |
| Opening word         | `wordmark`                                                         |
| Project stories      | `summary`, `facts`, `story` and `stack`                            |
| Apps section         | One screen per block in `projects`; older projects wait in `lib/parked.ts` |
| Project screens      | Put images in `public/work/`, set `image: '/work/name.jpg'` (5:3)  |
| Portrait             | Use `/studio`, or set `portrait: '/portrait.jpg'` for a flat photo |
| Glow of each project | `tint`                                                             |
| Interface colours    | The variables at the top of `app/globals.css`                      |
| Scene colours        | `lib/shaders.ts`                                                   |
| Amount of dust       | The numbers passed to `buildStars` in `lib/world.ts`               |
| Name at rest         | The line under "At rest" in `wordmark`, in `lib/shaders.ts`        |
| Drop between projects | `levelGap` in `lib/world.ts`                                      |
| Sparkles of the cursor | `MOST` and `PER_SWEEP` in `lib/sparks.ts`                        |
| Shared link image    | Replace `app/opengraph-image.jpg` (1200 x 630)                     |
| Touch glaze          | `glaze` and `touch` in `lib/shaders.ts`, `follow` in `lib/world.ts` |
| How the stream climbs | `way` in `lib/stream.ts`, `ascent` in `lib/timeline.ts`             |
| How deep each stop is | `ABOUT_Y`, `WORK_Y`, `CONTACT_Y` in `lib/world.ts`                |
| Length of the trip   | The `.home`, `.about`, `.work`, `.contact` heights in `globals.css` |

A portrait works best with a lit face on a dark background.

## How it fits together

- `lib/timeline.ts` turns scroll position into one number, 0 to 7.
- `lib/world.ts` places the camera and draws each stop from that number.
- `components/Journey.tsx` holds the real HTML and fades it in step.

Lower-powered machines get a lower rendering resolution automatically.
Reduced-motion settings are respected, and without WebGL the page falls back
to a normal scrolling site. If the browser drops the graphics, the scene is
built again when they return.

Font: Quicksand, under the SIL Open Font License, fetched by `next/font` at build time.
