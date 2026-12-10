import { caseStudies } from "@/content/case-studies";
import { caseVisuals } from "@/content/case-visuals";
import { dictionary as d, workUi as ui } from "@/content/dictionary";
import { otherWorkShots } from "@/content/media";
import { employments, projectEntries } from "@/content/projects";
import type { CaseStudy, ContentBlock, ISODate, Locale, ProjectEntry, Text, WorkImage } from "@/content/types";
import { workMedia } from "@/content/work-media.generated";
import { workPages, type GalleryImage, type WorkPage } from "@/content/work";

/* Joins content/work.ts with the case studies and projects.ts: one shape for a card on /work and for a project
   page, whatever the source. Dates, roles, stack and links are read from their source, never copied. */

export type Media = { src: string; width: number; height: number; alt: Text; blur?: string };

const workImages = new Map<string, WorkImage>([
  ...caseStudies.flatMap((s) => [s.cover, ...s.gallery]),
  ...Object.values(otherWorkShots),
].map((image) => [image.src, image]));

/** Width, height and placeholder of any image the project pages use. Throws if a file is unknown. */
export function media(image: GalleryImage): Media {
  const generated = workMedia[image.src];
  if (generated) return { src: image.src, alt: image.alt, ...generated };
  const known = workImages.get(image.src);
  if (known) return { src: image.src, alt: image.alt, width: known.width, height: known.height };
  throw new Error("Image without dimensions: " + image.src);
}
export function caseImage(src: string): WorkImage {
  const image = workImages.get(src);
  if (!image) throw new Error("Case image missing: " + src);
  return image;
}

type Source = { kind: "case"; study: CaseStudy } | { kind: "entry"; entry: ProjectEntry };
function source(slug: string): Source {
  const study = caseStudies.find((s) => s.slug === slug);
  if (study) return { kind: "case", study };
  const entry = projectEntries.find((e) => e.slug === slug);
  if (entry) return { kind: "entry", entry };
  throw new Error("Work page without a source: " + slug);
}

export type ResolvedWork = {
  page: WorkPage;
  slug: string;
  index: number;
  total: number;
  title: string;
  description: string;
  period: { start: ISODate; end: ISODate | null };
  /** True when the period is the employer's (Zetenta projects carry no dates of their own). */
  periodFromEmployer: boolean;
  role: string;
  client: string;
  workType: string;
  stack: readonly string[];
  status: string;
  links: { label: string; href: string }[];
  sections: readonly { heading: Text; blocks: readonly ContentBlock[] }[];
  featured: boolean;
  cover: Media;
  href: string;
};

/** The client's name as the title; a project named after something else («Bajó de precio») keeps the client. */
function entryTitle(entry: ProjectEntry, locale: Locale) {
  return entry.name[locale].includes(entry.client) ? entry.name[locale] : entry.client;
}

export function resolveWork(page: WorkPage, locale: Locale): ResolvedWork {
  const index = workPages.indexOf(page);
  const from = source(page.slug);
  const base = { page, slug: page.slug, index, total: workPages.length, cover: media(page.cover), href: `/${locale}/work/${page.slug}` };
  const groupLabel = page.group === "zetenta" ? ui.atZetenta[locale] : ui.freelance[locale];
  if (from.kind === "case") {
    const { study } = from;
    const client = study.title[locale].split(": ")[0];
    return {
      ...base, title: client, description: study.summary[locale], period: study.period, periodFromEmployer: false,
      role: study.roleLine[locale].split(" · ")[0], client, workType: `${page.type[locale]}. ${groupLabel}`,
      stack: study.stack, status: d[study.status][locale], links: study.links.map((l) => ({ label: l.label[locale], href: l.href })),
      sections: study.sections, featured: study.featured,
    };
  }
  const { entry } = from;
  const job = entry.employer ? employments.find((e) => e.employer === entry.employer) : undefined;
  const period = entry.period ?? job?.period;
  if (!period) throw new Error("Project without a period: " + entry.slug);
  const status = page.statusLabel?.[locale] ?? (page.status === "offline" ? statusOffline[locale] : d.live[locale]);
  return {
    ...base, title: entryTitle(entry, locale), description: page.line[locale],
    period: { start: period.start, end: period.end ?? null }, periodFromEmployer: !entry.period,
    role: entry.role[locale], client: entry.client, workType: `${page.type[locale]}. ${groupLabel}`,
    stack: entry.stack, status,
    // A site that no longer answers is not offered as a link.
    links: entry.url && page.status !== "offline" ? [{ label: page.siteLabel?.[locale] ?? d.visitSite[locale], href: entry.url }] : [],
    sections: page.sections ?? [], featured: false,
  };
}

const statusOffline: Text = { es: "Fuera de línea", en: "Offline" };

export const allWork = (locale: Locale) => workPages.map((page) => resolveWork(page, locale));

/** Accent of a case study's visual, if it has one (the interactive visual sits in its gallery). */
export const hasVisual = (slug: string) => Boolean(caseVisuals.find((v) => v.slug === slug)?.visual);

/** Year or range of years of a period, for the facts table. */
export function years(period: { start: ISODate; end: ISODate | null }, locale: Locale): string {
  const start = period.start.slice(0, 4);
  const end = period.end?.slice(0, 4);
  if (!period.end) return `${start}${d.periodSeparator[locale]}${d.present[locale]}`;
  return end === start ? start : `${start}–${end}`;
}
