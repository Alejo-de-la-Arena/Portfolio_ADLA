import { describe, expect, it } from "vitest";
import { resolveSiteUrl } from "@/lib/metadata";

describe("SITE_URL", () => {
  describe("en Vercel (VERCEL=1) el build falla", () => {
    it("si SITE_URL falta", () => {
      expect(() => resolveSiteUrl({ VERCEL: "1" })).toThrow("SITE_URL is required on Vercel");
      expect(() => resolveSiteUrl({ VERCEL: "1", SITE_URL: "" })).toThrow("SITE_URL is required on Vercel");
    });
    it.each(["http://localhost:3000", "https://localhost", "http://127.0.0.1:3000", "http://[::1]:3000"])("si SITE_URL es local: %s", (value) => {
      expect(() => resolveSiteUrl({ VERCEL: "1", SITE_URL: value })).toThrow("SITE_URL cannot be localhost on Vercel");
    });
    it.each(["https://portfolio-adla.vercel.app", "https://portfolio-adla.vercel.app/"])("si SITE_URL es el portfolio anterior: %s", (value) => {
      expect(() => resolveSiteUrl({ VERCEL: "1", SITE_URL: value })).toThrow("SITE_URL cannot be the previous portfolio");
    });
  });

  it("en Vercel acepta el origen publicado", () => {
    expect(resolveSiteUrl({ VERCEL: "1", SITE_URL: "https://adla-portfolio.vercel.app" }).href).toBe("https://adla-portfolio.vercel.app/");
    expect(resolveSiteUrl({ VERCEL: "1", SITE_URL: "https://adla-portfolio.vercel.app/" }).href).toBe("https://adla-portfolio.vercel.app/");
  });

  it("fuera de Vercel usa localhost solo como fallback de desarrollo", () => {
    expect(resolveSiteUrl({}).href).toBe("http://localhost:3000/");
    expect(resolveSiteUrl({ SITE_URL: "http://localhost:3001" }).href).toBe("http://localhost:3001/");
  });

  it.each(["https://adla-portfolio.vercel.app/es", "https://adla-portfolio.vercel.app/?a=1", "https://adla-portfolio.vercel.app/#x", "ftp://adla-portfolio.vercel.app"])("rechaza en cualquier entorno un origen con path, query, hash o protocolo inválido: %s", (value) => {
    expect(() => resolveSiteUrl({ SITE_URL: value })).toThrow("SITE_URL must be an HTTP(S) origin");
  });
});
