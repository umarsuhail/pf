/* The wake of the cursor or finger: eight fading spots, in screen space from -1 to 1.
   Everything in the scene reads it, so touching any part of it leaves a glaze. */
const touch = `
uniform vec3 uTrail[8]; uniform float uAspect; uniform vec2 uRes;
float glaze(vec2 at, float tight){
  float g = 0.;
  for(int i = 0; i < 8; i++){
    vec2 d = (at - uTrail[i].xy) * vec2(uAspect, 1.);
    g += uTrail[i].z * exp(-dot(d, d) * tight) * (1. - float(i) * .085);
  }
  return 1. - exp(-g * .75);
}
`

export const noise = `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p){ float a = .5, s = 0.; for(int i = 0; i < 4; i++){ s += a * noise(p); p = p * 2.03 + 17.; a *= .5; } return s; }
`

/* The sea floor. The valley draws it and the stream grows out of it, so they share it.
   uWell is where the stream rises: x, z, and how far the ground has woken there.
   uStraight is 1 when no projects break up the way down.
   uDeep is how much further down it lies once the projects have been passed. */
export const terrain = `
uniform float uDeep, uStraight; uniform vec3 uWell;
float glide(float k){ return 1. - pow(1. - clamp(k, 0., 1.), 1.6); }
// The same curve the camera follows down (cameraAt in world.ts).
float path(float z){ return -3.2 - 17.35 * glide((10.5 - z) / 62.1) 
  - mix(21.6 * glide((-53. - z) / 67.4) + 22.5 * glide((-120.4 - z) / 94.6), 44.1 * glide((-53. - z) / 162.), uStraight) - uDeep; }
float ground(vec2 p){
  float side = abs(p.x + sin(p.y * .07) * 3.);
  float wall = pow(smoothstep(2., 34., side), 1.35) * 17. * (.45 + 1.1 * noise(p * vec2(.09, .06) + 3.));
  float r = distance(p, uWell.xy);
  // Around the stream the floor turns smooth and swells a little, so the roots can lie on it.
  float calm = uWell.z * exp(-r * r * .0016);
  vec2 q = p * vec2(.13, .10);
  float rough = mix(fbm(q), .25 + .5 * noise(q), calm);
  float flare = uWell.z * 1.5 * exp(-r * r * .008);
  return path(p.y) - 4.1 + wall * (1. - calm * .45) + (rough - .5) * 4.2 + flare;
}
`

/* The sea itself: a rippling surface overhead, sun shafts that die out with depth,
   and water that goes from lit blue to near black as uDepth runs from 0 to 1. */
export const backdrop = {
  vert: `in vec2 aPos; out vec2 vUv; void main(){ vUv = aPos; gl_Position = vec4(aPos, 0., 1.); }`,
  frag: `
in vec2 vUv; out vec4 o;
uniform float uTime, uGlow, uDepth, uPitch, uSurface; uniform vec2 uCenter; uniform vec3 uCam, uPool;
${noise}${touch}
float web(vec2 p){
  float t = uTime * .32;
  p += (vec2(noise(p * .7 + t), noise(p * .7 - t + 9.)) - .5) * 2.2;
  float a = 1. - abs(noise(p * 1.1 + t) * 2. - 1.), b = 1. - abs(noise(p * 1.9 - t * .8 + 5.) * 2. - 1.);
  return pow(a, 5.) * .7 + pow(a * b, 3.) * 1.3;
}
void main(){
  float sunlit = pow(1. - uDepth, 1.7);
  // Direction of this pixel, so the water stays put when the camera tips down.
  vec3 ray = normalize(vec3(vUv.x * uAspect * .414, vUv.y * .414, -1.));
  float cp = cos(uPitch), sp = sin(uPitch);
  ray = vec3(ray.x, ray.y * cp - ray.z * sp, ray.y * sp + ray.z * cp);
  float up = ray.y;

  // Water colour: brighter looking up, falling away to the abyss looking down.
  vec3 lit = mix(vec3(.004,.022,.085), vec3(.030,.170,.400), smoothstep(-.42, .42, up));
  vec3 deep = mix(vec3(.002,.005,.022), vec3(.012,.030,.115), smoothstep(-.5, .5, up));
  vec3 c = mix(deep, lit, sunlit);

  // The surface, seen from below.
  if(up > .02){
    float reach = uSurface / up;
    vec2 at = uCam.xz + ray.xz * reach;
    float far = exp(-reach * .042) * smoothstep(.02, .16, up);
    c += (vec3(.20,.62,.80) * web(at * vec2(.20, .13)) + vec3(.03,.13,.22)) * far * (.3 + sunlit);
    // Where the stream breaks the surface, the light spreads out in rings.
    float away = distance(at, uPool.xy);
    c += vec3(.10,.42,.85) * uPool.z * exp(-away * .10) * (.35 + .65 * web(at * .16) + .25 * sin(away * .9 - uTime * 1.6)) * smoothstep(.02, .16, up);
  }

  // Sun shafts fan out from a point above the screen.
  vec2 sun = vec2(-.35 + uCenter.x * .4, 1.75 - uPitch * 2.4);
  vec2 d = (vUv - sun) * vec2(uAspect, 1.);
  float a = d.x / max(-d.y, .05);
  float shafts = pow(noise(vec2(a * 5.5 + uTime * .05, uTime * .10)), 2.) * .9 + pow(noise(vec2(a * 14. - uTime * .09, uTime * .16 + 4.)), 3.) * .8;
  shafts *= exp(-length(d) * .62) * exp(-a * a * .35);
  c += vec3(.10,.42,.66) * shafts * 1.75 * sunlit;

  // Murk drifts through the light, and the deep keeps a faint glow of its own.
  float murk = fbm(vec2(vUv.x * uAspect, vUv.y) * 1.25 + vec2(uCam.x * .03 + uTime * .012, uCam.y * .10 - uTime * .02));
  c *= .72 + murk * .56;
  float r = length((vUv - uCenter) * vec2(min(uAspect, 1.4) * .72, 1.));
  c += vec3(.016,.045,.20) * exp(-r * r * 2.2) * uGlow * smoothstep(.12, .6, uDepth);
  c += (vec3(.012,.060,.17) * glaze(vUv, 3.5) + vec3(.010,.075,.15) * glaze(vUv, 16.)) * (.4 + murk);
  c *= 1. - .38 * smoothstep(.7, 1.7, length(vUv * vec2(.9, 1.)));
  c *= 1. - .72 * smoothstep(.70, .98, vUv.y); // Shade for the menu.
  c += (hash(gl_FragCoord.xy * .37 + fract(uTime)) - .5) * .022;
  o = vec4(c, 1.);
}`,
}

