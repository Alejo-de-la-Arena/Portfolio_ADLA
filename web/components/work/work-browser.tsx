"use client";

import { ViewTransition, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMotionAllowed } from "@/components/motion/motion";
import { circularDistance, circularIndex, nearestPosition } from "@/lib/carousel";
import { rememberProject, recallProject } from "./remember";
import { HoverVideo } from "./hover-video";
import s from "./work-browser.module.css";

export type WorkCard = {
  slug: string; group: "freelance" | "zetenta"; href: string; title: string; line: string; accent: string;
  image: { src: string; width: number; height: number; alt: string; blur?: string };
  preview?: string;
};
type Filter = "all" | "freelance" | "zetenta";
type View = "slider" | "grid";
export type WorkBrowserStrings = {
  filterLabel: string; filters: Record<Filter, string>; viewLabel: string; views: Record<View, string>;
  carousel: string; roleDescription: string; help: string; indexOf: string;
};

/* Filter and view chosen in this tab, kept in sessionStorage. Read through useSyncExternalStore: the server and
   the first render use the defaults, then the stored choice applies without a hydration mismatch. */
const STORE = "work:browser";
type Prefs = { filter: Filter; view: View };
const DEFAULT_PREFS: Prefs = { filter: "all", view: "slider" };
let prefs: Prefs | null = null;
const listeners = new Set<() => void>();
function readPrefs(): Prefs {
  if (prefs) return prefs;
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "{}") as Partial<Prefs>;
    prefs = {
      filter: saved.filter === "freelance" || saved.filter === "zetenta" ? saved.filter : "all",
      view: saved.view === "grid" ? "grid" : "slider",
    };
  } catch { prefs = DEFAULT_PREFS; }
  return prefs;
}
function writePrefs(next: Partial<Prefs>) {
  prefs = { ...readPrefs(), ...next };
  try { sessionStorage.setItem(STORE, JSON.stringify(prefs)); } catch { /* storage unavailable */ }
  listeners.forEach((listener) => listener());
}
function subscribePrefs(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }
/** Angle between two neighbouring cards on the drum, in radians: the row bends only a little. */
const STEP = 0.24;
/** Cards past this angle are not drawn. */
const LIMIT = 1.25;
const pad = (n: number) => String(n).padStart(2, "0");

/** /work: every project as a large card. The server renders a plain horizontal row (native scroll and snap),
    which is what shows without JavaScript and with reduced motion. With motion allowed, the row becomes a
    drum: cards sit on a slightly curved strip, the centre one between crop marks, the ones at the edges a
    little out of register. Wheel, drag with inertia, arrow keys and swipe move it; focus follows too. The
    grid shows them all at once. Filters and the view are radio buttons, so they work before hydration. */
