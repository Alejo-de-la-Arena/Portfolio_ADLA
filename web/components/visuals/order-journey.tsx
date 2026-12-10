"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { orderJourney } from "@/content/order-journey";
import { visualUi as ui } from "@/content/dictionary";
import type { Locale } from "@/content/types";
import s from "./order-journey.module.css";

/** Solution, told as the journey of one order. The order is a tag that travels down the stages; the stages it
    has passed are in ink with the red rule behind them, the one it is at shows its decision in full, the ones
    ahead wait in grey. step undefined shows the whole journey at rest, which is also the reduced-motion and
    no-JavaScript version: every stage and every decision, in order. */
export function OrderJourney({ locale, step, className }: { locale: Locale; step?: number; className?: string }) {
  const { stages } = orderJourney;
  const animated = step !== undefined;
  const current = animated ? Math.max(0, Math.min(stages.length - 1, step)) : stages.length - 1;
  const listRef = useRef<HTMLOListElement>(null);
  const [tagY, setTagY] = useState<number | null>(null);

  // The tag sits on the current stage's marker; rows have different heights, so measure.
  useLayoutEffect(() => {
    const row = listRef.current?.children[current] as HTMLElement | undefined;
    setTagY(row ? row.offsetTop : null);
  }, [current, locale]);

  return <figure className={`${s.root} ${className ?? ""}`} data-animated={animated ? "" : undefined}>
    <figcaption className="visually-hidden">{orderJourney.title[locale]}</figcaption>
    <div className={s.track}>
      <span className={s.rule} aria-hidden="true">
        <span className={s.ruleFill} style={{ transform: `scaleY(${animated ? current / (stages.length - 1) : 1})` }} />
      </span>
      {animated && tagY !== null && <span className={s.tag} style={{ translate: `0 ${tagY}px` }} aria-hidden="true">
        {ui.order[locale]} <code>#{orderJourney.order}</code>
      </span>}
      <ol ref={listRef} className={s.stages}>
        {stages.map((stage, i) => {
          const state = !animated || i < current ? "done" : i === current ? "current" : "next";
          return <li key={stage.id} className={s.stage} data-state={state} aria-current={animated && i === current ? "step" : undefined}>
            <span className={s.marker} aria-hidden="true" />
            <p className={s.name}>{stage.name[locale]}</p>
            <p className={s.decision}>{stage.decision[locale]}{stage.code && <> <code className={s.code}>{stage.code}</code></>}</p>
          </li>;
        })}
      </ol>
    </div>
  </figure>;
}
