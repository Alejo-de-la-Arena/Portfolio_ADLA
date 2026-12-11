"use client";

import { useRef } from "react";
import Image from "next/image";
import { visualUi as ui } from "@/content/dictionary";
import { donTeofiloPhoto } from "@/content/media";
import type { Locale } from "@/content/types";
import { formatCount } from "@/lib/format-count";
import { baseCabinet, layoutFront, layoutIso, YAW_RANGE, type IsoGroup } from "@/lib/iso-geometry";
import type { Cota } from "@/lib/elevation-geometry";
import { useElementSize } from "@/components/use-element-size";
import s from "./cabinet-story.module.css";

const NOMINAL = { width: 480, height: 360 };
const STAGES = ["storyMeasures", "storyPlan", "storyVolume", "storyBuilt"] as const;

type Props = {
  locale: Locale;
  /** 0 to 3 along the four stages, fractions included (the volume turns with them). Undefined: the four stages
      side by side, still, which is also the reduced-motion and no-JavaScript version. */
  position?: number;
  className?: string;
};

function Strokes({ strokes, cotas, ext }: { strokes: { g: IsoGroup; d: string }[]; cotas: (Cota & { text: string; angle: number })[]; ext: string[] }) {
  return <>
    {strokes.map((stroke, i) => <path key={i} d={stroke.d} className={s[stroke.g]} pathLength={stroke.g === "oculto" ? undefined : 1} />)}
    {ext.map((d, i) => <path key={`e${i}`} d={d} className={s.ext} />)}
    {cotas.map((cota, i) => <g key={`c${i}`}>
      {cota.segments.map((d, j) => <path key={j} d={d} className={s.cota} pathLength={1} />)}
      {cota.marks.map((d, j) => <path key={`m${j}`} d={d} className={s.mark} />)}
      <text x={cota.label.x} y={cota.label.y} className={s.label} transform={cota.angle ? `rotate(${cota.angle} ${cota.label.x} ${cota.label.y})` : undefined}>{cota.text}</text>
    </g>)}
  </>;
}

/** Don Teófilo, told as a transformation: the millimeters of a base cabinet, its front plan drawn with the
    dimensions, the same cabinet in isometric (the client's projection, ported) turning a little with the scroll,
    and a finished kitchen from the workshop. It reads without words: numbers, drawing, volume, photo. */
export function CabinetStory({ locale, position, className }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(box, NOMINAL);
  const story = position !== undefined;
  const stage = story ? Math.max(0, Math.min(3, Math.round(position))) : 3;
  const mm = (value: number) => `${formatCount(value, locale)} mm`;
  const turn = story ? Math.max(0, Math.min(1, position - 1.5)) : 0.5;
  const yaw = YAW_RANGE[0] + (YAW_RANGE[1] - YAW_RANGE[0]) * turn;
  const front = layoutFront(baseCabinet, width, height, mm);
  const iso = layoutIso(baseCabinet, width, height, yaw, mm);
  const measures = [
    { label: ui.width[locale], value: baseCabinet.ancho },
    { label: ui.height[locale], value: baseCabinet.alto },
    { label: ui.depth[locale], value: baseCabinet.profundidad },
  ];
  const description = ui.storyDescription[locale]
    .replace("{w}", mm(baseCabinet.ancho)).replace("{h}", mm(baseCabinet.alto)).replace("{d}", mm(baseCabinet.profundidad));

  const layers = [
    <div key="m" className={s.measures}>{measures.map((m) => <p key={m.label} className={s.measure}>
      <span className={s.measureValue}>{formatCount(m.value, locale)}</span>
      <span className={s.measureLabel}>{m.label} · mm</span>
    </p>)}</div>,
    <svg key="p" className={s.svg} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">{front && <Strokes {...front} />}</svg>,
    <svg key="v" className={s.svg} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">{iso && <Strokes {...iso} />}</svg>,
    <Image key="f" src={donTeofiloPhoto.src} alt={donTeofiloPhoto.alt[locale]} fill sizes="(min-width: 64rem) 40vw, 90vw" className={s.photo} />,
  ];

  return <figure className={`${s.root} ${className ?? ""}`} data-story={story ? "" : undefined}>
    <p className="visually-hidden">{description}</p>
    <div className={s.frames}>
      {layers.map((layer, i) => <div key={STAGES[i]} className={s.frame} data-on={!story || i === stage ? "" : undefined} data-past={story && i < stage ? "" : undefined}>
        <div ref={i === 1 ? box : undefined} className={s.box}>{layer}</div>
        {!story && <p className={s.frameCaption} aria-hidden="true">{ui[STAGES[i]][locale]}</p>}
      </div>)}
    </div>
    {story && <ol className={s.stages} aria-hidden="true">
      {STAGES.map((key, i) => <li key={key} data-on={i === stage ? "" : undefined} data-past={i < stage ? "" : undefined}>{ui[key][locale]}</li>)}
    </ol>}
  </figure>;
}

/** Only the isometric drawing of the base cabinet, turning with `turn` (0 to 1 across the yaw range): the
    in-slide preview of the project. No text, no stages; the full story is CabinetStory. */
export function CabinetIso({ locale, turn, className }: { locale: Locale; turn: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(box, NOMINAL);
  const mm = (value: number) => `${formatCount(value, locale)} mm`;
  const yaw = YAW_RANGE[0] + (YAW_RANGE[1] - YAW_RANGE[0]) * Math.max(0, Math.min(1, turn));
  const iso = layoutIso(baseCabinet, width, height, yaw, mm);
  return <div ref={box} className={`${s.box} ${className ?? ""}`} aria-hidden="true">
    <svg className={s.svg} viewBox={`0 0 ${width} ${height}`}>{iso && <Strokes {...iso} />}</svg>
  </div>;
}
