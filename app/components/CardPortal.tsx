"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  POWER1_IN,
  POWER2_IN,
  POWER2_OUT,
} from "../lib/easings";
import { ArrowUpRightIcon } from "./icons/arrow-up-right";
import type { AnimatedIconHandle } from "./icons/card-icon";
import Space from "./Space";
import SignatureName from "./SignatureName";
import {
  getCardLifeWindow,
  getDepartWindow,
  sectionProgressStops,
} from "../data/flightStops";

const power3Out = (t: number) => 1 - Math.pow(1 - t, 4);

interface CardPortalProps {
  isMobile?: boolean;
  index: number;
  scrollYProgress: MotionValue<number>;
  align?: "left" | "right";
  /** Where the window flies to when activated. Leave out for a window that
   *  is only a window — the last panel, where the way on is the flight's own
   *  loop rather than a "Restart" button. */
  target?: { id: string; actionLabel: string; ariaLabel: string };
  isExpanded?: boolean;
  letterbox?: boolean;
}

type MotifType = "earth" | "orb" | "nodes" | "worlds" | "timeline" | "network" | "calm";

const atmospheres: { overlay: string; motif: MotifType; accent: string }[] = [
  {
    overlay:
      "linear-gradient(180deg, rgba(7, 89, 133, 0.42) 0%, rgba(6, 20, 81, 0.15) 45%, rgba(0, 15, 49, 0.35) 100%)",
    motif: "earth",
    accent: "#7dd3fc",
  },
  {
    overlay:
      "linear-gradient(180deg, rgba(13, 148, 136, 0.3) 0%, rgba(17, 94, 89, 0.15) 45%, rgba(2, 20, 25, 0.4) 100%)",
    motif: "nodes",
    accent: "#2dd4bf",
  },
  {
    overlay:
      "linear-gradient(180deg, rgba(3, 105, 161, 0.3) 0%, rgba(12, 74, 110, 0.15) 45%, rgba(2, 15, 35, 0.4) 100%)",
    motif: "worlds",
    accent: "#60a5fa",
  },
  {
    overlay:
      "linear-gradient(180deg, rgba(91, 141, 177, 0.26) 0%, rgba(21, 48, 85, 0.2) 45%, rgba(11, 26, 43, 0.45) 100%)",
    motif: "timeline",
    accent: "#5b8db1",
  },
  {
    overlay:
      "linear-gradient(180deg, rgba(3, 105, 161, 0.2) 0%, rgba(8, 47, 73, 0.12) 45%, rgba(2, 10, 25, 0.35) 100%)",
    motif: "calm",
    accent: "#7dd3fc",
  },
];

type Scene = {
  src: string;

  position: string;

  inset: string;

  float: string;

  tint: number;

  travel: { from: [number, number]; to: [number, number]; lean: number };
  fit?: "contain" | "cover";
  fadeBottom?: boolean;
  backdrop?: string;
  // Screen-blends the backdrop and feathers its edges, so the window opens
  // onto the scene instead of displaying a photograph of it. Only right for
  // a backdrop that is mostly black — a starfield drops its background out
  // entirely under `screen` and leaves the stars sitting on the card's own
  // gradient. Projects deliberately does not use it: a planet wants a hard
  // horizon, and earth.jpg is supposed to fill the window.
  backdropBlend?: boolean;
  // Blooms in over the approach and clears as the camera arrives, instead of
  // simply crossing the window. The scene is a thing you fly toward and
  // through, so it is brightest in the distance and gone by the time the
  // panel is at reading size — which also hands the copy a clean backdrop.
  glow?: boolean;
  // Seconds for one full turn. The whole frame turns about its own middle,
  // which is a free transform on the layer and nothing cleverer: a subject
  // sitting off-centre in its file sweeps a circle as it rotates rather
  // than turning on the spot. That arc is the effect, not a defect of it.
  spin?: number;
  // Scale at the three points of the card's life — far approach, reading
  // slot, flown past. The camera closing on the subject, which is the one
  // thing `travel` cannot say: a pan across the window is a thing going by,
  // a pan that also grows is a thing you are arriving at. Scaled about the
  // middle of the scene box, so for a subject hung below the window the
  // growth carries it up into frame rather than down out of it.
  zoom?: [number, number, number];
  streaks?: Streak[];
  // A mark that stamps itself over the scene, on its own scroll-driven
  // transform — exp3's "8+" over Experience. Drawn on the same canvas as
  // the scene's backdrop, so `cover` at the scene's position lands it where
  // the file puts it; `origin` is the mark's own centre in that canvas, so
  // the scale and turn happen about the mark instead of about the window.
  emblem?: { src: string; origin: string };
};

type Streak = {
  src: string;
  width: string;
  at: [number, number];
  y: [number, number];
  behind?: boolean;
};

