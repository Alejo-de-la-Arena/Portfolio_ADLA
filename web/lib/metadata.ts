import type { Metadata } from "next";
import { dictionary as d } from "@/content/dictionary";
import { profile } from "@/content/profile";
import { ogImagePath } from "@/lib/routes";
import type { Locale } from "@/content/types";

/** The previous portfolio; it only redirects here (docs/etapa-9-plan.md, 9.1). */
const previousHost = "portfolio-adla.vercel.app";
const localHosts = ["localhost", "127.0.0.1", "[::1]"];

/**
 * Origin for canonical, hreflang, sitemap, robots and og:url. On Vercel (VERCEL=1, set in every build there,
 * production and preview) SITE_URL is required and must be a public origin: a build that would publish
 * localhost or the previous portfolio's URL fails. The localhost fallback is for local development only.
 */
export function resolveSiteUrl(env: { SITE_URL?: string; VERCEL?: string }): URL {
  const onVercel = env.VERCEL === "1";
  if (!env.SITE_URL) {
    if (onVercel) throw new Error("SITE_URL is required on Vercel");
    return new URL("http://localhost:3000");
  }
  const url = new URL(env.SITE_URL);
  if (!["http:", "https:"].includes(url.protocol) || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("SITE_URL must be an HTTP(S) origin without a path, query or hash");
  }
  if (onVercel && localHosts.includes(url.hostname)) throw new Error("SITE_URL cannot be localhost on Vercel");
  if (onVercel && url.hostname === previousHost) throw new Error("SITE_URL cannot be the previous portfolio (" + previousHost + ")");
  return url;
}

export const metadataBase = resolveSiteUrl({ SITE_URL: process.env.SITE_URL, VERCEL: process.env.VERCEL });
export const ogImageSize = { width: 1200, height: 630 };
export function pageMetadata(locale: Locale, suffix: string, title: string, description: string): Metadata {
  const path = "/" + locale + suffix;
  return {
    metadataBase, title, description,
    alternates: {
      canonical: path,
      languages: { es: "/es" + suffix, en: "/en" + suffix, "x-default": "/es" + suffix },
    },
    openGraph: {
      type: "website", url: path, title, description, siteName: profile.name,
      locale: locale === "es" ? "es_AR" : "en_US",
      alternateLocale: locale === "es" ? "en_US" : "es_AR",
      images: [{ url: ogImagePath(locale), ...ogImageSize, type: "image/png", alt: d.ogImageAlt[locale] }],
    },
    // The card is app/[locale]/opengraph-image.tsx; X falls back to og:image.
    twitter: { card: "summary_large_image" },
  };
}
