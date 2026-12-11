// The walkthrough dialog: opens with the keyboard, keeps the focus inside, closes with Escape and returns the focus
// to the button that opened it; has a still version with reduced motion and a plain link without JavaScript.
//   node scripts/check-project-dialog.mjs http://localhost:3000 [captures folder]
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const [base, out] = process.argv.slice(2);
if (out) await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const results = [];
const ok = (name, pass, detail = "") => results.push({ check: name, result: pass ? "ok" : "FAIL", detail });

for (const [label, ctx] of [["desktop 1280x800", { viewport: { width: 1280, height: 800 } }], ["phone 390x844", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
  const page = await (await browser.newContext(ctx)).newPage();
  await page.goto(base + "/es", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  for (const slug of ["solution", "don-teofilo-amoblamientos", "format"]) {
    const button = page.locator(`article[aria-labelledby="panel-${slug}"] a.button`);
    // Reach it with the keyboard: scroll the page near it (the scene follows focus), then focus and press Enter.
    await button.focus();
    await page.waitForTimeout(500);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(700);
    const open = await page.evaluate(() => document.querySelector("dialog")?.open === true);
    ok(`${label} ${slug}: Enter opens the dialog`, open);
    const inside = await page.evaluate(() => document.querySelector("dialog")?.contains(document.activeElement) === true);
    ok(`${label} ${slug}: focus is inside`, inside);
    await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); await page.keyboard.press("Tab");
    ok(`${label} ${slug}: focus stays inside after Tab x3`, await page.evaluate(() => document.querySelector("dialog")?.contains(document.activeElement) === true));
    await page.waitForTimeout(2200);
    if (out) await page.screenshot({ path: `${out}/dialog-${label.split(" ")[0]}-${slug}.jpg`, type: "jpeg", quality: 72 });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    ok(`${label} ${slug}: Escape closes`, await page.evaluate(() => document.querySelector("dialog")?.open === false));
    const back = await page.evaluate((s) => document.activeElement?.closest("article")?.getAttribute("aria-labelledby") === `panel-${s}` && document.activeElement.matches("a.button"), slug);
    ok(`${label} ${slug}: focus returns to the button`, back);
  }
  await page.context().close();
}

// Reduced motion: a still, complete version, no player.
{
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" })).newPage();
  await page.goto(base + "/es", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  await page.locator('article[aria-labelledby="panel-solution"] a.button').click();
  await page.waitForTimeout(600);
  ok("reduced motion: dialog opens", await page.evaluate(() => document.querySelector("dialog")?.open === true));
  ok("reduced motion: no player controls", (await page.locator("dialog input[type=range]").count()) === 0);
  ok("reduced motion: all six stages shown at rest", (await page.locator("dialog li").count()) >= 6);
  if (out) await page.screenshot({ path: `${out}/dialog-reduced-solution.jpg`, type: "jpeg", quality: 72 });
  await page.context().close();
}
// No JavaScript: the call to action is a link to the walkthrough on the case page.
{
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false })).newPage();
  await page.goto(base + "/es", { waitUntil: "load" });
  const hrefs = await page.locator("article a.button").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  ok("no JS: three links to #visual-<slug> on the case pages", hrefs.length === 3 && hrefs.every((h) => /\/es\/work\/[^#]+#visual-/.test(h ?? "")), hrefs.join(" "));
  const target = hrefs[0] ?? "";
  const response = await page.goto(base + target);
  ok("no JS: the link target exists", response?.status() === 200, String(response?.status()));
}
await browser.close();
console.table(results);
if (results.some((r) => r.result !== "ok")) process.exitCode = 1;