const IDLE_TRAVEL = { from: [0, 0], to: [0, 0], lean: 0 } as const;
const IDLE_ZOOM: [number, number, number] = [1, 1, 1];

// Softens a blended backdrop toward its edges. Held fully opaque well past
// the middle so the subject keeps its density, then run out to nothing at
// the corners, which is where a rectangular photo gives itself away.
const BACKDROP_FEATHER =
  "radial-gradient(118% 100% at 50% 46%, #000 0%, #000 52%, rgba(0,0,0,0.72) 74%, rgba(0,0,0,0.28) 89%, transparent 100%)";

// Holds a `glow` scene to its dense middle and drops its outer edge.
// cosmos.svg is watercolour: its spatter rim is pale blue-white, which over
// a dark window reads as scattered white flecks rather than as the edge of a
// galaxy. Feathering well inside the art keeps the core and loses the rim.
const SCENE_CORE_FEATHER =
  "radial-gradient(closest-side at 50% 50%, #000 0%, #000 44%, rgba(0,0,0,0.6) 64%, rgba(0,0,0,0.18) 78%, transparent 90%)";

// earth2's canvas (PNG and WebP alike) over the 800px frame the Skills scene was tuned on.
// The padding is even on every side, so the frame's middle — the point the
// scene spins and zooms about — is the same point of the planet as before.
const EARTH2_PADDING = 960 / 800;

const scenes: Record<number, Scene> = {
  1: {
    // Panel 02 is the leg under power, and what is out of the window on
    // that leg is the world he has just left, still turning.
    //
    // earth2.png has one requirement the code cannot meet for it, so it is
    // a requirement on the file: a transparent background. A white field
    // over a starfield is a blazing white rectangle, and `tint` masks the
    // section's accent on the subject's own silhouette, which an opaque
    // square does not have. Where the planet sits inside that frame is
    // Umar's composition — off-centre is fine, and `spin` will carry it
    // round in the arc that implies.
    //
    // It has a second requirement for the same reason: the whole planet,
    // night side included, has to be inside the frame. The frame spins, so
    // any straight edge in the file turns into view — the planet used to be
    // cut off by a diagonal through its night side and by the canvas's own
    // right and bottom edges, and on a phone that drew as a hard black
    // polygon over the stars. The file is now the original 800px artwork
    // padded evenly to 960px with the dark side completed as a round disc.
    //
    // WebP of earth2.png (46 KB against 653 KB), alpha intact. Scene art
    // is served unoptimized because `tint` masks with the same URL, so the
    // file on disk is the file on the wire. Re-encode it whenever the PNG
    // changes; `npm run test:earth-art` checks both.
    //
    // The `?v=` is a cache key, not decoration: the service worker keeps
    // images by URL for 30 days (serwist's defaultCache, stale-while-
    // revalidate), so a file replaced in place goes on showing the old art —
    // here, the planet cut by a diagonal, drawn as a black wedge as it spins.
    // Bump it whenever earth2.webp changes.
    src: "/space/earth2.webp?v=2",
    backdrop: "/space/space.avif",
    // The sky photo is near-black, so `screen` drops its background out and
    // leaves the stars over the card's own gradient — the same reason
    // Contact blends its starfield. A planet is the subject here, not the
    // place, so it does not want Projects' hard-horizon treatment.
    backdropBlend: true,
    // Hung off the bottom edge: the box runs from just under halfway down
    // the window to well past its bottom, so the planet's centre sits below
    // the frame and only its upper limb is in shot. Space above, world
    // below — and it leaves the copy the top two thirds of the window.
    position: "center",
    inset: "-inset-x-[20%] top-[46%] -bottom-[58%]",
    float: "motif-float-slow",
    spin: 96,
    // Closing on it the whole way through, fastest after the reading slot,
    // which is where the card is being flown past.
    // EARTH2_PADDING undoes the padding, so the planet is drawn exactly
    // where and how big it was before the canvas grew.
    zoom: [1 * EARTH2_PADDING, 1.16 * EARTH2_PADDING, 1.52 * EARTH2_PADDING],
    tint: 0.16,
    travel: { from: [-7, 5], to: [7, -3], lean: 0 },
  },
  2: {
    src: "/space/ship.png",
    backdrop: "/space/earth.jpg",
    position: "center",
    inset: "inset-x-[10%] top-[34%] bottom-[34%]",
    float: "motif-float-med",
    tint: 0.2,
    travel: { from: [-120, 4], to: [120, -4], lean: 0 },
  },
  3: {
    // Panel 04. exp1.png is the finished composition — sky, typeset copy
    // and the astronaut lit in place — so it fills the window the way
    // Projects' earth.jpg does, with the section overlay laid back over it.
    // exp2.png is that same astronaut cut out of the file on the same
    // 360x504 canvas: it enters from the bottom-left corner and docks
    // exactly over its printed self at the reading slot, then drifts on up
    // and out as the card is flown past. The register at the slot depends
    // on three things together — `inset-0`, `cover` on both layers, and a
    // travel whose midpoint is zero — and on there being no float class,
    // which would double-expose the cutout against the copy baked into the
    // backdrop. exp3.png is the "8+" mark on the same canvas; it rides the
    // emblem transform instead of the scene one.
    src: "/exp2.webp",
    backdrop: "/exp1.png",
    position: "center",
    inset: "inset-0",
    fit: "cover",
    float: "",
    tint: 0.14,
    travel: { from: [-24, 28], to: [24, -28], lean: 0 },
    emblem: { src: "/exp3.png", origin: "72% 80%" },
  },
  4: {
    // cosmos.svg rasterised at 2x its own canvas (1484x1462). As SVG it was
    // 670 KB and 1,700 paths that Chrome parsed on the main thread twice —
    // once for the <img>, once for the tint mask — while the loader ran.
    src: "/space/cosmos.webp",
    // The starfield is the place; the galaxy is what crosses it. Same shape
    // as Projects (the ship over earth.jpg), so it replaces the drawn motif
    // and takes the section's overlay back over the top.
    backdrop: "/stars_field.avif",
    backdropBlend: true,
    position: "center",
    // `-inset-[60%]` here was sized for the AVIF this replaced, which was
    // 86% transparent margin. cosmos.svg is drawn to its own edges — 99.7%
    // by 98.3% of its canvas — so the same number blew the galaxy up 2.4x
    // past the portal.
    inset: "-inset-[4%]",
    float: "motif-float-slow",
    glow: true,
    tint: 0.26,
    travel: { from: [-7, 3], to: [7, -1], lean: 0 },
  },
};

