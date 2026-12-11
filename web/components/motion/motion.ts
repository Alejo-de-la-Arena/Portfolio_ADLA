"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";
import type { gsap as GsapType } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";

/* Scroll choreography (docs/decisiones-next.md, «Dirección v2»). GSAP and ScrollTrigger are loaded on demand,
   after hydration and only when motion is allowed, so they never sit in front of the first paint. Every page is
   prerendered in its final, static state: that is also what reduced motion, no JavaScript or a failed import show.
   A scene only adds motion on top of it, and reverting the scene puts the page back exactly as it was. */

export type Motion = { gsap: typeof GsapType; ScrollTrigger: typeof ScrollTriggerType };

let loading: Promise<Motion> | null = null;
export function loadMotion(): Promise<Motion> {
  loading ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
    gsap.registerPlugin(ScrollTrigger);
    // Images and fonts change the layout after the first measurement; measure again once they settle.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
    return { gsap, ScrollTrigger };
  });
  return loading;
}

/** Height of the compact fixed header in px (--header-h): pinned scenes start below it. */
export function headerOffset(): number {
  const root = document.documentElement;
  const value = getComputedStyle(root).getPropertyValue("--header-h").trim();
  const rem = parseFloat(getComputedStyle(root).fontSize) || 16;
  return value.endsWith("rem") ? parseFloat(value) * rem : parseFloat(value) || 0;
}

const REDUCE = "(prefers-reduced-motion: reduce)";
/** Desktop layout with a precise pointer: the only place where a section may be pinned horizontally. */
export const WIDE = "(min-width: 64rem) and (pointer: fine)";

function subscribe(query: string) {
  return (onChange: () => void) => {
    const list = window.matchMedia(query);
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  };
}
const subscribeReduce = subscribe(REDUCE);
const subscribeWide = subscribe(WIDE);

/** True when the visitor has not asked for reduced motion. False while prerendering: the static page first. */
export function useMotionAllowed(): boolean {
  return useSyncExternalStore(subscribeReduce, () => !window.matchMedia(REDUCE).matches, () => false);
}
/** True on wide screens with a mouse or trackpad. False while prerendering. */
export function useWide(): boolean {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);
}

/** Runs a scroll scene for an element while motion is allowed. The setup runs inside gsap.context, so every
    tween and ScrollTrigger it creates is reverted on unmount, on a dependency change or when reduced motion
    is turned on mid-visit. It may return extra cleanup. */
export function useScrollScene<T extends HTMLElement>(
  ref: RefObject<T | null>,
  setup: (motion: Motion, root: T) => void | (() => void),
  deps: readonly unknown[] = [],
) {
  const allowed = useMotionAllowed();
  useEffect(() => {
    const root = ref.current;
    if (!allowed || !root) return;
    let cancelled = false;
    let revert: (() => void) | undefined;
    loadMotion().then((motion) => {
      if (cancelled) return;
      let extra: void | (() => void);
      const context = motion.gsap.context(() => { extra = setup(motion, root); }, root);
      revert = () => { extra?.(); context.revert(); };
    });
    return () => { cancelled = true; revert?.(); };
    // The setup is a closure over the render; callers list what it depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed, ref, ...deps]);
}
