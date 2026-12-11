// One-off preview (PR A): how the declaration looks on a dark band surface, before the band tokens exist.
// Injects the future band colours over the declaration section only; nothing in the app changes.
//   node scripts/preview-band.mjs http://localhost:3200 ../docs/capturas/<branch>
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const [base, outDir] = process.argv.slice(2);
await mkdir(outDir, { recursive: true });
const bands = { light: { bg: "#111111", ink: "#FFFFFF", muted: "#A3A3A3", faint: "#8C8C8C", rule: "#333333", accent: "#FF5C47" },
  dark: { bg: "#232323", ink: "#FFFFFF", muted: "#B0B0B0", faint: "#8C8C8C", rule: "#3A3A3A", accent: "#FF5C47" } };
const light = { paper: "#FFFFFF", ink: "#000000", muted: "#5C5C5C", rule: "#E4E4E4", accent: "#D0281A" };
const browser = await chromium.launch({ channel: "chrome" });
for (const [width, height] of [[1440, 900], [1280, 800], [390, 844]]) {
  for (const scheme of ["light", "dark"]) {
    for (const variant of ["inverted", "light-panels"]) {
      if (scheme === "dark" && variant === "light-panels") continue;
      const phone = width < 640;
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, colorScheme: scheme });
      const page = await context.newPage();
      await page.goto(base + "/es", { waitUntil: "load" });
      await page.waitForTimeout(1200);
      const b = bands[scheme];
      await page.addStyleTag({ content: `main > :nth-child(2) { --paper:${b.bg}; --ink:${b.ink}; --muted:${b.muted}; --faint:${b.faint}; --rule:${b.rule}; --accent:${b.accent}; background:${b.bg}; color:${b.ink}; max-width:none; }
        ${variant === "light-panels" ? `main > :nth-child(2) [data-layer] { --paper:${light.paper}; --ink:${light.ink}; --muted:${light.muted}; --rule:${light.rule}; --accent:${light.accent}; }` : ""}` });
      for (const p of [0.05, 0.5, 1]) {
        await page.evaluate(async (progress) => {
          const el = document.querySelector("main").children[1];
          const offset = document.querySelector(".site-header").getBoundingClientRect().height;
          const y = el.getBoundingClientRect().top + scrollY - offset + Math.max(0, el.offsetHeight - innerHeight + offset) * progress;
          const from = scrollY;
          for (let i = 1; i <= 14; i++) { scrollTo(0, from + ((y - from) * i) / 14); await new Promise((r) => setTimeout(r, 40)); }
        }, p);
        await page.waitForTimeout(900);
        await page.screenshot({ path: `${outDir}/preview-band-${width}x${height}-${scheme}-${variant}-${Math.round(p * 100)}.jpg`, type: "jpeg", quality: 78 });
      }
      await context.close();
    }
  }
}
await browser.close();
