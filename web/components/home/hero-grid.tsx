"use client";

import { useEffect, useRef } from "react";
import s from "./hero-grid.module.css";

const CELL = 48;
const BASE = 0.055;
const LIFT = 0.17;
const RADIUS = 170;

/** A very faint technical grid behind the hero, drawn on a canvas (no CSS gradients: every line is a plain
    stroke). Cells near the pointer rise a little in ink; with no pointer (touch) the grid only drifts with the
    scroll. It starts after the first paint (idle), runs frames only while something is moving and only while
    the hero is on screen, and with reduced motion it is drawn once, still. */
export function HeroGrid() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const host = canvas?.parentElement;
    if (!canvas || !ctx || !host) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, ratio = 1, ink = "0,0,0";
    let px = -9999, py = -9999, energy = 0, drift = 0, visible = true, frame = 0, started = false;

    const readInk = () => {
      // The computed `color` is resolved to rgb() for the active theme; --ink itself is a light-dark() custom
      // property that getPropertyValue would hand back unresolved. The wrapper inherits color: var(--ink).
      const match = getComputedStyle(host).color.match(/\d+(\.\d+)?/g);
      ink = match ? match.slice(0, 3).map((n) => Math.round(Number(n))).join(",") : "0,0,0";
    };
    const size = () => {
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = host.clientWidth; height = host.clientHeight;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const alphaAt = (x: number, y: number) => {
      // Fades out toward the bottom edge so the grid never ends in a hard line.
      const edge = Math.min(1, Math.max(0, (height - y) / (height * 0.35)));
      const d = Math.hypot(x - px, y - py);
      const near = energy * Math.max(0, 1 - d / RADIUS) ** 2;
      return (BASE + LIFT * near) * edge;
    };
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      const oy = drift % CELL;
      // Vertical and horizontal lines are cut into one-cell segments, each with its own alpha.
      for (let x = 0.5; x <= width; x += CELL) for (let y = -oy; y < height; y += CELL) {
        ctx.strokeStyle = `rgba(${ink},${alphaAt(x, y + CELL / 2).toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + CELL); ctx.stroke();
      }
      for (let y = 0.5 - oy; y <= height; y += CELL) for (let x = 0; x < width; x += CELL) {
        ctx.strokeStyle = `rgba(${ink},${alphaAt(x + CELL / 2, y).toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + CELL, y); ctx.stroke();
      }
    };
    const tick = () => {
      frame = 0;
      energy *= 0.93;
      draw();
      if (energy > 0.02 && visible) frame = requestAnimationFrame(tick);
    };
    const request = () => { if (!frame && visible) frame = requestAnimationFrame(tick); };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = host.getBoundingClientRect();
      px = e.clientX - box.left; py = e.clientY - box.top; energy = 1; request();
    };
    const onScroll = () => { drift = window.scrollY * 0.12; request(); };
    const onTheme = () => { readInk(); draw(); };
    const onResize = () => { size(); draw(); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) request(); });
    const themeObserver = new MutationObserver(onTheme);
    const dark = window.matchMedia("(prefers-color-scheme: dark)");

    const start = () => {
      started = true;
      readInk(); size(); draw();
      window.addEventListener("resize", onResize);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      dark.addEventListener("change", onTheme);
      if (reduce.matches) return;
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      observer.observe(host);
    };
    // After the first paint: idle time, with a ceiling so it always starts.
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = hasIdle ? window.requestIdleCallback(start, { timeout: 1500 }) : window.setTimeout(start, 600);
    return () => {
      if (hasIdle) window.cancelIdleCallback(idle); else clearTimeout(idle);
      cancelAnimationFrame(frame);
      if (!started) return;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      observer.disconnect(); themeObserver.disconnect(); dark.removeEventListener("change", onTheme);
    };
  }, []);

  return <canvas ref={ref} className={s.grid} aria-hidden="true" />;
}