export function WorkBrowser({ cards, strings, heading }: { cards: WorkCard[]; strings: WorkBrowserStrings; heading: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();
  const { filter, view } = useSyncExternalStore(subscribePrefs, readPrefs, () => DEFAULT_PREFS);
  const [active, setActive] = useState(0);
  const [moving, setMoving] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const engine = useRef<Engine | null>(null);

  const visible = useCallback(() => {
    const items = [...(stage.current?.querySelectorAll<HTMLElement>("[data-card]") ?? [])];
    return items.filter((item) => filter === "all" || item.dataset.group === filter);
  }, [filter]);

  const enhanced = motion && view === "slider";

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const items = visible();
    const last = recallProject();
    const start = Math.max(0, items.findIndex((item) => item.dataset.slug === last));
    if (!enhanced) {
      // Native row or grid: bring the remembered card into view without animating (the scroll sets the counter).
      if (view === "slider") items[start]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
      return;
    }
    const e = new Engine(el, items, setActive, setMoving);
    e.jump(start);
    engine.current = e;
    return () => { e.destroy(); engine.current = null; };
  }, [enhanced, view, visible]);

  useEffect(() => {
    const onVisibility = () => { if (document.visibilityState !== "visible") setPreview(null); };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // In the native row, the counter follows the card closest to the centre.
  useEffect(() => {
    const el = stage.current?.querySelector<HTMLElement>("[data-track]");
    if (!el || enhanced || view !== "slider") return;
    const onScroll = () => {
      const items = visible();
      const mid = el.getBoundingClientRect().left + el.clientWidth / 2;
      let best = 0, dist = Infinity;
      items.forEach((item, i) => { const r = item.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < dist) { dist = d; best = i; } });
      setActive(best);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [enhanced, view, visible]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (view !== "slider") return;
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, PageDown: 1, PageUp: -1 };
    const items = visible();
    let to: number | null = null;
    // The engine's target, not the rendered index: two quick presses move two cards.
    const from = engine.current?.index() ?? active;
    if (event.key in keys) to = from + keys[event.key];
    else if (event.key === "Home") to = engine.current ? nearestPosition(from, 0, items.length) : 0;
    else if (event.key === "End") to = engine.current ? nearestPosition(from, items.length - 1, items.length) : items.length - 1;
    if (to === null) return;
    event.preventDefault();
    if (engine.current) engine.current.go(to, true);
    else {
      to = circularIndex(to, items.length);
      items[to]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
      items[to]?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    }
  };

  const total = cards.filter((c) => filter === "all" || c.group === filter).length;
  const current = cards.filter((c) => filter === "all" || c.group === filter)[active];

  return <div ref={root} className={s.browser} data-view={view} data-filter={filter} data-enhanced={enhanced || undefined}>
    <div className={s.toolbar}>
      {heading}
      <div className={s.controls}>
      <fieldset className={s.choice}>
        <legend className={s.legend}>{strings.filterLabel}</legend>
        {(["all", "freelance", "zetenta"] as const).map((value) => <label key={value} className={s.option}>
          <input type="radio" name="work-filter" value={value} checked={filter === value} data-filter-input={value}
            onChange={() => { setPreview(null); setActive(0); writePrefs({ filter: value }); }} />
          <span>{strings.filters[value]}</span>
          <span className={s.count}>{value === "all" ? cards.length : cards.filter((c) => c.group === value).length}</span>
        </label>)}
      </fieldset>
      <fieldset className={s.choice}>
        <legend className={s.legend}>{strings.viewLabel}</legend>
        {(["slider", "grid"] as const).map((value) => <label key={value} className={s.option}>
          <input type="radio" name="work-view" value={value} checked={view === value} data-view-input={value}
            onChange={() => { setPreview(null); writePrefs({ view: value }); }} />
          <span>{strings.views[value]}</span>
        </label>)}
      </fieldset>
      </div>
    </div>

    <div ref={stage} className={s.stage} data-lenis-prevent="" onKeyDown={onKeyDown} tabIndex={-1}
      // Links and images are draggable by default; that native drag would swallow the carousel's own.
      onDragStart={(event) => { if (enhanced) event.preventDefault(); }}
      role="region" aria-roledescription={view === "slider" ? strings.roleDescription : undefined} aria-label={strings.carousel}>
      <p className="visually-hidden">{strings.help}</p>
      <div className={s.viewport}>
      <ul className={s.track} data-track="">
        {cards.map((card, i) => <li key={card.slug} className={s.card} data-card="" data-slug={card.slug} data-group={card.group}
          style={{ "--project": card.accent } as CSSProperties}>
          <Link href={card.href} className={s.link}
            onPointerEnter={(event) => { if (event.pointerType === "mouse" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) setPreview(card.slug); }}
            onPointerLeave={() => setPreview((current) => current === card.slug ? null : current)}
            onFocus={() => { if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) setPreview(card.slug); }}
            onBlur={() => setPreview((current) => current === card.slug ? null : current)}
            onClick={(event) => {
            if (engine.current?.consumeClick(event.currentTarget.closest("li") as HTMLElement)) { event.preventDefault(); return; }
            setPreview(null);
            rememberProject(card.slug);
          }}>
            <span className={s.media}>
              <span className={s.ghost} data-ghost="ink" aria-hidden="true" />
              <span className={s.ghost} data-ghost="red" aria-hidden="true" />
              <ViewTransition name={`work-${card.slug}`} share="work-morph" default="none">
                <Image src={card.image.src} alt={card.image.alt} width={card.image.width} height={card.image.height}
                  sizes="(min-width: 160rem) 48rem, (min-width: 64rem) 30vw, (min-width: 48rem) 52vw, 82vw" className={s.image} draggable={false} priority={i === 0}
                  placeholder={card.image.blur ? "blur" : "empty"} blurDataURL={card.image.blur} />
              </ViewTransition>
              {motion && !moving && preview === card.slug && card.preview && <HoverVideo src={card.preview} />}
            </span>
            <span className={s.caption}>
              <span className={s.title}>{card.title}</span>
              <span className={s.line}>{card.line}</span>
            </span>
          </Link>
        </li>)}
      </ul>
      <div className={s.marks} aria-hidden="true"><span /><span /><span /><span /></div>
      </div>
      <p className={s.counter} aria-live="polite" aria-atomic="true">
        <span className={s.index}>{strings.indexOf.replace("{n}", pad(active + 1)).replace("{total}", pad(total))}</span>
        {current && <span className={s.currentTitle}>{current.title}</span>}
      </p>
    </div>
  </div>;
}