function sceneTintStyle(scene: Scene, accent: string) {
  return {
    background: `linear-gradient(200deg, ${accent} 0%, ${accent}00 78%)`,
    maskImage: `url("${scene.src}")`,
    WebkitMaskImage: `url("${scene.src}")`,
    maskSize: scene.fit ?? "contain",
    WebkitMaskSize: scene.fit ?? "contain",
    maskPosition: scene.position,
    WebkitMaskPosition: scene.position,
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    opacity: scene.tint,
  };
}

function lifeToProgress(
  life: { start: number; slot: number; end: number },
  t: number,
) {
  return t <= 1
    ? life.start + (life.slot - life.start) * t
    : life.slot + (life.end - life.slot) * (t - 1);
}

function ShootingStar({
  streak,
  life,
  progress,
}: {
  streak: Streak;
  life: { start: number; slot: number; end: number };
  progress: MotionValue<number>;
}) {
  const span = [
    lifeToProgress(life, streak.at[0]),
    lifeToProgress(life, streak.at[1]),
  ];
  const x = useTransform(progress, span, ["-100%", "110%"]);
  const y = useTransform(progress, span, [
    `${streak.y[0] * 100}%`,
    `${streak.y[1] * 100}%`,
  ]);
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{ x, y, willChange: "transform" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={streak.src}
        alt=""
        className="absolute left-0 top-0 h-auto"
        style={{ width: streak.width }}
      />
    </motion.div>
  );
}

