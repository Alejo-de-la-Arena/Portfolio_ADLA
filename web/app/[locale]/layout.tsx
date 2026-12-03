import { ViewTransition } from "react";
import { locales } from "@/content/types";
import { requireLocale } from "@/lib/routing";
import { textFont, codeFont, displayFont } from "@/lib/fonts";
import { metadataBase } from "@/lib/metadata";
import { LocaleProvider } from "@/components/locale-context";
import { SiteNav } from "@/components/site-nav";
import { VercelAnalytics } from "@/components/analytics";
import "../globals.css";

export const ensureStatic = "navigation";
export const metadata = { metadataBase };
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const locale = requireLocale((await params).locale);
  return <html lang={locale} className={`${textFont.variable} ${codeFont.variable} ${displayFont.variable}`}><body>
    <LocaleProvider locale={locale}>
      <header className="site-header"><SiteNav locale={locale} /></header>
      {/* Route changes crossfade the page (globals.css, .page); the header stays put. */}
      <ViewTransition default="page"><main>{children}</main></ViewTransition>
    </LocaleProvider>
    {/* Vercel Web Analytics, no cookies. See docs/decisiones-next.md. */}
    <VercelAnalytics />
  </body></html>;
}
