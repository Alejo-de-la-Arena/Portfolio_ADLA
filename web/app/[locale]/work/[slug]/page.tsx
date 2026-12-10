import { ViewTransition, type CSSProperties, type ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findCaseVisuals, visualTitle, type ProjectVisual } from "@/content/case-visuals";
import { dictionary as d, visualUi as vui, workUi as ui } from "@/content/dictionary";
import type { Locale } from "@/content/types";
import { findWorkPage, workPages, type GalleryItem } from "@/content/work";
import { formatDate } from "@/lib/dates";
import { pageMetadata } from "@/lib/metadata";
import { requireLocale } from "@/lib/routing";
import { caseImage, media, resolveWork, years, type ResolvedWork } from "@/lib/work";
import { workMedia } from "@/content/work-media.generated";
import { CaseStory } from "@/components/case-story";
import type { StoryKind } from "@/components/project-visual";
import { AnnotatedImage } from "@/components/annotated-image";
import { CaseSections, MetricValue } from "@/components/case-parts";
import { LazyVideo } from "@/components/work/lazy-video";
import { RememberProject } from "@/components/work/remember";
import s from "./detail.module.css";

const STORY: Record<ProjectVisual["kind"], StoryKind> = { system: "order", elevation: "cabinet", seasons: "seasons" };
const pad = (n: number) => String(n).padStart(2, "0");

export function generateStaticParams() {
  return workPages.map((page) => ({ slug: page.slug }));
}
async function resolve(params: PageProps<"/[locale]/work/[slug]">["params"]) {
  const route = await params;
  const locale = requireLocale(route.locale);
  const page = findWorkPage(route.slug);
  if (!page) notFound();
  return { work: resolveWork(page, locale), locale };
}
export async function generateMetadata({ params }: PageProps<"/[locale]/work/[slug]">): Promise<Metadata> {
  const { work, locale } = await resolve(params);
  return pageMetadata(locale, "/work/" + work.slug, work.title + d.titleSeparator[locale] + d.siteTitle[locale], work.description);
}

/** One project: a scrolling gallery on the left and its data sheet held on the right; the sections are read
    between the screenshots. On a phone: the main image, the data sheet, then everything else in one column. */
export default async function ProjectPage({ params }: PageProps<"/[locale]/work/[slug]">) {
  const { work, locale } = await resolve(params);
  const next = resolveWork(workPages[(work.index + 1) % workPages.length], locale);
  const visuals = findCaseVisuals(work.slug);
  const accent = { "--project": work.page.accent.light, "--project-dark": work.page.accent.dark } as CSSProperties;

  return <article className={s.project} style={accent} aria-labelledby="project-title">
    <RememberProject slug={work.slug} />
    <header className={s.panel}>
      <div className={s.panelInner}>
        <nav className={s.panelTop} aria-label={ui.allProjects[locale]}>
          <Link href={`/${locale}/work`} className={s.back}>{ui.backToAll[locale]}</Link>
          <span className={s.index}>{ui.indexOf[locale].replace("{n}", pad(work.index + 1)).replace("{total}", pad(work.total))}</span>
        </nav>
        <h1 id="project-title" className={s.name}>
          {work.featured
            ? <ViewTransition name={`case-${work.slug}`} share="case-morph" default="none"><span>{work.title}</span></ViewTransition>
            : work.title}
        </h1>
        <p className={s.tagline}>
          <span className={s.taglineMuted}>{work.page.tagline.muted[locale]}</span>{" "}
          <span className={s.taglineStrong}>{work.page.tagline.strong[locale]}</span>
        </p>
        <p className={s.description}>{work.description}</p>
        <Facts work={work} locale={locale} />
      </div>
    </header>

    <div className={s.hero}>
      <ViewTransition name={`work-${work.slug}`} share="work-morph" default="none">
        <Image src={work.cover.src} alt={work.cover.alt[locale]} width={work.cover.width} height={work.cover.height} priority
          sizes="(min-width: 64rem) 62vw, 100vw" className={s.heroImage}
          placeholder={work.cover.blur ? "blur" : "empty"} blurDataURL={work.cover.blur} />
      </ViewTransition>
    </div>

    <div className={s.flow}>
      {visuals && visuals.metrics.length > 0 && <Metrics visuals={visuals} locale={locale} />}
      <Flow work={work} locale={locale} />
      <NextProject next={next} locale={locale} />
    </div>
  </article>;
}

