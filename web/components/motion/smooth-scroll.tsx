"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { loadMotion, useMotionAllowed, useWide } from "./motion";

/** Lenis smooths wheel and trackpad scrolling on desktop and keeps ScrollTrigger on the same clock. It never
    changes the direction or the distance of a scroll, and it stays off on touch screens (native momentum is
    already smooth) and with reduced motion. Keyboard, anchors and the scrollbar keep working: Lenis follows the
    native scroll position. */
export function SmoothScroll() {
  const allowed = useMotionAllowed();
  const wide = useWide();
  const pathname = usePathname();

  useEffect(() => {
    if (!allowed || !wide) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    Promise.all([loadMotion(), import("lenis")]).then(([{ gsap, ScrollTrigger }, { default: Lenis }]) => {
      if (cancelled) return;
      const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.12, wheelMultiplier: 1 });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      stop = () => { gsap.ticker.remove(tick); lenis.destroy(); };
    });
    return () => { cancelled = true; stop?.(); };
  }, [allowed, wide]);

  // A new page starts measuring from scratch.
  useEffect(() => {
    if (!allowed) return;
    loadMotion().then(({ ScrollTrigger }) => requestAnimationFrame(() => ScrollTrigger.refresh()));
  }, [allowed, pathname]);

  return null;
}
