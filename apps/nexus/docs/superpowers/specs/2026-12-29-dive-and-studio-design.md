# Dive improvements and model studio

**Intent.** A portfolio that wins over companies hiring a senior frontend engineer, and proves the
3D skill by being it. Umar can turn any 3D model, his own head scan included, into the particle figure.

**Approved in chat, 29 Dec 2026:** improvements 2 to 7, text aimed at hiring companies, and a place
to upload and view any model.

**Approaches for models**
- *Load the GLB on the site.* Rejected: ships a 3D library and the full scan of a face to visitors.
- *Command-line converter.* Rejected: no way to see or turn the model before using it.
- *Studio page (picked).* Drop a model, see it in the real scene, turn and size it, save a small
  file of dots. The loaders are only downloaded on that page.

**Rules**
- The model never leaves the browser. Only the dots are saved.
- Saving to the project works only under `next dev`, from the same origin. A deployed studio can
  view and download, never write.
- The main page gains no 3D library.
- Reduced motion and no-WebGL fallbacks keep working.
- Project text states only what is on umar.website. The ICP dashboard stays out until cleared.
