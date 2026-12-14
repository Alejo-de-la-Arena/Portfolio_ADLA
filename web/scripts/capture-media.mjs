// Targeted captures for the work pages: named screenshots at a given scroll or page, and a scroll clip that stops
// before sections with real people's names. Raw output goes outside the repo; scripts/optimize-projects.mjs
// turns the selected files into public/work/<slug>/ (selection in scripts/work-captures.json).
//   node scripts/capture-media.mjs <outDir> [slug ...]
import { mkdir, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";

const out = process.argv[2];
if (!out) throw new Error("Usage: capture-media.mjs <outDir> [slug ...]");
const only = new Set(process.argv.slice(3));

/* The viewport shows 800 px below maxScroll: each limit keeps the names of real people (partners, president) out of the frame. Solution has no target here: its live store comes up empty (the Supabase request fails), see record-dialog-clip.mjs. */
/** shots: { name, url?, scroll (px), mobile? }; clip: { url, maxScroll (px, eased, about 190 px/s) }. */
const TARGETS = {
  "espacio-boa": {
    shots: [
      { name: "posibilidades", url: "https://www.espacioboa.com/", scroll: 650 },
      { name: "giftcards", url: "https://www.espacioboa.com/", scroll: 2380 },
      { name: "menu", url: "https://www.espacioboa.com/menu", scroll: 0 },
      { name: "espacios", url: "https://www.espacioboa.com/spaces", scroll: 0 },
      { name: "hero-mobile", url: "https://www.espacioboa.com/", scroll: 0, mobile: true },
      { name: "menu-mobile", url: "https://www.espacioboa.com/menu", scroll: 0, mobile: true },
    ],
    clip: { url: "https://www.espacioboa.com/", maxScroll: 1000 },
  },
  "fefe-bakes": {
    shots: [
      { name: "catalogo", url: "https://fefebakes.com/catalogo/all", scroll: 0 },
      { name: "catalogo-mobile", url: "https://fefebakes.com/catalogo/all", scroll: 0, mobile: true },
    ],
    clip: { url: "https://fefebakes.com/catalogo/all", maxScroll: 700 },
  },
  manantial: {
    shots: [{ name: "descripciones", url: "https://www.manantialghumano.com.ar/", scroll: 520 }],
    clip: { url: "https://www.manantialghumano.com.ar/", maxScroll: 560 },
  },
  "exagon-impact": {
    clip: { url: "https://exagonimpact.com/", maxScroll: 640 },
  },
};

const goto = (page, url) => page.goto(url, { waitUntil: "load", timeout: 60_000 });
const hide = (page) => page.addStyleTag({ content: `body [id*="cookie" i], body [class*="cookie" i], body [class*="whatsapp" i][class*="float" i], .grecaptcha-badge { display: none !important; }` }).catch(() => {});
async function settle(page) {
  await page.waitForTimeout(4500);
  await hide(page);
}

const browser = await chromium.launch({ channel: "chrome" });
for (const [slug, target] of Object.entries(TARGETS)) {
  if (only.size && !only.has(slug)) continue;
  const dir = join(out, slug);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  for (const shot of target.shots ?? []) {
    const context = await browser.newContext(shot.mobile
      ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "es-AR" }
      : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: "es-AR" });
    const page = await context.newPage();
    await goto(page, shot.url);
    await settle(page);
    await page.evaluate((y) => window.scrollTo(0, y), shot.scroll);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: join(dir, shot.name + ".png") });
    await context.close();
  }
  if (target.clip) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir, size: { width: 1280, height: 800 } }, locale: "es-AR" });
    const page = await context.newPage();
    await goto(page, target.clip.url);
    await settle(page);
    await page.waitForTimeout(500);
    if (target.clip.wheel) {
      // Pages that scroll a pinned scene (Solution) only move with real wheel events.
      await page.mouse.move(640, 400);
      for (let done = 0; done < target.clip.maxScroll; done += 20) { await page.mouse.wheel(0, 20); await page.waitForTimeout(40); }
    } else
    // Scroll by script, not by wheel: some sites smooth-scroll and overshoot, and the clip must stop where it is meant to.
    await page.evaluate(({ distance, speed }) => new Promise((resolve) => {
      const start = performance.now(), duration = (distance / speed) * 1000;
      const ease = (x) => x * x * (3 - 2 * x);
      document.documentElement.style.scrollBehavior = "auto";
      const frame = (now) => {
        const x = Math.min(1, (now - start) / duration);
        window.scrollTo({ top: distance * ease(x), behavior: "instant" });
        if (x < 1) requestAnimationFrame(frame); else resolve();
      };
      requestAnimationFrame(frame);
    }), { distance: target.clip.maxScroll, speed: 190 });
    await page.waitForTimeout(500);
    const video = page.video();
    await context.close();
    if (video) console.log(slug, "clip", await video.path());
  }
  console.log(slug, (await readdir(dir)).join(" "));
}
await browser.close();
