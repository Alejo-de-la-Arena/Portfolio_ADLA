import Link from "next/link";
import { dictionary as d } from "@/content/dictionary";
import { journey, journeyStack, journeyUi, resolveJourneyItem } from "@/content/home";
import type { Locale } from "@/content/types";
import { JourneyScene } from "./journey-scene";
import s from "./journey.module.css";

/** The path from 2022 to today, one chapter per year. Every date is read from its source in web/content.
    Rendered on the server; JourneyScene only adds the scroll behaviour on top of the finished list. */
export function Journey({ locale }: { locale: Locale }) {
  const stacks = journeyStack();
  return <section className={s.journey} aria-labelledby="journey-title">
    <h2 id="journey-title" className={s.title} data-parallax="title">{d.journey[locale]}</h2>
    <JourneyScene className={s.body} stacks={stacks} ui={{ stackSoFar: journeyUi.stackSoFar[locale], added: journeyUi.added[locale],
      technologies: journeyUi.technologies[locale], timeline: journeyUi.timeline[locale] }}>
      <div className={s.list} data-list="">
      <span className={s.rail} aria-hidden="true"><span className={s.fill} data-fill="" /></span>
      <ol className={s.chapters}>
        {journey.map((chapter, ci) => <li key={chapter.year} className={s.chapter} data-chapter="">
          <h3 className={s.chapterTitle}><span className={s.year}>{chapter.year}</span> <span>{chapter.title[locale]}</span></h3>
          <ul className={s.items}>{chapter.items.map((raw) => {
            const item = resolveJourneyItem(raw, locale);
            return <li key={item.key} className={s.item}>
              <p className={s.itemTitle}>
                {item.href ? <Link href={item.href}>{item.title}</Link> : <span>{item.title}</span>}
                {item.tag && <span className={s.tag}> · {item.tag}</span>}
              </p>
              {item.meta && <p className={s.meta}>{item.meta}</p>}
              {item.line && <p className={s.line}>{item.line}</p>}
              {item.list && <ul className={s.courses}>{item.list.map((course) => <li key={course.name}>
                <span lang="es">{course.name}</span> <span className={s.provider}>{course.provider}</span>
              </li>)}</ul>}
            </li>;
          })}</ul>
          {/* The stack this chapter adds: phones and the still version read it here; wide screens with motion
              read it in the side panel instead, where it builds up as the chapters pass. */}
          {stacks[ci].added.length > 0 && <p className={s.chapterStack}>
            <span>{journeyUi.added[locale]}</span> <span className={s.stackNames}>{stacks[ci].added.join(" · ")}</span>
          </p>}
        </li>)}
      </ol>
      </div>
    </JourneyScene>
  </section>;
}