function PortalMotif({ motif, accent }: { motif: MotifType; accent: string }) {
  switch (motif) {
    case "orb":
      return (
        <div
          className="motif-breathe absolute left-1/2 top-1/2 h-[46%] w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full "
          style={{
            background: `radial-gradient(circle, ${accent}66 0%, ${accent}22 45%, transparent 75%)`,
          }}
        />
      );
    case "nodes":
      return (
        <svg
          viewBox="0 0 100 100"
          className="motif-drift absolute inset-0 h-full w-full"
          fill="none"
        >
          <g stroke={accent} strokeOpacity="0.35" strokeWidth="0.6">
            <line x1="20" y1="30" x2="45" y2="20" />
            <line x1="45" y1="20" x2="70" y2="35" />
            <line x1="45" y1="20" x2="40" y2="55" />
            <line x1="40" y1="55" x2="65" y2="65" />
            <line x1="70" y1="35" x2="65" y2="65" />
          </g>
          <g fill={accent}>
            <circle cx="20" cy="30" r="2.2" opacity="0.9" />
            <circle cx="45" cy="20" r="2.8" opacity="0.95" />
            <circle cx="70" cy="35" r="2.2" opacity="0.85" />
            <circle cx="40" cy="55" r="2.5" opacity="0.9" />
            <circle cx="65" cy="65" r="2.2" opacity="0.8" />
          </g>
        </svg>
      );
    case "worlds":
      return (
        <div className="absolute inset-0">
          <span
            className="motif-float-slow absolute left-[18%] top-[28%] h-[22%] w-[22%] rounded-full"
            style={{
              background: `radial-gradient(circle at 35% 30%, ${accent}aa, ${accent}33 60%, transparent 75%)`,
            }}
          />
          <span
            className="motif-float-med absolute left-[55%] top-[50%] h-[14%] w-[14%] rounded-full"
            style={{
              background: `radial-gradient(circle at 35% 30%, ${accent}99, ${accent}22 60%, transparent 75%)`,
            }}
          />
          <span
            className="motif-float-fast absolute left-[68%] top-[20%] h-[9%] w-[9%] rounded-full"
            style={{
              background: `radial-gradient(circle at 35% 30%, ${accent}88, ${accent}22 60%, transparent 75%)`,
            }}
          />
        </div>
      );
    case "timeline":
      return (
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none">
          <line
            x1="15"
            y1="55"
            x2="85"
            y2="55"
            stroke={accent}
            strokeOpacity="0.4"
            strokeWidth="0.6"
          />
          {[20, 38, 56].map((x) => (
            <circle key={x} cx={x} cy="55" r="2" fill={accent} opacity="0.6" />
          ))}
          <circle cx="74" cy="55" r="3" fill={accent} opacity="0.95" className="motif-breathe" />
        </svg>
      );
    case "network":
      return (
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none">
          <g stroke={accent} strokeOpacity="0.4" strokeWidth="0.6">
            <line x1="30" y1="75" x2="30" y2="45" />
            <line x1="30" y1="45" x2="50" y2="25" />
            <line x1="30" y1="45" x2="30" y2="20" />
            <line x1="30" y1="45" x2="15" y2="25" />
          </g>
          <g fill={accent}>
            <circle cx="30" cy="75" r="2.4" opacity="0.9" />
            <circle cx="30" cy="45" r="2.4" opacity="0.9" />
            <circle cx="50" cy="25" r="2" opacity="0.75" />
            <circle cx="30" cy="20" r="2" opacity="0.75" />
            <circle cx="15" cy="25" r="2" opacity="0.75" />
          </g>
        </svg>
      );
    case "calm":
    default:
      return (
        <div
          className="motif-breathe absolute left-1/2 top-1/2 h-[60%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full "
          style={{
            background: `radial-gradient(circle, ${accent}44 0%, ${accent}15 50%, transparent 75%)`,
          }}
        />
      );
  }
}

