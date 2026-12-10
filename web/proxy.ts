import { NextResponse, type NextRequest } from "next/server";
import { preferredLocale, isLocale } from "@/lib/locale";
import { contentPaths, cvPaths, ogImagePaths, workImagePaths, workVideoPaths } from "@/lib/routes";
import { notFoundDocuments, globalNotFoundDocument } from "@/lib/not-found-document";
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  if (workImagePaths.includes(url.pathname) || workVideoPaths.includes(url.pathname) || ogImagePaths.includes(url.pathname)) return NextResponse.next();
  if (url.pathname === "/") {
    url.pathname = "/" + preferredLocale(request.headers.get("accept-language"));
    const response = NextResponse.redirect(url, 307);
    response.headers.set("Vary", "Accept-Language");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  const locale = url.pathname.split("/")[1];
  if (isLocale(locale)) {
    if (contentPaths.includes(url.pathname) || cvPaths.includes(url.pathname)) return NextResponse.next();
    // Workaround vercel/next.js#100596: notFound() en segmentos dinámicos devuelve un body vacío (sin lang ni texto). Quitar cuando Next lo corrija; ver docs/decisiones-next.md.
    return notFound(notFoundDocuments[locale]);
  }
  // No reescribir a /_not-found: Vercel sirve ese prerender con 200 (next start da 404). Ver docs/decisiones-next.md.
  return notFound(globalNotFoundDocument);
}
function notFound(html: string) {
  return new NextResponse(html, {
    status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
// Only existing public files bypass Proxy; never exclude all /fonts/ or file extensions.
// _next/ and _vercel/ (Web Analytics: /_vercel/insights/*) belong to the framework and the platform.
// Los PDF del CV (public/cv/) tienen su excepción exacta por idioma.
// robots.txt y sitemap.xml son rutas de metadata de Next con su excepción exacta; otros íconos y opengraph-image necesitan la suya cuando se agreguen.
// Matcher must be a literal so Next can analyze it at build time.
export const config = {
  matcher: ["/((?!_next/|_vercel/|fonts/(?:host-grotesk-latin\\.woff2|commissioner-latin\\.woff2|jetbrains-mono-latin\\.woff2|Host-Grotesk-OFL\\.txt|Commissioner-OFL\\.txt|JetBrains-Mono-OFL\\.txt|README\\.md)$|error-document\\.css$|favicon\\.ico$|icon\\.svg$|robots\\.txt$|sitemap\\.xml$|cv/alejo-de-la-arena-cv-(?:es|en)\\.pdf$).*)"],
};
