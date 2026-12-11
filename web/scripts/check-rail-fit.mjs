// Does every project slide fit whole in the window? For each viewport (desktop with the scene, phones and tablets
// vertical), walks the projects section with the wheel and, on each slide, checks that everything in it is inside the
// stage row (none cut, none under the progress row) and that nothing makes the page scroll sideways.
//   node scripts/check-rail-fit.mjs http://localhost:3000 [1280x800,1366x768,...]
import { chromium } from "playwright-core";

const [base, sizes = "1280x800,1366x768,1440x900,1920x1080,360x740,390x844,430x932"] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome" });
const rows = [];
for (const size of sizes.split(",")) {
  const [width, height] = size.split("x").map(Number);
  const phone = width < 640;
  for (const scheme of ["light", "dark"]) {
    const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, colorScheme: scheme })).newPage();
    await page.goto(base + "/es", { waitUntil: "load" });
    await page.waitForTimeout(1500);
    const pinned = await page.evaluate(() => document.getElementById("proyectos").hasAttribute("data-pinned"));
    const issues = [];
    if (pinned) {
      await page.mouse.move(width / 2, height / 2);
      await page.evaluate(() => scrollTo(0, document.getElementById("proyectos").getBoundingClientRect().top + scrollY - 56));
      await page.waitForTimeout(600);
      let seen = 0;
      for (let i = 0; i < 90 && seen < 3; i++) {
        await page.mouse.wheel(0, 60);
        await page.waitForTimeout(160);
        const r = await page.evaluate(() => {
          const stage = document.querySelector("[data-viewport]").getBoundingClientRect();
          const bar = document.querySelector("[data-progress]").getBoundingClientRect();
          const panel = [...document.querySelectorAll("[data-panel]")].find((p) => Math.abs(p.getBoundingClientRect().left) < 2);
          if (!panel) return null;
          const out = [];
          for (const el of panel.querySelectorAll("p, h3, a, figure, img")) {
            const b = el.getBoundingClientRect();
            if (b.top < stage.top - 1 || b.bottom > stage.bottom + 1 || b.left < -1 || b.right > innerWidth + 1) out.push(el.className.toString().slice(-14) + ` ${Math.round(b.top)}-${Math.round(b.bottom)}`);
            if (b.bottom > bar.top + 1 && b.top < bar.bottom) out.push("under-bar " + el.className.toString().slice(-14));
          }
          return { id: panel.getAttribute("aria-labelledby"), out, free: Math.round(stage.height) };
        });
        if (r && !issues.some((x) => x.id === r.id) && !rows.__done?.has(r.id)) { issues.push(r); seen = issues.length; }
      }
    } else {
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (overflow > 0) issues.push({ id: "page", out: ["overflow-x " + overflow] });
    }
    rows.push({ viewport: size, scheme, mode: pinned ? "scene" : "vertical", slides: issues.length, problems: issues.flatMap((x) => x.out.map((o) => x.id + ": " + o)).join(" | ") || "none" });
    await page.context().close();
  }
}
await browser.close();
console.table(rows);