function Facts({ work, locale }: { work: ResolvedWork; locale: Locale }) {
  return <dl className={s.facts}>
    <div><dt>{ui.year[locale]}</dt><dd className={s.data}>
      <time dateTime={work.period.start}>{years(work.period, locale)}</time>
    </dd></div>
    <div><dt>{ui.role[locale]}</dt><dd>{work.role}</dd></div>
    <div><dt>{ui.client[locale]}</dt><dd>{work.client}</dd></div>
    <div><dt>{ui.workType[locale]}</dt><dd>{work.workType}</dd></div>
    <div><dt>{ui.stack[locale]}</dt><dd><ul className={s.stack}>{work.stack.map((item) => <li key={item}>{item}</li>)}</ul></dd></div>
    <div><dt>{ui.status[locale]}</dt><dd>{work.status}</dd></div>
    {work.links.length > 0 && <div><dt>{ui.links[locale]}</dt><dd><ul className={s.links}>
      {work.links.map((link) => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}
    </ul></dd></div>}
  </dl>;
}

function Metrics({ visuals, locale }: { visuals: NonNullable<ReturnType<typeof findCaseVisuals>>; locale: Locale }) {
  const [change, ...counts] = visuals.metrics;
  const asOf = visuals.metricsAsOf ? vui.asOf[locale].replace("{date}", formatDate(visuals.metricsAsOf, locale)) : null;
  return <section className={s.numbers} aria-labelledby="numbers-title">
    <h2 id="numbers-title" className="visually-hidden">{vui.metricsHeading[locale]}</h2>
    <dl className={s.numberList}>
      {[change, ...counts].map((metric, i) => <div key={i} className={s.metric}>
        <dt className={s.numberLabel}>{metric.label[locale]}{metric.kind === "count" && metric.asOf && asOf && <> <span className={s.numberNote}>{asOf}</span></>}</dt>
        <dd className={i === 0 ? s.changeValue : s.countValue}><MetricValue metric={metric} locale={locale} arrowClassName={s.arrow} /></dd>
      </div>)}
    </dl>
  </section>;
}

/** Sections and gallery items, interleaved: each section is followed by its share of the gallery. */
function Flow({ work, locale }: { work: ResolvedWork; locale: Locale }) {
  const items = work.page.gallery;
  const sections = work.sections;
  const out: ReactNode[] = [];
  const share = sections.length ? Math.ceil(items.length / sections.length) : items.length;
  let cursor = 0;
  const take = (n: number) => { const slice = items.slice(cursor, cursor + n); cursor += n; return slice; };
  if (sections.length === 0) out.push(...take(items.length).map((item, i) => <Item key={`g${i}`} item={item} work={work} locale={locale} />));
  sections.forEach((section, i) => {
    out.push(<div key={`s${i}`} className={s.reading}>
      <CaseSections sections={[section]} locale={locale} level={2} classes={{ section: s.section, heading: s.sectionHeading, list: s.list }} />
    </div>);
    // The last section takes whatever is left, so nothing is dropped.
    const slice = i === sections.length - 1 ? take(items.length - cursor) : take(share);
    slice.forEach((item, j) => out.push(<Item key={`g${i}-${j}`} item={item} work={work} locale={locale} />));
  });
  return <section className={s.gallery} aria-label={ui.gallery[locale]}>{out}</section>;
}

function Item({ item, work, locale }: { item: GalleryItem; work: ResolvedWork; locale: Locale }) {
  switch (item.kind) {
    case "wide": {
      const m = media(item.image);
      return <figure className={s.wide}><div className={s.frame}>
        <Image src={m.src} alt={m.alt[locale]} width={m.width} height={m.height} sizes="(min-width: 64rem) 60vw, 100vw"
          className={s.image} placeholder={m.blur ? "blur" : "empty"} blurDataURL={m.blur} />
      </div></figure>;
    }
    case "phones":
      return <div className={s.phones} data-count={item.images.length}>{item.images.map((image) => {
        const m = media(image);
        return <figure key={m.src} className={s.phone}><div className={s.frame}>
          <Image src={m.src} alt={m.alt[locale]} width={m.width} height={m.height} sizes="(min-width: 64rem) 22vw, 45vw"
            className={s.image} placeholder={m.blur ? "blur" : "empty"} blurDataURL={m.blur} />
        </div></figure>;
      })}</div>;
    case "video": {
      const poster = workMedia[item.src + "-poster.webp"];
      if (!poster) throw new Error("Video without a poster: " + item.src);
      return <figure className={s.wide}><div className={s.frame}>
        <LazyVideo src={item.src} poster={item.src + "-poster.webp"} width={poster.width} height={poster.height}
          label={ui.videoLabel[locale].replace("{alt}", item.alt[locale])} className={s.video} />
      </div></figure>;
    }
    case "visual": {
      const visual = findCaseVisuals(work.slug)?.visual;
      if (!visual) return null;
      return <section className={s.visual} aria-labelledby={`visual-${work.slug}`}>
        <h2 id={`visual-${work.slug}`} className="visually-hidden">{visualTitle(visual)[locale]}</h2>
        <CaseStory kind={STORY[visual.kind]} locale={locale} />
      </section>;
    }
    case "shot": {
      const image = caseImage(item.src);
      const annotations = findCaseVisuals(work.slug)?.annotations[item.src] ?? [];
      return <div className={image.variant === "mobile" ? s.shotPhone : s.shotWide}>
        <AnnotatedImage image={image} annotations={annotations} locale={locale}
          sizes={image.variant === "mobile" ? "(min-width: 64rem) 24vw, 70vw" : "(min-width: 64rem) 60vw, 100vw"} />
      </div>;
    }
  }
}

function NextProject({ next, locale }: { next: ResolvedWork; locale: Locale }) {
  return <nav className={s.next} aria-labelledby="next-title" style={{ "--next": next.page.accent.light, "--next-dark": next.page.accent.dark } as CSSProperties}>
    <h2 id="next-title" className={s.nextLabel}>{ui.nextProject[locale]}</h2>
    <Link href={next.href} className={s.nextLink}>
      <span className={s.nextName}>{next.title}</span>
      <span className={s.nextLine}>{next.page.line[locale]}</span>
      <span className={s.nextMedia}>
        <ViewTransition name={`work-${next.slug}`} share="work-morph" default="none">
          <Image src={next.cover.src} alt="" width={next.cover.width} height={next.cover.height}
            sizes="(min-width: 64rem) 60vw, 100vw" className={s.nextImage}
            placeholder={next.cover.blur ? "blur" : "empty"} blurDataURL={next.cover.blur} />
        </ViewTransition>
      </span>
    </Link>
  </nav>;
}