export function CardPortal({
  index,
  scrollYProgress,
  align = "left",
  target,
  isExpanded = false,
  letterbox = false,
  isMobile = false
}: CardPortalProps) {
  const arrowRef = useRef<AnimatedIconHandle>(null);
  const hasEnteredRef = useRef(false);
  const activationRef = useRef<{ cancelled: boolean; timeouts: number[] }>({
    cancelled: true,
    timeouts: [],
  });
  const [isActivating, setIsActivating] = useState(false);
  const isEntry = index === 0;
  const isNearRef = useRef(isEntry);
  const atmosphere = atmospheres[index % atmospheres.length];
  const scene = scenes[index];
  const [isNear, setIsNear] = useState(isEntry);


  const motifOpacity = useMotionValue(0);
  const motifScale = useMotionValue(0.85);
  const scenePath = scenes[index]?.travel ?? IDLE_TRAVEL;
  const sceneLife = getCardLifeWindow(index);
  const sceneWindow = [sceneLife.start, sceneLife.slot, sceneLife.end];
  const mid = (a: number, b: number) => (a + b) / 2;
  const sceneX = useTransform(scrollYProgress, sceneWindow, [
    `${scenePath.from[0]}%`,
    `${mid(scenePath.from[0], scenePath.to[0])}%`,
    `${scenePath.to[0]}%`,
  ]);
  const sceneY = useTransform(scrollYProgress, sceneWindow, [
    `${scenePath.from[1]}%`,
    `${mid(scenePath.from[1], scenePath.to[1])}%`,
    `${scenePath.to[1]}%`,
  ]);
  const sceneZoom = useTransform(
    scrollYProgress,
    sceneWindow,
    scenes[index]?.zoom ?? IDLE_ZOOM,
  );
  const sceneTilt = useTransform(scrollYProgress, sceneWindow, [
    scenePath.lean - 4,
    scenePath.lean,
    scenePath.lean + 4,
  ]);

  // The bloom, for a scene marked `glow`. Dark at the far end of the
  // approach, brightest midway in, gone by the reading slot — so the galaxy
  // is something the camera flies toward and through rather than a picture
  // parked behind the copy. Driven by progress like everything else in the
  // flight, so it runs backwards correctly when you scroll back up.
  const sceneBloomWindow = [
    sceneLife.start,
    mid(sceneLife.start, sceneLife.slot),
    sceneLife.slot,
  ];
  const sceneBloom = useTransform(scrollYProgress, sceneBloomWindow, [0, 1, 0]);
  // The halo leads the artwork slightly and outlives it, which is what makes
  // the fade read as a glow rather than a dip in opacity.
  const sceneBloomGlow = useTransform(
    scrollYProgress,
    sceneBloomWindow,
    [0, 0.9, 0.08],
  );
  // Kept near 1 at the end. Scaling the halo well past the artwork pushed it
  // onto the spatter rim exactly as the scene was clearing.
  const sceneBloomScale = useTransform(
    scrollYProgress,
    sceneBloomWindow,
    [0.86, 1, 1.06],
  );

  // The emblem stamps in over the second half of the approach — after the
  // scene is already readable, so the mark lands on the composition rather
  // than arriving with it — and keeps growing gently past the slot.
  const emblemWindow = [
    mid(sceneLife.start, sceneLife.slot),
    sceneLife.slot,
    sceneLife.end,
  ];
  const emblemOpacity = useTransform(scrollYProgress, emblemWindow, [0, 1, 1]);
  const emblemScale = useTransform(
    scrollYProgress,
    emblemWindow,
    [0.45, 1, 1.18],
  );
  const emblemRotate = useTransform(scrollYProgress, emblemWindow, [-14, 0, 8]);
  const emblemY = useTransform(scrollYProgress, emblemWindow, [
    "18%",
    "0%",
    "-7%",
  ]);
  const progressDashOffset = useMotionValue(100);

  const visualScale = useMotionValue(1);
  const flashOpacity = useMotionValue(0);

  useEffect(() => {
    const currentStop = sectionProgressStops[index] ?? 0;
    const previousStop = index > 0 ? sectionProgressStops[index - 1] : 0;
    const approachSpan = Math.max(currentStop - previousStop, 0.08);

    const life = getCardLifeWindow(index);
    const revealStart = isEntry
      ? Math.max(currentStop - approachSpan * 0.3, 0)
      : life.start;
    const revealPeak = isEntry
      ? currentStop
      : life.start + (life.slot - life.start) * 0.2;
    const depart = getDepartWindow(index);
    const departFadeStart = isEntry ? currentStop + 0.03 : depart.start;
    const departFadeEnd = isEntry
      ? currentStop + 0.11
      : Math.max(depart.end, depart.start + 0.001);
    let lastReveal = -1;
    let lastFade = -1;

    let applyReveal: (eased: number, fade: number) => void;
    if (isEntry) {
      // The entry card has no motif to reveal — it opens sitting on the lens,
      // and its backdrop fades in under its own animation (the astr.jpg
      // layer). This used to slide an earth up from the corner.
      applyReveal = () => {};
    } else {
      applyReveal = (eased, fade) => {
        motifOpacity.set(eased * fade);
        motifScale.set(0.85 + eased * 0.15);
      };
    }

    const applyProgressDash = isEntry
      ? null
      : (value: number) =>
        progressDashOffset.set(value);

    const update = (progress: number) => {
      let reveal = 0;
      if (progress >= revealStart && progress < revealPeak) {
        reveal =
          (progress - revealStart) / Math.max(revealPeak - revealStart, 0.001);
      } else if (progress >= revealPeak) {
        reveal = 1;
      }
      if (isEntry) reveal = Math.max(reveal, 1 - progress / 0.06);
      reveal = Math.min(Math.max(reveal, 0), 1);

      let fade = 1;
      if (!isEntry && progress > departFadeStart) {
        fade =
          1 -
          Math.min(
            (progress - departFadeStart) / (departFadeEnd - departFadeStart),
            1,
          );
      }

      if (reveal === lastReveal && fade === lastFade) return;
      lastReveal = reveal;
      lastFade = fade;

      const nextIsNear = reveal * fade > 0.02;
      isNearRef.current = nextIsNear;
      setIsNear((prev) => (prev === nextIsNear ? prev : nextIsNear));

      applyReveal(power3Out(reveal), fade);
      applyProgressDash?.(100 * (1 - reveal * fade));
    };

    update(scrollYProgress.get());
    const unsubscribe = scrollYProgress.on("change", update);
    return () => unsubscribe();
  }, [
    index,
    align,
    scrollYProgress,
    isEntry,
    motifOpacity,
    motifScale,
    progressDashOffset,
  ]);

  const cancelActivation = () => {
    const token = activationRef.current;
    token.cancelled = true;
    token.timeouts.forEach((id) => window.clearTimeout(id));
    token.timeouts = [];
  };

  useEffect(() => {
    if (!isEntry) return;
    const unsubscribe = scrollYProgress.on("change", (value) => {
      if (value <= 0.02 && !hasEnteredRef.current) {
        cancelActivation();
        visualScale.set(1);
        flashOpacity.set(0);
      }
    });
    return () => unsubscribe();
  }, [isEntry, scrollYProgress, visualScale, flashOpacity]);

  useEffect(() => cancelActivation, []);

  const navigateToTarget = () => {
    window.dispatchEvent(
      new CustomEvent("navigate-flight-section", {
        detail: { id: target?.id },
      }),
    );
  };

  const handleActivate = () => {
    if (!target || hasEnteredRef.current) return;
    hasEnteredRef.current = true;
    setIsActivating(true);

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduce) {
      navigateToTarget();
      hasEnteredRef.current = false;
      setIsActivating(false);
      return;
    }

    cancelActivation();
    const token = { cancelled: false, timeouts: [] as number[] };
    activationRef.current = token;

    const finish = () => {
      if (token.cancelled) return;
      hasEnteredRef.current = false;
      setIsActivating(false);
    };

    animate(visualScale, isEntry ? 1.18 : 1.06, {
      duration: isEntry ? 0.45 : 0.22,
      ease: POWER2_IN,
    });

    if (isEntry) {
      token.timeouts.push(
        window.setTimeout(() => {
          if (token.cancelled) return;
          animate(flashOpacity, 1, { duration: 0.3, ease: POWER1_IN });
        }, 200),
      );
      token.timeouts.push(
        window.setTimeout(() => {
          if (!token.cancelled) navigateToTarget();
        }, 450),
      );
      token.timeouts.push(
        window.setTimeout(() => {
          if (token.cancelled) return;
          animate(flashOpacity, 0, { duration: 0.4, ease: POWER2_OUT });
          animate(visualScale, 1, { duration: 0.4, ease: POWER2_OUT }).then(finish);
        }, 500),
      );
      return;
    }

    token.timeouts.push(
      window.setTimeout(() => {
        if (token.cancelled) return;
        navigateToTarget();
        animate(visualScale, 1, { duration: 0.28, ease: POWER2_OUT }).then(finish);
      }, 140),
    );
  };

  const sceneArt = scene ? (
    <>
      <Image
        src={scene.src}
        alt=""
        fill
        unoptimized
        loading="eager"
        sizes="(min-width: 1024px) 30vw, 60vw"
        className={scene.fit === "cover" ? "object-cover" : "object-contain"}
        style={{ objectPosition: scene.position }}
      />
      <div
        className="pointer-events-none absolute inset-0 mix-blend-screen"
        style={sceneTintStyle(scene, atmosphere.accent)}
      />
    </>
  ) : null;

  return (
    <div
      className={`group absolute inset-0 rounded-2xl outline-none lg:rounded-3xl ${
        target
          ? "cursor-pointer focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          : ""
      }`}
      {...(target && {
        role: "button",
        tabIndex: 0,
        "aria-label": target.ariaLabel,
        "aria-disabled": isActivating,
        onClick: handleActivate,
        onMouseEnter: () => arrowRef.current?.startAnimation(),
        onMouseLeave: () => arrowRef.current?.stopAnimation(),
        onKeyDown: (e: KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleActivate();
          }
        },
      })}
    >
      <div className="absolute inset-0 overflow-hidden rounded-2xl [clip-path:inset(0_round_1rem)] lg:rounded-3xl lg:[clip-path:inset(0_round_1.5rem)]">

        <motion.div
          style={{ scale: visualScale }}
          className="relative h-full w-full transform-flat"
        >
          <div className="absolute inset-0">
            <Space tint={atmosphere.accent} active={isNear} />

            {/* Home's backdrop. First in the stack on purpose: the US mark
                and the signature below it have to read over this, and the
                section overlay still lands on top of all three.
                `bg-black` under a contained image rather than cover: the art
                is 16:9 and the window is not, so covering it either crops the
                astronaut out or pushes him off the bottom. Contained and
                anchored low, the figure stays in frame and the art's own
                black sky runs up behind the mark — and where the sky does not
                reach, the black fill continues it seamlessly.
                Collapsed it sits back as an out-of-focus suggestion; expanded
                it comes forward and sharpens, which is where the man walking
                is meant to be read. */}
            {isEntry && (
              <motion.div
                className="absolute inset-0 bg-black"
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: isExpanded ? 0.92 : 0.6 }}
                transition={{ duration: 1.1, ease: POWER2_OUT }}
              >
                <Image
                  src="/space/astr.jpg"
                  alt=""
                  fill
                  loading="eager"
                  // Kept painted behind the loader, like the US mark below.
                  data-paint-behind-loader=""
                  sizes="(min-width: 600px) 30vw, 60vw"
                  className={`object-contain object-bottom transition-[filter] duration-700 ease-out ${
                    isExpanded ? "blur-0" : "blur-[5px]"
                  }`}
                />
              </motion.div>
            )}

            {isEntry && !isMobile && (
              <div
                className={`absolute inset-0 transition-transform duration-700 ease-out ${isExpanded
                    ? letterbox
                      ? "-translate-y-6"
                      : "-translate-y-12 sm:-translate-y-16"
                    : "-translate-y-3.5"
                  }`}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative">
                    <Image
                      src="/images/us.png"
                      alt=""
                      width={300}
                      height={255}
                      priority
                      // Painted even while the loader hides the flight (see
                      // globals.css): it is Home's first image and the page's
                      // LCP element, so it is ready the moment the sky lifts.
                      data-paint-behind-loader=""
                      sizes="(min-width: 1024px) 300px, 40vw"
                      // Near-solid. At 40/55% over the old washed-out
                      // backdrop the mark read as a ghost of itself; the
                      // backdrop is black behind it now, and `screen` over
                      // black is a no-op, so the mark can carry its own
                      // weight. Expanded it steps back a little, because the
                      // bio and the astronaut are what should hold the eye.
                      className={`h-auto w-auto object-contain mix-blend-screen transition-[opacity,transform] duration-500 ease-out group-hover/card:opacity-100 motion-safe:group-hover/card:scale-[1.06] ${
                        isExpanded ? "opacity-75" : "opacity-95"
                        } ${letterbox ? "max-h-[min(8rem,13vh)] px-4 py-1" : "px-8 py-2"}`}
                      aria-hidden="true"
                    />

                    <motion.div
                      className="absolute inset-x-0 flex justify-center"
                      initial={false}
                      style={{ translateY: "-50%" }}
                      animate={{ top: isExpanded ? "0%" : "100%" }}
                      transition={{ type: "spring", stiffness: 190, damping: 23, mass: 0.9 }}
                    >
                      <SignatureName
                        className={
                          letterbox
                            ? "text-sm text-sky-100/85"
                            : "text-lg text-sky-100/85 sm:text-xl lg:text-2xl"
                        }
                      />
                    </motion.div>
                  </div>
                </div>
              </div>
            )}

            <div
              className="absolute inset-0"
              style={{ background: atmosphere.overlay }}
            />

            {isEntry ? null : (
              <motion.div
                className={`absolute inset-0 ${isNear ? "" : "motif-dormant"}`}
                style={{
                  opacity: motifOpacity,
                  scale: motifScale,
                  willChange: "opacity, transform",
                }}
              >
                {scene?.backdrop ? (
                  <>
                    <div
                      className={`absolute inset-0 ${
                        scene.backdropBlend ? "mix-blend-screen" : ""
                      }`}
                      style={
                        scene.backdropBlend
                          ? {
                              // Feathered rather than cropped: the photo has
                              // no edge of its own, so without this it stops
                              // dead at the window's rectangle.
                              maskImage: BACKDROP_FEATHER,
                              WebkitMaskImage: BACKDROP_FEATHER,
                            }
                          : undefined
                      }
                    >
                      <Image
                        src={scene.backdrop}
                        alt=""
                        fill
                        loading="eager"
                        sizes="(min-width: 1024px) 30vw, 60vw"
                        className="object-cover"
                      />
                    </div>
                    <div
                      className="absolute inset-0"
                      style={{ background: atmosphere.overlay }}
                    />
                  </>
                ) : (
                  <PortalMotif motif={atmosphere.motif} accent={atmosphere.accent} />
                )}

                {scene && (
                  <>
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `radial-gradient(circle at 50% 46%, ${atmosphere.accent}30 0%, ${atmosphere.accent}12 30%, transparent 56%)`,
                      }}
                    />
                    {scene.streaks
                      ?.map((streak, i) => ({ streak, i }))
                      .filter(({ streak }) => streak.behind)
                      .map(({ streak, i }) => (
                        <ShootingStar
                          key={i}
                          streak={streak}
                          life={sceneLife}
                          progress={scrollYProgress}
                        />
                      ))}
                    <motion.div
                      className={`absolute ${scene.inset}`}
                      style={{
                        x: sceneX,
                        y: sceneY,
                        rotate: sceneTilt,
                        ...(scene.zoom && { scale: sceneZoom }),
                        ...(scene.glow && { opacity: sceneBloom }),
                        willChange: scene.glow
                          ? "transform, opacity"
                          : "transform",
                        ...(scene.fadeBottom && {
                          maskImage:
                            "linear-gradient(180deg, #000 0%, #000 62%, transparent 100%)",
                          WebkitMaskImage:
                            "linear-gradient(180deg, #000 0%, #000 62%, transparent 100%)",
                        }),
                      }}
                    >
                      <div
                        className={`absolute inset-0 ${scene.float}`}
                        // Feathers the artwork, its accent tint and the halo
                        // together, so none of them light the spatter rim.
                        style={
                          scene.glow
                            ? {
                                maskImage: SCENE_CORE_FEATHER,
                                WebkitMaskImage: SCENE_CORE_FEATHER,
                              }
                            : undefined
                        }
                      >
                        {/* The halo, behind the artwork. A composited
                            gradient rather than a drop-shadow filter, which
                            would re-rasterise the subtree every frame the
                            card is scaling down the corridor. */}
                        {scene.glow && (
                          <motion.div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 mix-blend-screen"
                            style={{
                              opacity: sceneBloomGlow,
                              scale: sceneBloomScale,
                              willChange: "transform, opacity",
                              // Tight and centred on the core. Spread wide it
                              // screen-brightened the pale outer spatter,
                              // which is the opposite of what a glow should
                              // do to a watercolour edge.
                              background: `radial-gradient(circle at 50% 50%, ${atmosphere.accent}4d 0%, ${atmosphere.accent}1a 22%, transparent 46%)`,
                            }}
                          />
                        )}
                        {/* The tint turns with the artwork rather than
                            beside it: it is masked on the subject's own
                            silhouette, and a mask left behind by a spin
                            bleeds the accent out past the subject. */}
                        {scene.spin ? (
                          <div
                            className="absolute inset-0 motif-spin"
                            style={{ animationDuration: `${scene.spin}s` }}
                          >
                            {sceneArt}
                          </div>
                        ) : (
                          sceneArt
                        )}
                      </div>
                    </motion.div>
                    {scene.streaks
                      ?.map((streak, i) => ({ streak, i }))
                      .filter(({ streak }) => !streak.behind)
                      .map(({ streak, i }) => (
                        <ShootingStar
                          key={i}
                          streak={streak}
                          life={sceneLife}
                          progress={scrollYProgress}
                        />
                      ))}
                    {scene.emblem && (
                      <motion.div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          opacity: emblemOpacity,
                          scale: emblemScale,
                          rotate: emblemRotate,
                          y: emblemY,
                          transformOrigin: scene.emblem.origin,
                          willChange: "transform, opacity",
                        }}
                      >
                        <Image
                          src={scene.emblem.src}
                          alt=""
                          fill
                          loading="eager"
                          sizes="(min-width: 1024px) 30vw, 60vw"
                          className="object-cover"
                          style={{ objectPosition: scene.position }}
                        />
                      </motion.div>
                    )}
                  </>
                )}
              </motion.div>
            )}
          </div>
        </motion.div>

        {isEntry && (
          <motion.div
            style={{ opacity: flashOpacity }}
            className="pointer-events-none absolute inset-0 bg-sky-50"
          />
        )}
      </div>

      <div
        className={`pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-inset ring-(--accent)/40 lg:rounded-3xl ${isNear ? "portal-aperture-pulse" : ""
          }`}
      />

      {!isEntry && (
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <rect
            x="1"
            y="1"
            width="98%"
            height="98%"
            rx="20"
            ry="20"
            fill="none"
            stroke="white"
            strokeOpacity="0.12"
            strokeWidth="2"
          />
          <motion.rect
            x="1"
            y="1"
            width="98%"
            height="98%"
            rx="20"
            ry="20"
            fill="none"
            stroke="var(--flight-accent)"
            strokeWidth="2"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            style={{
              strokeDashoffset: progressDashOffset,
              filter: "drop-shadow(0 0 5px var(--flight-accent))",
            }}
          />
        </svg>
      )}

      {isMobile && isEntry && (
        <div className="pointer-events-none absolute inset-0 grid grid-cols-[64px_minmax(0,1fr)_64px] items-center gap-1 px-3">
          <Image src="/images/us.png" alt="" width={64} height={64} className="h-16 w-16 object-contain" aria-hidden="true" />
          <SignatureName active={isNear} className="justify-self-center text-[18px] text-sky-100" />
        </div>
      )}

      {target && (
        <div className={`pointer-events-none absolute flex justify-center transition-opacity duration-300 group-hover:opacity-100 ${isMobile ? "right-3 top-1/2 -translate-y-1/2" : "inset-x-0 bottom-4 opacity-70"}`}>
          <span className={`flight-card-action inline-flex items-center rounded-full border text-xs font-medium ${isMobile ? "min-h-11 gap-1 px-2" : "gap-2 px-4 py-2"}`}>
            <ArrowUpRightIcon ref={arrowRef} size={14} aria-hidden="true" />
            {target.actionLabel}
          </span>
        </div>
      )}
    </div>
  );
}