/** The drum. Keeps a fractional position (index of the card in the centre) that eases toward a target; every
    frame writes transform and opacity only, so the work stays on the compositor. */
class Engine {
  private pos = 0;
  private target = 0;
  private velocity = 0;
  private raf = 0;
  private last = 0;
  private drag: { x: number; y: number; pos: number; moved: boolean; id: number; t: number; lastX: number; decided: boolean } | null = null;
  private dragged = false;
  private wheelTimer = 0;
  private spacing = 1;
  private shown = -1;
  private focusTarget: number | null = null;
  private readonly ro: ResizeObserver;

  constructor(private el: HTMLElement, private items: HTMLElement[], private onActive: (i: number) => void, private onMoving: (moving: boolean) => void) {
    this.measure();
    this.ro = new ResizeObserver(() => { this.measure(); this.render(); });
    this.ro.observe(el);
    el.addEventListener("wheel", this.onWheel, { passive: false });
    el.addEventListener("pointerdown", this.onDown);
    el.addEventListener("focusin", this.onFocus);
  }

  destroy() {
    this.onMoving(false);
    this.el.removeAttribute("data-moving");
    cancelAnimationFrame(this.raf);
    clearTimeout(this.wheelTimer);
    this.ro.disconnect();
    this.el.removeEventListener("wheel", this.onWheel);
    this.el.removeEventListener("pointerdown", this.onDown);
    this.el.removeEventListener("focusin", this.onFocus);
    window.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerup", this.onUp);
    window.removeEventListener("pointercancel", this.onUp);
    for (const item of this.items) {
      item.style.transform = ""; item.style.visibility = ""; item.style.zIndex = ""; item.removeAttribute("data-active");
      item.style.removeProperty("--off");
      for (const ghost of item.querySelectorAll<HTMLElement>("[data-ghost]")) { ghost.style.transform = ""; ghost.style.opacity = ""; }
    }
  }

  private measure() {
    const first = this.items[0];
    this.spacing = first ? first.offsetWidth * 1.04 : 1;
  }

  index() { return Math.round(this.target); }
  jump(index: number) { this.pos = this.target = circularIndex(index, this.items.length); this.render(); }
  go(index: number, keyboardFocus = false) {
    this.target = index;
    this.focusTarget = keyboardFocus ? circularIndex(Math.round(index), this.items.length) : null;
    if (keyboardFocus) {
      // A distant card is visibility:hidden until it reaches the drum's visible arc. Keep the keyboard
      // on the stage meanwhile, so Home/End and rapid arrows keep working throughout the movement.
      this.el.focus({ preventScroll: true });
    }
    this.start();
  }

  /** A click right after a drag is not a click; a click on a card away from the centre brings it to the centre. */
  consumeClick(item: HTMLElement | null): boolean {
    if (this.dragged) { this.dragged = false; return true; }
    const index = item ? this.items.indexOf(item) : -1;
    if (index >= 0 && index !== circularIndex(Math.round(this.pos), this.items.length)) {
      this.go(nearestPosition(this.target, index, this.items.length)); return true;
    }
    return false;
  }

  private start() {
    if (this.raf) return;
    this.el.setAttribute("data-moving", "");
    this.onMoving(true);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    const dt = Math.min(64, now - this.last) / 1000;
    this.last = now;
    const before = this.pos;
    if (!this.drag) {
      // Exponential ease toward the target, the same at 60 and 120 Hz.
      this.pos += (this.target - this.pos) * (1 - Math.exp(-dt * 9));
      if (Math.abs(this.target - this.pos) < 0.0004) this.pos = this.target;
    }
    this.velocity = dt > 0 ? (this.pos - before) / dt : 0;
    this.render();
    this.raf = 0;
    if (this.drag || this.pos !== this.target) this.raf = requestAnimationFrame(this.tick);
    else {
      // Rebase complete turns only at rest, keeping floating-point coordinates bounded indefinitely.
      const turns = Math.floor(this.pos / this.items.length) * this.items.length;
      this.pos -= turns; this.target -= turns;
      this.el.removeAttribute("data-moving");
      this.onMoving(false);
    }
  };

