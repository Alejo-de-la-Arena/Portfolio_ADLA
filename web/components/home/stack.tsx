import { dictionary as d } from "@/content/dictionary";
import { stackUi as ui } from "@/content/home";
import { stackIcons } from "@/content/stack-icons";
import type { Locale } from "@/content/types";
import { resolveStack, type StackRow } from "@/lib/stack";
import { StackLinks } from "./stack-links";
import s from "./stack.module.css";

/** How many project names a row spells out before «+N more»; the rest are reached through the index. */
const SHOWN = 3;

/** One technology: its mark (one colour, next to the name, never on its own), the year of its first project and the
    projects behind it. The name is a button that keeps its projects marked in the index. */
function Row({ row, locale, level }: { row: StackRow; locale: Locale; level: "daily" | "also" | "learning" }) {
  const rest = row.projects.length - SHOWN;
  return <li className={s.row} data-level={level} data-tech={row.id} data-projects={row.projects.map((p) => p.slug).join(" ")}>
    <button type="button" className={s.name} aria-pressed="false" aria-label={`${row.name}. ${ui.pressHint[locale]}`}>
      {row.icon && <svg className={s.mark} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={stackIcons[row.icon]} /></svg>}
      <span>{row.name}</span>
    </button>
    <span className={s.evidence}>
      {row.since !== null && <span className={s.since}>{ui.since[locale]} {row.since}</span>}
      {level === "learning" && <span className={s.uses}>{ui.learningNote[locale]}</span>}
      {row.projects.length > 0 && <span className={`${s.uses} ${s.projectNames}`}>
        {row.projects.slice(0, SHOWN).map((p) => p.title).join(" · ")}
        {rest > 0 && <span className={s.more}> +{rest} {ui.more[locale]}</span>}
      </span>}
    </span>
  </li>;
}

/** The technologies as a specification with evidence: what is used every day, what is also used (grouped as on the
    CV) and what is being learned, each with the year it started and the projects where it ran. On a wide screen an
    index of the projects sits beside it and the two mark each other. No levels as bars or percentages: the weight of
    the type says it, and the three bands are a statement about the work. */
export function Stack({ locale }: { locale: Locale }) {
  const { daily, groups, learning, projects } = resolveStack(locale);
  return <section className={s.stack} aria-labelledby="stack-title">
    <h2 id="stack-title" className={s.title} data-parallax="title">{d.stackTitle[locale]}</h2>
    <StackLinks className={s.layout}>
      <div className={s.main}>
        <p className={s.touchHint}>{ui.touchHint[locale]}</p>
        <section aria-labelledby="stack-daily" className={s.block}>
          <h3 id="stack-daily" className={s.blockTitle}>{ui.daily[locale]}</h3>
          <ul className={s.list}>{daily.map((row) => <Row key={row.id} row={row} locale={locale} level="daily" />)}</ul>
        </section>
        <section aria-labelledby="stack-also" className={s.block}>
          <h3 id="stack-also" className={s.blockTitle}>{ui.also[locale]}</h3>
          {groups.map((group) => <div key={group.label} className={s.group}>
            <h4 className={s.groupLabel}>{group.label}</h4>
            <ul className={s.list}>{group.rows.map((row) => <Row key={row.id} row={row} locale={locale} level="also" />)}</ul>
          </div>)}
        </section>
        <section aria-labelledby="stack-learning" className={s.block}>
          <h3 id="stack-learning" className={s.blockTitle}>{ui.learning[locale]}</h3>
          <ul className={s.list}>{learning.map((row) => <Row key={row.id} row={row} locale={locale} level="learning" />)}</ul>
        </section>
      </div>
      <aside className={s.index} aria-labelledby="stack-index">
        <h3 id="stack-index" className={s.indexTitle}>{ui.projects[locale]}</h3>
        <p className={s.hint}>{ui.projectsHint[locale]}</p>
        <ul className={s.indexList}>{projects.map((project) => <li key={project.slug}>
          <a href={project.href} className={s.project} data-project={project.slug} data-techs={project.techs.join(" ")}>
            <span>{project.title}</span><span className={s.year}>{project.year}</span>
          </a>
        </li>)}</ul>
      </aside>
    </StackLinks>
  </section>;
}
