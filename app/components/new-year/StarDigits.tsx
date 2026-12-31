"use client";

import { useEffect, useRef } from "react";

// Numerals made of stars. Each character owns its own particles, so a tick
// only sends the digits that changed flying; the rest hold and twinkle.

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  size: number;
  phase: number;
  sprite: number;
  life: number;
};

type Cell = { char: string; particles: Particle[] };

export type StarDigitsProps = {
  text: string;
  /** One label under each colon-separated group. */
  labels?: string[];
  gold?: boolean;
  /** Change this to blow the figure apart before it re-forms. */
  burst?: number;
};

const COLD = ["#f0f9ff", "#7dd3fc", "#2dd4bf"];
const GOLD = ["#fffbeb", "#fcd34d", "#7dd3fc"];
const STEP_MS = 1000 / 60;
const COLON_WIDTH = 0.5;

function makeSprite(color: string) {
  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const glow = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, "#ffffff");
  glow.addColorStop(0.22, color);
  glow.addColorStop(0.5, `${color}38`);
  glow.addColorStop(1, `${color}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

export default function StarDigits({ text, labels, gold = false, burst = 0 }: StarDigitsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({ text, labels, gold, burst });
  const redrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    propsRef.current = { text, labels, gold, burst };
    redrawRef.current();
  }, [text, labels, gold, burst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scratch = document.createElement("canvas");
    const scratchCtx = scratch.getContext("2d", { willReadFrequently: true })!;
    const sprites = [...COLD, ...GOLD].map(makeSprite);
    const samples = new Map<string, [number, number][]>();
    const family =
      getComputedStyle(document.body).getPropertyValue("--font-saira-condensed").trim() ||
      "Arial Narrow";

    let cells: Cell[] = [];
    let strays: Particle[] = [];
    let layoutKey = "";
    let centres: number[] = [];
    let width = 0;
    let height = 0;
    let fontSize = 0;
    let gap = 4;
    let seenBurst = propsRef.current.burst;
    let raf = 0;
    let last = 0;
    let owed = 0;
    const pointer = { x: -9999, y: -9999 };

    const sample = (char: string, cellWidth: number) => {
      const key = `${char}|${Math.round(fontSize)}|${gap}`;
      const cached = samples.get(key);
      if (cached) return cached;
      const w = Math.max(1, Math.ceil(cellWidth * 1.3));
      const h = Math.max(1, Math.ceil(fontSize * 1.2));
      scratch.width = w;
      scratch.height = h;
      scratchCtx.font = `800 ${fontSize}px ${family}, "Arial Narrow", sans-serif`;
      scratchCtx.textAlign = "center";
      scratchCtx.textBaseline = "middle";
      scratchCtx.fillStyle = "#fff";
      scratchCtx.fillText(char, w / 2, h / 2);
      const data = scratchCtx.getImageData(0, 0, w, h).data;
      const points: [number, number][] = [];
      for (let y = 0; y < h; y += gap) {
        for (let x = 0; x < w; x += gap) {
          if (data[(y * w + x) * 4 + 3] > 140) points.push([
              x - w / 2 + (Math.random() - 0.5) * gap * 0.9,
              y - h / 2 + (Math.random() - 0.5) * gap * 0.9,
            ]);
        }
      }
      samples.set(key, points);
      return points;
    };

    // The figure and its labels are centred in the canvas together.
    const top = () => Math.max(0, (height - fontSize * 1.12) / 2);

    const spawn = (x: number, y: number): Particle => ({
      x,
      y,
      vx: 0,
      vy: 0,
      tx: x,
      ty: y,
      // Mostly small, with the odd bright one.
      size: Math.random() < 0.06 ? 1.8 : 0.6 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      sprite: Math.random() < 0.55 ? 0 : Math.random() < 0.7 ? 1 : 2,
      life: 1,
    });

    const retarget = (cell: Cell, points: [number, number][], cx: number) => {
      const shuffled = [...points];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      const cy = top() + fontSize * 0.55;
      const list = cell.particles;
      // Surplus stars drift off and fade; missing ones split from a neighbour.
      while (list.length > shuffled.length) strays.push(list.pop()!);
      while (list.length < shuffled.length) {
        const parent = list.length ? list[Math.floor(Math.random() * list.length)] : null;
        list.push(
          spawn(
            parent?.x ?? cx + (Math.random() - 0.5) * width * 0.6,
            parent?.y ?? Math.random() * height,
          ),
        );
      }
      list.forEach((p, i) => {
        p.tx = cx + shuffled[i][0];
        p.ty = cy + shuffled[i][1];
        if (reduceMotion) {
          p.x = p.tx;
          p.y = p.ty;
        } else {
          p.vx += (Math.random() - 0.5) * 5;
          p.vy += (Math.random() - 0.5) * 5;
        }
      });
    };

    const compose = () => {
      const { text: value, burst: nextBurst } = propsRef.current;
      if (!width) return;

      if (nextBurst !== seenBurst) {
        seenBurst = nextBurst;
        if (!reduceMotion) {
          for (const cell of cells) {
            for (const p of cell.particles) {
              const angle = Math.random() * Math.PI * 2;
              const speed = 8 + Math.random() * 30;
              p.vx += Math.cos(angle) * speed;
              p.vy += Math.sin(angle) * speed;
            }
          }
        }
      }

      const chars = [...value];
      const units = chars.map((c) => (c === ":" ? COLON_WIDTH : 1));
      const total = units.reduce((a, b) => a + b, 0);
      fontSize = Math.min(height * 0.8, (width * 0.96) / (total * 0.52));
      gap = Math.max(3, Math.round(fontSize / (width < 640 ? 30 : 44)));
      const unit = fontSize * 0.52;
      let x = (width - total * unit) / 2;
      centres = units.map((u) => {
        const centre = x + (u * unit) / 2;
        x += u * unit;
        return centre;
      });

      const key = `${chars.length}|${Math.round(fontSize)}|${width}|${height}`;
      const relayout = key !== layoutKey;
      layoutKey = key;
      if (relayout) {
        const pool = cells.flatMap((cell) => cell.particles);
        const share = Math.ceil(pool.length / chars.length);
        cells = chars.map(() => ({ char: "", particles: pool.splice(0, share) }));
      }
      chars.forEach((char, i) => {
        const cell = cells[i];
        if (cell.char === char) return;
        cell.char = char;
        retarget(cell, sample(char, units[i] * unit), centres[i]);
      });
    };

    const step = () => {
      for (const cell of cells) {
        for (const p of cell.particles) {
          p.vx = (p.vx + (p.tx - p.x) * 0.035) * 0.84;
          p.vy = (p.vy + (p.ty - p.y) * 0.035) * 0.84;
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 4900 && d2 > 0.01) {
            const push = (1 - d2 / 4900) * 2.4;
            const d = Math.sqrt(d2);
            p.vx += (dx / d) * push;
            p.vy += (dy / d) * push;
          }
          p.x += p.vx;
          p.y += p.vy;
        }
      }
      for (const p of strays) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.life -= 0.025;
      }
      strays = strays.filter((p) => p.life > 0);
    };

    const draw = (time: number) => {
      const { gold: warm, labels: names } = propsRef.current;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      const base = Math.max(gap * 2.5, 8);
      const paint = (p: Particle) => {
        const twinkle = reduceMotion ? 1 : 0.8 + 0.2 * Math.sin(time * 0.004 + p.phase);
        const size = base * p.size * twinkle;
        ctx.globalAlpha = Math.max(0, p.life) * (0.55 + 0.45 * twinkle);
        ctx.drawImage(sprites[p.sprite + (warm ? 3 : 0)], p.x - size / 2, p.y - size / 2, size, size);
      };
      cells.forEach((cell) => cell.particles.forEach(paint));
      strays.forEach(paint);

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      if (!names) return;
      ctx.fillStyle = "#cbd5e1";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = `500 ${width < 640 ? 12 : 16}px ${getComputedStyle(document.body).fontFamily}`;
      const y = top() + fontSize * 0.98;
      let group = 0;
      let start = 0;
      for (let i = 0; i <= cells.length; i++) {
        if (i === cells.length || cells[i].char === ":") {
          ctx.fillText(names[group] ?? "", (centres[start] + centres[i - 1]) / 2, y);
          group++;
          start = i + 1;
        }
      }
    };

    const frame = (time: number) => {
      raf = requestAnimationFrame(frame);
      owed = Math.min(owed + (last ? time - last : STEP_MS), STEP_MS * 4);
      last = time;
      while (owed >= STEP_MS) {
        step();
        owed -= STEP_MS;
      }
      draw(time);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.round(rect.width);
      height = Math.round(rect.height);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      compose();
      if (reduceMotion) draw(0);
    };

    redrawRef.current = () => {
      compose();
      if (reduceMotion) draw(0);
    };

    const move = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const leave = () => {
      pointer.x = pointer.y = -9999;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", leave);
    // The digits are cut from the display face, so sample again once it is in.
    document.fonts?.load(`800 100px ${family}`).then(() => {
      samples.clear();
      layoutKey = "";
      cells.forEach((cell) => (cell.char = ""));
      redrawRef.current();
    });
    if (!reduceMotion) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", leave);
      redrawRef.current = () => {};
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />;
}
