"use client";

import { useRef, useState } from "react";
import type { Locale } from "@/content/types";
import { useScrollScene } from "@/components/motion/motion";
import { ProjectVisual, storyLength, type StoryKind } from "./project-visual";
import s from "./case-story.module.css";

/** A case study's visual, told by the scroll: the block gets taller than the screen and the visual stays on
    screen (CSS sticky, native scroll everywhere) while it goes through its stages. Without motion it is the
    still, complete version in the normal flow. */
export function CaseStory({ kind, locale }: { kind: StoryKind; locale: Locale }) {
  const root = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<number | undefined>(undefined);
  const last = storyLength[kind];

  useScrollScene(root, ({ ScrollTrigger }, el) => {
    el.dataset.story = "";
    el.style.setProperty("--stages", String(last));
    setPosition(0);
    ScrollTrigger.refresh();
    ScrollTrigger.create({
      trigger: el, start: "top top", end: "bottom bottom",
      onUpdate: (self) => {
        const v = kind === "cabinet" ? Math.round(self.progress * last * 40) / 40 : Math.round(self.progress * last);
        setPosition((prev) => prev === v ? prev : v);
      },
    });
    return () => { delete el.dataset.story; setPosition(undefined); };
  }, [kind, last]);

  return <div ref={root} className={s.story}>
    <div className={s.sticky}><ProjectVisual kind={kind} locale={locale} position={position} className={s.visual} /></div>
  </div>;
}
