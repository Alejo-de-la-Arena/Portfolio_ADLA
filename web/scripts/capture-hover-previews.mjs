// Review-only raw captures for the live projects that did not yet have a safe scroll clip.
// node --experimental-strip-types scripts/capture-hover-previews.mjs <raw output directory> [slug...]
// Inspect the frames before adding any clip to content/work.ts.
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { projectEntries } from "../content/projects.ts";

const out = process.argv[2];
if (!out) throw new Error("Pass a raw output directory outside public/");
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const report = [];
const slugs = process.argv.slice(3);
try {
  for (const slug of slugs.length ? slugs : ["manantial", "exagon-impact", "fefe-bakes"]) {
    const entry = projectEntries.find((project) => project.slug === slug);
    if (!entry?.url) throw new Error("Project URL missing: " + slug);
    const dir = join(out, slug);
    await mkdir(dir, { recursive: true });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1,
      recordVideo: { dir, size: { width: 1280, height: 800 } } });
    try {
      const page = await context.newPage();
      // Exagon's portfolio fits in one screen; its homepage is also part of the documented contribution.
      const url = slug === "exagon-impact" ? new URL("/", entry.url).href : entry.url;
      const response = await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
      if (!response?.ok()) throw new Error("HTTP " + response?.status());
      await page.waitForTimeout(3000);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      // Keep these two away from the footer and stop before the store's narrow product slider.
      const limit = slug === "manantial" ? 550 : slug === "fefe-bakes" ? 450 : 1400;
      const distance = Math.max(0, Math.min(height - 800, limit));
      if (distance < 200) throw new Error("No useful scrolling range");
      await page.evaluate((y) => scrollTo(0, y), distance);
      await page.waitForTimeout(600);
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(600);
      await page.screenshot({ path: join(dir, "start.png") });
      await page.mouse.move(640, 400);
      for (let step = 0; step < 100; step++) {
        await page.mouse.wheel(0, distance / 100);
        await page.waitForTimeout(70);
      }
      await page.waitForTimeout(600);
      await page.screenshot({ path: join(dir, "end.png") });
      const end = await page.evaluate(() => scrollY);
      if (end < 100) throw new Error("Wheel did not scroll the site");
      const video = page.video();
      await context.close();
      report.push({ slug, url, height, end, video: await video.path() });
      console.log(slug + ": raw clip ready for review");
    } catch (error) {
      await context.close();
      report.push({ slug, error: String(error) });
      console.log(slug + ": " + String(error));
    }
  }
} finally { await browser.close(); }
await writeFile(join(out, "report.json"), JSON.stringify(report, null, 2) + "\n");
