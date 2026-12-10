import type { NextConfig } from "next";
const config: NextConfig = {
  cacheComponents: true,
  partialPrefetching: false,
  experimental: { globalNotFound: true },
  // AVIF first, WebP for browsers without it; the originals in public/work are WebP (docs/decisiones-next.md).
  images: { formats: ["image/avif", "image/webp"] },
};
export default config;
