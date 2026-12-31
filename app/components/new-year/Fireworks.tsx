"use client";

import { useEffect, useRef } from "react";

// A sky of fireworks over the starfield. Tap anywhere to send one up; while
// `celebrating` they launch on their own.

export const FIREWORK_EVENT = "new-year-firework";

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  color: string;
  drag: number;
  weight: number;
};

type Rocket = { x: number; y: number; vx: number; vy: number; apex: number; color: string };

// The flight's cold hues, with gold kept for midnight.
const COLORS = ["#7dd3fc", "#2dd4bf", "#60a5fa", "#f0f9ff", "#fcd34d", "#fbbf24", "#c4b5fd"];
const MAX_SPARKS = 2600;

const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];

export default function Fireworks({ celebrating }: { celebrating: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const celebratingRef = useRef(celebrating);

  useEffect(() => {
    celebratingRef.current = celebrating;
  }, [celebrating]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let nextLaunch = 0;
    let since = 0;
    let rockets: Rocket[] = [];
    let sparks: Spark[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    const launch = (x = width * (0.1 + Math.random() * 0.8), apex = height * (0.1 + Math.random() * 0.35)) => {
      const rise = Math.max(height - apex, 40);
      const gravity = 0.16;
      rockets.push({
        x: x + (Math.random() - 0.5) * 60,
        y: height + 8,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -Math.sqrt(2 * gravity * rise),
        apex,
        color: pick(),
      });
      wake();
    };

    const explode = (rocket: Rocket) => {
      const kind = Math.floor(Math.random() * 3); // sphere, ring, willow
      const count = width < 640 ? 70 : 130;
      const power = 3 + Math.random() * 4;
      const second = pick();
      for (let i = 0; i < count && sparks.length < MAX_SPARKS; i++) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.1;
        const speed = kind === 1 ? power : power * Math.sqrt(Math.random()) * 1.2;
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: kind === 2 ? 0.006 + Math.random() * 0.004 : 0.011 + Math.random() * 0.012,
          color: kind === 2 ? "#fcd34d" : i % 4 === 0 ? second : rocket.color,
          drag: kind === 2 ? 0.95 : 0.965,
          weight: kind === 2 ? 0.05 : 0.04,
        });
      }
    };

    const line = (x: number, y: number, vx: number, vy: number, color: string, alpha: number, size: number) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - vx * 1.8, y - vy * 1.8);
      ctx.stroke();
    };

    const frame = (time: number) => {
      const k = Math.min((time - (last || time)) / (1000 / 60), 3) || 1;
      last = time;

      // Erase part of the last frame rather than all of it: that is the trail.
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(0,0,0,${1 - Math.pow(0.8, k)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      if (celebratingRef.current) {
        if (!since) {
          since = time;
          for (let i = 0; i < 5; i++) launch(width * (0.14 + i * 0.18));
        }
        if (time >= nextLaunch) {
          launch();
          // A heavy opening, then a calmer sky to read the wish under.
          const calm = time - since > 20_000;
          nextLaunch = time + (calm ? 1400 : 320) + Math.random() * (calm ? 1200 : 420);
        }
      } else {
        since = 0;
      }

      rockets = rockets.filter((r) => {
        r.vy += 0.16 * k;
        r.x += r.vx * k;
        r.y += r.vy * k;
        line(r.x, r.y, r.vx, r.vy, r.color, 0.9, 2.4);
        if (r.vy < -0.5 && r.y > r.apex) return true;
        explode(r);
        return false;
      });

      sparks = sparks.filter((s) => {
        s.vx *= Math.pow(s.drag, k);
        s.vy = s.vy * Math.pow(s.drag, k) + s.weight * k;
        s.x += s.vx * k;
        s.y += s.vy * k;
        s.life -= s.decay * k;
        if (s.life <= 0) return false;
        const flicker = s.life < 0.35 && Math.random() < 0.4 ? 0.2 : 1;
        line(s.x, s.y, s.vx, s.vy, s.color, s.life * flicker, 1 + s.life * 1.6);
        return true;
      });

      if (celebratingRef.current || rockets.length || sparks.length) {
        raf = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
        raf = 0;
        last = 0;
      }
    };

    function wake() {
      if (!raf) raf = requestAnimationFrame(frame);
    }

    const tap = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest("a, button, input, textarea, .mission-chrome, [role='dialog']")) return;
      launch(event.clientX, Math.max(60, Math.min(event.clientY, height * 0.8)));
    };
    const requested = () => launch();
    const celebrate = window.setInterval(() => {
      if (celebratingRef.current) wake();
    }, 250);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", tap);
    window.addEventListener(FIREWORK_EVENT, requested);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(celebrate);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", tap);
      window.removeEventListener(FIREWORK_EVENT, requested);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full mix-blend-screen"
    />
  );
}
