"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import { formatSeasons } from "@/content/seasons";
import type { Locale } from "@/content/types";
import { useMotionAllowed } from "@/components/motion/motion";
import { OrderJourney } from "@/components/visuals/order-journey";
import { CabinetStory } from "@/components/visuals/cabinet-story";
import { SeasonSelector } from "@/components/season-selector";
import type { PreviewKind } from "./project-preview";
import s from "./project-dialog.module.css";

export type DialogStrings = { running: string; close: string; play: string; pause: string; replay: string; stage: string; of: string; progress: string };

/** Last index of each visual's sequence: six stages of the order, four of the cabinet, four Seasons. */
const LAST: Record<PreviewKind, number> = { order: 5, cabinet: 3, seasons: formatSeasons.items.length - 1 };
/** Seconds each stage stays on screen while it plays. */
const SECONDS: Record<PreviewKind, number> = { order: 2.4, cabinet: 2.8, seasons: 2.4 };

function Visual({ kind, position, locale }: { kind: PreviewKind; position?: number; locale: Locale }) {
  const step = position === undefined ? undefined : Math.round(position);
  switch (kind) {
    case "order": return <OrderJourney locale={locale} step={step} />;
    case "cabinet": return <CabinetStory locale={locale} position={position} />;
    case "seasons": return <SeasonSelector set={formatSeasons} locale={locale} variant="poster" step={step} />;
  }
}

/** Plays a visual from its first stage to its last, and lets the visitor pause, start over or scrub it. */
function usePlayer(kind: PreviewKind, active: boolean) {
  const last = LAST[kind];
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(true);
  const frame = useRef(0);
  const from = useRef<{ time: number; position: number } | null>(null);

  useEffect(() => {
    if (!active || !playing) return;
    from.current = null;
    const tick = (now: number) => {
      from.current ??= { time: now, position: position >= last ? 0 : position };
      const next = Math.min(last, from.current.position + ((now - from.current.time) / 1000) / SECONDS[kind]);
      setPosition(next);
      if (next >= last) { setPlaying(false); return; }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
    // The loop reads the position it starts from; restarting on every position change would reset it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, playing, kind, last]);

  const restart = useCallback(() => { setPosition(0); setPlaying(true); }, []);
  return {
    position, playing, last, restart,
    toggle: () => setPlaying((p) => !p),
    seek: (value: number) => { setPlaying(false); setPosition(value); },
  };
}

type Props = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  open: { kind: PreviewKind; title: string } | null;
  locale: Locale;
  strings: DialogStrings;
  onClose: () => void;
};

/** The full walkthrough of a project, in a native dialog: the browser traps the focus, Escape closes it and the
    backdrop click closes it too; closing hands the focus back to the button that opened it (done by the rail).
    It plays from the first stage and can be paused, restarted or moved with a slider (keyboard included). With
    reduced motion it shows the whole sequence at rest, with no player: the same still version the case study uses. */
export function ProjectDialog({ dialogRef, open, locale, strings, onClose }: Props) {
  const allowed = useMotionAllowed();
  const kind = open?.kind ?? "order";
  const player = usePlayer(kind, allowed && open !== null);
  const { restart } = player;

  // A new project starts from its first stage.
  useEffect(() => { if (open) restart(); }, [open, restart]);

  const onBackdrop = useCallback((event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }, []);

  const stage = Math.round(player.position) + 1;
  return <dialog ref={dialogRef} className={s.dialog} aria-labelledby="project-dialog-title" data-lenis-prevent=""
    onClose={onClose} onClick={onBackdrop}>
    {open && <div className={s.sheet}>
      <header className={s.head}>
        <h3 id="project-dialog-title" className={s.title}>{open.title}<span className={s.sub}>{strings.running}</span></h3>
        <button type="button" className={s.close} onClick={() => dialogRef.current?.close()} autoFocus>{strings.close}</button>
      </header>
      <div className={s.body}><Visual kind={kind} position={allowed ? player.position : undefined} locale={locale} /></div>
      {allowed && <div className={s.controls}>
        <button type="button" className={s.control} onClick={player.toggle} aria-pressed={player.playing}>{player.playing ? strings.pause : strings.play}</button>
        <button type="button" className={s.control} onClick={player.restart}>{strings.replay}</button>
        <input type="range" className={s.slider} min={0} max={player.last * 100} step={1} value={Math.round(player.position * 100)}
          aria-label={strings.progress} aria-valuetext={`${strings.stage} ${stage} ${strings.of} ${player.last + 1}`}
          onChange={(event) => player.seek(Number(event.target.value) / 100)} />
        <span className={s.count} aria-hidden="true">{stage} / {player.last + 1}</span>
      </div>}
    </div>}
  </dialog>;
}
