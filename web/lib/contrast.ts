/** WCAG 2 contrast between two #RRGGBB colours. */
export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
const hex = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
/** Mixes a brand colour toward black or white in small steps until it reaches `ratio` against `background`.
    Used once to derive the accents stored in content/work.ts. */
export function reachContrast(brand: string, background: string, ratio = 4.5): string {
  const towardWhite = luminance(background) < 0.2;
  const rgb = [1, 3, 5].map((i) => parseInt(brand.slice(i, i + 2), 16));
  for (let t = 0; t <= 1; t += 0.01) {
    const mixed = "#" + rgb.map((c) => hex(c + ((towardWhite ? 255 : 0) - c) * t)).join("");
    if (contrast(mixed, background) >= ratio) return mixed.toUpperCase();
  }
  return towardWhite ? "#FFFFFF" : "#000000";
}