/* Drifting specks fill a box that wraps around the camera, so the water never ends.
   aRand.x picks the kind: most are fine dust, a few are glossy orbs, fewer still are bubbles. */
export const stars = {
  vert: `
in vec3 aPos; in vec3 aRand;
uniform mat4 uView, uProj; uniform vec3 uCam;
uniform float uTime, uPx, uSpeed, uDpr;
out float vA, vOrb, vBlur, vBubble; out vec3 vC;
${touch}
void main(){
  vBubble = step(.9965, aRand.x);
  vec3 box = vec3(44., 30., 60.);
  vec3 p = aPos * box;
  // A slow current carries whole drifts together, so clumps keep their shape.
  vec3 q = aPos * 6.2832;
  float t = uTime * .16;
  p += vec3(sin(q.y * 2. + t) + .5 * sin(q.z * 3. - t * 1.7), cos(q.z * 2. + t * .8) + .5 * sin(q.x * 3. + t * 1.3), sin(q.x * 2. - t)) * .9;
  p += sin(uTime * (.25 + aRand.yzx * .5) + aRand.zxy * 50.) * .09;
  // Bubbles climb and wobble; dust sinks very slowly.
  p.y += mix(-uTime * .05, uTime * (1.1 + aRand.y * 1.3), vBubble);
  p.x += vBubble * sin(uTime * 2.2 + aRand.y * 40.) * .16;
  p = uCam + mod(p - uCam + box * .5, box) - box * .5;
  vec4 v = uView * vec4(p, 1.);
  float d = max(-v.z, .01);
  vOrb = step(.986, aRand.x);

  // Dust in the wake turns to ice and curls away from the touch.
  vec4 c = uProj * v;
  vec2 at = c.xy / max(c.w, .01);
  float glow = glaze(at, 11.);
  vec2 away = (at - uTrail[1].xy) * vec2(uAspect, 1.);
  vec2 out2 = away / (length(away) + .08);
  float curl = .6 + aRand.z;
  v.xy += (out2 * .035 + vec2(-out2.y, out2.x) * .05 * curl) * glow * d;
  gl_Position = uProj * v;

  float big = pow(aRand.y, 9.);
  float dust = clamp(uPx * (.010 + .024 * big) / d, 1.1 * uDpr, 2.4 * uDpr);
  vBlur = vOrb * smoothstep(7., 2.5, d);
  float orb = clamp(uPx * (.05 + .07 * aRand.y) / d, 2.4 * uDpr, 6. * uDpr) * (1. + vBlur * .8);
  gl_PointSize = mix(dust, orb, vOrb);
  gl_PointSize = mix(gl_PointSize, clamp(uPx * (.05 + .16 * aRand.z * aRand.z) / d, 4. * uDpr, 34. * uDpr), vBubble);
  // Whatever the cursor passes, bubbles included, shrinks to a pinpoint of light.
  float tiny = smoothstep(.02, .22, glow);
  gl_PointSize = mix(gl_PointSize, 1.1 * uDpr, tiny);
  vOrb *= 1. - tiny; vBubble *= 1. - tiny;

  float slow = .72 + .28 * sin(uTime * (.6 + aRand.y) + aRand.z * 60.);
  float glint = pow(.5 + .5 * sin(uTime * (.5 + aRand.z * 1.2) + aRand.y * 90.), 26.);
  float tone = fract(aRand.z * 7.31);
  vC = tone < .55 ? vec3(.08,.26,.95) : tone < .86 ? vec3(.18,.62,1.) : vec3(.62,.95,1.);
  vC = mix(vC, vec3(.86,.97,1.), glint * (1. - vOrb) * .8);
  vC = mix(vC, vec3(.45,.92,1.), glow * .75);
  // Water swallows light: distant specks turn dim and blue.
  vC = mix(vC, vec3(.04,.16,.55), smoothstep(6., 26., d) * .75);
  float bright = mix(.42, 1., tone) * (.6 + big) + glint * .9;
  vA = mix(bright * slow, (.5 + .45 * tone) * slow * (1. - vBlur * .72), vOrb);
  vA *= smoothstep(30., 15., d) * smoothstep(.5, 2.2, d);
  // Sleeping dust wakes under the touch, and nearby dust wakes as the camera flies into it.
  float wake = min(glow * 1.25 + min(uSpeed, 1.) * smoothstep(20., 3., d) * .7, 1.3);
  vA = mix(vA, .75 * smoothstep(30., 12., d) * smoothstep(.6, 2., d), vBubble);
  vA = vA * (1. + wake * 3. * (1. - vBubble * .8)) + wake * .55 * (1. - vOrb) * smoothstep(30., 15., d) * smoothstep(.5, 2.2, d);
}`,
  frag: `
in float vA, vOrb, vBlur, vBubble; in vec3 vC; out vec4 o;
void main(){
  vec2 p = (gl_PointCoord - .5) * 2.;
  float r = length(p);
  // Dust: a hard bright pin. Orb: a lit bead with a hot core, an off-centre glint and a thin halo.
  float pin = smoothstep(1.1, .45, r);
  float bead = smoothstep(.56, mix(.46, .1, vBlur), r);
  float core = exp(-r * r * 14.) * (1. - vBlur);
  float shine = exp(-dot(p - vec2(-.16, -.18), p - vec2(-.16, -.18)) * 60.) * (1. - vBlur);
  float halo = exp(-r * 4.2) * smoothstep(1., .55, r) * .5;
  vec3 orb = vC * (bead * .8 + halo) + mix(vC, vec3(1.), .55) * core * .7 + vec3(.9,.97,1.) * shine * .8;
  vec3 c = mix(vC * pin, orb, vOrb);
  // Bubble: a thin bright skin, a window of sky at the top and a soft lower glint.
  float skin = smoothstep(.98, .86, r) * smoothstep(.55, .92, r);
  float window = smoothstep(.30, .12, length((p - vec2(-.30, -.38)) * vec2(1., 1.4)));
  float under = smoothstep(.98, .8, r) * smoothstep(.62, .85, r) * smoothstep(.1, .8, p.y);
  c = mix(c, vec3(.30,.78,1.) * (skin * .55 + under * .5 + .05 * step(r, .95)) + vec3(.85,1.,1.) * window * .8, vBubble);
  o = vec4(c * vA, 0.);
}`,
}

