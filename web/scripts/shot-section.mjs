// Full-height shot of one home section (by index in <main>), at a viewport and theme.
//   node scripts/shot-section.mjs http://localhost:3000 out.jpg 4 1280x800 [dark|light] [hover selector]
import { chromium } from "playwright-core";
const [base, out, index, size = "1280x800", scheme = "light", hover] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const phone = width < 640;
const browser = await chromium.launch({ channel: "chrome" });
const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, colorScheme: scheme })).newPage();
await page.goto(base + "/es", { waitUntil: "load" });
await page.waitForTimeout(1200);
const el = page.locator("main").locator(":scope > *").nth(Number(index));
await el.scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
if (hover) { await page.locator(hover).first().hover(); await page.waitForTimeout(400); }
await el.screenshot({ path: out, type: "jpeg", quality: 76 });
await browser.close();
