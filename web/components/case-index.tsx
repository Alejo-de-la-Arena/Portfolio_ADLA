import Image from "next/image";
import Link from "next/link";
import type { CaseStudy, Locale } from "@/content/types";
import styles from "./case-index.module.css";

/** The case studies in their content order: the cover screenshot, the client as title, what was built and the
    summary. The title is the link; the image repeats it for the pointer only. */
export function CaseIndex({ studies, locale, headingLevel = 3 }: { studies: readonly CaseStudy[]; locale: Locale; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return <ul className={styles.index}>
    {[...studies].sort((a, b) => a.order - b.order).map((study) => {
      const href = `/${locale}/work/${study.slug}`;
      const [client, ...rest] = study.title[locale].split(": ");
      return <li key={study.slug} className={styles.item}>
        <Link href={href} className={styles.media} tabIndex={-1} aria-hidden="true">
          <Image src={study.cover.src} alt="" width={study.cover.width} height={study.cover.height} sizes="(min-width: 64rem) 40vw, 92vw" />
        </Link>
        <div className={styles.text}>
          <Heading className={styles.title}><Link href={href}>{client}</Link>{rest.length > 0 && <span className={styles.what}><span className="visually-hidden">: </span>{rest.join(": ")}</span>}</Heading>
          <p className={styles.summary}>{study.summary[locale]}</p>
        </div>
      </li>;
    })}
  </ul>;
}
