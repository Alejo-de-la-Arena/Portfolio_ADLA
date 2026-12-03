import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { injectAnalytics } from "@/components/analytics";

describe("Vercel Web Analytics", () => {
  it("se inyecta solo en producción de Vercel", () => {
    const inject = vi.fn();
    expect(injectAnalytics("production", inject)).toBe(true);
    expect(inject).toHaveBeenCalledExactlyOnceWith({ framework: "next" });
  });

  it.each(["preview", "development", undefined, ""])("no se inyecta con NEXT_PUBLIC_VERCEL_ENV=%s", (env) => {
    const inject = vi.fn();
    expect(injectAnalytics(env, inject)).toBe(false);
    expect(inject).not.toHaveBeenCalled();
  });

  it("lee la variable de forma literal, para que Next la inlinee en el build", () => {
    const source = readFileSync(new URL("./analytics.tsx", import.meta.url), "utf8");
    expect(source).toContain("injectAnalytics(process.env.NEXT_PUBLIC_VERCEL_ENV)");
  });
});
