"use client";

import { useEffect, useRef, useState } from "react";
import s from "./work-browser.module.css";

/** Mounted only by an intentional hover/focus. A failed or blocked video leaves the real screenshot visible. */
export function HoverVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && document.visibilityState === "visible") video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => { observer.disconnect(); video.pause(); };
  }, []);

  return <video ref={ref} className={s.preview} data-ready={ready || undefined} aria-hidden="true" tabIndex={-1}
    muted loop playsInline preload="none" onPlaying={() => setReady(true)} onError={() => setReady(false)}>
    <source src={src + ".webm"} type="video/webm" />
    <source src={src + ".mp4"} type="video/mp4" />
  </video>;
}
