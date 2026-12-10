// Run only on reviewed capture reports: node scripts/optimize-hover-previews.mjs <report.json> [...]
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const reports = process.argv.slice(2);
if (!reports.length) throw new Error("Pass reviewed capture reports");
const ffmpeg = process.env.FFMPEG ?? "ffmpeg";
const manifestPath = "content/work-media.generated.ts";
const previous = await readFile(manifestPath, "utf8");
const prefix = previous.split("export const workMedia")[0];
const manifest = JSON.parse(previous.slice(previous.indexOf("= {", previous.indexOf("export const workMedia")) + 2).replace(/;\s*$/, ""));
for (const report of reports) {
  for (const entry of JSON.parse(await readFile(report, "utf8"))) {
    if (entry.error || !entry.video) throw new Error("Unusable capture: " + entry.slug);
    if (!["manantial", "exagon-impact", "fefe-bakes"].includes(entry.slug)) throw new Error("Unexpected capture slug");
    const dir = join("public/work", entry.slug);
    await mkdir(dir, { recursive: true });
    const base = join(dir, "hover");
    const input = ["-y", "-loglevel", "error", "-sseof", "-9", "-i", entry.video, "-an", "-vf", "scale=960:-2,fps=30"];
    execFileSync(ffmpeg, [...input, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "42", "-row-mt", "1", base + ".webm"]);
    execFileSync(ffmpeg, [...input, "-c:v", "libx264", "-crf", "30", "-pix_fmt", "yuv420p", "-movflags", "+faststart", base + ".mp4"]);
    const poster = execFileSync(ffmpeg, ["-loglevel", "error", "-i", base + ".mp4", "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"]);
    const info = await sharp(poster).webp({ quality: 82 }).toFile(base + "-poster.webp");
    const blur = await sharp(poster).resize({ width: 16 }).blur(0.6).webp({ quality: 40 }).toBuffer();
    manifest[`/work/${entry.slug}/hover-poster.webp`] = { width: info.width, height: info.height, blur: "data:image/webp;base64," + blur.toString("base64") };
    console.log(entry.slug + ": optimized silent preview");
  }
}
const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(manifestPath, prefix + "export const workMedia: Readonly<Record<string, MediaFile>> = " + JSON.stringify(sorted, null, 2) + ";\n");
