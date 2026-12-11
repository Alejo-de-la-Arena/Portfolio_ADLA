import { dictionary as d } from "@/content/dictionary";
import { howIWork } from "@/content/home";
import type { Locale } from "@/content/types";
import s from "./principles.module.css";

/** «Cómo trabajo»: the three principles the declaration announced, each a large title with its paragraph.
    Not a sequence, so no numbers. */
export function Principles({ locale }: { locale: Locale }) {
  return <section className={s.principles} aria-labelledby="how-title">
    <h2 id="how-title" className={s.title} data-parallax="title">{d.howIWork[locale]}</h2>
    <ul className={s.list}>{howIWork.map((item) => <li key={item.title.en} className={s.item} data-parallax="mark">
      <h3 className={s.itemTitle}>{item.title[locale]}</h3>
      <p className={s.body}>{item.body[locale]}</p>
    </li>)}</ul>
  </section>;
}
