// Does the walkthrough dialog show each project's whole visual, with no inner scroll, at every window size?
// For each viewport and project: opens the dialog, moves the slider to the last stage (the fullest picture) and
// checks that the dialog sits inside the window and that the visual is inside its box; saves a capture of it.
//   node scripts/check-dialog-fit.mjs http://localhost:3000 [captures folder] [sizes]
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const [base, out, sizes = "1280x800,1366x768,1440x900,1920x1080,390x844"] = process.argv.slice(2);
if (out) await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const rows = [];
for (const size of sizes.split(",")) {
  const [width, height] = size.split("x").map(Number);
  const phone = width < 640;
  const page = await (await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1 })).newPage();
  await page.goto(base + "/es", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  for (const slug of ["solution", "don-teofilo-amoblamientos", "format"]) {
    await page.locator(`article[aria-labelledby="panel-${slug}"] a.button`).focus();
    await page.waitForTimeout(500);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(500);
    const slider = page.locator("dialog input[type=range]");
    await slider.focus();
    await page.keyboard.press("End");
    await page.waitForTimeout(900);
    const r = await page.evaluate(() => {
      const d = document.querySelector("dialog").getBoundingClientRect();
      const box = document.querySelector("dialog [class*=fit]").getBoundingClientRect();
      const inner = document.querySelector("dialog [class*=fitInner]");
      const i = inner.getBoundingClientRect();
      const dialog = document.querySelector("dialog");
      return { dialogInside: d.top >= -1 && d.bottom <= innerHeight + 1 && d.left >= -1 && d.right <= innerWidth + 1,
        visualInside: i.top >= box.top - 1 && i.bottom <= box.bottom + 1 && i.left >= box.left - 1 && i.right <= box.right + 1,
        scroll: dialog.scrollHeight > dialog.clientHeight + 1, scale: Number(getComputedStyle(inner).scale === "none" ? 1 : getComputedStyle(inner).scale).toFixed(2), w: Math.round(i.width) };
    });
    rows.push({ viewport: size, slug, ...r });
    await page.evaluate(() => document.activeElement?.blur());
    if (out) await page.screenshot({ path: `${out}/dialog-${size}-${slug}.jpg`, type: "jpeg", quality: 72 });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
  }
  await page.context().close();
}
await browser.close();
console.table(rows);
if (rows.some((r) => !r.dialogInside || !r.visualInside || r.scroll)) process.exitCode = 1;
