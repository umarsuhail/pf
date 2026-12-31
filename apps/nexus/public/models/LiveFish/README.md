# Little Reef

Open LittleReef.html directly in a WebGL 2 browser for an offline demo. Choose All to watch the fish swim across the screen or select a species for a close-up. Press Play if your device requests reduced motion.

## Embed a transparent aquarium

Copy fish.js and all three GLBs to the same public directory. Serve the files over HTTP or HTTPS. Include the classic script once.

```html
<script defer src="/reef/fish.js"></script>
<div style="height: 420px">
  <live-fish speed="1"></live-fish>
</div>
```

Set fish="Goldfish", fish="Clownfish" or fish="BlueTang" for a single close-up. Remove the fish attribute for free swimming. Toggle the paused attribute to stop and resume. Set speed="0.5" for half speed. The component fills its parent and needs a defined height. The water and bubbles belong to index.html and can be omitted.

To test the separate files, run python -m http.server 8000 in this folder and visit http://localhost:8000/index.html.

## Use in a 3D engine

Each GLB contains an embedded texture and one looping Swim clip with morph targets. Fish face +X with +Y up, about two units long. Play the clip in place and move the parent along your own path. For Three.js with GLTFLoader and a running render loop:

```js
const gltf = await loader.loadAsync('/reef/BlueTang.glb')
scene.add(gltf.scene)
const mixer = new THREE.AnimationMixer(gltf.scene)
mixer.clipAction(gltf.animations[0]).play()
// In each animation frame call mixer.update(deltaSeconds)
```

The included WebGL loader is specific to these models. It evaluates their two morph weights analytically to keep motion smooth.
