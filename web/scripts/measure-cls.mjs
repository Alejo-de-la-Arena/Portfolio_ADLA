// CLS while scrolling a page with the mouse wheel, as a visitor on a wide desktop does: 100 px per step from the top
// to the bottom, no programmatic jumps. Prints the total and every shift with the node it belongs to.
//   node scripts/measure-cls.mjs http://localhost:3000 /es [1440x900]
import { chromium } from "playwright-core";

const [base, path = "/es", size = "1440x900"] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const browser = await chromium.launch({ channel: "chrome" });
const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
await page.addInitScript(() => {
  window.__shifts = [];
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) if (!e.hadRecentInput) window.__shifts.push({
      value: Number(e.value.toFixed(4)), y: Math.round(scrollY),
      node: e.sources.map((s) => (s.node?.nodeName ?? "?") + "." + String(s.node?.className ?? "").slice(-16) + ` ${JSON.stringify([s.previousRect.width, s.previousRect.height])}->${JSON.stringify([s.currentRect.width, s.currentRect.height])}`).join(", "),
    });
  }).observe({ type: "layout-shift", buffered: true });
});
await page.goto(base + path, { waitUntil: "load" });
await page.waitForTimeout(2500);
await page.mouse.move(width / 2, height / 2);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < total; y += 100) { await page.mouse.wheel(0, 100); await page.waitForTimeout(40); }
await page.waitForTimeout(1200);
const shifts = await page.evaluate(() => window.__shifts);
console.log(`${size} ${path}: CLS ${shifts.reduce((a, s) => a + s.value, 0).toFixed(4)} (${shifts.length} shifts)`);
for (const s of shifts) console.log(" ", s.value, "at y", s.y, s.node);
await browser.close();
