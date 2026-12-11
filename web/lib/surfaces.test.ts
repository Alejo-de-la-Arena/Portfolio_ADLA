import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrast } from "@/lib/contrast";

/* The three surfaces of the home (paper, sheet, band) and the colours that read on them, for both themes.
   The values are read from globals.css, so the test fails if a token is changed without checking its contrast. */
const css = readFileSync("app/globals.css", "utf8");
const root = css.slice(css.indexOf(":root {"), css.indexOf(":root[data-theme"));

function token(name: string): { light: string; dark: string } {
  const pair = root.match(new RegExp(`${name}:\\s*light-dark\\((#[0-9A-Fa-f]{6}),\\s*(#[0-9A-Fa-f]{6})\\)`));
  if (pair) return { light: pair[1], dark: pair[2] };
  const single = root.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})`));
  if (!single) throw new Error("Token not found: " + name);
  return { light: single[1], dark: single[1] };
}

describe.each(["light", "dark"] as const)("surfaces in the %s theme", (theme) => {
  const c = (name: string) => token(name)[theme];
  const surfaces = { paper: c("--paper"), sheet: c("--sheet"), band: c("--band") };

  it("the band is visibly different from paper", () => {
    expect(contrast(surfaces.band, surfaces.paper)).toBeGreaterThan(1.1);
  });
  it("paper and sheet: ink, secondary text and the accent are AA", () => {
    for (const surface of [surfaces.paper, surfaces.sheet]) {
      expect(contrast(c("--ink"), surface)).toBeGreaterThanOrEqual(7);
      expect(contrast(c("--muted"), surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c("--accent"), surface)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("band: white text, secondary text and the red are AA; the faint grey reaches 3:1 for separators", () => {
    expect(contrast(c("--on-band"), surfaces.band)).toBeGreaterThanOrEqual(7);
    expect(contrast(c("--band-muted"), surfaces.band)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c("--band-accent"), surfaces.band)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c("--band-faint"), surfaces.band)).toBeGreaterThanOrEqual(3);
  });
  it("band: the hover state (black text on the red) is AA", () => {
    expect(contrast("#000000", c("--band-accent"))).toBeGreaterThanOrEqual(4.5);
  });
});
