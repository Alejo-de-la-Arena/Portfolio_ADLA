import { ViewTransition } from "react";
import { locales } from "@/content/types";
import { profile } from "@/content/profile";
import { dictionary as d } from "@/content/dictionary";
import { requireLocale } from "@/lib/routing";
import { textFont, codeFont, displayFont } from "@/lib/fonts";
import { metadataBase } from "@/lib/metadata";
import { LocaleProvider } from "@/components/locale-context";
import { SiteNav } from "@/components/site-nav";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { VercelAnalytics } from "@/components/analytics";
import { themeScript } from "@/lib/theme";
import { introScript } from "@/lib/intro";
import "../globals.css";

export const ensureStatic = "navigation";
export const metadata = { metadataBase };
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const locale = requireLocale((await params).locale);
  // The head script sets data-theme before the first paint (lib/theme.ts), so <html> differs from the server
  // render by that attribute alone: suppressHydrationWarning covers only this element, not its children.
  return <html lang={locale} className={`${displayFont.variable} ${textFont.variable} ${codeFont.variable}`} suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /><script dangerouslySetInnerHTML={{ __html: introScript }} /></head>
    <body id="top">
    <LocaleProvider locale={locale}>
      <header className="site-header"><SiteNav locale={locale} /></header>
      {/* Route changes crossfade the page (globals.css, .page); the header stays put. */}
      <ViewTransition default="page"><main>{children}</main></ViewTransition>
      <footer className="site-footer">
        <p>{profile.availability[locale]}</p>
        <a href="#top">{d.backToTop[locale]}</a>
      </footer>
    </LocaleProvider>
    <SmoothScroll />
    {/* Vercel Web Analytics, no cookies. See docs/decisiones-next.md. */}
    <VercelAnalytics />
  </body></html>;
}