/* Wordmark: lies under water, a faint wavering shape until the cursor passes over it. */
export const wordmark = {
  vert: `in vec2 aPos; uniform mat4 uView, uProj; uniform vec2 uSize; out vec2 vUv;
void main(){ vUv = aPos * .5 + .5; gl_Position = uProj * uView * vec4(aPos * uSize * .5, 0., 1.); }`,
  frag: `
in vec2 vUv; out vec4 o;
uniform sampler2D uTex; uniform float uTime, uIn, uFade, uRest; uniform vec2 uLight;
${noise}${touch}
float letters(vec2 uv, float lod){ return textureLod(uTex, uv, lod).r; }
// Bright web of light, as on the floor of a pool.
float caustics(vec2 p){
  float t = uTime * .35;
  p += vec2(fbm(p * .8 + t * .4), fbm(p * .8 - t * .35 + 9.)) * 1.6;
  float a = 1. - abs(noise(p * 1.7 + t) * 2. - 1.), b = 1. - abs(noise(p * 2.3 - t * .8 + 5.) * 2. - 1.);
  return pow(a * b, 3.);
}
void main(){
  vec2 at = gl_FragCoord.xy / uRes * 2. - 1.;
  float seen = max(smoothstep(.04, .75, glaze(at, 9.)), uRest);

  // Refraction: slow swell plus small ripples. It calms where the name surfaces.
  float t = uTime;
  vec2 swell = vec2(sin(vUv.y * 21. + t * .9) + .6 * sin(vUv.y * 47. - t * 1.4 + vUv.x * 9.), cos(vUv.x * 17. + t * .8) + .6 * cos(vUv.x * 39. + t * 1.2)) * vec2(.0034, .0050);
  swell += (vec2(fbm(vUv * 7. + t * .16), fbm(vUv * 7. - t * .14 + 20.)) - .47) * .026;
  vec2 uv = vUv + swell * mix(1., .28, seen);

  // Deeper means softer, so the outline is blurred until it is touched.
  float body = letters(uv, mix(3.6, .6, seen));
  float web = caustics(vUv * vec2(9., 4.5));
  float murk = fbm(vec2(vUv.x * 5. - t * .05, vUv.y * 3.4 + t * .03));

  // At rest: dim, but always readable.
  vec3 c = vec3(.05,.20,.44) * body * (.34 + murk * .34 + web * .45);

  // Surfaced: soft blue letters with water light playing across them.
  float rim = max(letters(uv + vec2(.003, -.006), 2.) - letters(uv + vec2(-.003, .006), 2.), 0.);
  c += seen * body * (vec3(.06,.27,.62) * (.55 + murk * .4) + vec3(.32,.74,.92) * web * .85);
  c += seen * rim * vec3(.36,.76,.95) * .42;

  // A little light leaks out around the touched letters only.
  if(seen > .01){
    float j = hash(gl_FragCoord.xy + fract(t) * 31.), rays = 0.;
    vec2 dir = uLight - uv;
    for(int i = 0; i < 20; i++){ float k = (float(i) + j) / 20.; rays += letters(uv + dir * k * .5, 2.5 + k * 2.) * (1. - k * .7); }
    c += vec3(.05,.22,.52) * rays / 13. * seen * .30;
  }
  vec2 q = abs(vUv - .5) * 2.;
  c *= smoothstep(1., .55, q.x) * smoothstep(1., .4, q.y) * uIn * uFade;
  o = vec4(c, 0.);
}`,
}

