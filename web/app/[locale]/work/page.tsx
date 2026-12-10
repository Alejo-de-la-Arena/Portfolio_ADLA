import { profile } from "@/content/profile";
import { dictionary as d, workUi as ui } from "@/content/dictionary";
import { requireLocale } from "@/lib/routing";
import { pageMetadata } from "@/lib/metadata";
import { allWork } from "@/lib/work";
import { WorkBrowser, type WorkCard } from "@/components/work/work-browser";
import s from "./work.module.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/work">) {
  const locale = requireLocale((await params).locale);
  return pageMetadata(locale, "/work", d.work[locale] + d.titleSeparator[locale] + d.siteTitle[locale], profile.headline[locale]);
}

/** Every project, as a carousel or a grid. Each card opens the project's own page. */
export default async function Work({ params }: PageProps<"/[locale]/work">) {
  const locale = requireLocale((await params).locale);
  const cards: WorkCard[] = allWork(locale).map((work) => ({
    slug: work.slug, group: work.page.group, href: work.href, title: work.title, line: work.page.line[locale],
    accent: work.page.accent.light,
    image: { src: work.cover.src, width: work.cover.width, height: work.cover.height, alt: work.cover.alt[locale], blur: work.cover.blur },
    preview: work.page.hoverPreview?.src ?? work.page.gallery.find((item) => item.kind === "video")?.src,
  }));
  return <div className={s.page}>
    <WorkBrowser cards={cards} heading={<h1 className={s.title}>{d.work[locale]}</h1>} strings={{
      filterLabel: ui.filterLabel[locale], viewLabel: ui.viewLabel[locale], carousel: ui.carousel[locale], roleDescription: ui.carouselRole[locale], help: ui.carouselHelp[locale], indexOf: ui.indexOf[locale],
      filters: { all: ui.filterAll[locale], freelance: ui.filterFreelance[locale], zetenta: ui.filterZetenta[locale] },
      views: { slider: ui.viewSlider[locale], grid: ui.viewGrid[locale] },
    }} />
  </div>;
}
