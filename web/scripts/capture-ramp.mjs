// Frames of one change of surface while scrolling (paper to band, band to paper): where the next surface's top
// edge is at 95%, 80%, 65% and 50% of the screen height. Shows that two surfaces never meet in a hard cut.
//   node scripts/capture-ramp.mjs http://localhost:3000 ../docs/capturas/<branch> [index of the surface, default 1]
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const [base, outDir, indexArg = "1"] = process.argv.slice(2);
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
for (const scheme of ["light", "dark"]) {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: scheme })).newPage();
  await page.goto(base + "/es", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  for (const at of [0.95, 0.8, 0.65, 0.5]) {
    await page.evaluate(async ([index, fraction]) => {
      const el = document.querySelector("main").children[index];
      const y = el.getBoundingClientRect().top + scrollY - innerHeight * fraction;
      const from = scrollY;
      for (let i = 1; i <= 14; i++) { scrollTo(0, from + ((y - from) * i) / 14); await new Promise((r) => setTimeout(r, 40)); }
    }, [Number(indexArg), at]);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${outDir}/ramp-${indexArg}-${scheme}-${Math.round(at * 100)}.jpg`, type: "jpeg", quality: 70 });
  }
}
await browser.close();
