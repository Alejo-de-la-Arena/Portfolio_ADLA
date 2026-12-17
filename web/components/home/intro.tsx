"use client";

import { useEffect, useRef } from "react";
import { INTRO_KEY } from "@/lib/intro";
import s from "./intro.module.css";

/* First visit only: the page opens as a drifting cloud of particles that gathers into the name and the portrait
   of the hero, then dissolves into the real hero underneath. The targets are sampled from the laid-out hero
   (its own fonts, its own photo), so what the particles draw is exactly what is revealed. Canvas 2D, no
   libraries. Any click, key press, scroll or touch skips it. The decisions are in docs/decisiones-next.md. */

const ASSEMBLE_AT = 0.45;   // s: the cloud drifts before the first particle leaves
const SPREAD = 1.0;         // s: the gathering sweeps left to right across this long
const FLIGHT = 1.35;        // s: how long one particle takes to reach its place
const HOLD = 0.35;          // s: the finished picture rests before the dissolve
const REVEAL_MS = 900;      // the CSS fade (intro.module.css) plus a little

type Point = { x: number; y: number; c: number; r: number };
type Rgb = readonly [number, number, number];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);

/** Keeps each candidate with probability want/total, so the regions share the particle budget by area. */
function subsample(points: Point[], want: number): Point[] {
  if (points.length <= want) return points;
  const keep = want / points.length;
  return points.filter(() => Math.random() < keep);
}

/** Dots of the hero's name: each line is drawn with the page's own font on a scratch canvas and read back. */
function sampleName(width: number, height: number, ink: number, accent: number, budget: number): Point[] {
  const spans = document.querySelectorAll<HTMLElement>("#hero-title > span");
  if (spans.length === 0) return [];
  const scratch = document.createElement("canvas");
  scratch.width = width; scratch.height = height;
  const ctx = scratch.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.fillStyle = "#000"; ctx.textBaseline = "alphabetic";
  for (const span of spans) {
    const cs = getComputedStyle(span);
    const range = document.createRange();
    range.selectNodeContents(span);
    const box = range.getBoundingClientRect();
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = cs.letterSpacing;
    const ascent = ctx.measureText(span.textContent ?? "").fontBoundingBoxAscent;
    ctx.fillText(span.textContent ?? "", box.left, box.top + (ascent || box.height * 0.8));
  }
  const data = ctx.getImageData(0, 0, width, height).data;
  const candidates: Point[] = [];
  for (let y = 0; y < height; y += 2) for (let x = 0; x < width; x += 2) {
    if (data[(y * width + x) * 4 + 3] > 128) candidates.push({ x: x + Math.random() * 2, y: y + Math.random() * 2, c: 0, r: 0 });
  }
  const r = clamp(Math.sqrt((candidates.length * 4) / Math.max(1, budget)) * 0.55, 1.1, 2.6);
  return subsample(candidates, budget).map((p) => ({ ...p, c: Math.random() < 0.07 ? accent : ink, r: r * (0.8 + Math.random() * 0.4) }));
}

/** Dots of the portrait: the photo as the hero crops it (cover, 50% 18%), coloured by the pixel under each dot and
    snapped to a few levels so the dots can be drawn in a handful of batches, like a halftone. */
function samplePhoto(width: number, height: number, budget: number, palette: string[]): Point[] {
  const box = document.querySelector<HTMLElement>("[data-intro-photo]");
  const img = box?.querySelector("img");
  if (!box || !img || !img.complete || img.naturalWidth === 0) return [];
  const rect = box.getBoundingClientRect();
  const left = Math.max(0, Math.floor(rect.left)), top = Math.max(0, Math.floor(rect.top));
  const right = Math.min(width, Math.ceil(rect.right)), bottom = Math.min(height, Math.ceil(rect.bottom));
  const w = right - left, h = bottom - top;
  if (w < 8 || h < 8) return [];
  const scratch = document.createElement("canvas");
  scratch.width = w; scratch.height = h;
  const ctx = scratch.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  const scale = Math.max(rect.width / img.naturalWidth, rect.height / img.naturalHeight);
  const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
  ctx.drawImage(img, rect.left - left + (rect.width - dw) * 0.5, rect.top - top + (rect.height - dh) * 0.18, dw, dh);
  const data = ctx.getImageData(0, 0, w, h).data;
  const step = clamp(Math.sqrt((w * h) / Math.max(1, budget)), 2.5, 9);
  const index = new Map<string, number>();
  const points: Point[] = [];
  for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) {
    const px = Math.floor(x + (Math.random() - 0.5) * step * 0.6), py = Math.floor(y + (Math.random() - 0.5) * step * 0.6);
    const i = (clamp(py, 0, h - 1) * w + clamp(px, 0, w - 1)) * 4;
    const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    if (lum > 0.94) continue; // the paper-white of the photo stays empty: the face is drawn by its shadows
    const q: Rgb = [Math.round(data[i] / 64) * 64, Math.round(data[i + 1] / 64) * 64, Math.round(data[i + 2] / 64) * 64];
    const key = q.join(",");
    let c = index.get(key);
    if (c === undefined) { c = palette.length; palette.push(`rgb(${clamp(q[0], 0, 255)},${clamp(q[1], 0, 255)},${clamp(q[2], 0, 255)})`); index.set(key, c); }
    points.push({ x: left + x, y: top + y, c, r: 0.5 + step * 0.5 * (1 - lum) ** 0.8 });
  }
  return points;
}

