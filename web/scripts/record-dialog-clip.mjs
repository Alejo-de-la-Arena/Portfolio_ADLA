// Records the home's walkthrough dialog for one project (Solution's live site has an empty store, so its clip is the
// system running instead): opens it with the keyboard and lets the loop play. Raw output: <outDir>/<slug>/*.webm
//   node scripts/record-dialog-clip.mjs http://localhost:3000 <outDir> solution [seconds]
import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";

const [base, out, slug, seconds = "10"] = process.argv.slice(2);
if (!base || !out || !slug) throw new Error("Usage: record-dialog-clip.mjs <base> <outDir> <slug> [seconds]");
const dir = join(out, slug);
await rm(dir, { recursive: true, force: true });
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir, size: { width: 1280, height: 800 } } });
const page = await context.newPage();
await page.goto(base + "/es", { waitUntil: "load" });
await page.waitForTimeout(1500);
const button = page.locator(`article[aria-labelledby="panel-${slug}"] a.button`);
await button.focus();
await page.waitForTimeout(600);
await page.keyboard.press("Enter");
await page.waitForTimeout(Number(seconds) * 1000);
await page.screenshot({ path: join(dir, "_last.png") });
await context.close();
await browser.close();
console.log("recorded", dir);
