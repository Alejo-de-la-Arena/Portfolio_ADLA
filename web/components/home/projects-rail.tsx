"use client";

import { ViewTransition, useCallback, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatSeasons } from "@/content/seasons";
import type { Locale } from "@/content/types";
import { headerOffset, useScrollScene, useWide } from "@/components/motion/motion";
import { OrderJourney } from "@/components/visuals/order-journey";
import { CabinetStory } from "@/components/visuals/cabinet-story";
import { SeasonSelector } from "@/components/season-selector";
import { rememberProject } from "@/components/work/remember";
import s from "./projects-rail.module.css";

export type RailPanel = {
  slug: string; kind: "order" | "cabinet" | "seasons"; title: string; subtitle?: string; summary: string;
  result: { value?: string; text: string }; href: string; meta: string;
};
export type RailWork = {
  slug: string; name: string; meta: string; href: string;
  image: { src: string; width: number; height: number; alt: string; blur?: string };
};
type Strings = { title: string; readCase: string; otherWork: string; allWork: string; allWorkHref: string };

/** Last index of each visual's sequence: six stages of the order, four of the cabinet, four Seasons. */
const LAST: Record<RailPanel["kind"], number> = { order: 5, cabinet: 3, seasons: formatSeasons.items.length - 1 };
/** Scroll lengths, in units of 0.32 screen heights: holding a visual costs one unit per stage, moving to the
    next panel costs MOVE. */
const UNIT = 0.32;
const MOVE = 1.6;

function Visual({ panel, position, locale }: { panel: RailPanel; position?: number; locale: Locale }) {
  const step = position === undefined ? undefined : Math.round(position);
  switch (panel.kind) {
    case "order": return <OrderJourney locale={locale} step={step} />;
    case "cabinet": return <CabinetStory locale={locale} position={position} />;
    case "seasons": return <SeasonSelector set={formatSeasons} locale={locale} variant="poster" step={step} />;
  }
}

/** The three case studies, then the other work. On a wide screen with a mouse or trackpad and motion allowed,
    the section is held and the vertical scroll moves it sideways: it stops on each project while its visual
    plays through its stages (the order travels, the cabinet is measured, drawn, turned and built, the Seasons
    change), then slides to the next one, and ends on the other work. Everywhere else (phones, tablets, reduced
    motion) it is a vertical sequence: each visual advances as it crosses the screen, or rests complete, and the
    other work is a row you swipe. Nothing ever takes over a touch scroll. */