export function Intro() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const accentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const canvas = canvasRef.current, accentProbe = accentRef.current;
    if (root.dataset.intro !== "wait" || !canvas || !accentProbe) return;
    const ctx = canvas.getContext("2d");
    if (!ctx || window.scrollY > 0) { delete root.dataset.intro; return; }

    let cancelled = false, frame = 0, finished = false, revealTimer = 0;
    const cleanups: Array<() => void> = [];

    const finish = () => {
      if (finished) return;
      finished = true;
      try { sessionStorage.setItem(INTRO_KEY, "1"); } catch { /* storage blocked: the intro may play again */ }
      root.dataset.intro = "reveal";
      revealTimer = window.setTimeout(() => { delete root.dataset.intro; cancelAnimationFrame(frame); }, REVEAL_MS);
    };

    const run = async () => {
      // Fonts and the portrait only (lazy images further down never load before the visitor scrolls), with a ceiling.
      const photo = document.querySelector<HTMLImageElement>("[data-intro-photo] img");
      await Promise.race([
        Promise.all([document.fonts?.ready, photo?.decode().catch(() => undefined)]),
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ]);
      if (cancelled) return;
      const W = window.innerWidth, H = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      const rgb = (css: string) => (css.match(/\d+(\.\d+)?/g) ?? ["0", "0", "0"]).slice(0, 3).map((n) => Math.round(Number(n))).join(",");
      const palette: string[] = [`rgb(${rgb(getComputedStyle(canvas).color)})`, `rgb(${rgb(getComputedStyle(accentProbe).color)})`];
      const compact = W < 700 || (navigator.hardwareConcurrency ?? 8) <= 4;
      const budget = compact ? 4200 : 9000;
      const name = sampleName(W, H, 0, 1, Math.round(budget * 0.5));
      const portrait = samplePhoto(W, H, Math.round(budget * 0.5), palette);
      const targets = [...name, ...portrait].sort((a, b) => a.c - b.c);
      const n = targets.length;
      if (n === 0) { finish(); return; }

      // Per-particle constants, in flat arrays: no allocation inside the frame.
      const tx = new Float32Array(n), ty = new Float32Array(n), r = new Float32Array(n), group = new Uint8Array(n);
      const sx = new Float32Array(n), sy = new Float32Array(n), cr = new Float32Array(n), ca = new Float32Array(n), spin = new Float32Array(n), arcX = new Float32Array(n), arcY = new Float32Array(n);
      const phase = new Float32Array(n), reach = new Float32Array(n), delay = new Float32Array(n);
      const ox = new Float32Array(n), oy = new Float32Array(n), vx = new Float32Array(n), vy = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const p = targets[i];
        tx[i] = p.x; ty[i] = p.y; r[i] = p.r; group[i] = p.c;
        // The cloud: a ring-ish scatter around the middle of the screen, wider than the picture it becomes.
        const near = Math.random() ** 1.7;
        cr[i] = near * Math.max(W, H) * 0.62; ca[i] = Math.random() * Math.PI * 2; spin[i] = 0.55 * (1 - near * 0.7);
        sx[i] = W / 2 + Math.cos(ca[i]) * cr[i]; sy[i] = H / 2 + Math.sin(ca[i]) * cr[i] * 0.7;
        // Each particle bows to one side on its way (a swirl, not a straight pull).
        const dx = tx[i] - sx[i], dy = ty[i] - sy[i], bow = (Math.random() - 0.3) * 0.5;
        arcX[i] = -dy * bow; arcY[i] = dx * bow;
        phase[i] = Math.random() * Math.PI * 2; reach[i] = 8 + Math.random() * 22;
        delay[i] = SPREAD * (0.75 * (tx[i] / W) + 0.25 * Math.random());
      }
      const groups: Array<[number, number]> = [];
      for (let i = 0; i < n;) { let j = i; while (j < n && group[j] === group[i]) j++; groups.push([i, j]); i = j; }

      let mx = -9999, my = -9999;
      const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") { mx = e.clientX; my = e.clientY; } };
      window.addEventListener("pointermove", onMove, { passive: true });
      const skip = () => finish();
      for (const type of ["pointerdown", "keydown", "wheel", "touchstart"]) window.addEventListener(type, skip, { once: true, passive: true });
      window.addEventListener("resize", skip, { once: true });
      cleanups.push(() => {
        window.removeEventListener("pointermove", onMove);
        for (const type of ["pointerdown", "keydown", "wheel", "touchstart"]) window.removeEventListener(type, skip);
        window.removeEventListener("resize", skip);
      });

      const start = performance.now();
      const endAt = ASSEMBLE_AT + SPREAD + FLIGHT + HOLD;
      const tick = (now: number) => {
        const t = (now - start) / 1000;
        ctx.clearRect(0, 0, W, H);
        ctx.globalAlpha = clamp(t / 0.5, 0, 1);
        for (const [from, to] of groups) {
          ctx.fillStyle = palette[group[from]];
          ctx.beginPath();
          for (let i = from; i < to; i++) {
            const p = clamp((t - ASSEMBLE_AT - delay[i]) / FLIGHT, 0, 1);
            const e = easeInOut(p), calm = 1 - e;
            // The cloud keeps drifting until the particle leaves it; once home it only shimmers.
            const dxDrift = Math.sin(t * 0.9 + phase[i]) * reach[i] * calm, dyDrift = Math.cos(t * 0.7 + phase[i] * 1.3) * reach[i] * calm;
            const bow = Math.sin(Math.PI * p);
            // The cloud turns slowly around the middle of the screen, faster near the centre, and the pull of the target takes over as each particle leaves.
            const turn = ca[i] + spin[i] * t;
            const cx = W / 2 + Math.cos(turn) * cr[i], cy = H / 2 + Math.sin(turn) * cr[i] * 0.7;
            let x = cx + (tx[i] - cx) * e + arcX[i] * bow + dxDrift + ox[i];
            let y = cy + (ty[i] - cy) * e + arcY[i] * bow + dyDrift + oy[i];
            if (p >= 1) { x += Math.sin(t * 2.2 + phase[i]) * 0.35; y += Math.cos(t * 1.9 + phase[i]) * 0.35; }
            // The pointer pushes particles aside and they spring back.
            const px = x - mx, py = y - my, d2 = px * px + py * py;
            if (d2 < 14400) { const d = Math.sqrt(d2) + 0.01, f = (1 - d / 120) ** 2 * 2.4; vx[i] += (px / d) * f; vy[i] += (py / d) * f; }
            vx[i] = (vx[i] - ox[i] * 0.06) * 0.88; vy[i] = (vy[i] - oy[i] * 0.06) * 0.88;
            ox[i] += vx[i]; oy[i] += vy[i];
            const rad = r[i] * (0.55 + 0.45 * e);
            ctx.moveTo(x + rad, y); ctx.arc(x, y, rad, 0, Math.PI * 2);
          }
          ctx.fill();
        }
        if (t >= endAt) finish();
        if (!finished || performance.now() - start < (endAt + 1.2) * 1000) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    run().catch(() => finish());
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame); clearTimeout(revealTimer);
      for (const undo of cleanups) undo();
      // Leaving the page mid-reveal must not leave the mark behind; one still waiting restarts on the next visit.
      if (finished) delete root.dataset.intro;
    };
  }, []);

  return <div className={s.overlay} aria-hidden="true">
    <canvas ref={canvasRef} className={s.canvas} />
    <span ref={accentRef} className={s.accent} />
  </div>;
}
