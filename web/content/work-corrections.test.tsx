import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import Work from "@/app/[locale]/work/page";
import ProjectPage from "@/app/[locale]/work/[slug]/page";
import { locales } from "@/content/types";
import { projectEntries } from "@/content/projects";
import { findCaseStudy } from "@/content/case-studies";
import { workPages } from "@/content/work";

const project = async (locale: (typeof locales)[number], slug: string) =>
  renderToStaticMarkup(await ProjectPage({ params: Promise.resolve({ locale, slug }), searchParams: Promise.resolve({}) }));

it.each(locales)("/work en %s muestra los quince proyectos y cada uno abre su página", async locale => {
  const html = renderToStaticMarkup(await Work({ params: Promise.resolve({ locale }), searchParams: Promise.resolve({}) }));
  expect(workPages).toHaveLength(15);
  for (const page of workPages) expect(html).toContain(`href="/${locale}/work/${page.slug}"`);
  expect(html.match(/data-group="zetenta"/g)).toHaveLength(7);
});

it.each(locales)("los proyectos de Zetenta en %s toman el año del empleo y no tienen fechas propias", async locale => {
  for (const entry of projectEntries.filter(entry => entry.employer === "Zetenta")) {
    expect(entry.period).toBeUndefined();
    const html = await project(locale, entry.slug);
    expect(html).toContain('<time dateTime="2025-04">2025</time>');
    expect(html).toContain(entry.role[locale]);
    expect(html).toContain(locale === "es" ? "En Zetenta, agencia" : "At Zetenta, an agency");
  }
});

it.each(locales)("Laura Kyriazis en %s conserva período, stack y enlace", async locale => {
  const laura = projectEntries.find(entry => entry.slug === "kyriazis");
  expect(laura?.period).toEqual({ start: "2024-04", end: "2026-08" });
  expect(laura?.stack).toEqual(["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "next-intl", "Resend"]);
  const html = await project(locale, "kyriazis");
  expect(html).toContain('<time dateTime="2024-04">2024–2026</time>');
  expect(html).toContain('<a href="https://kyriazislawyer.com">');
});

it.each(locales)("Solution en %s conserva su período y aclara el enlace archivado", async locale => {
  expect(findCaseStudy("solution")?.period).toEqual({ start: "2026-02", end: "2026-09" });
  const html = await project(locale, "solution");
  const label = locale === "es" ? "Ver versión archivada (checkout desactivado)" : "View archived version (checkout disabled)";
  expect(html).toContain('<a href="https://solution-topaz.vercel.app">' + label + "</a>");
});

it.each(locales)("un sitio fuera de línea en %s no se ofrece como enlace", async locale => {
  const html = await project(locale, "madero-walk");
  expect(html).not.toContain("maderowalk.com");
});
