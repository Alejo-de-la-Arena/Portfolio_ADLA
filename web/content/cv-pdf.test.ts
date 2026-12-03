import { readFile } from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { describe, expect, it } from "vitest";
import { cvLines, cvLinks } from "@/content/cv";
import { locales, type Locale } from "@/content/types";
import { cvPdfPath } from "@/lib/routes";

// The published PDFs must say exactly what content/cv.ts says. If this fails after editing cv.ts (or the
// content it reads), regenerate them: pnpm build && pnpm start, then pnpm cv:pdf (scripts/generate-cv.mjs).
const normalize = (text: string) => text.replace(/\s+/g, " ").trim();

async function readPdf(locale: Locale) {
  const data = new Uint8Array(await readFile(new URL("../public" + cvPdfPath(locale), import.meta.url)));
  const pdf = await getDocument({ data, useSystemFonts: false }).promise;
  const page = await pdf.getPage(1);
  const content = await page.getTextContent();
  // Text in content-stream order, which is what a copy-paste or an ATS reads; a line break counts as a space.
  const text = content.items.map((item) => "str" in item ? item.str + (item.hasEOL ? " " : "") : "").join("");
  const links = (await page.getAnnotations()).filter((annotation) => annotation.subtype === "Link").map((annotation) => annotation.url as string);
  const [, , width, height] = page.view;
  const meta = await pdf.getMetadata();
  return { pages: pdf.numPages, text, links, width, height, info: meta.info as { Title?: string } };
}

describe.each(locales)("PDF del CV (%s)", (locale) => {
  it("es una sola página A4", async () => {
    const pdf = await readPdf(locale);
    expect(pdf.pages).toBe(1);
    // A4 in points: 595.28 × 841.89.
    expect(Math.round(pdf.width)).toBe(595);
    expect(Math.round(pdf.height)).toBe(842);
  });

  it("tiene el texto de content/cv.ts, en orden de lectura (si falla: pnpm cv:pdf)", async () => {
    expect(normalize((await readPdf(locale)).text)).toBe(normalize(cvLines(locale).join(" ")));
  });

  it("tiene links clicables a email, sitio, perfiles y case studies", async () => {
    expect((await readPdf(locale)).links).toEqual(cvLinks(locale));
  });

  it("lleva el título del documento", async () => {
    expect((await readPdf(locale)).info.Title).toBe("Alejo de la Arena | CV");
  });
});
