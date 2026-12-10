"use client";

import { useRef, type ReactNode } from "react";
import { useScrollScene } from "@/components/motion/motion";

/** Scroll behaviour of the path: a red rule fills down the chapters as they are read, the chapter being read
    is in full ink while the others rest in grey, and on wide screens a large year beside the list rolls to
    the current chapter. The list itself is the server's; this only sets attributes and transforms on it. */
export function JourneyScene({ children, years, className, yearsClassName, reelClassName }: {
  children: ReactNode; years: readonly number[]; className?: string; yearsClassName?: string; reelClassName?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useScrollScene(root, ({ gsap, ScrollTrigger }, el) => {
    el.dataset.motion = "";
    const fill = el.querySelector<HTMLElement>("[data-fill]");
    const list = el.querySelector<HTMLElement>("[data-list]");
    const reel = el.querySelector<HTMLElement>("[data-reel]");
    const chapters = [...el.querySelectorAll<HTMLElement>("[data-chapter]")];
    if (fill && list) {
      gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: list, start: "top 60%", end: "bottom 60%", scrub: true } });
    }
    const activate = (index: number) => {
      chapters.forEach((chapter, i) => { if (i === index) chapter.dataset.active = ""; else delete chapter.dataset.active; });
      if (reel) reel.style.setProperty("--index", String(index));
    };
    activate(0);
    chapters.forEach((chapter, i) => ScrollTrigger.create({
      trigger: chapter, start: "top 60%", end: "bottom 60%",
      onToggle: (self) => { if (self.isActive) activate(i); },
    }));
    return () => { delete el.dataset.motion; chapters.forEach((chapter) => delete chapter.dataset.active); };
  });

  return <div ref={root} className={className}>
    {/* Decorative: each chapter carries its own year in its heading. */}
    <div className={yearsClassName} aria-hidden="true">
      <div className={reelClassName} data-reel="">{years.map((year) => <span key={year}>{year}</span>)}</div>
    </div>
    {children}
  </div>;
}
