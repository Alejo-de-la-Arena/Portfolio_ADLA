// Section screenshots at phone width, in both themes, against a running `next start`. Used for the before/after
// record of a design task. Each shot scrolls a section to the top of the screen (under the header) and waits for
// its scroll scene to settle, so what is saved is what a visitor sees there.
//   node scripts/capture-sections.mjs http://localhost:3200 ../docs/capturas/<task> before
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const [base = "http://localhost:3000", outDir = "captures", label = "after", widthArg = "390"] = process.argv.slice(2);
const width = Number(widthArg);
const HOME = ["hero", "declaration", "journey", "projects", "principles", "stack", "contact"];

/** [name, path, how to find the spot: a top-level section index of main, a selector, or a scroll fraction]. */
const shots = [
  ...HOME.map((name, i) => [`home-${name}`, "/es", { section: i }]),
  ["home-declaration-mid", "/es", { section: 1, progress: 0.55 }],
  ["home-header-scrolled", "/es", { y: 900 }],
  ["home-visual-solution", "/es", { selector: "[data-panel]:nth-of-type(1) [data-visual]" }],
  ["home-visual-don-teofilo", "/es", { selector: "[data-panel]:nth-of-type(2) [data-visual]" }],
  ["home-visual-format", "/es", { selector: "[data-panel]:nth-of-type(3) [data-visual]" }],
  ["home-others", "/es", { selector: "[data-others]" }],
  ["work-carousel", "/es/work", { y: 0 }],
  ["detail-top", "/es/work/fefe-bakes", { y: 0 }],
  ["detail-panel", "/es/work/fefe-bakes", { fraction: 0.22 }],
  ["detail-gallery", "/es/work/fefe-bakes", { fraction: 0.6 }],
  ["detail-solution-visual", "/es/work/solution", { selector: "[data-visual], [data-stage]" }],
  ["not-found", "/es/no-existe", { y: 0 }],
  ["cv", "/es/cv", { y: 0 }],
];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: process.env.CAPTURE_BROWSER_CHANNEL ?? "chrome" });
for (const scheme of ["light", "dark"]) {
  const context = await browser.newContext({
    viewport: { width, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: scheme,
  });
  const page = await context.newPage();
  let current = "";
  for (const [name, path, spot] of shots) {
    if (path !== current) {
      await page.goto(base + path, { waitUntil: "load", timeout: 120000 });
      await page.waitForTimeout(1200);
      current = path;
    }
    await page.evaluate(async (s) => {
      const header = document.querySelector(".site-header");
      const offset = header && getComputedStyle(header).position !== "static" ? header.getBoundingClientRect().height : 0;
      let y = 0;
      if (typeof s.y === "number") y = s.y;
      else if (typeof s.fraction === "number") y = (document.documentElement.scrollHeight - innerHeight) * s.fraction;
      else {
        const el = typeof s.section === "number" ? document.querySelector("main")?.children[s.section] : document.querySelector(s.selector);
        if (el) {
          const top = el.getBoundingClientRect().top + scrollY;
          y = top - offset + (s.progress ? (el.offsetHeight - innerHeight) * s.progress : 0);
        }
      }
      // Walk there in steps so scroll scenes run as they do for a visitor.
      const from = scrollY;
      for (let i = 1; i <= 12; i++) { scrollTo(0, from + ((y - from) * i) / 12); await new Promise((r) => setTimeout(r, 40)); }
    }, spot);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${outDir}/${label}-${width}-${scheme}-${name}.jpg`, type: "jpeg", quality: 78 });
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (overflow > 0) console.warn(`${scheme}: horizontal overflow of ${overflow}px on the last page`);
  await context.close();
}
await browser.close();
console.log(`Saved ${shots.length * 2} screenshots to ${outDir}`);
