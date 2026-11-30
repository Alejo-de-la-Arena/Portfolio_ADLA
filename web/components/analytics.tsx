"use client";
import { useEffect } from "react";
import { inject } from "@vercel/analytics";

// Vercel Web Analytics without <Analytics /> from "@vercel/analytics/next": that component reads
// useSearchParams, which leaves every page as a partial prerender and breaks ensureStatic's
// "response complete". inject() adds the same script once and tracks client navigations from pushState.
// Renders nothing.

/**
 * Only Vercel production counts visits: not `next dev`, not a local `next start`, not previews.
 * NODE_ENV cannot tell a preview from production; NEXT_PUBLIC_VERCEL_ENV can ("production", "preview" or
 * "development"). It is a Vercel framework environment variable, inlined by Next at build time.
 */
export function injectAnalytics(vercelEnv: string | undefined, injectScript: typeof inject = inject): boolean {
  if (vercelEnv !== "production") return false;
  injectScript({ framework: "next" });
  return true;
}

export function VercelAnalytics() {
  // Must stay a literal process.env.NEXT_PUBLIC_VERCEL_ENV: Next only inlines direct references.
  useEffect(() => { injectAnalytics(process.env.NEXT_PUBLIC_VERCEL_ENV); }, []);
  return null;
}