/* Portrait: points that gather into the figure and scatter as you leave. */
export const figure = {
  vert: `
in vec3 aPos; in vec3 aNormal; in float aLum; in vec3 aRand;
uniform mat4 uView, uProj; uniform vec3 uAt, uCam; uniform vec2 uMouse;
uniform float uTime, uForm, uTurn, uPx, uFlat, uDpr, uBoth, uVeil, uShatter;
/* A model's pose, and the heights between which its base fades in. */
uniform mat3 uPose; uniform vec3 uLift; uniform vec2 uBase;
/* Set for figures with a colour of their own, which are lit like polished metal. */
uniform vec3 uTint; uniform float uMetal;
out float vA, vBead; out vec3 vC;
${touch}
mat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
void main(){
  float k = smoothstep(0., 1., clamp(uForm * 1.7 - aRand.x * .7, 0., 1.));
  vec3 p = uPose * aPos + uLift, n = normalize(uPose * aNormal);
  float height = p.y;
  p.xz = rot(uTurn) * p.xz; n.xz = rot(uTurn) * n.xz;
  vec3 far = normalize(aRand - .5 + 1e-4) * (2. + 11. * fract(aRand.x * 57. + aRand.y * 31.)) * vec3(1.2, .8, 1.);
  far.xz = rot(uTime * .05 + aRand.y) * far.xz;
  float loose = uVeil > .5 ? 0. : pow(aRand.z, mix(24., 60., uMetal));
  p += n * loose * (.35 + .35 * sin(uTime * .7 + aRand.x * 50.));
  p += n * .012 * sin(uTime * 1.4 + aPos.y * 9. + aPos.x * 5.);
  vec2 away = p.xy - uMouse;
  float push = exp(-dot(away, away) * mix(5., 11., uMetal)) * mix(1., .5, uMetal) * (1. - smoothstep(0., .12, uShatter));
  p += (n * .3 + (aRand - .5) * .7) * push * k;
  vec3 w = uAt + mix(far, p, k);
  // Shattering: it cracks into shards, which come apart into single dots as they fly.
  vec3 shard = fract(sin(vec3(dot(floor(aPos * 4. + .7 * sin(aPos.yzx * 11. + sin(aPos.zxy * 7.))), vec3(12.9, 78.2, 37.7))) + vec3(0., 2.1, 4.2)) * 43758.5) - .5;
  float burst = smoothstep(0., 1., clamp(uShatter * 1.35 - (shard.x + .5) * .35, 0., 1.));
  vec3 fly = vec3(p.xy * .7, 0.) + shard * 2.6 + (aRand - .5) * 1.8 * burst;
  w += fly * burst;
  vec4 v = uView * vec4(w, 1.);
  // Then every dot drifts to its own place, so the dust covers the whole screen.
  vec3 h = fract(sin(aRand * 91.7 + aRand.yzx * 47.3) * 43758.5);
  float deep = 3. + 6. * h.z;
  vec2 spot = (h.xy * 2.2 - 1.1) * deep / vec2(uProj[0][0], uProj[1][1]);
  spot += .12 * vec2(sin(uTime * .4 + h.y * 30.), cos(uTime * .3 + h.x * 30.));
  v.xyz = mix(v.xyz, vec3(spot, -deep), smoothstep(.1, .85, burst));
  gl_Position = uProj * v;
  float d = -v.z;
  vec3 toCam = normalize(uCam - w);
  float facing = dot(n, toCam);
  if(uBoth > .5 && facing < 0.){ n = -n; facing = -facing; }
  float rim = pow(1. - abs(facing), 2.4);
  // Lit like an eclipse: a hard edge on the side the figure looks towards, dark through the middle.
  float key = max(dot(n, normalize(vec3(-.95, .38, .12))), 0.);
  float back = max(dot(n, normalize(vec3(.95, .15, -.1))), 0.);
  float band = exp(-pow((height - mix(-3., 2.2, fract(uTime * .11))) * 5., 2.));
  float lit = mix((.055 + pow(key, 3.) * .95 + rim * (.22 + key * .9) + band * .3) * aLum, aLum * aLum * (.15 + band * .12), uFlat);
  // Metal: a soft face, bright edges, and a gleam that crosses it now and then.
  vec3 bounce = reflect(-toCam, n);
  float gleam = exp(-pow((p.x * .8 + height * .6 - mix(-6., 9., fract(uTime * .07))) * 1.5, 2.));
  float window = pow(max(dot(bounce, normalize(vec3(-.55, .65, .55))), 0.), 5.);
  float metal = (.27 + .11 * height + window * .42 + key * .45 + rim * .25 + gleam * .28) * aLum;
  lit = mix(lit, metal, uMetal);
  lit *= mix(smoothstep(-.12, .15, facing), 1., uFlat) * smoothstep(uBase.x, uBase.y, height);
  lit = mix(.5, lit + loose * .5, k);
  vA = lit * smoothstep(mix(.4, .1, burst), mix(2.5, .9, burst), d) * smoothstep(62., 18., d);
  vC = mix(vec3(.09,.28,1.), vec3(.62,.88,1.), clamp(key * 1.1 + band * .6 + (aLum - .6) * uFlat, 0., 1.));
  vC = mix(vC, vec3(1.,.42,.58), back * rim * .9 * (1. - uFlat));
  vC = mix(vC, mix(uTint * vec3(.95, .72, .5), mix(uTint, vec3(1., .96, .82), .42), clamp(window * .6 + gleam * .5 + (aLum - .8) * .7, 0., 1.)), uMetal * mix(.35, 1., k));
  float bead = step(.985, aRand.y) * (1. - uMetal * .8);
  vBead = bead;
  gl_PointSize = clamp(uPx * (.011 + .013 * aRand.y * aRand.y + bead * .055) * (1. + push) / max(d, .1), 1.3 * uDpr, (mix(3.4, 6., burst) + bead * 8.) * uDpr);
  float glint = pow(.5 + .5 * sin(uTime * (.7 + aRand.z) + aRand.x * 80.), 20.);
  vA *= 1.15 + glint * 1.6;
  vC = mix(vC, mix(vec3(.9,.98,1.), vec3(1.,.95,.8), uMetal), glint * .6);
  float glow = glaze(gl_Position.xy / max(gl_Position.w, .01), 14.) * (1. - uMetal * .5) * (1. - smoothstep(0., .12, uShatter));
  gl_PointSize *= 1. + glow * .2;
  vA = vA * (1. + glow * .15) + glow * .035;
  vC = mix(vC, vec3(.42,.80,1.), glow * .75);
  // A loose dot turns into one more speck of the water: blue, tiny, and soon gone.
  float melt = smoothstep(.02, .28, uShatter);
  float hue = fract(aRand.z * 7.31);
  vC = mix(vC, hue < .55 ? vec3(.08,.26,.95) : hue < .86 ? vec3(.18,.62,1.) : vec3(.62,.95,1.), melt);
  gl_PointSize = mix(gl_PointSize, (1.1 + aRand.y) * uDpr, melt);
  vBead *= 1. - melt;
  vA *= mix(1., .6, melt) * (1. - smoothstep(.1 + aRand.z * .2, .55, uShatter));
  // The veil: fat unseen dots just under the surface, which hide whatever lies behind them.
  if(uVeil > .5){
    v.z -= .2;
    gl_Position = uProj * v;
    gl_PointSize = uPx * .062 / max(d, .1) * step(.999, k) * (1. - smoothstep(0., .2, uShatter));
    if(k < .999 || push > .05 || height < uBase.y || uShatter > .15) gl_Position = vec4(2., 2., 2., 1.);
  }
}`,
  frag: `
in float vA, vBead; in vec3 vC; out vec4 o;
void main(){
  float r = length(gl_PointCoord - .5) * 2.;
  float pin = smoothstep(1.1, .4, r);
  float bead = smoothstep(.55, .42, r) * .7 + exp(-r * r * 16.) + exp(-r * 4.) * smoothstep(1., .5, r) * .4;
  o = vec4(mix(vC, vec3(1.), vBead * exp(-r * r * 16.) * .6) * mix(pin, bead, vBead) * vA, 0.);
}`,
}