  private render() {
    const radius = this.spacing / STEP;
    // Out of register only while it moves or away from the centre; capped so it never smears.
    const speed = Math.max(-1, Math.min(1, this.velocity / 6));
    this.items.forEach((item, i) => {
      const d = circularDistance(i, this.pos, this.items.length);
      const angle = d * STEP;
      if (Math.abs(angle) > LIMIT) { item.style.visibility = "hidden"; return; }
      item.style.visibility = "";
      const x = Math.sin(angle) * radius;
      const z = (Math.cos(angle) - 1) * radius;
      item.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${angle.toFixed(4)}rad)`;
      item.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      const off = Math.min(1, Math.abs(d));
      item.style.setProperty("--off", off.toFixed(3));
      const shift = Math.max(-1, Math.min(1, d * 0.6 + speed)) * 7;
      const ghosts = item.querySelectorAll<HTMLElement>("[data-ghost]");
      const strength = Math.min(1, Math.abs(d) * 0.7 + Math.abs(speed));
      ghosts.forEach((ghost, k) => {
        ghost.style.transform = `translate3d(${(k === 0 ? -shift : shift).toFixed(2)}px, 0, 0)`;
        ghost.style.opacity = strength.toFixed(3);
      });
    });
    const index = circularIndex(Math.round(this.pos), this.items.length);
    if (index !== this.shown) {
      this.items[this.shown]?.removeAttribute("data-active");
      this.items[index]?.setAttribute("data-active", "");
      this.shown = index;
      this.onActive(index);
    }
    if (index === this.focusTarget) {
      this.focusTarget = null;
      if (document.activeElement === this.el) this.items[index]?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    }
  }

  private onWheel = (event: WheelEvent) => {
    if (event.ctrlKey) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    const pixels = delta * (event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? this.el.clientWidth : 1);
    this.focusTarget = null;
    event.preventDefault();
    this.target += pixels / this.spacing * 0.9;
    this.start();
    clearTimeout(this.wheelTimer);
    this.wheelTimer = window.setTimeout(() => { this.target = Math.round(this.target); this.start(); }, 140);
  };

  private onDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    this.focusTarget = null;
    this.dragged = false;
    this.drag = { x: event.clientX, y: event.clientY, pos: this.pos, moved: false, id: event.pointerId, t: performance.now(), lastX: event.clientX, decided: false };
    window.addEventListener("pointermove", this.onMove);
    window.addEventListener("pointerup", this.onUp);
    window.addEventListener("pointercancel", this.onUp);
  };

  private onMove = (event: PointerEvent) => {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.decided) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.decided = true;
      // A mostly vertical gesture is a page scroll: let it go.
      if (Math.abs(dy) > Math.abs(dx)) { this.release(); return; }
      drag.moved = true;
      this.el.setAttribute("data-dragging", "");
      this.start();
    }
    const now = performance.now();
    const v = (event.clientX - drag.lastX) / Math.max(1, now - drag.t);
    this.velocityPx = this.velocityPx * 0.6 + v * 0.4;
    drag.lastX = event.clientX; drag.t = now;
    this.pos = drag.pos - dx / this.spacing;
    this.target = this.pos;
  };
  private velocityPx = 0;

  private onUp = () => {
    const drag = this.drag;
    if (!drag) return;
    if (drag.moved) {
      this.dragged = true;
      // Inertia: a fling carries on in proportion to its speed, then settles on a card.
      const fling = -this.velocityPx * 260 / this.spacing;
      this.target = Math.round(this.pos + fling);
    }
    this.release();
    this.start();
  };

  private release() {
    this.drag = null;
    this.velocityPx = 0;
    this.el.removeAttribute("data-dragging");
    window.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerup", this.onUp);
    window.removeEventListener("pointercancel", this.onUp);
  }

  private onFocus = (event: FocusEvent) => {
    const item = (event.target as HTMLElement).closest<HTMLElement>("[data-card]");
    const index = item ? this.items.indexOf(item) : -1;
    if (index >= 0 && index !== circularIndex(Math.round(this.target), this.items.length)) {
      this.go(nearestPosition(this.target, index, this.items.length));
    }
  };
}
