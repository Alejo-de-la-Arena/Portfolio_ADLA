// Full-page captures of work pages at 1280×800 and 390×844, light and dark, against a running `next start`.
//   node scripts/shot-work-pages.mjs http://localhost:3000 ../docs/capturas/<task> slug [slug ...]
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const [base, outDir, ...slugs] = process.argv.slice(2);
if (!base || !outDir || slugs.length === 0) throw new Error("Usage: shot-work-pages.mjs <base> <outDir> <slug...>");
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const sizes = { "1280x800": { viewport: { width: 1280, height: 800 } }, "390x844": { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
for (const [size, profile] of Object.entries(sizes)) {
  for (const scheme of ["light", "dark"]) {
    const context = await browser.newContext({ ...profile, colorScheme: scheme });
    const page = await context.newPage();
    for (const slug of slugs) {
      await page.goto(`${base}/es/work/${slug}`, { waitUntil: "networkidle" });
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 500) { await page.evaluate((top) => window.scrollTo(0, top), y); await page.waitForTimeout(120); }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${outDir}/${slug}-${size}-${scheme}.jpg`, fullPage: true, type: "jpeg", quality: 70 });
    }
    await context.close();
  }
}
await browser.close();
