"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useMotionAllowed } from "@/components/motion/motion";

/** A phase from 0 to 1 that repeats every `ms`, for the short previews in the project slides. It only runs while
    the element is on screen and the tab is visible, at about 24 frames a second (the previews are small), and
    never with reduced motion: it then stays at 0, the first step. Prerendering also gives 0. */
export function useLoop(ref: RefObject<Element | null>, ms: number): number {
  const allowed = useMotionAllowed();
  const [phase, setPhase] = useState(0);
  const visible = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!allowed || !element) return;
    let frame = 0;
    let start = 0;
    let last = 0;
    const tick = (now: number) => {
      frame = 0;
      if (!visible.current || document.hidden) return;
      start ||= now;
      if (now - last >= 41) { last = now; setPhase(((now - start) % ms) / ms); }
      frame = requestAnimationFrame(tick);
    };
    const wake = () => { if (!frame && visible.current && !document.hidden) { start = 0; frame = requestAnimationFrame(tick); } };
    const observer = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; wake(); });
    observer.observe(element);
    document.addEventListener("visibilitychange", wake);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", wake); cancelAnimationFrame(frame); };
  }, [allowed, ref, ms]);

  return allowed ? phase : 0;
}
