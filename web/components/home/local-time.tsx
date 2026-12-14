"use client";

import { useSyncExternalStore } from "react";
import type { Locale } from "@/content/types";

/** The time now in a given zone. The server and the first client render show nothing (the slot keeps its width), so
    there is no mismatch to hydrate; the time appears right after and moves on once a minute. */
function subscribe(onChange: () => void) {
  let timer = 0;
  const schedule = () => { timer = window.setTimeout(() => { onChange(); schedule(); }, 60_000 - (Date.now() % 60_000) + 50); };
  schedule();
  return () => clearTimeout(timer);
}

export function LocalTime({ timeZone, locale, className }: { timeZone: string; locale: Locale; className?: string }) {
  // One snapshot per minute: a string, so React sees no change between renders within the same minute.
  const text = useSyncExternalStore(
    subscribe,
    () => new Intl.DateTimeFormat(locale === "es" ? "es-AR" : "en-US", { timeZone, hour: "2-digit", minute: "2-digit", hour12: locale === "en" }).format(new Date()),
    () => "",
  );
  return <time className={className} suppressHydrationWarning data-ready={text ? "" : undefined}>{text || "00:00"}</time>;
}
