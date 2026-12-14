// Per page, viewport and motion setting: horizontal overflow, console errors, broken images, CLS while scrolling and
// the elements that stick out of the window. Exits 1 on any finding.
//   node scripts/audit-pages.mjs http://localhost:3000
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:3000";
const pages = ["/es", "/en", "/es/work", "/es/work/solution", "/es/work/espacio-boa", "/es/work/madero-walk", "/es/work/fefe-bakes", "/es/cv", "/en/cv"];
const sizes = [[360, 740], [390, 844], [430, 932], [1280, 800], [1366, 768], [1440, 900], [1920, 1080]];
const browser = await chromium.launch({ channel: "chrome" });
let failures = 0;
for (const reduced of [false, true]) {
  for (const [width, height] of sizes) {
    const mobile = width < 600;
    const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: reduced ? "reduce" : "no-preference" });
    for (const path of pages) {
      const page = await context.newPage();
      const problems = [];
      page.on("console", (m) => { if (["error", "warning"].includes(m.type())) problems.push("console " + m.type() + ": " + m.text().slice(0, 140)); });
      page.on("pageerror", (e) => problems.push("pageerror: " + e.message.slice(0, 140)));
      await page.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
      });
      await page.goto(base + path, { waitUntil: "load" });
      await page.waitForTimeout(1500);
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < total; y += mobile ? 300 : 100) {
        if (mobile) await page.evaluate((top) => window.scrollTo(0, top), y); else await page.mouse.wheel(0, 100);
        await page.waitForTimeout(mobile ? 60 : 30);
      }
      await page.waitForTimeout(800);
      const result = await page.evaluate(() => ({
        cls: window.__cls,
        overflow: document.documentElement.scrollWidth - innerWidth,
        broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.currentSrc).map((i) => i.currentSrc.slice(-50)),
        wide: [...document.querySelectorAll("body *")].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 1 && !el.closest("[data-clip], [aria-hidden=true], dialog") && getComputedStyle(el).position !== "fixed" && !el.closest("[data-lenis-prevent]"); }).slice(0, 3).map((el) => el.tagName + "." + String(el.className).slice(-24)),
      }));
      if (result.cls > 0.001) problems.push("CLS " + result.cls.toFixed(4));
      if (result.overflow > 1) problems.push("overflow +" + result.overflow);
      if (result.broken.length) problems.push("broken images " + result.broken.join(","));
      if (result.overflow > 1 && result.wide.length) problems.push("wide: " + result.wide.join(" | "));
      if (problems.length) { failures++; console.log(`FAIL ${width}x${height} ${reduced ? "reduced" : "motion"} ${path}: ${problems.join("; ")}`); }
      await page.close();
    }
    await context.close();
  }
}
console.log(failures ? failures + " failing combinations" : "audit clean");
await browser.close();
process.exit(failures ? 1 : 0);
