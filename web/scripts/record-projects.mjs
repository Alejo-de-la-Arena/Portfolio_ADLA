// Reproduce the review journey against a production server, using the installed Chrome.
// node scripts/record-projects.mjs http://localhost:3200 [output directory]
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:3200";
const out = resolve(process.argv[3] ?? "../docs/capturas/projects");
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const findings = [];
const profiles = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
};

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
}
async function screenshot(page, name) {
  await settle(page);
  await page.screenshot({ path: resolve(out, name + ".png") });
}
async function widthCheck(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Page overflows horizontally: " + page.url());
}
async function swipe(page, from, to, y) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: from, y }] });
  for (let step = 1; step <= 18; step++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: from + (to - from) * step / 18, y }] });
    await page.waitForTimeout(18);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
  await page.waitForTimeout(1200);
}

try {
  for (const [name, profile] of Object.entries(profiles)) {
    const context = await browser.newContext({ ...profile, colorScheme: "light", reducedMotion: "no-preference",
      recordVideo: { dir: resolve(out, ".raw"), size: profile.viewport } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(base + "/es/work", { waitUntil: "networkidle" });
    await page.locator("[data-enhanced]").waitFor();
    await screenshot(page, name + "-01-carrusel");
    const stage = page.locator('[data-lenis-prevent]');
    if (name === "desktop") {
      await page.locator('[data-slug="solution"] a').focus();
      await page.keyboard.press("ArrowRight");
      await page.locator("[data-moving]").waitFor({ state: "detached" });
      await page.locator('[data-slug="don-teofilo-amoblamientos"] a').hover();
      await page.waitForFunction(() => [...document.querySelectorAll("video")].some((video) => !video.paused && video.currentTime > 0));
      await screenshot(page, name + "-01b-hover");
      await page.keyboard.press("Home");
      await page.locator("[data-moving]").waitFor({ state: "detached" });
      await page.keyboard.press("ArrowLeft");
      await page.waitForFunction(() => document.activeElement?.closest("[data-card]")?.getAttribute("data-slug") === "go-building");
      await page.locator("[data-moving]").waitFor({ state: "detached" });
      await page.keyboard.press("ArrowRight");
      await page.waitForFunction(() => document.activeElement?.closest("[data-card]")?.getAttribute("data-slug") === "solution");
      await page.locator("[data-moving]").waitFor({ state: "detached" });
      assert.equal(await page.locator("[data-card]").count(), 15, "No duplicate project nodes after wrapping");
      await page.keyboard.press("End");
      await page.waitForFunction(() => document.activeElement?.closest("[data-card]")?.getAttribute("data-slug") === "go-building");
      await page.keyboard.press("Home");
      await page.waitForFunction(() => document.activeElement?.closest("[data-card]")?.getAttribute("data-slug") === "solution");
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(1200);
      assert.equal(await page.locator("[data-active]").getAttribute("data-slug"), "format", "Two quick arrow presses");
      await stage.hover();
      await page.mouse.wheel(0, 850);
      await page.waitForTimeout(1400);
    } else {
      const box = await stage.boundingBox();
      await swipe(page, 330, 80, box.y + 100);
      assert.notEqual(await page.locator("[data-active]").getAttribute("data-slug"), "solution", "Touch swipe moves carousel");
    }
    await page.locator('[data-filter-input="zetenta"]').check();
    await page.waitForTimeout(900);
    assert.equal(await page.locator('[data-card]:visible').count(), 7);
    await page.locator('[data-view-input="grid"]').check();
    await screenshot(page, name + "-02-grilla");
    await widthCheck(page);
    await page.locator('[data-filter-input="all"]').check();
    await page.locator('[data-view-input="slider"]').check();
    await page.locator('[data-slug="solution"] a').focus();
    await page.keyboard.press("Home");
    await page.waitForTimeout(1200);
    await page.locator('[data-slug="solution"] a').click();
    await page.waitForURL("**/es/work/solution");
    await screenshot(page, name + "-03-detalle");
    await widthCheck(page);
    // Scroll the full gallery to load its media and show the visual's stages.
    await page.evaluate(async () => {
      const height = document.documentElement.scrollHeight;
      for (let y = 0; y < height; y += 120) {
        window.scrollTo(0, y);
        await new Promise((done) => setTimeout(done, 80));
      }
    });
    const nextLink = page.locator('nav[aria-labelledby="next-title"] a');
    await nextLink.scrollIntoViewIfNeeded();
    await screenshot(page, name + "-04-siguiente");
    await nextLink.click();
    await page.waitForURL("**/es/work/don-teofilo-amoblamientos");
    await settle(page);
    await page.getByRole("link", { name: "← Todos los proyectos", exact: true }).click();
    await page.waitForURL("**/es/work");
    await page.waitForTimeout(1200);
    assert.equal(await page.locator("[data-active]").getAttribute("data-slug"), "don-teofilo-amoblamientos", "Remembered project on return");
    await screenshot(page, name + "-05-regreso");
    await widthCheck(page);
    assert.deepEqual(errors, [], "Browser errors");
    const video = page.video();
    await context.close();
    await video.saveAs(resolve(out, "recorrido-" + name + ".webm"));
    await video.delete();
    findings.push({ profile: name, journey: (name === "desktop" ? "wrap both directions; End/Home with focus; rapid arrows" : "touch swipe") + " → filter → grid → carousel → Solution → gallery → next → return", errors });
    console.log(name + ": journey and recording complete");
  }

  for (const [name, options] of Object.entries({
    "reduced-motion": { reducedMotion: "reduce", javaScriptEnabled: true },
    "sin-js": { reducedMotion: "reduce", javaScriptEnabled: false },
    "oscuro-en": { reducedMotion: "reduce", javaScriptEnabled: true, colorScheme: "dark" },
  })) {
    const context = await browser.newContext({ ...profiles.mobile, colorScheme: "light", ...options });
    const page = await context.newPage();
    const locale = name === "oscuro-en" ? "en" : "es";
    await page.goto(base + "/" + locale + "/work", { waitUntil: "networkidle" });
    assert.equal(await page.locator("[data-enhanced]").count(), 0);
    await page.locator('[data-view-input="grid"]').check();
    await page.locator('[data-filter-input="zetenta"]').check();
    assert.equal(await page.locator('[data-card]:visible').count(), 7);
    await widthCheck(page);
    await screenshot(page, "mobile-" + name);
    await page.locator('[data-slug="manantial"] a').click();
    await page.waitForURL("**/" + locale + "/work/manantial");
    await widthCheck(page);
    assert.equal(await page.locator("html").getAttribute("lang"), locale);
    await screenshot(page, "mobile-" + name + "-detalle");
    await context.close();
    findings.push({ profile: name, checks: "native row; filters and grid; detail navigation; no overflow" });
    console.log(name + ": fallback checked");
  }
  await writeFile(resolve(out, "review.json"), JSON.stringify({ base, profiles: findings }, null, 2) + "\n");
} finally {
  await browser.close();
}
