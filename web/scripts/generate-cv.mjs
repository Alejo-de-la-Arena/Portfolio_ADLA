// Prints /[locale]/cv to public/cv/alejo-de-la-arena-cv-{locale}.pdf with the locally installed Chrome.
// Run against a production server of the current commit: pnpm build && pnpm start, then pnpm cv:pdf.
// content/cv-pdf.test.ts fails (locally and in CI) when content/cv.ts changes and the PDFs are not regenerated.
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { locales } from "../content/types.ts";
import { cvPaths, cvPdfPath } from "../lib/routes.ts";

const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const out = (path) => fileURLToPath(new URL("../public" + path, import.meta.url));

await mkdir(out("/cv/"), { recursive: true });
// channel "chrome" uses the installed Google Chrome: no browser download in node_modules.
const browser = await chromium.launch({ channel: process.env.CV_BROWSER_CHANNEL ?? "chrome" });
try {
  const page = await browser.newPage();
  await page.emulateMedia({ media: "print", colorScheme: "light" });
  for (const [index, locale] of locales.entries()) {
    const response = await page.goto(base + cvPaths[index], { waitUntil: "networkidle" });
    if (response?.status() !== 200) throw new Error(cvPaths[index] + " answered " + response?.status());
    await page.evaluate(() => document.fonts.ready);
    const target = out(cvPdfPath(locale));
    // preferCSSPageSize: A4 and margins come from @page in cv.module.css. tagged: structure for screen readers and parsers.
    await page.pdf({ path: target, preferCSSPageSize: true, printBackground: true, tagged: true, outline: false });
    console.log("Wrote " + cvPdfPath(locale));
  }
} finally {
  await browser.close();
}
