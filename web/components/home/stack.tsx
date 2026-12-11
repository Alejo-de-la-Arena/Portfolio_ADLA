import { dictionary as d } from "@/content/dictionary";
import { skillGroups } from "@/content/home";
import type { Locale } from "@/content/types";
import s from "./stack.module.css";

/** The CV's technologies by group, as a specification: the group on the left, the names set as text on the
    right. No levels, no logos: a name is either in the list or not, and what is being learned says so. */
export function Stack({ locale }: { locale: Locale }) {
  return <section className={s.stack} aria-labelledby="stack-title">
    <h2 id="stack-title" className={s.title} data-parallax="title">{d.stackTitle[locale]}</h2>
    <dl className={s.groups}>{skillGroups(locale).map((group) => <div key={group.label} className={s.group}>
      <dt className={s.label}>{group.label}</dt>
      <dd className={s.items}><ul>{group.items.map((item) => <li key={item.name}>
        {item.name}{item.note && <span className={s.note}> ({item.note})</span>}
      </li>)}</ul></dd>
    </div>)}</dl>
  </section>;
}
