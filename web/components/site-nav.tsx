"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { dictionary as d, themeUi, visualUi as ui } from "@/content/dictionary";
import { profile } from "@/content/profile";
import { locales, type Locale } from "@/content/types";
import { ThemeToggle } from "@/components/theme-toggle";

const MENU = "site-menu";

/** Site header: the name goes home, the sections carry the current-page mark (aria-current, drawn as a short
    red rule), the language switch keeps the same page in the other language, and the theme switch sits at the
    end. The header is fixed and turns compact, with a hairline, once the page is scrolled.
    On phones the sections and languages move into a native popover menu that rises from the bottom edge, within
    reach of the thumb, with large targets and its own theme switch; it works before hydration and without
    JavaScript. A case study counts as being inside Projects. The path is known while prerendering, so the links
    are in the static HTML. */
export function SiteNav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const home = `/${locale}`;
  const work = `/${locale}/work`;
  const current = pathname === home ? "home" : pathname === work || pathname.startsWith(work + "/") ? "work" : null;
  const suffix = pathname.slice(home.length);

  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!header) return;
    let frame = 0;
    const update = () => { frame = 0; header.toggleAttribute("data-compact", window.scrollY > 16); };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  // A link in the phone menu navigates without reloading, so the menu closes itself.
  const close = () => {
    const menu = document.getElementById(MENU);
    if (menu?.matches(":popover-open")) menu.hidePopover();
  };

  return <>
    <Link href={home} className="site-brand">{profile.name}</Link>
    <div className="site-tools">
      <nav id={MENU} className="site-menu" popover="auto" aria-label={d.navigation[locale]}>
        <span className="site-links">
          <Link href={home} onClick={close} aria-current={current === "home" ? "page" : undefined}>{d.home[locale]}</Link>
          <Link href={work} onClick={close} aria-current={current === "work" ? (pathname === work ? "page" : "true") : undefined}>{d.work[locale]}</Link>
          <Link href={`${home}#contact`} onClick={close}>{ui.contact[locale]}</Link>
        </span>
        <span className="languages" role="group" aria-label={d.languages[locale]}>
          {locales.map((language) => <Link key={language} href={`/${language}${suffix}`} hrefLang={language} lang={language}
            aria-current={language === locale ? "page" : undefined}
            aria-label={language === "es" ? d.spanish[locale] : d.english[locale]}>{language.toUpperCase()}</Link>)}
        </span>
        <span className="menu-foot">
          <ThemeToggle locale={locale} withText className="menu-theme" />
          <button type="button" className="menu-close" popoverTarget={MENU} popoverTargetAction="hide">{themeUi.closeMenu[locale]}</button>
        </span>
      </nav>
      <ThemeToggle locale={locale} className="bar-theme" />
      <button type="button" className="menu-button" popoverTarget={MENU}>{themeUi.menu[locale]}</button>
    </div>
  </>;
}
