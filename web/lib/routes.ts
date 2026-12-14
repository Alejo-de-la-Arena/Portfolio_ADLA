import { caseStudies } from "../content/case-studies.ts";
import { locales } from "../content/types.ts";
import { mediaImages } from "../content/media.ts";
import { workPages } from "../content/work.ts";
import { workMedia } from "../content/work-media.generated.ts";
// Every project has its page (content/work.ts), case study or not.
export const contentSuffixes = ["", "/work", ...workPages.map((page) => "/work/" + page.slug)];
export const contentPaths = locales.flatMap((locale) => contentSuffixes.map((suffix) => "/" + locale + suffix));
export const workImagePaths = [...new Set([...caseStudies.flatMap(study => [study.cover, ...study.gallery]), ...mediaImages].map(image => image.src).concat(Object.keys(workMedia)))];
// Scroll clips of the project pages: each video item has a .webm and an .mp4 next to its poster.
export const workVideoPaths = [...new Set(workPages.flatMap((page) => [
  ...page.gallery.flatMap((item) => item.kind === "video" ? [item.src + ".webm", item.src + ".mp4"] : []),
  ...(page.hoverPreview ? [page.hoverPreview.src + ".webm", page.hoverPreview.src + ".mp4"] : []),
]))];
// Open Graph card per locale (app/[locale]/opengraph-image.tsx, generateImageMetadata id). Proxy lets these through.
export const ogImageId = "card";
export const ogImagePath = (locale: string) => "/" + locale + "/opengraph-image/" + ogImageId;
export const ogImagePaths = locales.map(ogImagePath);
// CV page (app/[locale]/cv): indexable, outside the sitemap and contentPaths; scripts/generate-cv.mjs prints it to PDF.
export const cvSuffix = "/cv";
export const cvPaths = locales.map((locale) => "/" + locale + cvSuffix);
// Static PDFs in public/cv/, each with its exact exception in the Proxy matcher.
export const cvPdfPath = (locale: string) => "/cv/alejo-de-la-arena-cv-" + locale + ".pdf";
export const cvPdfPaths = locales.map(cvPdfPath);
