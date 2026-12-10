import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { caseStudies } from "./case-studies";
import { projectEntries } from "./projects";
import { validateTranslations } from "./validate";
import { workPages } from "./work";
import { workMedia } from "./work-media.generated";
import { contrast } from "@/lib/contrast";
import { media } from "@/lib/work";

const SHEET = { light: "#F1F2F2", dark: "#161616" };
const publicFile = (src: string) => join(process.cwd(), "public", src);

it("cada proyecto tiene exactamente una página, con textos en ES y EN", () => {
  const slugs = [...caseStudies.map((s) => s.slug), ...projectEntries.map((e) => e.slug)].sort();
  expect(workPages.map((p) => p.slug).sort()).toEqual(slugs);
  expect(validateTranslations(workPages)).toEqual([]);
});

it("el nombre de cada proyecto llega a AA sobre el panel en los dos modos", () => {
  for (const page of workPages) {
    expect(contrast(page.accent.light, SHEET.light), page.slug).toBeGreaterThanOrEqual(4.5);
    expect(contrast(page.accent.dark, SHEET.dark), page.slug).toBeGreaterThanOrEqual(4.5);
  }
});

it("cada imagen y cada clip existen, con medidas", () => {
  for (const page of workPages) {
    const images = [page.cover, ...page.gallery.flatMap((item) => item.kind === "wide" ? [item.image] : item.kind === "phones" ? item.images : [])];
    for (const image of images) {
      expect(existsSync(publicFile(image.src)), image.src).toBe(true);
      expect(media(image).width, image.src).toBeGreaterThan(0);
    }
    for (const item of page.gallery) if (item.kind === "video") {
      for (const ext of [".webm", ".mp4", "-poster.webp"]) expect(existsSync(publicFile(item.src + ext)), item.src + ext).toBe(true);
    }
    if (page.hoverPreview) {
      for (const ext of [".webm", ".mp4", "-poster.webp"]) expect(existsSync(publicFile(page.hoverPreview.src + ext)), page.hoverPreview.src + ext).toBe(true);
    }
  }
  for (const src of Object.keys(workMedia)) expect(existsSync(publicFile(src)), src).toBe(true);
});
