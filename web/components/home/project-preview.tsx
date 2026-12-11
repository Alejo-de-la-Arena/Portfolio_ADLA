"use client";

import { useRef, type CSSProperties } from "react";
import { orderJourney } from "@/content/order-journey";
import { formatSeasons } from "@/content/seasons";
import type { Locale } from "@/content/types";
import { readableTextOn } from "@/lib/season-theme";
import { CabinetIso } from "@/components/visuals/cabinet-story";
import { useLoop } from "./use-loop";
import s from "./project-preview.module.css";

export type PreviewKind = "order" | "cabinet" | "seasons";

const ease = (x: number) => x * x * (3 - 2 * x);

/** Solution: one order and its stage, nothing else. The tag runs down the six stages and the name of the one it is at
    changes. At rest (no motion, or before hydration) it is on the first stage. */
function OrderPreview({ locale, phase }: { locale: Locale; phase: number }) {
  const { stages } = orderJourney;
  const last = stages.length - 1;
  // Walks the stages, holds a moment on each, and rests on the last before starting again.
  const raw = phase * (stages.length + 0.6);
  const whole = Math.min(last, Math.floor(raw));
  const at = Math.min(last, whole + ease(Math.min(1, Math.max(0, (raw - whole) * 2.2 - 1.2))));
  const index = Math.round(at);
  return <div className={s.order} style={{ "--at": at / last } as CSSProperties}>
    <span className={s.tag}>#{orderJourney.order}</span>
    <span className={s.rule}><span className={s.ruleFill} /></span>
    <span className={s.stops}>{stages.map((stage, i) => <i key={stage.id} data-state={i < index ? "past" : i === index ? "now" : "next"} />)}</span>
    <span className={s.stageName}>{stages[index].name[locale]}</span>
  </div>;
}

/** Don Teófilo: the base cabinet in isometric, turning slowly through the range of the client's own projection and back. */
function CabinetPreview({ locale, phase }: { locale: Locale; phase: number }) {
  const turn = phase < 0.5 ? ease(phase * 2) : ease(2 - phase * 2);
  return <CabinetIso locale={locale} turn={turn} className={s.cabinet} />;
}

/** FORMAT: the four Seasons, one after the other, each on its own colour. */
function SeasonsPreview({ phase }: { phase: number }) {
  const items = formatSeasons.items;
  const index = Math.min(items.length - 1, Math.floor(phase * items.length));
  const season = items[index];
  const colour = season.colores[0];
  return <div className={s.season} style={{ background: colour, color: readableTextOn(colour) }}>
    <span className={s.seasonName}>{season.nombre}</span>
    <span className={s.seasonNumber}>{season.numero}</span>
  </div>;
}

/** A short, automatic preview of what the project does, set over the corner of its screenshot: one stage in a loop,
    no long text. It is decoration (the call to action opens the real thing), so it is hidden from assistive technology. */
export function ProjectPreview({ kind, locale }: { kind: PreviewKind; locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const phase = useLoop(ref, kind === "order" ? 11000 : kind === "cabinet" ? 9000 : 7200);
  return <div ref={ref} className={s.preview} data-kind={kind} aria-hidden="true">
    {kind === "order" && <OrderPreview locale={locale} phase={phase} />}
    {kind === "cabinet" && <CabinetPreview locale={locale} phase={phase} />}
    {kind === "seasons" && <SeasonsPreview phase={phase} />}
  </div>;
}
