"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useScrollScene } from "@/components/motion/motion";
import s from "./journey.module.css";

type Stack = { year: number; added: readonly string[]; total: number };
type Ui = { stackSoFar: string; added: string; technologies: string; timeline: string };

/** One digit wheel of the year: 0 to 9 in a column, moved to the digit being shown. */
const Wheel = ({ index }: { index: number }) => <span className={s.wheel} style={{ "--d": `var(--d${index}, 0)` } as CSSProperties}>
  <span className={s.digits}>{Array.from({ length: 10 }, (_, d) => <span key={d}>{d}</span>)}</span>
</span>;

/** Scroll behaviour of the path. A red rule fills down the chapters as they are read and the chapter being read
    is in full ink. On wide screens a side panel stays beside the list: the year rolls digit by digit (2022 to
    2026 only turns the last wheel), a timeline fills with the scroll and marks each year it has reached, and
    the stack builds up as chapters add technologies, with this chapter's underlined in red. The list is the server's and is
    complete without any of this; the panel is only shown once the scene is running. */
export function JourneyScene({ children, stacks, ui, className }: { children: ReactNode; stacks: readonly Stack[]; ui: Ui; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const last = stacks.length - 1;

  useScrollScene(root, ({ gsap, ScrollTrigger }, el) => {
    el.dataset.motion = "";
    const fill = el.querySelector<HTMLElement>("[data-fill]");
    const list = el.querySelector<HTMLElement>("[data-list]");
    const aside = el.querySelector<HTMLElement>("[data-aside]");
    const chapters = [...el.querySelectorAll<HTMLElement>("[data-chapter]")];
    if (fill && list) {
      gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: list, start: "top 60%", end: "bottom 60%", scrub: true } });
    }
    const activate = (index: number) => {
      chapters.forEach((chapter, i) => {
        chapter.toggleAttribute("data-active", i === index);
        chapter.toggleAttribute("data-reached", i <= index);
      });
      if (!aside) return;
      aside.style.setProperty("--index", String(index));
      const digits = String(stacks[index].year).padStart(4, "0");
      [...digits].forEach((digit, i) => aside.style.setProperty(`--d${i}`, digit));
      aside.querySelectorAll<HTMLElement>("[data-tag]").forEach((tag) => {
        const at = Number(tag.dataset.tag);
        tag.toggleAttribute("data-on", at <= index);
        tag.toggleAttribute("data-new", at === index);
      });
      aside.querySelectorAll<HTMLElement>("[data-year]").forEach((mark) => {
        const at = Number(mark.dataset.year);
        mark.toggleAttribute("data-reached", at <= index);
        mark.toggleAttribute("data-current", at === index);
      });
      const total = aside.querySelector<HTMLElement>("[data-total]");
      if (total) total.textContent = String(stacks[index].total);
    };
    activate(0);
    chapters.forEach((chapter, i) => ScrollTrigger.create({
      trigger: chapter, start: "top 60%", end: "bottom 60%",
      onToggle: (self) => { if (self.isActive) activate(i); },
    }));
    return () => {
      delete el.dataset.motion;
      chapters.forEach((chapter) => { chapter.removeAttribute("data-active"); chapter.removeAttribute("data-reached"); });
    };
  }, [stacks]);

  return <div ref={root} className={className}>
    {/* Decorative: each chapter carries its own year in its heading, and the stack is also written in each chapter. */}
    <div className={s.aside} data-aside="" aria-hidden="true">
      <div className={s.yearWheels}>{[0, 1, 2, 3].map((i) => <Wheel key={i} index={i} />)}</div>
      <div className={s.timeline} role="presentation">
        <span className={s.timelineTrack} style={{ "--last": last } as CSSProperties}><span className={s.timelineFill} /></span>
        <span className={s.timelineYears}>{stacks.map((chapter, i) => <span key={chapter.year} className={s.mark} data-year={i}
          style={{ "--at": last ? i / last : 0 } as CSSProperties}>{chapter.year}</span>)}</span>
      </div>
      <p className={s.stackHead}><span>{ui.stackSoFar}</span> <span className={s.count}><span data-total="">{stacks[last].total}</span> {ui.technologies}</span></p>
      <ul className={s.tags}>{stacks.flatMap((chapter, i) => chapter.added.map((name) => <li key={name} className={s.stackTag} data-tag={i}>{name}</li>))}</ul>
    </div>
    {children}
  </div>;
}
