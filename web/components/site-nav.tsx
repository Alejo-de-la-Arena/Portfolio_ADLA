"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { dictionary as d, visualUi as ui } from "@/content/dictionary";
import { profile } from "@/content/profile";
import { locales, type Locale } from "@/content/types";

/** Site header: the name goes home, the sections carry the current-page mark (aria-current, drawn as a short
    red rule), and the language switch keeps the same page in the other language. A case study counts as being
    inside Projects. The path is known while prerendering, so the links are in the static HTML. */
export function SiteNav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const home = `/${locale}`;
  const work = `/${locale}/work`;
  const current = pathname === home ? "home" : pathname === work || pathname.startsWith(work + "/") ? "work" : null;
  const suffix = pathname.slice(home.length);
  return <>
    <Link href={home} className="site-brand">{profile.name}</Link>
    <nav aria-label={d.navigation[locale]}>
      <Link href={home} aria-current={current === "home" ? "page" : undefined}>{d.home[locale]}</Link>
      <Link href={work} aria-current={current === "work" ? (pathname === work ? "page" : "true") : undefined}>{d.work[locale]}</Link>
      <Link href={`${home}#contact`}>{ui.contact[locale]}</Link>
      <span className="languages" role="group" aria-label={d.languages[locale]}>
        {locales.map((language) => <Link key={language} href={`/${language}${suffix}`} hrefLang={language} lang={language}
          aria-current={language === locale ? "page" : undefined}
          aria-label={language === "es" ? d.spanish[locale] : d.english[locale]}>{language.toUpperCase()}</Link>)}
      </span>
    </nav>
  </>;
}