/* The valley: rows of dots over a sea floor that falls away with the camera, so there is
   always ground beneath the dive. Rows wrap around, and light travels along them. */
export const valley = {
  vert: `
in vec2 aPos; in vec2 aRand;
uniform mat4 uView, uProj; uniform vec3 uCam; uniform float uTime, uPx, uDpr, uFade;
out float vA; out vec3 vC;
${noise}${touch}${terrain}void main(){
  vec2 p;
  p.x = aPos.x * 46. + (aRand.x - .5) * .10;
  float ahead = mod(uCam.z + 2. + aPos.y * 72., 72.);
  p.y = uCam.z + 2. - ahead + (aRand.y - .5) * .12;
  float h = ground(p);
  float slope = h - ground(p + vec2(.7, .5));
  vec4 v = uView * vec4(p.x, h, p.y, 1.);
  gl_Position = uProj * v;
  float d = max(-v.z, .01);
  // Two lights run ahead of the camera, and one lantern hangs in front of it.
  float run = exp(-pow((ahead - mod(uTime * 11., 95.)) * .22, 2.)) + .7 * exp(-pow((ahead - mod(uTime * 7. + 40., 95.)) * .3, 2.));
  vec2 lamp = vec2(p.x - sin(uTime * .3) * 5., ahead - 17. - sin(uTime * .21) * 4.);
  float near = exp(-dot(lamp, lamp) * .012);
  float glow = glaze(gl_Position.xy / max(gl_Position.w, .01), 9.);
  float lit = .42 + max(slope, 0.) * 2. + near * 1.1 + run * 1.3 + glow * .8;
  // Rings of light run inwards and feed the stream.
  float reach = distance(p, uWell.xy);
  float ring = pow(.5 + .5 * sin(reach * .55 + uTime * 2.1), 6.);
  float feed = uWell.z * exp(-reach * .075) * (.30 + ring * .9);
  lit += feed;
  float spark = step(.985, aRand.x) * (.5 + .5 * sin(uTime * 1.3 + aRand.y * 60.));
  vA = (lit * (.45 + .55 * aRand.y) + spark * .8) * smoothstep(66., 26., ahead) * smoothstep(1.5, 6., d) * uFade;
  // Close to the camera the bed stays quiet, so the roots are what you see.
  vA *= 1. - uWell.z * .6 * (1. - smoothstep(3., 13., ahead));
  vC = mix(vec3(.08,.26,.95), vec3(.30,.78,1.), clamp(near * .7 + run * .8 + glow + spark + feed * .8, 0., 1.));
  gl_PointSize = clamp(uPx * (.034 + .03 * aRand.y * aRand.y + spark * .04) / d, 1.6 * uDpr, 5. * uDpr);
}`,
  frag: `
in float vA; in vec3 vC; out vec4 o;
void main(){ float r = length(gl_PointCoord - .5) * 2.; o = vec4(vC * smoothstep(1.1, .35, r) * vA, 0.); }`,
}

