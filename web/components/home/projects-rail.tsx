"use client";

import { ViewTransition, useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/content/types";
import { headerOffset, useScrollScene, useWide } from "@/components/motion/motion";
import { rememberProject } from "@/components/work/remember";
import { ProjectDialog, type DialogStrings } from "./project-dialog";
import { ProjectPreview, type PreviewKind } from "./project-preview";
import s from "./projects-rail.module.css";

export type RailImage = { src: string; width: number; height: number; alt: string; blur?: string };
export type RailPanel = {
  slug: string; kind: PreviewKind; title: string; subtitle?: string; summary: string;
  result: { value?: string; text: string }; href: string; meta: string;
  /** The hero of the project's own site: the slide's main visual. */
  cover: RailImage;
};
export type RailWork = { slug: string; name: string; meta: string; href: string; image: RailImage };
type Strings = { title: string; readCase: string; watch: string; otherWork: string; allWork: string; allWorkHref: string; dialog: DialogStrings };

/** Scroll lengths, in units of 0.32 screen heights: a project is held for HOLD, moving to the next costs MOVE. */
const UNIT = 0.32;
const HOLD = 1.6;
const MOVE = 1.6;

/** The three case studies, then the other work. On a wide screen with a mouse or trackpad and motion allowed, the
    section is held with CSS sticky inside a tall container (no pin: the browser never sees the section appear or
    jump) and the vertical scroll moves a track sideways: it stops on each project, slides to the next, and ends on
    the other work. Each project shows the hero of its own site with a short automatic preview of what it does; a
    call to action opens the full walkthrough in a dialog. Everywhere else (phones, tablets, reduced motion) it is a
    vertical sequence and the other work is a row you swipe. Nothing ever takes over a touch scroll. Without
    JavaScript the call to action is a link to the walkthrough on the case study page. */
export function ProjectsRail({ panels, works, locale, strings }: { panels: RailPanel[]; works: RailWork[]; locale: Locale; strings: Strings }) {
  const root = useRef<HTMLElement>(null);
  const wide = useWide();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState<{ kind: PreviewKind; title: string } | null>(null);

  const show = useCallback((panel: RailPanel, event: MouseEvent<HTMLAnchorElement>) => {
    // A modified click keeps its normal meaning (new tab, new window): the link goes to the case study.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener.current = event.currentTarget;
    setOpen({ kind: panel.kind, title: panel.title });
  }, []);

  // The dialog opens once its content is in the page, and hands the focus back to the button that opened it.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) dialog.showModal();
  }, [open]);
  const onClose = useCallback(() => {
    setOpen(null);
    const button = opener.current;
    opener.current = null;
    button?.focus();
  }, []);

  useScrollScene(root, ({ gsap, ScrollTrigger }, el) => {
    if (!wide) return;
    const track = el.querySelector<HTMLElement>("[data-track]");
    const viewport = el.querySelector<HTMLElement>("[data-viewport]");
    const items = [...el.querySelectorAll<HTMLElement>("[data-panel]")];
    if (!track || !viewport) return;

    el.dataset.pinned = "";
    const others = el.querySelector<HTMLElement>("[data-others]");
    const progress = el.querySelector<HTMLElement>("[data-progress]");
    const tl = gsap.timeline({ defaults: { ease: "none" } });
    tl.to({}, { duration: 0.4 });
    panels.forEach((_, i) => {
      tl.addLabel(`panel-${i}`);
      tl.to({}, { duration: HOLD });
      const next = items[i + 1] ?? others;
      if (next) tl.to(track, { x: () => -next.offsetLeft, duration: MOVE, ease: "power2.inOut" });
    });
    tl.addLabel("others");
    if (others) {
      const rest = () => Math.max(0, track.scrollWidth - viewport.clientWidth - others.offsetLeft);
      const duration = () => Math.max(0.5, (rest() / viewport.clientWidth) * MOVE * 1.4);
      tl.to(track, { x: () => -(others.offsetLeft + rest()), duration });
      // The title moves back exactly as far as the row moves on, so it stays put at the left while the cards slide under it.
      const head = others.querySelector<HTMLElement>("[data-others-head]");
      if (head) tl.to(head, { x: () => rest(), duration }, "<");
    }
    // The tall container: the stage is one screen (under the header) and the rest of the height is the scroll
    // the timeline needs. The stage is sticky inside it, so nothing is pinned or reparented while scrolling.
    const length = () => tl.duration() * UNIT * window.innerHeight;
    const size = () => el.style.setProperty("--scroll-len", `${Math.round(length())}px`);
    size();
    const trigger = ScrollTrigger.create({
      trigger: el, animation: tl, scrub: 0.7, start: () => `top ${headerOffset()}px`, end: () => "+=" + length(), invalidateOnRefresh: true,
      onRefreshInit: size,
      onUpdate: (self) => {
        progress?.style.setProperty("--progress", self.progress.toFixed(4));
        // The paper behind the other work's title only exists once the row has arrived; earlier it would cover the project passing by.
        el.toggleAttribute("data-arrived", self.progress * tl.duration() >= tl.labels.others - 0.001);
      },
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
        const rest = Math.max(1, track.scrollWidth - viewport.clientWidth - others.offsetLeft);
        const left = card.getBoundingClientRect().left - track.getBoundingClientRect().left - others.offsetLeft;
        const p = Math.min(1, Math.max(0, (left + card.offsetWidth - viewport.clientWidth * 0.8) / rest));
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
    return () => {
      el.removeEventListener("focusin", onFocus);
      delete el.dataset.pinned;
      el.removeAttribute("data-arrived");
      el.style.removeProperty("--scroll-len");
    };
  }, [wide]);

  return <section ref={root} id="proyectos" className={s.rail} aria-labelledby="projects-title" tabIndex={-1}>
    <div className={s.stage}>
      <h2 id="projects-title" className={s.title}>{strings.title}</h2>
      <div className={s.viewport} data-viewport="">
        <div className={s.track} data-track="">
          {panels.map((panel) => <article key={panel.slug} className={s.panel} data-panel="" aria-labelledby={`panel-${panel.slug}`}>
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
                <p className={s.actions}>
                  {/* A link to the walkthrough on the case page; with JavaScript it opens the same thing in a dialog. */}
                  <Link href={`${panel.href}#visual-${panel.slug}`} className="button" onClick={(event) => show(panel, event)}>{strings.watch}</Link>
                  <Link href={panel.href} className="text-link">{strings.readCase}</Link>
                </p>
              </div>
              <figure className={s.visual} data-kind={panel.kind}>
                <div className={s.shot}>
                  <Image src={panel.cover.src} alt={panel.cover.alt} width={panel.cover.width} height={panel.cover.height}
                    sizes="(min-width: 64rem) 56vw, 100vw" placeholder={panel.cover.blur ? "blur" : "empty"} blurDataURL={panel.cover.blur} />
                  <div className={s.previewSlot}><ProjectPreview kind={panel.kind} locale={locale} /></div>
                </div>
              </figure>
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
                <span className={s.cardShot}>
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
      {/* Its own row under the viewport: it can never sit on top of a project's text. */}
      <div className={s.progress} data-progress="" aria-hidden="true"><span /></div>
    </div>
    <ProjectDialog dialogRef={dialogRef} open={open} locale={locale} strings={strings.dialog} onClose={onClose} />
  </section>;
}
