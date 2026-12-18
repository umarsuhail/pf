"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { preload } from "react-dom";
import ParticleLogo from "./HeroLogo";
import SignatureName from "./SignatureName";
import {
  makeStarSeeds,
  STARFIELD_SEED_EVENT,
  type StarfieldSeedDetail,
  type StarSeed,
} from "../lib/starfield";
import { useLocale } from "../i18n/LocaleProvider";
import { LOADER_MARKER_ATTR, setLoaderPhase } from "../lib/loader-phase";

const SHATTER_S = 1.7;
const HANDOFF_FADE_MS = 220;

const GATES = [
  { id: "cabin", label: "Cabin systems" },
  { id: "instruments", label: "Instruments" },
  { id: "starchart", label: "Star chart" },
] as const;

const FILL_MS = 1800;
const MAX_SPEED = 100 / FILL_MS;
const HOLD_FORMED_MS = 1200;
const MAX_WAIT_MS = 6000;

function markSizeFor() {
  if (typeof window === "undefined") return 280;
  const short = Math.min(window.innerWidth, window.innerHeight);
  return Math.round(Math.min(360, Math.max(190, short * 0.46)));
}

// 1100 particles is the density the mark was drawn at, at its largest
// (360px). A phone's mark is about half that across and a quarter the area,
// so it keeps its density on fewer particles — and the phone, which has the
// least to spare, draws ~35% fewer each frame.
const FULL_PARTICLES = 1100;
function particleCountFor(markSize: number) {
  return Math.round(FULL_PARTICLES * Math.min(1, Math.max(0.65, markSize / 360)));
}

const STARS_NEAR =
  "radial-gradient(1.2px 1.2px at 12% 18%, rgba(224,242,254,0.9), transparent 60%), radial-gradient(1px 1px at 68% 34%, rgba(186,230,253,0.8), transparent 60%), radial-gradient(1.4px 1.4px at 38% 72%, rgba(240,249,255,0.85), transparent 60%), radial-gradient(1px 1px at 86% 82%, rgba(186,230,253,0.7), transparent 60%)";

const STARS_FAR =
  "radial-gradient(0.8px 0.8px at 24% 56%, rgba(186,230,253,0.7), transparent 60%), radial-gradient(0.9px 0.9px at 78% 12%, rgba(224,242,254,0.75), transparent 60%), radial-gradient(0.7px 0.7px at 52% 88%, rgba(186,230,253,0.6), transparent 60%), radial-gradient(0.8px 0.8px at 6% 94%, rgba(224,242,254,0.65), transparent 60%)";