/* Lines of light that stretch along the way the camera is falling. */
export const streaks = {
  vert: `
in vec3 aPos; in float aEnd;
uniform mat4 uView, uProj; uniform vec3 uCam, uVel; uniform float uFade;
out float vA; out vec3 vC;
void main(){
  vec3 box = vec3(26., 22., 26.);
  vec3 p = uCam + mod(aPos * box - uCam + box * .5, box) - box * .5;
  float v = length(uVel);
  p += uVel / max(v, .01) * min(v * .055, 2.4) * (aEnd - .5) * (.4 + aPos.x);
  vec4 q = uView * vec4(p, 1.);
  float d = max(-q.z, .01);
  gl_Position = uProj * q;
  // Clear in the middle, so the next project can be seen coming.
  vec2 at = gl_Position.xy / max(gl_Position.w, .01);
  vA = uFade * smoothstep(13., 4., d) * smoothstep(.6, 2., d) * mix(.12, 1., smoothstep(.15, .9, length(at))) * mix(1., .15, aEnd);
  vC = mix(vec3(.16,.48,1.), vec3(.70,.93,1.), fract(aPos.z * 17.));
}`,
  frag: `in float vA; in vec3 vC; out vec4 o; void main(){ o = vec4(vC * vA * .85, 0.); }`,
}

