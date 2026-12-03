"use client";

import { useEffect, useState } from "react";
import { visualUi as ui } from "@/content/dictionary";
import type { Locale } from "@/content/types";
import s from "./contact-actions.module.css";

/** Copies a value to the clipboard and says so in a polite live region; reports failure with a way out.
    Both labels share one grid cell, so the button keeps its width when the label changes; on success it turns
    signal orange and draws a check. */
export function CopyButton({ value, locale, className }: { value: string; locale: Locale; className?: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 4000);
    return () => clearTimeout(timer);
  }, [status]);
  const copied = status === "copied";
  return <>
    <button type="button" className={`${s.copy} ${className ?? ""}`} data-state={status} onClick={async () => {
      try { await navigator.clipboard.writeText(value); setStatus("copied"); }
      catch { setStatus("failed"); }
    }}>
      <span className={s.label} data-active={copied ? undefined : ""}>{ui.copyEmail[locale]}</span>
      <span className={s.label} data-active={copied ? "" : undefined}>
        <svg className={s.check} viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 8.5l3.5 3.5 7.5-8" pathLength={1} /></svg>
        {ui.emailCopied[locale]}
      </span>
    </button>
    <span role="status" className="visually-hidden">
      {copied ? ui.emailCopied[locale] : status === "failed" ? ui.copyFailed[locale] : ""}
    </span>
    {status === "failed" && <span data-copy-failed="">{ui.copyFailed[locale]}</span>}
  </>;
}
