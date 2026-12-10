"use client";

import { useEffect } from "react";

/* The project the visitor last opened or looked at, for this tab only. /work starts on it, so coming back
   from a project page (or from a chain of «Next project») leaves the carousel where the visitor was. */
const KEY = "work:last";

export function rememberProject(slug: string) {
  try { sessionStorage.setItem(KEY, slug); } catch { /* storage unavailable */ }
}
export function recallProject(): string | null {
  try { return sessionStorage.getItem(KEY); } catch { return null; }
}

/** Mounted on each project page. */
export function RememberProject({ slug }: { slug: string }) {
  useEffect(() => rememberProject(slug), [slug]);
  return null;
}
