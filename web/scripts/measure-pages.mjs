// Measures LCP, CLS and JavaScript weight of some pages against a running `next start`, with the installed
// Chrome. Mobile is emulated like the v2 measurement: 390×844, CPU ×4, 1.6 Mbps / 150 ms.
//   node scripts/measure-pages.mjs http://localhost:3000 /es/work /es/work/fefe-bakes
import { chromium } from "playwright-core";

const [base = "http://localhost:3000", ...paths] = process.argv.slice(2);
const profiles = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, cpu: Number(process.env.MEASURE_CPU ?? 4),
    network: { downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8, latency: 150 } },
};

const browser = await chromium.launch({ channel: process.env.MEASURE_BROWSER_CHANNEL ?? "chrome" });
const rows = [];
for (const path of paths) {
  for (const [name, profile] of Object.entries(profiles)) {
    const context = await browser.newContext({ viewport: profile.viewport, deviceScaleFactor: profile.deviceScaleFactor, isMobile: profile.isMobile, hasTouch: profile.hasTouch });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    if (profile.cpu) await cdp.send("Emulation.setCPUThrottlingRate", { rate: profile.cpu });
    if (profile.network) await cdp.send("Network.emulateNetworkConditions", { offline: false, ...profile.network });
    const scripts = new Map();
    cdp.on("Network.responseReceived", (e) => { if (e.type === "Script") scripts.set(e.requestId, 0); });
    cdp.on("Network.loadingFinished", (e) => { if (scripts.has(e.requestId)) scripts.set(e.requestId, e.encodedDataLength); });
    await page.addInitScript(() => {
      window.__lcp = 0; window.__lcpEl = ""; window.__cls = 0;
      new PerformanceObserver((list) => { for (const e of list.getEntries()) { window.__lcp = e.startTime; window.__lcpEl = e.element ? e.element.tagName + "." + (e.element.className || "") : e.url; } }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(base + path, { waitUntil: "load" });
    await page.waitForTimeout(3000);
    // LCP is read before scrolling: a programmatic scroll is not an input, so it would let screenshots far below
    // the fold become the LCP. CLS is read after the scroll, so it counts the whole page.
    const lcp = await page.evaluate(() => ({ lcp: Math.round(window.__lcp), el: String(window.__lcpEl).slice(0, 60) }));
    // Scroll through the page so CLS counts what happens below the fold too.
    await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } });
    await page.waitForTimeout(1000);
    const result = { ...lcp, cls: await page.evaluate(() => Number(window.__cls.toFixed(4))) };
    const js = [...scripts.values()].reduce((a, b) => a + b, 0);
    rows.push({ path, profile: name, lcpMs: result.lcp, lcpElement: result.el, cls: result.cls, jsKiB: Math.round(js / 1024), jsFiles: scripts.size });
    await context.close();
  }
}
await browser.close();
console.table(rows);
