# Dive improvements and model studio: plan

**Spec:** `docs/superpowers/specs/2026-12-29-dive-and-studio-design.md`
**Stack:** Next.js 16, React 19, TypeScript, WebGL2. `three` for file loaders, studio only.

- [x] **1. Dots.** `lib/dots.ts`: `sampleSurface(parts, count, random)`, `orient(points)`, `fit(points)`,
  `bake(points, pose)`, `encodeDots`, `decodeDots`, `slug`. Tests in `tests/dots.test.ts`.
- [x] **2. Loading.** `lib/loadModel.ts`: `loadModel(files)` for glb, gltf, obj, stl, ply, fbx, zip.
- [x] **3. Scene.** `lib/world.ts`, `lib/shaders.ts`, `lib/figure.ts`: saved figure, live pose, new head light and
  hair, valley between stops, name that surfaces, projects waiting in the distance.
- [x] **4. Studio.** `app/studio`, `components/Studio.tsx`, `app/api/models/route.ts`, `content/figure.json`.
- [x] **5. Page.** `lib/site.ts`, `components/Journey.tsx`, `app/globals.css`: real text, case studies, phones,
  graphics recovery, share image.

**Review focus:** inside-out models; point clouds with no faces; a zip with loose textures; a truncated
dots file; a save request from another site.
