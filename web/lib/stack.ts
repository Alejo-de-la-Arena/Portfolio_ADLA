import { cv } from "@/content/cv";
import { journey } from "@/content/home";
import { techs, type Level } from "@/content/stack";
import type { StackIcon } from "@/content/stack-icons";
import type { Locale } from "@/content/types";
import { allWork } from "./work";

const label = (name: (typeof techs)[number]["name"], locale: Locale) => (typeof name === "string" ? name : name[locale]);

export type StackProject = { slug: string; title: string; year: number; href: string; techs: string[] };
export type StackRow = { id: string; name: string; icon?: StackIcon; since: number | null; projects: { slug: string; title: string }[] };
export type ResolvedStack = {
  daily: StackRow[];
  groups: { label: string; rows: StackRow[] }[];
  learning: StackRow[];
  projects: StackProject[];
};

/** The page's data: each technology with the projects that use it and the year of the first one, and the projects
    in the other direction, newest first. */
export function resolveStack(locale: Locale): ResolvedStack {
  const works = allWork(locale);
  const learnedYear = (names: readonly string[]) =>
    journey.filter((chapter) => chapter.learned?.some((n) => names.includes(n))).map((chapter) => chapter.year);

  const used = new Map<string, Set<string>>();
  const rows = new Map<string, StackRow>();
  for (const tech of techs) {
    const found = works.filter((w) => tech.evidence?.includes(w.slug) || w.stack.some((name) => tech.match?.includes(name)));
    used.set(tech.id, new Set(found.map((w) => w.slug)));
    const years = [...found.map((w) => Number(w.period.start.slice(0, 4))), ...learnedYear(tech.learned ?? [])];
    rows.set(tech.id, {
      id: tech.id, name: label(tech.name, locale), icon: tech.icon, since: years.length ? Math.min(...years) : null,
      // Newest project first: the most recent work is the best evidence.
      projects: [...found].sort((a, b) => b.period.start.localeCompare(a.period.start)).map((w) => ({ slug: w.slug, title: w.title })),
    });
  }

  const pick = (level: Level) => techs.filter((t) => t.level === level).map((t) => rows.get(t.id)!);
  const groups = [...cv.skills.groups.map((g, i) => ({ index: i, label: g.label[locale] })), { index: -1, label: "CMS" }]
    .map((g) => ({ label: g.label, rows: techs.filter((t) => t.group === g.index && t.level === "also").map((t) => rows.get(t.id)!) }))
    .filter((g) => g.rows.length > 0);

  const projects = [...works]
    .sort((a, b) => b.period.start.localeCompare(a.period.start))
    .map((w) => ({ slug: w.slug, title: w.title, year: Number(w.period.start.slice(0, 4)), href: w.href, techs: techs.filter((t) => used.get(t.id)?.has(w.slug)).map((t) => t.id) }));

  return { daily: pick("daily"), groups, learning: pick("learning"), projects };
}
