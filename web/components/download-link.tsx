"use client";

import { useEffect, useState, type ReactNode } from "react";
import s from "./contact-actions.module.css";

/** A download link whose arrow drops into the line when clicked: the browser's own download UI may be easy to
    miss, so the link shows that it did something. The arrow is decoration (aria-hidden); the link text says it. */
export function DownloadLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const [dropped, setDropped] = useState(0);
  useEffect(() => {
    if (!dropped) return;
    const timer = setTimeout(() => setDropped(0), 900);
    return () => clearTimeout(timer);
  }, [dropped]);
  return <a href={href} download type="application/pdf" className={`${s.download} ${className ?? ""}`}
    data-dropped={dropped ? "" : undefined} onClick={() => setDropped((n) => n + 1)}>
    {children}
    <svg className={s.arrow} viewBox="0 0 12 16" aria-hidden="true" focusable="false"><path d="M6 1.5v11M1.5 8.5 6 13l4.5-4.5" /><path d="M1 15h10" /></svg>
  </a>;
}
