import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { caseStudies } from "@/content/case-studies";
import { cv, cvLines, cvLinks, cvPeriod, cvSiteUrl, formatCvPeriod, freelanceSince, type CvEntry, type CvSource } from "@/content/cv";
import { employments, projectEntries } from "@/content/projects";
import { locales, type Locale } from "@/content/types";
import { validateLinks, validateTranslations } from "@/content/validate";

const fixture = (locale: Locale) => readFileSync(new URL("./fixtures/cv-" + locale + ".txt", import.meta.url), "utf8");
const lines = (text: string) => text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
const entries: readonly CvEntry[] = [...cv.freelance.entries, ...cv.employment.entries];
const forbidden = ["portfolio-adla.vercel.app", "solutionperfumes.com"];
const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const mentions = (haystack: string, needle: string) => new RegExp("(^|[^\\p{L}\\p{N}])" + escape(needle) + "($|[^\\p{L}\\p{N}])", "iu").test(haystack);

/** Everything the site publishes about a CV entry's source, as one searchable string. */
function sourceText(source: CvSource): string {
  if (source.kind === "case-study") return JSON.stringify(caseStudies.find((study) => study.slug === source.slug));
  if (source.kind === "project") return JSON.stringify(projectEntries.find((entry) => entry.slug === source.slug));
  return JSON.stringify(projectEntries.filter((entry) => entry.employer === source.employer));
}

describe("CV", () => {
  it.each(locales)("reproduce literalmente el texto aprobado (%s)", (locale) => {
    expect(cvLines(locale)).toEqual(lines(fixture(locale)));
  });

  it("tiene ES y EN completos", () => {
    expect(validateTranslations(cv)).toEqual([]);
  });

  it.each(locales)("enlaza solo URLs https válidas y un email válido (%s)", (locale) => {
    const [mail, ...web] = cvLinks(locale);
    expect(mail).toBe("mailto:" + cv.email);
    expect(cv.email).toMatch(/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i);
    expect(validateLinks(web.map((href) => ({ href })))).toEqual([]);
    expect(web.every((href) => href.startsWith("https://"))).toBe(true);
  });

  it.each(locales)("enlaza cada case study a su página en el idioma del CV (%s)", (locale) => {
    const pages = cvLinks(locale).filter((href) => href.includes("/work/"));
    expect(pages).toEqual(["solution", "format", "don-teofilo-amoblamientos"].map((slug) => cvSiteUrl + "/" + locale + "/work/" + slug));
    for (const href of pages) expect(caseStudies.some((study) => href.endsWith("/work/" + study.slug))).toBe(true);
  });

  it("no publica un número de teléfono", () => {
    expect([JSON.stringify(cv), ...locales.flatMap(cvLines)].join("\n")).not.toMatch(/\+\d{2}[\d\s-]{6,}/);
  });

  it.each(forbidden)("no menciona %s", (domain) => {
    const published = [JSON.stringify(cv), ...locales.flatMap(cvLines), ...locales.map(fixture)].join("\n");
    expect(published.toLowerCase()).not.toContain(domain);
  });

  it("toma cada período del contenido del sitio y lo muestra igual", () => {
    expect(cvPeriod({ kind: "case-study", slug: "solution" })).toEqual({ start: "2026-02", end: "2026-09" });
    expect(cvPeriod({ kind: "case-study", slug: "format" })).toEqual({ start: "2026-08", end: null });
    expect(cvPeriod({ kind: "case-study", slug: "don-teofilo-amoblamientos" })).toEqual({ start: "2026-07", end: "2026-10" });
    expect(cvPeriod({ kind: "project", slug: "espacio-boa" })).toEqual({ start: "2025-09", end: "2025-11" });
    expect(cvPeriod({ kind: "employment", employer: "Zetenta" })).toEqual(employments[0].period);
    expect(freelanceSince()).toBe("2024-04");
    expect(() => cvPeriod({ kind: "project", slug: "missing" })).toThrow();
  });

  it("formatea rangos de otro año y en curso", () => {
    expect(formatCvPeriod({ start: "2026-03", end: "2026-03" }, "es")).toBe("mar. 2026");
    expect(formatCvPeriod({ start: "2024-11", end: "2025-04" }, "es")).toBe("nov. 2024 – abr. 2025");
    expect(formatCvPeriod({ start: "2024-11", end: "2025-04" }, "en")).toBe("Nov 2024 – Apr 2025");
    expect(formatCvPeriod({ start: "2026-08", end: null }, "en")).toBe("Aug 2026 – present");
  });

  it("separa freelance de relación de dependencia como el sitio", () => {
    // Case studies are all freelance work; projects done at an employer go under employment.
    expect(cv.freelance.entries.map(({ source }) => source.kind)).toEqual(["case-study", "case-study", "case-study"]);
    for (const entry of cv.employment.entries) {
      expect(entry.source.kind).toBe("employment");
      for (const project of entry.projects ?? []) expect(projectEntries.find((item) => item.slug === project.slug)?.employer).toBe(entry.company);
    }
    for (const slug of cv.freelance.otherClients.slugs) expect(projectEntries.find((entry) => entry.slug === slug)?.employer).toBeUndefined();
  });

  it.each(locales)("las cifras de Solution coinciden con el case study (%s)", (locale) => {
    const study = caseStudies.find((item) => item.slug === "solution")!;
    const intro = cv.freelance.entries[0].intro[locale];
    // The figures live in the case's result (highlights and sections), not in its title or summary.
    const site = sourceText({ kind: "case-study", slug: study.slug });
    const figures = locale === "es" ? ["~80", "~300", "1.086", "1.006"] : ["~80", "~300", "1,086", "1,006"];
    for (const figure of figures) {
      expect(intro).toContain(figure);
      expect(site).toContain(figure);
    }
    // The summary rounds 1,086 down, never up.
    expect(cv.summary.body[locale]).toContain(locale === "es" ? "más de 1.000 pedidos" : "1,000+ orders");
  });

  it.each(entries.map((entry) => [entry.company, entry] as const))("cada número de %s está en el sitio", (_, entry) => {
    const site = sourceText(entry.source);
    const texts = locales.flatMap((locale) => [
      ...(entry.source.kind === "employment" ? [] : [entry.intro[locale]]),
      ...entry.bullets.map((bullet) => bullet[locale]),
      ...(entry.projects ?? []).map((project) => project.text[locale]),
    ]);
    for (const figure of texts.flatMap((text) => text.match(/~?\d{2,}(?:[.,]\d{3})*/g) ?? [])) expect(site, figure).toContain(figure);
  });

  it.each(entries.map((entry) => [entry.company, entry] as const))("el stack de %s está respaldado por el sitio", (_, entry) => {
    const site = sourceText(entry.source);
    // "Node.js/Express" and "Supabase (Postgres)" name two technologies each.
    const names = entry.stack.flatMap((item) => item.replace(/[()]/g, "/").split("/")).map((name) => name.trim()).filter(Boolean);
    expect(names.filter((name) => !mentions(site, name))).toEqual([]);
  });

  it("el titular usa tecnologías que el sitio muestra", () => {
    const stacks = JSON.stringify([...caseStudies.map((study) => study.stack), ...projectEntries.map((entry) => entry.stack)]);
    for (const name of cv.title.stack) expect(mentions(stacks, name), name).toBe(true);
  });
});