export function ProjectsRail({ panels, works, locale, strings }: { panels: RailPanel[]; works: RailWork[]; locale: Locale; strings: Strings }) {
  const root = useRef<HTMLElement>(null);
  const wide = useWide();
  const [positions, setPositions] = useState<(number | undefined)[]>(() => panels.map(() => undefined));

  const setPosition = useCallback((index: number, value: number) => {
    // The cabinet turns continuously, the others move in whole steps; avoid re-rendering for nothing.
    const v = panels[index].kind === "cabinet" ? Math.round(value * 40) / 40 : Math.round(value);
    setPositions((prev) => prev[index] === v ? prev : prev.map((p, i) => i === index ? v : p));
  }, [panels]);

  useScrollScene(root, ({ gsap, ScrollTrigger }, el) => {
    setPositions(panels.map(() => 0));
    const track = el.querySelector<HTMLElement>("[data-track]");
    const items = [...el.querySelectorAll<HTMLElement>("[data-panel]")];
    if (!track) return;

    if (!wide) {
      // Vertical: each visual plays through its stages while it crosses the screen.
      items.forEach((item, i) => {
        const visual = item.querySelector<HTMLElement>("[data-visual]");
        if (!visual) return;
        ScrollTrigger.create({ trigger: visual, start: "top 80%", end: "bottom 40%", onUpdate: (self) => setPosition(i, self.progress * LAST[panels[i].kind]) });
      });
      return () => setPositions(panels.map(() => undefined));
    }

    el.dataset.pinned = "";
    const others = el.querySelector<HTMLElement>("[data-others]");
    const progress = el.querySelector<HTMLElement>("[data-progress]");
    const tl = gsap.timeline({ defaults: { ease: "none" } });
    tl.to({}, { duration: 0.6 });
    panels.forEach((panel, i) => {
      const proxy = { v: 0 };
      tl.addLabel(`panel-${i}`);
      tl.to(proxy, { v: LAST[panel.kind], duration: LAST[panel.kind], onUpdate: () => setPosition(i, proxy.v) });
      tl.to({}, { duration: 0.4 });
      const next = items[i + 1] ?? others;
      if (next) tl.to(track, { x: () => -next.offsetLeft, duration: MOVE, ease: "power2.inOut" });
    });
    tl.addLabel("others");
    if (others) {
      const rest = () => Math.max(0, track.scrollWidth - window.innerWidth - others.offsetLeft);
      const duration = () => Math.max(0.5, (rest() / window.innerWidth) * MOVE * 1.4);
      tl.to(track, { x: () => -(others.offsetLeft + rest()), duration });
      // The title moves back exactly as far as the row moves on, so it stays put at the left while the cards
      // slide under it.
      const head = others.querySelector<HTMLElement>("[data-others-head]");
      if (head) tl.to(head, { x: () => rest(), duration }, "<");
    }
    const trigger = ScrollTrigger.create({
      trigger: el, animation: tl, pin: true, scrub: 0.7, start: () => `top ${headerOffset()}px`, invalidateOnRefresh: true, anticipatePin: 1,
      end: () => "+=" + tl.duration() * UNIT * window.innerHeight,
      onUpdate: (self) => progress?.style.setProperty("--progress", self.progress.toFixed(4)),
    });
    // Keyboard: focusing a link in a panel that is off to the side scrolls to where that panel is on screen.
    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      const index = items.findIndex((item) => item.contains(target));
      const label = index >= 0 ? `panel-${index}` : others?.contains(target) ? "others" : null;
      if (!label) return;
      let time = tl.labels[label];
      if (label === "others" && others) {
        // Inside the other work, the row keeps sliding: go to where the focused card is fully on screen.
        const card = target.closest("li") ?? target;
        const rest = Math.max(1, track.scrollWidth - window.innerWidth - others.offsetLeft);
        const left = card.getBoundingClientRect().left - track.getBoundingClientRect().left - others.offsetLeft;
        const p = Math.min(1, Math.max(0, (left + card.offsetWidth - window.innerWidth * 0.8) / rest));
        time += p * (tl.duration() - time);
      }
      const at = time / tl.duration();
      const y = trigger.start + (trigger.end - trigger.start) * at;
      if (Math.abs(window.scrollY - y) > 4) {
        window.scrollTo({ top: y, behavior: "instant" });
        ScrollTrigger.update();
        // Skip the scrub's easing: the focused element must be on screen now, not in 0.7 s.
        trigger.getTween()?.progress(1);
      }
      el.scrollLeft = 0;
    };
    el.addEventListener("focusin", onFocus);
    return () => { el.removeEventListener("focusin", onFocus); delete el.dataset.pinned; setPositions(panels.map(() => undefined)); };
  }, [wide]);

  return <section ref={root} id="proyectos" className={s.rail} aria-labelledby="projects-title" tabIndex={-1}>
    <h2 id="projects-title" className={s.title}>{strings.title}</h2>
    <div className={s.viewport}>
      <div className={s.track} data-track="">
        {panels.map((panel, i) => <article key={panel.slug} className={s.panel} data-panel="" aria-labelledby={`panel-${panel.slug}`}>
          <div className={s.panelInner}>
            <div className={s.text}>
              <p className={s.meta}>{panel.meta}</p>
              <ViewTransition name={`case-${panel.slug}`} share="case-morph" default="none">
                <h3 id={`panel-${panel.slug}`} className={s.panelTitle}><Link href={panel.href}>{panel.title}</Link></h3>
              </ViewTransition>
              {panel.subtitle && <p className={s.subtitle}>{panel.subtitle}</p>}
              <p className={s.summary}>{panel.summary}</p>
              <p className={s.result}>
                {panel.result.value && <span className={s.resultValue}>{panel.result.value}</span>}
                <span className={s.resultText}>{panel.result.text}</span>
              </p>
              <p className={s.more}><Link href={panel.href} className="button">{strings.readCase}</Link></p>
            </div>
            <div className={s.visual} data-visual="" data-kind={panel.kind}><Visual panel={panel} position={positions[i]} locale={locale} /></div>
          </div>
        </article>)}
        <section className={s.others} data-others="" aria-labelledby="others-title">
          <div className={s.othersHead} data-others-head="">
            <h3 id="others-title" className={s.othersTitle}>{strings.otherWork}</h3>
            <p><Link href={strings.allWorkHref}>{strings.allWork}</Link></p>
          </div>
          <ul className={s.cards}>{works.map((work) => <li key={work.slug} className={s.card}>
            {/* The whole card opens the project's page; its image travels there (share="work-morph"). */}
            <Link href={work.href} className={s.cardLink} onClick={() => rememberProject(work.slug)}>
              <span className={s.shot}>
                <ViewTransition name={`work-${work.slug}`} share="work-morph" default="none">
                  <Image src={work.image.src} alt={work.image.alt} width={work.image.width} height={work.image.height}
                    sizes="(min-width: 64rem) 24rem, 78vw" placeholder={work.image.blur ? "blur" : "empty"} blurDataURL={work.image.blur} />
                </ViewTransition>
              </span>
              <span className={s.cardName}>{work.name}</span>
              <span className={s.cardMeta}>{work.meta}</span>
            </Link>
          </li>)}</ul>
        </section>
      </div>
    </div>
    <div className={s.progress} data-progress="" aria-hidden="true"><span /></div>
  </section>;
}
