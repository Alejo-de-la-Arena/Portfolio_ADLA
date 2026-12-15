import type { Metadata } from "next";
import { dictionary as d } from "@/content/dictionary";
import {
  cv, cvEntryUrl, cvOtherClients, cvStackLine, displayUrl, formatCvMonth, formatCvPeriod, cvPeriod,
  freelanceSince, projectClient, type CvEntry,
} from "@/content/cv";
import { profile } from "@/content/profile";
import type { Locale } from "@/content/types";
import { requireLocale } from "@/lib/routing";
import { metadataBase } from "@/lib/metadata";
import s from "./cv.module.css";

// Printed to public/cv/*.pdf by scripts/generate-cv.mjs. Not linked and not in the sitemap, but indexable (Alejo,
// 2026-12-14): it holds only what the home already publishes (name, email, profiles, work history), so there is nothing
// private to hide. The PDF is still what gets shared. cv.test.ts and cv-pdf.test.ts check the text against content/cv.ts.
export async function generateMetadata({ params }: PageProps<"/[locale]/cv">): Promise<Metadata> {
  const locale = requireLocale((await params).locale);
  return {
    metadataBase,
    // Chromium writes the <title> as the PDF's Title.
    title: cv.name + d.titleSeparator[locale] + d.cvTitle[locale],
    description: profile.headline[locale],
    alternates: { canonical: `/${locale}/cv`, languages: { es: "/es/cv", en: "/en/cv", "x-default": "/es/cv" } },
  };
}

function Entry({ entry, locale }: { entry: CvEntry; locale: Locale }) {
  const url = cvEntryUrl(entry, locale);
  // Same text as cvEntryHeading(); the company name links to its case study when there is one.
  return <section className={s.entry}>
    <h3 className={s.entryHeading}>
      {url ? <a href={url}>{entry.company}</a> : entry.company}
      {": " + entry.role[locale] + " | "}
      <span className={s.dates}>{formatCvPeriod(cvPeriod(entry.source), locale)}</span>
    </h3>
    <p>{entry.intro[locale]}</p>
    <ul className={s.bullets}>
      {entry.bullets.map((bullet) => <li key={bullet.en}>{bullet[locale]}</li>)}
      {(entry.projects ?? []).map((project) => <li key={project.slug}><strong>{projectClient(project.slug)}</strong>: {project.text[locale]}</li>)}
    </ul>
    <p className={s.stack}>{cvStackLine(entry.stack)}</p>
  </section>;
}

export default async function Cv({ params }: PageProps<"/[locale]/cv">) {
  const locale = requireLocale((await params).locale);
  const separated = <T,>(items: readonly T[], render: (item: T) => React.ReactNode) =>
    items.map((item, index) => <span key={index}>{index > 0 && " · "}{render(item)}</span>);
  return <article className={s.sheet}>
    <header className={s.header}>
      <h1 className={s.name}>{cv.name}</h1>
      <p className={s.title}>{[cv.title.role[locale], ...cv.title.stack].join(" · ")}</p>
      <p className={s.meta}>{cv.location} · <a href={"mailto:" + cv.email}>{cv.email}</a></p>
      <p className={s.meta}>{separated(cv.links, (href) => <a href={href}>{displayUrl(href)}</a>)}</p>
    </header>

    <section>
      <h2 className={s.heading}>{cv.summary.heading[locale]}</h2>
      <p>{cv.summary.body[locale]}</p>
    </section>

    <section>
      <h2 className={s.heading}>{cv.freelance.heading[locale].replace("{since}", formatCvMonth(freelanceSince(), locale))}</h2>
      {cv.freelance.entries.map((entry) => <Entry key={entry.company} entry={entry} locale={locale} />)}
      <p className={s.others}>{cvOtherClients(locale)}</p>
    </section>

    <section>
      <h2 className={s.heading}>{cv.employment.heading[locale]}</h2>
      {cv.employment.entries.map((entry) => <Entry key={entry.company} entry={entry} locale={locale} />)}
    </section>

    <section>
      <h2 className={s.heading}>{cv.skills.heading[locale]}</h2>
      <ul className={s.skills}>
        {cv.skills.groups.map((group) => <li key={group.label.en}><strong>{group.label[locale]}</strong>: {group.items[locale]}</li>)}
      </ul>
    </section>

    <section>
      <h2 className={s.heading}>{cv.education.heading[locale]}</h2>
      <p>{cv.education.degree[locale]} | <span className={s.dates}>{cv.education.dates[locale]}</span></p>
      <p className={s.languages}><strong>{cv.languages.label[locale]}</strong>: {cv.languages.value[locale]}</p>
    </section>
  </article>;
}