/* Glowing floor under the projects. */
export const floor = {
  vert: `in vec2 aPos; uniform mat4 uView, uProj; uniform vec3 uAt; out vec3 vW;
void main(){ vW = uAt + vec3(aPos.x * 60., 0., aPos.y * 45.); gl_Position = uProj * uView * vec4(vW, 1.); }`,
  frag: `
in vec3 vW; out vec4 o;
uniform vec3 uCam, uTint; uniform vec2 uFocus; uniform float uTime, uFade, uHit;
float lines(vec2 p, float w){ vec2 g = abs(fract(p - .5) - .5) / fwidth(p); return 1. - min(min(g.x, g.y) / w, 1.); }
void main(){
  float d = distance(vW, uCam);
  float r = distance(vW.xz, uFocus);
  float wave = exp(-pow((r - mod(uTime * 3.2, 26.)) * .9, 2.)) * smoothstep(26., 6., r);
  float g = lines(vW.xz * .8, 1.1) * .5 + lines(vW.xz * .16, 1.6) * .8;
  vec3 c = vec3(.07,.24,.95) * g * (.42 + wave * 2.2);
  // Landing: a ring of light runs out from under the camera.
  float from = distance(vW.xz, uCam.xz);
  float ripple = exp(-pow((from - uHit * 24.) * .55, 2.)) + .5 * exp(-pow((from - uHit * 24. + 4.) * .8, 2.));
  ripple *= smoothstep(0., .04, uHit) * smoothstep(1., .35, uHit);
  c += mix(vec3(.25,.65,1.), uTint, .5) * ripple * (.22 + g * 1.6);
  c += uTint * g * exp(-r * r * .035) * .8;
  c += mix(vec3(.02,.07,.3), uTint * .3, .5) * exp(-r * r * .03) * .7;
  o = vec4(c * smoothstep(36., 7., d) * uFade, 0.);
}`,
}

/* Project screens: a gently curved panel showing a screenshot, or plain glass with the name on it. */
export const panel = {
  vert: `
in vec2 aPos; uniform mat4 uView, uProj; uniform vec3 uAt; uniform vec2 uSize; uniform float uMirror, uTurn; out vec2 vUv;
void main(){
  vUv = aPos * .5 + .5;
  vec3 p = vec3(aPos.x * uSize.x * .5, aPos.y * uSize.y * .5, aPos.x * aPos.x * .7);
  float s = sin(uTurn), c = cos(uTurn);
  p.xz = mat2(c, -s, s, c) * p.xz;
  p += uAt; if(uMirror > 0.) p.y = 2. * uMirror * -1. - p.y;
  gl_Position = uProj * uView * vec4(p, 1.);
}`,
  frag: `
in vec2 vUv; out vec4 o;
uniform sampler2D uTex; uniform vec2 uSize; uniform vec3 uTint;
uniform float uActive, uFade, uMirror, uBlur, uGlass;
${noise}${touch}
// Out of focus: a spiral of samples, wider the further away.
vec3 soften(vec2 uv, float blur){
  // Glass has nothing on it until it comes close: its name would only be a smudge.
  if(uGlass > .5) return vec3(.004,.012,.05) + uTint * mix(.10, .24, uv.y);
  vec3 sum = vec3(0.);
  for(int i = 0; i < 16; i++){
    float a = float(i) * 2.4;
    vec2 off = vec2(cos(a), sin(a) * 1.66) * sqrt((float(i) + .5) / 16.) * .055 * blur;
    sum += textureLod(uTex, clamp(uv + off, .01, .99), blur * 2.8).rgb;
  }
  return sum / 16.;
}
void main(){
  vec2 px = vUv * uSize, e = min(px, uSize - px);
  float corner = min(px.x + (uSize.y - px.y), (uSize.x - px.x) + px.y) - .42;
  float edge = min(min(e.x, e.y), corner * .707);
  if(edge < 0.) discard;
  // Far away: the saved picture, out of focus, with edges that melt into the water.
  if(uBlur > .55){
    vec3 far = soften(vUv, uBlur);
    float soft = smoothstep(0., uSize.y * .30, edge);
    o = vec4(far * soft * uFade * mix(1., .55, (uBlur - .55) / .45), soft * uFade * .5);
    return;
  }
  vec3 c = texture(uTex, vUv).rgb;
  float haze = smoothstep(0., .55, uBlur);
  if(haze > 0.) c = mix(c, soften(vUv, uBlur), smoothstep(0., .35, haze));
  c *= mix(.45, 1., uActive);
  c += mix(vec3(.12,.36,1.), uTint, uActive) * (smoothstep(.035, .0, edge) * .9 + exp(-edge * 5.) * .16);
  vec2 at = gl_FragCoord.xy / uRes * 2. - 1.;
  float wet = glaze(at, 5.);
  float streak = smoothstep(.3, .0, abs(fract((vUv.x * 1.3 + vUv.y * .6) * 1.1 - uTrail[0].x * .45) - .5));
  c += (c * .7 + uTint * .06 + vec3(.5,.75,1.) * streak * .16) * wet;
  c += uTint * smoothstep(.06, 0., edge) * wet * 1.2;
  float m = uMirror > 0. ? .3 * smoothstep(.75, 0., vUv.y) : 1.;
  float melt = smoothstep(0., .001 + haze * uSize.y * .16, edge);
  o = vec4(c * uFade * m * melt, uFade * melt * (uMirror > 0. ? 0. : mix(mix(.94, .58, uGlass), .5, haze)));
}`,
}

