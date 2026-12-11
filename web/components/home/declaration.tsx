"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import { declaration, statementPanels as panels } from "@/content/home";
import { donTeofiloPhoto } from "@/content/media";
import type { Locale } from "@/content/types";
import { useScrollScene } from "@/components/motion/motion";
import s from "./declaration.module.css";

/** Value placeholder: a grey bar in place of data, so the sketch never invents a figure. */
const Bar = ({ w }: { w: number }) => <span className={s.bar} style={{ "--w": `${w}%` } as CSSProperties} />;

/** The sentence, and next to it the admin panels three clients run on their own, drawn as sketches.
    While the section is held on screen, the words come up from grey to ink in reading order and the panels, which
    start lying on the table in isometric like the layers of a drawing, rise, turn and settle face on as the
    client's screen, with Solution's current order state marked in red and the last line underlined in red. CSS 3D driven by the scroll timeline: only
    transforms move. The prerendered page is the end state (the sentence in ink, the panels flat in a cascade),
    which is also what reduced motion and no JavaScript show. */
export function Declaration({ locale }: { locale: Locale }) {
  const root = useRef<HTMLElement>(null);
  const lines = declaration[locale];

  useScrollScene(root, ({ gsap }, el) => {
    const words = el.querySelectorAll<HTMLElement>("[data-word]");
    const scene = el.querySelector<HTMLElement>("[data-scene]");
    const layers = gsap.utils.toArray<HTMLElement>(el.querySelectorAll("[data-layer]"));
    const mark = el.querySelector<HTMLElement>("[data-current]");
    // Phones get a flatter, smaller start, so the tipped stack never reaches the sentence above it.
    const k = window.innerWidth < 640 ? 0.55 : 1;
    const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top 60%", end: "bottom bottom", scrub: 0.6 } });
    tl.fromTo(words, { opacity: 0.14, y: "0.12em" }, { opacity: 1, y: 0, ease: "power2.out", stagger: 0.1, duration: 0.4 }, 0);
    const read = tl.duration();
    if (scene) {
      // On the table: tipped back and turned, like the isometric of a drawing.
      tl.from(scene, { rotationX: 56, rotationZ: -34, scale: 0.82 - (1 - k) * 0.3, yPercent: 8 * k, duration: 0.9, ease: "power2.inOut" }, 0)
        // Exploded: each panel floats above the one behind it, then the stack closes.
        .from(layers, { z: (i: number) => (i + 1) * 110 * k, duration: 0.6, ease: "power1.inOut" }, 0.25)
        // Fanned into the cascade of windows on a screen.
        .from(layers, { "--spread": 0, duration: 0.5, ease: "power2.out" }, 0.45);
    }
    // The red rule under the last line is drawn when the sentence is done.
    const last = el.querySelector<HTMLElement>("[data-statement] > span:last-child");
    if (last) tl.fromTo(last, { "--draw": 0 }, { "--draw": 1, duration: 0.14, ease: "power2.out" }, read - 0.1);
    if (mark) tl.from(mark, { scale: 0, opacity: 0, duration: 0.08, ease: "back.out(2)" }, 0.95);
  }, [locale]);

  const sentence = lines.map((line) => line.text).join(" ");
  const { orders, season, catalog } = panels;
  return <section ref={root} className={s.declaration}>
    <div className={s.stage}>
      <p className={s.statement} data-statement="" aria-hidden="true">
        {lines.map((line) => <span key={line.text} className={s.line} style={{ "--indent": line.indent } as CSSProperties}>
          {line.text.split(" ").map((word, i) => <span key={i} data-word="" className={s.word}>{word}</span>)}
        </span>)}
      </p>
      <p className="visually-hidden">{sentence}</p>
      <figure className={s.figure}>
        <div className={s.scene} data-scene="" aria-hidden="true">
          <div className={s.panel} data-layer="" data-at="0">
            <p className={s.head}><span className={s.client}>{catalog.client}</span> <span>{catalog.title[locale]}</span></p>
            <div className={s.catalog}>
              <span className={s.photo}>
                <Image src={donTeofiloPhoto.src} alt="" width={donTeofiloPhoto.width} height={donTeofiloPhoto.height} sizes="7rem" />
                <span className={`${s.tag} data`}>{catalog.photo}</span>
              </span>
              <span className={s.fields}>{catalog.fields.map((f, i) => <span key={f.en} className={s.field}>
                <span>{f[locale]}</span><Bar w={[70, 54, 38][i]} />
              </span>)}</span>
            </div>
            <p className={s.foot}><span className={s.action}>{catalog.action[locale]}</span></p>
          </div>
          <div className={s.panel} data-layer="" data-at="1">
            <p className={s.head}><span className={s.client}>{season.client}</span> <span>{season.title[locale]}</span></p>
            <p className={s.season}>
              <span className={s.swatch} style={{ background: season.colour }} />
              <span className="data">{season.number}</span> <span className={s.seasonName}>{season.name}</span>
            </p>
            <span className={s.fields}>{season.fields.map((f, i) => <span key={f.en} className={s.field}>
              <span>{f[locale]}</span><Bar w={[62, 80, 46][i]} />
            </span>)}</span>
            <p className={s.foot}><span className={s.action}>{season.action[locale]}</span> <span className={s.note}>{season.note[locale]}</span></p>
          </div>
          <div className={s.panel} data-layer="" data-at="2">
            <p className={s.head}><span className={s.client}>{orders.client}</span> <span>{orders.title[locale]}</span></p>
            <span className={s.table}>
              <span className={`${s.row} ${s.rowHead}`}>{orders.columns.map((c) => <span key={c.en}>{c[locale]}</span>)}</span>
              {orders.states.map((state, i) => <span key={state.en} className={s.row} data-now={i === orders.current ? "" : undefined}>
                <Bar w={[56, 70, 48][i]} />
                <span className={s.state}>{i === orders.current && <span className={s.dot} data-current="" />}{state[locale]}</span>
              </span>)}
            </span>
          </div>
        </div>
        <figcaption className={s.caption}>{panels.caption[locale]}</figcaption>
      </figure>
    </div>
  </section>;
}
