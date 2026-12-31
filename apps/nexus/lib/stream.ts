/* Contact: the way back up. Hair-thin lines and rows of tiny dots start out along the
   sea floor, gather into one column and climb to the surface, where they spread into
   the light. Short packets of light run up them. */

import { noise, terrain } from './shaders'

// Same cursor wake as in shaders.ts, so the stream brightens under the touch.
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


export const strands = {
  vert: `
in vec2 aPos; in vec4 aSeed;
uniform mat4 uView, uProj; uniform vec3 uAt; uniform float uTime, uGrow, uPx, uDpr;
out float vA, vSide, vS, vHalf, vStretch; flat out float vDots, vSpeed, vPhase; out vec3 vC;
${noise}${touch}${terrain}
const float SURFACE = 5.3;
vec3 way(float s){
  // Flat along the floor at first, then one column, then opening out under the surface.
  float lie = pow(1. - smoothstep(0., .38, s), 1.7);
  float open = smoothstep(.80, 1., s);
  float up = smoothstep(.09, 1., s);
  // Everything that turns with time turns the whole line by the same amount. Otherwise the
  // roots wind up a little more every minute.
  float a = aSeed.x * 6.2832 + lie * (aSeed.w - .5) * .7 + up * 5. + open * (aSeed.y - .5) * 1.2;
  vec2 side = vec2(cos(a), sin(a));
  // Roots reach far to the sides and back, but stop short of the camera in front.
  float root = (9. + 21. * aSeed.z) * mix(1., .38, smoothstep(-.1, .9, side.y));
  float r = mix(.12 + aSeed.y * 1.15, root, lie) + open * open * (5. + 30. * aSeed.z);
  float loose = .08 + .35 * sin(up * 3.1416);
  vec2 p = uAt.xz + side * r
    + vec2(sin(s * 24. + uTime * .45 + aSeed.w * 30.), cos(s * 21. + uTime * .38 + aSeed.x * 30.)) * loose;
  return vec3(p.x, mix(ground(p) + .12, SURFACE, up), p.y);
}
void main(){
  vec4 v = uView * vec4(way(aPos.x), 1.), w = uView * vec4(way(aPos.x + .004), 1.);
  float d = max(-v.z, .1);
  vec2 dir = normalize(w.xy - v.xy + 1e-5);
  // Six in ten strands are dotted.
  vDots = step(.4, fract(aSeed.w * 13.7));
  // Width is set in screen pixels, so lines stay thin at any distance.
  float px = mix(.7, 1.15 + .4 * aSeed.y, max(vDots, 1. - smoothstep(.14, .30, aPos.x))) * max(uDpr, 1.);
  vHalf = px * d / uPx;
  vStretch = length(w.xyz - v.xyz) / .004;
  v.xy += vec2(-dir.y, dir.x) * aPos.y * vHalf;
  gl_Position = uProj * v;
  vSide = aPos.y; vS = aPos.x;
  vSpeed = .012 + aSeed.y * .022;
  vPhase = aSeed.w * 7.;
  // It grows from the roots as you arrive, with the light leading.
  float tip = uGrow * 1.15 - aSeed.y * .10;
  float grown = smoothstep(tip, tip - .05, aPos.x);
  float lead = exp(-pow((aPos.x - tip + .03) * 34., 2.)) * step(uGrow, .999);
  // The roots have no visible end: they thin out until only the dots of the floor are left.
  vA = mix(.75, 1., smoothstep(.16, .40, aPos.x)) * smoothstep(0., .17, aPos.x) * smoothstep(1., .90, aPos.x) * smoothstep(2., 7., d) * smoothstep(105., 24., d);
  vA *= grown * (1. + lead * 2.5);
  // The floor fades with distance, and roots without a floor would seem to float.
  vA *= mix(smoothstep(50., 26., d), 1., smoothstep(.22, .60, aPos.x));
  float glow = glaze(gl_Position.xy / max(gl_Position.w, .01), 9.);
  vA *= 1. + glow * .8;
  vC = mix(vec3(.10,.30,1.), vec3(.28,.68,1.), aSeed.x);
  vC = mix(vC, vec3(.55,.9,1.), glow * .5);
  // Teal like the floor at the roots, pale like the surface at the top.
  vC = mix(vC, vec3(.16,.62,1.), 1. - smoothstep(.12, .42, aPos.x));
  vC = mix(vC, vec3(.45,.88,1.), smoothstep(.70, 1., aPos.x) * .8);
  if(aSeed.z > .95) vC = mix(vC, vec3(1.,.4,.56), .7);
}`,
  frag: `
in float vA, vSide, vS, vHalf, vStretch; flat in float vDots, vSpeed, vPhase; in vec3 vC; out vec4 o; uniform float uFade, uTime;
void main(){
  float up = vS - uTime * vSpeed * .35;
  // A packet: bright head, short tail below it, climbing faster than the dots.
  float run = fract(vS * 5. - uTime * vSpeed * 9. + vPhase);
  float packet = pow(run, 14.) * smoothstep(1., .985, run);
  float line = (1. - vSide * vSide) * (.20 + packet * 1.5);
  // Dots: evenly spaced and kept round however the strand is stretched.
  float gap = .0017;
  float along = (fract(up / gap + vPhase) - .5) * gap * vStretch / vHalf;
  float dot_ = smoothstep(1., .45, length(vec2(vSide, along))) * (.50 + packet * 1.6);
  // On the floor every line breaks up into dots, like the floor itself.
  float dotted = max(vDots, 1. - smoothstep(.14, .30, vS));
  o = vec4(mix(vC, vec3(.8,.97,1.), packet * .8) * mix(line, dot_, dotted) * vA * uFade, 0.);
}`,
}

/* A faint haze behind the stream, so the lines stay readable. */
export const beam = {
  vert: `in vec2 aPos; uniform mat4 uView, uProj; uniform vec3 uAt; out vec2 vP;
void main(){ vP = aPos; gl_Position = uProj * uView * vec4(uAt + vec3(aPos.x * 5., aPos.y * 12., 0.), 1.); }`,
  frag: `
in vec2 vP; out vec4 o; uniform float uFade, uTime;
void main(){
  float y = 1. - vP.y * vP.y;
  float haze = exp(-vP.x * vP.x * 22.) * .16;
  o = vec4(vec3(.05,.20,.85) * haze * y * smoothstep(1., .6, abs(vP.x)) * uFade * (.9 + .1 * sin(uTime * 1.7)), 0.);
}`,
}
