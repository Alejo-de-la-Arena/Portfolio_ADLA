import { dictionary as d } from "@/content/dictionary";
import { projectUi } from "@/content/home";
import { caseStudies } from "@/content/case-studies";
import { caseVisuals } from "@/content/case-visuals";
import { cv, formatCvPeriod } from "@/content/cv";
import { projectEntries } from "@/content/projects";
import { profile } from "@/content/profile";
import { findWorkPage } from "@/content/work";
import { resolveWork } from "@/lib/work";
import type { CaseStudy, Locale } from "@/content/types";
import { formatCount } from "@/lib/format-count";
import { requireLocale } from "@/lib/routing";
import { metadataBase, pageMetadata } from "@/lib/metadata";
import { Hero } from "@/components/home/hero";
import { Intro } from "@/components/home/intro";
import { Declaration } from "@/components/home/declaration";
import { Journey } from "@/components/home/journey";
import { ProjectsRail, type RailPanel, type RailWork } from "@/components/home/projects-rail";
import { Principles } from "@/components/home/principles";
import { Stack } from "@/components/home/stack";
import { Contact } from "@/components/home/contact";
import { Surface } from "@/components/home/surface";

export async function generateMetadata({ params }: PageProps<"/[locale]">) {
  const locale = requireLocale((await params).locale);
  return pageMetadata(locale, "", profile.name + d.titleSeparator[locale] + d.homeTitle[locale], profile.headline[locale]);
}

const KIND: Record<string, RailPanel["kind"]> = { system: "order", elevation: "cabinet", seasons: "seasons" };
/** Which highlight of the case study states its key result, when it has no figure. */
const RESULT_HIGHLIGHT: Record<string, number> = { "don-teofilo-amoblamientos": 1, format: 0 };

/** The hero of the project's own site, as the slide's main visual (the same capture as its card on /work). */
function coverOf(slug: string, locale: Locale): RailPanel["cover"] {
  const page = findWorkPage(slug);
  if (!page) throw new Error("Featured case study without a work page: " + slug);
  const { cover } = resolveWork(page, locale);
  return { src: cover.src, width: cover.width, height: cover.height, alt: cover.alt[locale], blur: cover.blur };
}

function keyResult(study: CaseStudy, locale: Locale): RailPanel["result"] {
  const change = caseVisuals.find((v) => v.slug === study.slug)?.metrics.find((m) => m.kind === "change");
  if (change?.kind === "change") {
    const tilde = change.approximate ? "~" : "";
    return { value: `${tilde}${formatCount(change.from, locale)} → ${tilde}${formatCount(change.to, locale)}`, text: change.label[locale] };
  }
  return { text: study.highlights[RESULT_HIGHLIGHT[study.slug] ?? 0][locale] };
}

/** The home tells who, then what: hero, a sentence on how I work, the path, the projects, the principles, the
    stack and the way to get in touch. */
export default async function Home({ params }: PageProps<"/[locale]">) {
  const locale = requireLocale((await params).locale);
  const panels: RailPanel[] = caseStudies.filter((study) => study.featured).sort((a, b) => a.order - b.order).flatMap((study) => {
    const visual = caseVisuals.find((v) => v.slug === study.slug)?.visual;
    if (!visual) return [];
    // «Client: what was built» becomes a title and a subtitle.
    const [title, ...rest] = study.title[locale].split(": ");
    return [{
      slug: study.slug, kind: KIND[visual.kind], title, cover: coverOf(study.slug, locale), subtitle: rest.join(": ") || undefined, summary: study.summary[locale],
      result: keyResult(study, locale), href: `/${locale}/work/${study.slug}`,
      meta: formatCvPeriod({ start: study.period.start, end: study.period.end }, locale),
    }];
  });
  // Every other project, with the same image as its card on /work: a card opens the project's page.
  const works: RailWork[] = projectEntries.flatMap((entry) => {
    const page = findWorkPage(entry.slug);
    if (!page) return [];
    const work = resolveWork(page, locale);
    const role = entry.role[locale];
    return [{
      slug: entry.slug, name: entry.name[locale], href: work.href,
      meta: entry.client !== entry.name[locale] ? `${entry.client}. ${role}` : role,
      image: { src: work.cover.src, width: work.cover.width, height: work.cover.height, alt: work.cover.alt[locale], blur: work.cover.blur },
    }];
  });

  // Structured data for search engines: who the page is about, from the same profile the page shows.
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: profile.name, jobTitle: cv.title.role[locale],
    url: new URL(`/${locale}`, metadataBase).href, sameAs: profile.contact.links.map((link) => link.href),
    address: { "@type": "PostalAddress", addressLocality: profile.sheet.place, addressCountry: "AR" },
    knowsLanguage: ["es", "en"],
  };

  // The rhythm of surfaces: paper, band, paper, sheet, paper, band, paper. Each knows the one above it.
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
    <Intro />
    <Hero locale={locale} />
    <Surface tone="band" from="paper"><Declaration locale={locale} /></Surface>
    <Surface tone="paper" from="band"><Journey locale={locale} /></Surface>
    <Surface tone="sheet" from="paper">
      <ProjectsRail panels={panels} works={works} locale={locale} strings={{
        title: d.work[locale], readCase: d.readCase[locale], watch: projectUi.watch[locale], otherWork: d.otherWork[locale],
        allWork: d.allWork[locale], allWorkHref: `/${locale}/work`,
        dialog: { running: projectUi.running[locale], close: projectUi.close[locale], play: projectUi.play[locale], pause: projectUi.pause[locale],
          replay: projectUi.replay[locale], stage: projectUi.stage[locale], of: projectUi.of[locale], progress: projectUi.progress[locale] },
      }} />
    </Surface>
    <Surface tone="paper" from="sheet"><Principles locale={locale} /></Surface>
    <Surface tone="band" from="paper"><Stack locale={locale} /></Surface>
    <Surface tone="paper" from="band"><Contact locale={locale} /></Surface>
  </>;
}
