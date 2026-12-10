import localFont from "next/font/local";

/* Direction v2 (docs/design-direction.md). Three families, each with one job:
   Host Grotesk for display, headings and interface; Commissioner for reading; JetBrains Mono for data.
   The files live in public/fonts because the static 404 documents served by Proxy load them too. */
export const displayFont = localFont({
  src: "../public/fonts/host-grotesk-latin.woff2", weight: "300 800", style: "normal",
  variable: "--font-host", display: "swap", fallback: [], adjustFontFallback: false,
});
export const textFont = localFont({
  src: "../public/fonts/commissioner-latin.woff2", weight: "100 900", style: "normal",
  variable: "--font-commissioner", display: "swap", fallback: [], adjustFontFallback: false,
});
export const codeFont = localFont({
  src: "../public/fonts/jetbrains-mono-latin.woff2", weight: "100 800", style: "normal",
  variable: "--font-jetbrains", display: "swap", fallback: [], adjustFontFallback: false,
});
