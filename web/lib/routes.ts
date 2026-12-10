import { caseStudies } from "../content/case-studies.ts";
import { locales } from "../content/types.ts";
import { mediaImages } from "../content/media.ts";
export const contentSuffixes = ["", "/work", ...caseStudies.map((study) => "/work/" + study.slug)];
export const contentPaths = locales.flatMap((locale) => contentSuffixes.map((suffix) => "/" + locale + suffix));
export const workImagePaths = [...new Set([...caseStudies.flatMap(study => [study.cover, ...study.gallery]), ...mediaImages].map(image => image.src))];
// Open Graph card per locale (app/[locale]/opengraph-image.tsx, generateImageMetadata id). Proxy lets these through.
export const ogImageId = "card";
export const ogImagePath = (locale: string) => "/" + locale + "/opengraph-image/" + ogImageId;
export const ogImagePaths = locales.map(ogImagePath);
// CV page (app/[locale]/cv): noindex, outside the sitemap and contentPaths; scripts/generate-cv.mjs prints it to PDF.
export const cvSuffix = "/cv";
export const cvPaths = locales.map((locale) => "/" + locale + cvSuffix);
// Static PDFs in public/cv/, each with its exact exception in the Proxy matcher.
export const cvPdfPath = (locale: string) => "/cv/alejo-de-la-arena-cv-" + locale + ".pdf";
export const cvPdfPaths = locales.map(cvPdfPath);
