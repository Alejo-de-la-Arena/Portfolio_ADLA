"use client";

import { useRef, type CSSProperties } from "react";
import { declaration } from "@/content/home";
import type { Locale } from "@/content/types";
import { useScrollScene } from "@/components/motion/motion";
import s from "./declaration.module.css";

/** One sentence from «Cómo trabajo», set as stacked, stepped lines. While the section is held on screen, the
    words come up from grey to ink in reading order, at the pace of the scroll, so the sentence is read as it
    is written. Without motion (reduced motion, no JavaScript) it is simply printed in ink. */
export function Declaration({ locale }: { locale: Locale }) {
  const root = useRef<HTMLElement>(null);
  const lines = declaration[locale];

  useScrollScene(root, ({ gsap }, el) => {
    const words = el.querySelectorAll<HTMLElement>("[data-word]");
    gsap.set(words, { opacity: 0.14, y: "0.12em" });
    gsap.timeline({ scrollTrigger: { trigger: el, start: "top 65%", end: "bottom bottom", scrub: 0.6 } })
      .to(words, { opacity: 1, y: 0, ease: "power2.out", stagger: 0.12, duration: 0.5 });
  }, [locale]);

  const sentence = lines.map((line) => line.text).join(" ");
  return <section ref={root} className={s.declaration}>
    <div className={s.inner}>
      <p className={s.statement} aria-hidden="true">
        {lines.map((line) => <span key={line.text} className={s.line} style={{ "--indent": line.indent } as CSSProperties}>
          {line.text.split(" ").map((word, i) => <span key={i} data-word="" className={s.word}>{word}</span>)}
        </span>)}
      </p>
      <p className="visually-hidden">{sentence}</p>
    </div>
  </section>;
}
