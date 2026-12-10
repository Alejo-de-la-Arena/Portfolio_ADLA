"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionAllowed } from "@/components/motion/motion";

/** A short silent loop. Nothing is downloaded until it is near the screen (preload="none", poster only); it plays
    while visible and pauses off screen. With reduced motion it never plays by itself: it shows its controls. */
export function LazyVideo({ src, poster, width, height, label, className }: {
  src: string; poster: string; width: number; height: number; label: string; className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const visible = useRef(false);
  const motion = useMotionAllowed();
  const [near, setNear] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setNear(true);
        visible.current = entry.intersectionRatio > 0.35;
        if (!motion || !video.currentSrc) continue;
        if (visible.current) video.play().catch(() => { /* autoplay blocked: the poster stays */ });
        else video.pause();
      }
    }, { rootMargin: "300px 0px", threshold: [0, 0.35] });
    io.observe(video);
    return () => io.disconnect();
  }, [motion]);

  // Sources are added once the clip is near; they need a load(), then it plays if it is already on screen.
  useEffect(() => {
    const video = ref.current;
    if (!near || !video) return;
    video.load();
    if (motion && visible.current) video.play().catch(() => {});
  }, [near, motion]);

  return <video ref={ref} className={className} poster={poster} width={width} height={height} muted loop playsInline
    preload="none" aria-label={label} controls={!motion}>
    {near && <><source src={src + ".webm"} type="video/webm" /><source src={src + ".mp4"} type="video/mp4" /></>}
  </video>;
}
