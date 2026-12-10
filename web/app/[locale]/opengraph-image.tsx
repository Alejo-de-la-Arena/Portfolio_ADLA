import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { dictionary as d } from "@/content/dictionary";
import { profile } from "@/content/profile";
import { metadataBase, ogImageSize } from "@/lib/metadata";
import { requireLocale } from "@/lib/routing";
import { ogImageId } from "@/lib/routes";

// One card per locale. pageMetadata points every page to it: a page that declares its own openGraph would
// otherwise drop the image the file convention adds at this segment. ImageResponse reads neither WOFF2 nor
// variable axes, so it gets static TTF instances of the site fonts (Google Fonts static files, same OFL versions;
// assets/og-fonts).
const font = (file: string) => readFile(join(process.cwd(), "assets/og-fonts", file));
const [display, text, mono] = await Promise.all([
  font("host-grotesk-600.ttf"), font("commissioner-400.ttf"), font("jetbrains-mono-400.ttf"),
]);
export const size = ogImageSize;
const contentType = "image/png";
// Same colours as globals.css: white paper, black ink, the red correction mark (5.25:1 on white).
const ink = "#000000", paper = "#FFFFFF", muted = "#5C5C5C", accent = "#D0281A";

// Locales come from the layout's generateStaticParams. Next's loader calls this twice: with {} while it
// only enumerates ids for static generation, and with { locale } when it resolves the page metadata and
// the image. Only the second one needs the alt text, so the id is returned on its own in the first.
export async function generateImageMetadata({ params }: { params: Promise<{ locale?: string }> | { locale?: string } }) {
  const { locale } = await params;
  if (locale === undefined) return [{ id: ogImageId, size, contentType }];
  return [{ id: ogImageId, alt: d.ogImageAlt[requireLocale(locale)], size, contentType }];
}
export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const locale = requireLocale((await params).locale);
  // The name with a red dimension line under it, like the annotations on the site: ticks at both ends.
  const tick = { width: 2, height: 22, background: accent, transform: "rotate(45deg)" };
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: paper, color: ink, padding: "56px 64px" }}>
      <div style={{ display: "flex", fontFamily: "JetBrains Mono", fontSize: 22, color: muted }}>{metadataBase.host}</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontFamily: "Host Grotesk", fontSize: 150, lineHeight: 0.92, letterSpacing: "-0.055em" }}>{profile.name}</div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 26, width: 1000 }}>
          <div style={tick} />
          <div style={{ display: "flex", flex: 1, height: 2, background: accent }} />
          <div style={tick} />
        </div>
        <div style={{ display: "flex", fontFamily: "Commissioner", fontSize: 32, lineHeight: 1.35, marginTop: 30, maxWidth: 1000, color: ink }}>{profile.headline[locale]}</div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Host Grotesk", data: display, weight: 600, style: "normal" },
        { name: "Commissioner", data: text, weight: 400, style: "normal" },
        { name: "JetBrains Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
