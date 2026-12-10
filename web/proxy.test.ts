import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy, config } from "@/proxy";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { contentPaths, cvPaths, cvPdfPaths, ogImagePaths, workImagePaths, workVideoPaths } from "@/lib/routes";
import { projectEntries } from "@/content/projects";
import { dictionary as d } from "@/content/dictionary";
import { locales } from "@/content/types";
describe("proxy", () => {
  it.each([["en-US,en;q=0.8", "en"], ["es;q=0.2,en;q=0.9", "en"], ["es-AR", "es"], ["fr", "es"]])("negocia %s", (header, locale) => {
    const response = proxy(new NextRequest("http://localhost:3000/?source=test", { headers: { "accept-language": header } }));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost:3000/" + locale + "?source=test");
    expect(response.headers.get("vary")).toBe("Accept-Language");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });
  it.each([...contentPaths, ...cvPaths, ...workImagePaths, ...ogImagePaths])("deja pasar %s", (path) => {
    expect(proxy(new NextRequest("http://localhost:3000" + path)).headers.get("x-middleware-next")).toBe("1");
  });
  it.each(["/es/preview/a", "/en/preview/b", "/es/preview"])("los previews retirados responden 404: %s", (path) => {
    expect(proxy(new NextRequest("http://localhost:3000" + path)).status).toBe(404);
  });
  it.each(locales)("otra imagen OG en %s responde 404", (locale) => {
    expect(proxy(new NextRequest("http://localhost:3000/" + locale + "/opengraph-image/otra")).status).toBe(404);
  });
  it.each(projectEntries)("deja pasar el detalle de $slug", entry => {
    expect(proxy(new NextRequest("http://localhost:3000/es/work/" + entry.slug)).status).toBe(200);
  });
  it.each(workVideoPaths)("deja pasar el clip %s", (path) => {
    expect(proxy(new NextRequest("http://localhost:3000" + path)).status).toBe(200);
  });
  it("no deja pasar un clip inexistente", () => {
    expect(proxy(new NextRequest("http://localhost:3000/work/format/otro.webm")).status).toBe(404);
  });
  it.each(locales)("404 estático en %s", async (locale) => {
    const response = proxy(new NextRequest("http://localhost:3000/" + locale + "/work/missing"));
    expect(response.status).toBe(404);
    const html = await response.text();
    expect(html).toContain('lang="' + locale + '"');
    expect(html).toContain(d.notFoundTitle[locale]);
    expect(html).toContain("noindex");
  });
  it.each(["/fr", "/missing/deep", "/fonts/no-existe.woff2", "/favicon-missing.ico", "/robots-missing.txt", "/sitemap.xml/extra", "/_not-found", "/opengraph-image", "/fr/opengraph-image/card"])("404 global de %s, sin reescribir", async (path) => {
    const response = proxy(new NextRequest("http://localhost:3000" + path));
    expect(response.status).toBe(404);
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
    expect(response.headers.get("x-robots-tag")).toBe("noindex");
    const html = await response.text();
    expect(html).toContain('<html lang="es"');
    for (const locale of locales) {
      expect(html).toContain('<section lang="' + locale + '">');
      expect(html).toContain(d.notFoundTitle[locale]);
      expect(html).toContain('href="/' + locale + '"');
    }
  });
});

it.each(["/fonts/no-existe.woff2", "/favicon-missing.ico", "/es/no-existe", "/fr", "/robots.txt.bak", "/es/sitemap.xml", "/sitemap.xml/extra", "/_vercelx/insights", "/es/_vercel/insights/script.js", "/cv/alejo-de-la-arena-cv-fr.pdf", "/cv/otro.pdf", "/es/cv/alejo-de-la-arena-cv-es.pdf"])("matcher intercepts %s", (url) => {
  expect(unstable_doesMiddlewareMatch({ config, nextConfig: {}, url })).toBe(true);
});
it.each(["/favicon.ico", "/icon.svg", "/fonts/host-grotesk-latin.woff2", "/fonts/commissioner-latin.woff2", "/fonts/jetbrains-mono-latin.woff2", "/error-document.css", "/robots.txt", "/sitemap.xml", "/_vercel/insights/script.js", "/_vercel/insights/view", ...cvPdfPaths])("matcher serves existing asset %s", (url) => {
  expect(unstable_doesMiddlewareMatch({ config, nextConfig: {}, url })).toBe(false);
});
