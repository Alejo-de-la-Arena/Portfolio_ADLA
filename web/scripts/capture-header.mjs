// Header states on the home: hero visible (monogram) and scrolled (full name), desktop and phone, both themes.
//   node scripts/capture-header.mjs http://localhost:3000 ../docs/capturas/<branch>
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const [base, outDir] = process.argv.slice(2);
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
for (const [width, height] of [[1280, 800], [390, 844]]) {
  const phone = width < 640;
  for (const scheme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, colorScheme: scheme });
    const page = await context.newPage();
    await page.goto(base + "/es", { waitUntil: "load" });
    await page.waitForTimeout(1500);
    const clip = { x: 0, y: 0, width, height: phone ? 120 : 100 };
    await page.screenshot({ path: `${outDir}/header-${width}x${height}-${scheme}-hero-visible.jpg`, type: "jpeg", quality: 82, clip });
    await page.evaluate(async () => { for (let i = 1; i <= 10; i++) { scrollTo(0, i * 120); await new Promise((r) => setTimeout(r, 40)); } });
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${outDir}/header-${width}x${height}-${scheme}-scrolled.jpg`, type: "jpeg", quality: 82, clip });
    await context.close();
  }
}
await browser.close();
