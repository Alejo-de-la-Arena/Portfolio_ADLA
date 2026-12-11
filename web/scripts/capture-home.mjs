// Home screenshots per viewport and theme, against a running `next start`. Before/after record of a design PR.
//   node scripts/capture-home.mjs http://localhost:3200 ../docs/capturas/<branch> before hero,declaration,journey [1280x800,...] [reduce]
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const [base = "http://localhost:3000", outDir = "captures", label = "after", wanted = "hero,declaration,journey",
  sizes = "1280x800,1366x768,1440x900,1920x1080,360x740,390x844,430x932", mode = "motion"] = process.argv.slice(2);
const SECTIONS = { hero: 0, declaration: 1, journey: 2, projects: 3, principles: 4, stack: 5, contact: 6 };
/** Each section is shot at a few points of its own scroll length. */
const POINTS = { hero: [0], declaration: [0.05, 0.5, 1], journey: [0.05, 0.5, 0.95], projects: [0, 0.3, 0.6, 0.9], principles: [0], stack: [0], contact: [0] };

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: process.env.CAPTURE_BROWSER_CHANNEL ?? "chrome" });
let count = 0;
for (const size of sizes.split(",")) {
  const [width, height] = size.split("x").map(Number);
  const phone = width < 640;
  for (const scheme of ["light", "dark"]) {
    const context = await browser.newContext({
      viewport: { width, height }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, colorScheme: scheme,
      reducedMotion: mode === "reduce" ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    await page.goto(base + "/es", { waitUntil: "load", timeout: 120000 });
    await page.waitForTimeout(1500);
    for (const name of wanted.split(",")) {
      for (const p of POINTS[name]) {
        await page.evaluate(async ([index, progress]) => {
          const header = document.querySelector(".site-header");
          const offset = header ? header.getBoundingClientRect().height : 0;
          const el = document.querySelector("main")?.children[index];
          if (!el) return;
          const top = el.getBoundingClientRect().top + scrollY;
          const y = top - offset + Math.max(0, el.offsetHeight - innerHeight + offset) * progress;
          const from = scrollY;
          for (let i = 1; i <= 14; i++) { scrollTo(0, from + ((y - from) * i) / 14); await new Promise((r) => setTimeout(r, 40)); }
        }, [SECTIONS[name], p]);
        await page.waitForTimeout(1000);
        await page.screenshot({ path: `${outDir}/${label}-${width}x${height}-${scheme}${mode === "reduce" ? "-reduced" : ""}-${name}-${Math.round(p * 100)}.jpg`, type: "jpeg", quality: 76 });
        count++;
      }
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 0) console.warn(`${size} ${scheme}: horizontal overflow of ${overflow}px`);
    await context.close();
  }
}
await browser.close();
console.log(`Saved ${count} screenshots to ${outDir}`);