/* Contact: loose strands that draw together into one column of light. */
export const strands = {
  vert: `
in vec2 aPos; in vec4 aSeed;
uniform mat4 uView, uProj; uniform vec3 uAt; uniform float uTime, uGather;
out float vA; out vec3 vC; out float vSide;
${touch}
vec3 path(float s){
  float y = (s - .5) * 30.;
  float a = aSeed.x * 6.2832 + uTime * .05 + y * .05 * (aSeed.y - .5);
  float flare = pow(abs(y) / 15., 2.1) * (3. + aSeed.z * 13.);
  float r = mix(5. + aSeed.z * 9., .06 + aSeed.y * aSeed.y * .75 + flare, uGather);
  float sway = mix(1.5, .1 + abs(y) * .035, uGather);
  return uAt + vec3(cos(a) * r + sin(y * .32 + uTime * .5 + aSeed.w * 30.) * sway, y,
    sin(a) * r * .8 + cos(y * .27 + uTime * .4 + aSeed.x * 30.) * sway);
}
void main(){
  vec3 p = path(aPos.x), q = path(aPos.x + .01);
  vec4 v = uView * vec4(p, 1.), w = uView * vec4(q, 1.);
  vec2 dir = normalize(w.xy - v.xy + 1e-5);
  float width = .009 + .035 * pow(aSeed.w, 5.);
  v.xy += vec2(-dir.y, dir.x) * aPos.y * width * (1. + max(-v.z - 8., 0.) * .06);
  gl_Position = uProj * v;
  vSide = aPos.y;
  float pulse = pow(fract(aPos.x * 1.2 - uTime * (.07 + aSeed.y * .1) + aSeed.w * 7.), 9.);
  float ends = smoothstep(0., .12, aPos.x) * smoothstep(1., .88, aPos.x);
  vA = (.13 + pulse * 1.3) * ends * smoothstep(1., 4., -v.z) * smoothstep(85., 18., -v.z);
  vC = mix(vec3(.07,.24,1.), vec3(.6,.86,1.), pulse * .8 + (1. - uGather) * .05);
  float glow = glaze(gl_Position.xy / max(gl_Position.w, .01), 9.);
  vA *= .72 + glow * .4; vC = mix(vC, vec3(.55,.85,1.), glow * .5);
  if(aSeed.z > .93) vC = mix(vC, vec3(1.,.4,.56), .75);
}`,
  frag: `
in float vA, vSide; in vec3 vC; out vec4 o; uniform float uFade;
void main(){ o = vec4(vC * vA * (1. - vSide * vSide) * uFade, 0.); }`,
}

export const beam = {
  vert: `in vec2 aPos; uniform mat4 uView, uProj; uniform vec3 uAt; out vec2 vP;
void main(){ vP = aPos; gl_Position = uProj * uView * vec4(uAt + vec3(aPos.x * 5., aPos.y * 12., 0.), 1.); }`,
  frag: `
in vec2 vP; out vec4 o; uniform float uFade, uTime;
void main(){
  float y = 1. - vP.y * vP.y;
  float core = exp(-abs(vP.x) * 34.) * .26 + exp(-vP.x * vP.x * 26.) * .2;
  o = vec4(mix(vec3(.05,.2,.9), vec3(.5,.8,1.), exp(-abs(vP.x) * 40.)) * core * y * y * smoothstep(1., .6, abs(vP.x)) * uFade * (.9 + .1 * sin(uTime * 1.7)), 0.);
}`,
}