export default function PageLoader() {
  // Both are discovered late without a hint: the mark's source image only
  // once HeroLogo's effect runs after hydration, the sky photo only after
  // style recalc. The particles cannot start until us2.png has decoded, so
  // it is the loader's real critical resource, not the JS.
  preload("/images/us2.png", { as: "image", fetchPriority: "high" });
  preload("/bg2.jpg", { as: "image", fetchPriority: "high" });

  const { messages } = useLocale();
  const progress = useMotionValue(0);
  const shatter = useMotionValue(0);
  const [starSeeds] = useState<StarSeed[]>(() =>
    typeof window === "undefined"
      ? []
      : makeStarSeeds(window.innerWidth <= 768 ? 120 : 240, window.innerHeight),
  );
  const [handedOff, setHandedOff] = useState(false);
  const skyOpacity = useTransform(shatter, [0.25, 0.85], [1, 0]);
  const signatureOpacity = useTransform(progress, [0.82, 1], [0, 1]);
  const signatureY = useTransform(progress, [0.82, 1], [10, 0]);
  const [markSize] = useState(markSizeFor);
  const [stage, setStage] = useState(0);
  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [formed, setFormed] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";

    const startedAt = performance.now();
    let reached = 0;
    let shown = 0;
    let last = startedAt;
    let formedAt = 0;
    let raf = 0;
    let cancelled = false;
    let namedStage = -1;

    const pass = () => {
      if (cancelled) return;
      reached = Math.min(GATES.length, reached + 1);
    };

    const tick = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;

      const target = (reached / GATES.length) * 100;
      const step = Math.min(MAX_SPEED, (target - shown) * 0.008) * dt;
      shown = Math.min(target, shown + step);
      const value = shown >= 99.9 ? 1 : shown / 100;
      progress.set(value);

      const atStage = Math.min(GATES.length, Math.floor(shown / (100 / GATES.length)));
      if (atStage !== namedStage) {
        namedStage = atStage;
        setStage(atStage);
      }

      if (reached === GATES.length && value === 1) {
        if (!formedAt) {
          formedAt = now;
          setLoaderPhase("formed");
          setFormed(true);
        }
        if (now - formedAt >= HOLD_FORMED_MS) {
          setReady(true);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const onDomReady = () => pass();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", onDomReady, { once: true });
    } else {
      pass();
    }

    if (document.fonts) {
      document.fonts.ready.then(pass, pass);
    } else {
      pass();
    }

    const onLoad = () => pass();
    if (document.readyState === "complete") {
      pass();
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }

    const failsafe = window.setTimeout(() => {
      if (cancelled) return;
      reached = GATES.length;
    }, MAX_WAIT_MS);

    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(failsafe);
      document.removeEventListener("DOMContentLoaded", onDomReady);
      window.removeEventListener("load", onLoad);
      document.body.style.overflow = "";
    };
  }, [progress]);

  useEffect(() => {
    if (!ready) return;
    setLoaderPhase("shattering");
    document.body.style.overflow = "";
    let timeout = 0;

    const handOff = () => {
      window.dispatchEvent(
        new CustomEvent<StarfieldSeedDetail>(STARFIELD_SEED_EVENT, {
          detail: { stars: starSeeds },
        }),
      );
      setHandedOff(true);
      timeout = window.setTimeout(() => setHidden(true), HANDOFF_FADE_MS + 60);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shatter.set(1);
      handOff();
      return () => window.clearTimeout(timeout);
    }

    const burst = animate(shatter, 1, {
      duration: SHATTER_S,
      ease: "linear",
      onComplete: handOff,
    });
    return () => {
      burst.stop();
      window.clearTimeout(timeout);
    };
  }, [ready, shatter, starSeeds]);

  useEffect(() => {
    if (hidden) setLoaderPhase("done");
  }, [hidden]);

  if (hidden) return null;

  const gateLabels = [
    messages.loader.cabin,
    messages.loader.instruments,
    messages.loader.starChart,
  ];
  const stageLabel = gateLabels[stage] ?? messages.loader.cleared;

  return (
    <div
      {...{ [LOADER_MARKER_ATTR]: "" }}
      // See globals.css: the flight behind is not painted until this goes.
      data-loader-covering={formed ? undefined : ""}
      role="status"
      aria-live="polite"
      aria-busy={!ready}
      className={`fixed inset-0 z-100 overflow-hidden ${ready ? "pointer-events-none" : ""}`}
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          opacity: skyOpacity,
          background:
            "radial-gradient(120% 90% at 50% 50%, #04121f 0%, #020a13 55%, #01050a 100%)",
        }}
      >
        <div
          className="loader-photo absolute -inset-[6%] bg-cover bg-center"
          style={{ backgroundImage: "url(/bg2.jpg)" }}
        />
        <div
          className="loader-nebula-b absolute -inset-[20%]"
          style={{
            background:
              "radial-gradient(38% 32% at 70% 72%, rgba(91,141,177,0.10) 0%, rgba(21,48,85,0.05) 45%, transparent 70%)",
          }}
        />
        <div
          className="loader-stars absolute inset-0"
          style={{ background: STARS_NEAR, backgroundSize: "220px 220px" }}
        />
        <div
          className="loader-stars-late absolute inset-0"
          style={{ background: STARS_FAR, backgroundSize: "140px 140px" }}
        />
        <div
          aria-hidden="true"
          className="loader-darken absolute -inset-[25%]"
          style={{
            background:
              "radial-gradient(42% 42% at 50% 50%, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.3) 45%, transparent 75%)",
            mixBlendMode: "darken",
          }}
        />
      </motion.div>

      <div
        aria-hidden="true"
        className={`absolute inset-0 transition-opacity ease-out ${
          handedOff ? "opacity-0" : "opacity-100"
        }`}
        style={{ transitionDuration: `${HANDOFF_FADE_MS}ms` }}
      >
        <ParticleLogo
          progress={progress}
          shatter={shatter}
          shatterInto={starSeeds}
          size={markSize}
          particleCount={particleCountFor(markSize)}
          disperseStrength={Math.round(markSize * 1.5)}
          className="absolute inset-0 h-full w-full"
        />
      </div>

      <motion.div
        className={`pointer-events-none absolute inset-x-0 flex justify-center transition-opacity duration-300 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
        style={{ top: "calc(50% + clamp(190px, 46vmin, 360px) * 0.47)" }}
      >
        <motion.div style={{ opacity: signatureOpacity, y: signatureY }}>
          <SignatureName
            active={!ready}
            className="text-[clamp(1.6rem,6vw,2.6rem)] text-sky-100/90 drop-shadow-[0_2px_18px_rgba(125,211,252,0.35)]"
          />
        </motion.div>
      </motion.div>

      <span className="sr-only">
        {ready ? messages.loader.loaded : `${messages.loader.loading} — ${stageLabel}`}
      </span>

      <p
        className={`absolute inset-x-0 bottom-10 px-6 text-center text-xs font-semibold uppercase tracking-[0.32em] text-sky-100/60 transition-opacity duration-300 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      >
        {messages.loader.line}
      </p>
    </div>
  );
}
