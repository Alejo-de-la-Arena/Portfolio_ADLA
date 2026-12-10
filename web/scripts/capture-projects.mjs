// Captures every project's live site with the installed Chrome (playwright-core, channel "chrome"):
// hero at 1440 and 390, a viewport at several depths of the page, and a short scroll recording.
// Raw output goes to a folder outside the repo (argument 1); scripts/optimize-projects.mjs picks the
// approved frames and writes public/work/<slug>/. Extra pages are captured with name=url. Usage:
//   node --experimental-strip-types scripts/capture-projects.mjs <outDir> [slug | name=url ...]
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { caseStudies } from "../content/case-studies.ts";
import { projectEntries } from "../content/projects.ts";

const out = process.argv[2];
if (!out) throw new Error("Usage: capture-projects.mjs <outDir> [slug...]");
const args = process.argv.slice(3);
const only = new Set(args.filter((a) => !a.includes("=")));
const extra = args.filter((a) => a.includes("=")).map((a) => ({ slug: a.slice(0, a.indexOf("=")), url: a.slice(a.indexOf("=") + 1) }));

const targets = [
  ...[
    ...caseStudies.map((s) => ({ slug: s.slug, url: s.links[0]?.href })),
    ...projectEntries.map((e) => ({ slug: e.slug, url: e.url })),
  ].filter((t) => t.url && (args.length === 0 || only.has(t.slug))),
  ...extra,
];
// Some sites render their content after the load event (Yacoub's listing): wait for the network to settle.
const goto = (page, url) => page.goto(url, { waitUntil: "networkidle", timeout: 60_000 }).catch(() => page.goto(url, { waitUntil: "load", timeout: 60_000 }));

const DEPTHS = [0.18, 0.34, 0.5, 0.66, 0.82];

async function settle(page) {
  // Walk the page once so lazy images and scroll-triggered sections load, then return to the top.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
}

async function hideOverlays(page) {
  // Cookie banners and chat bubbles cover the work; hide the usual suspects without clicking anything.
  // Only descendants of body: some sites put «cookie» in body's own class.
  await page.addStyleTag({ content: `
    body [id*="cookie" i], body [class*="cookie" i], body [id*="consent" i], body [class*="consent" i],
    body [class*="whatsapp" i][class*="float" i], #hubspot-messages-iframe-container, .grecaptcha-badge { display: none !important; }
  ` }).catch(() => {});
}

const browser = await chromium.launch({ channel: process.env.CAPTURE_BROWSER_CHANNEL ?? "chrome" });
const report = [];
for (const { slug, url } of targets) {
  const dir = join(out, slug);
  await mkdir(dir, { recursive: true });
  const entry = { slug, url, status: null, title: null, height: null, error: null };
  try {
    // Desktop: hero, depths and a scroll recording at 1280×800 (recorded separately, smaller).
    const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: "es-AR" });
    const page = await desktop.newPage();
    const response = await goto(page, url);
    entry.status = response?.status() ?? null;
    await page.waitForTimeout(6000);
    await hideOverlays(page);
    await settle(page);
    entry.title = await page.title();
    entry.height = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.screenshot({ path: join(dir, "hero-desktop.png") });
    for (const depth of DEPTHS) {
      await page.evaluate((d) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * d), depth);
      await page.waitForTimeout(900);
      await page.screenshot({ path: join(dir, `section-${Math.round(depth * 100)}.png`) });
    }
    await desktop.close();

    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "es-AR" });
    const m = await mobile.newPage();
    await goto(m, url);
    await m.waitForTimeout(6000);
    await hideOverlays(m);
    await settle(m);
    await m.screenshot({ path: join(dir, "hero-mobile.png") });
    await m.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.4));
    await m.waitForTimeout(900);
    await m.screenshot({ path: join(dir, "section-mobile.png") });
    await mobile.close();

    const rec = await browser.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir, size: { width: 1280, height: 800 } }, locale: "es-AR" });
    const r = await rec.newPage();
    await goto(r, url);
    await r.waitForTimeout(6000);
    await hideOverlays(r);
    await settle(r);
    await r.waitForTimeout(600);
    // About 7 s of steady wheel scrolling through the first part of the page.
    await r.mouse.move(640, 400);
    for (let i = 0; i < 70; i++) { await r.mouse.wheel(0, 38); await r.waitForTimeout(100); }
    await r.waitForTimeout(400);
    const video = r.video();
    await rec.close();
    if (video) entry.video = await video.path();
  } catch (error) {
    entry.error = String(error?.message ?? error).split("\n")[0];
  }
  report.push(entry);
  console.log(JSON.stringify(entry));
}
await browser.close();
await writeFile(join(out, "report.json"), JSON.stringify(report, null, 2));
