"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { dictionary as d, visualUi as ui } from "@/content/dictionary";
import type { Locale } from "@/content/types";

/** Site navigation with the current section marked (aria-current, drawn as the thick signal underline).
    A case study counts as being inside Projects. */
export function SiteNav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const home = `/${locale}`;
  const work = `/${locale}/work`;
  const current = pathname === home ? "home" : pathname === work || pathname.startsWith(work + "/") ? "work" : null;
  return <nav aria-label={d.navigation[locale]}>
    <Link href={home} aria-current={current === "home" ? "page" : undefined}>{d.home[locale]}</Link>
    <Link href={work} aria-current={current === "work" ? (pathname === work ? "page" : "true") : undefined}>{d.work[locale]}</Link>
    {/* Contact details live on the home, right under the availability line. */}
    <Link href={`${home}#contact`}>{ui.contact[locale]}</Link>
  </nav>;
}
