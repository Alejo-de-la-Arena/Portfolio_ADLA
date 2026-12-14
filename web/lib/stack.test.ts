import { describe, expect, it } from "vitest";
import { cv } from "@/content/cv";
import { stackIcons } from "@/content/stack-icons";
import { techs } from "@/content/stack";
import { allWork } from "./work";
import { resolveStack } from "./stack";

const names = (locale: "es" | "en") => techs.map((t) => (typeof t.name === "string" ? t.name : t.name[locale]));
/** The CV's skill items as plain names: «Go (aprendiendo)» is Go; «Supabase/PostgreSQL (RLS)» keeps its slash. */
const cvItems = (locale: "es" | "en") => cv.skills.groups.flatMap((g) => g.items[locale].split(/[,;]\s*/).map((raw) => {
  const m = raw.match(/^(.*?)\s*\((.+)\)$/);
  return m && /aprendiendo|learning/.test(m[2]) ? m[1] : m ? raw.replace(/\s*\((RLS|App Router)\)$/, "") : raw;
}));

describe("stack", () => {
  it("has an entry for every CV skill, and nothing else apart from the CMS group", () => {
    for (const locale of ["es", "en"] as const) {
      const fromTechs = names(locale).filter((_, i) => techs[i].group !== -1);
      const normal = (list: string[]) => list.map((n) => n.toLowerCase().replace("apis rest", "rest apis")).sort();
      // The CV has «webhooks» in lower case and «REST APIs»/«APIs REST» in its own order.
      expect(normal(fromTechs)).toEqual(normal(cvItems(locale)));
    }
  });

  it("states the levels asked for: five every day, Go learning", () => {
    expect(techs.filter((t) => t.level === "daily").map((t) => t.id).sort()).toEqual(["nextjs", "node", "react", "supabase", "typescript"]);
    expect(techs.filter((t) => t.level === "learning").map((t) => t.id)).toEqual(["go"]);
  });

  it("every name it matches, and every project it cites, exists", () => {
    const works = allWork("es");
    const all = new Set(works.flatMap((w) => w.stack));
    const slugs = new Set(works.map((w) => w.slug));
    for (const t of techs) {
      for (const m of t.match ?? []) expect(all.has(m), `${t.id}: ${m}`).toBe(true);
      for (const e of t.evidence ?? []) expect(slugs.has(e), `${t.id}: ${e}`).toBe(true);
      if (t.icon) expect(stackIcons[t.icon], t.id).toBeTruthy();
    }
  });

  it("leaves the CMS group without marks", () => {
    expect(techs.filter((t) => t.group === -1).every((t) => !t.icon)).toBe(true);
  });

  it("dates a technology from its oldest project or course, and the projects list is the same both ways", () => {
    const { daily, projects } = resolveStack("es");
    expect(daily.find((r) => r.id === "react")?.since).toBe(2023);
    for (const p of projects) for (const id of p.techs) {
      const row = [...daily, ...resolveStack("es").groups.flatMap((g) => g.rows)].find((r) => r.id === id)!;
      expect(row.projects.map((x) => x.slug)).toContain(p.slug);
    }
  });
});
