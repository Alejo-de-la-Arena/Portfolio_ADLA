import Image from "next/image";
import { dictionary as d } from "@/content/dictionary";
import { profile } from "@/content/profile";
import { cv } from "@/content/cv";
import { heroFacts, heroLead } from "@/content/home";
import { portrait } from "@/content/media";
import type { Locale } from "@/content/types";
import { cvPdfPath } from "@/lib/routes";
import { DownloadLink } from "@/components/download-link";
import s from "./hero.module.css";

/** Who I am, before what I did. Left: name, role, lead, the two actions and the profiles. Right: the portrait,
    annotated like a drawing: three facts from the content, each tied to the photo by a red leader line. The
    leader lines draw once on load (CSS only, no JavaScript); everything else is still, so the name and the
    photo paint at once. */
export function Hero({ locale }: { locale: Locale }) {
  const [first, ...rest] = profile.name.split(" ");
  const facts = heroFacts(locale);
  return <section className={s.hero} aria-labelledby="hero-title">
    <div className={s.text}>
      <h1 id="hero-title" className={s.name}><span>{first}</span> <span>{rest.join(" ")}</span></h1>
      <p className={s.role}>{cv.title.role[locale]}</p>
      <p className={s.lead}>{heroLead[locale]}</p>
      <div className={s.actions}>
        <a href="#proyectos" className="button">{d.viewProjects[locale]}</a>
        <DownloadLink href={cvPdfPath(locale)} className="text-link">{d.downloadCv[locale]}</DownloadLink>
      </div>
      <ul className={s.profiles} aria-label={d.profiles[locale]}>
        {profile.contact.links.map((link) => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}
        <li><a href={`mailto:${profile.contact.email}`}>{d.email[locale]}</a></li>
      </ul>
    </div>
    <figure className={s.figure}>
      <div className={s.photo}>
        <Image src={portrait.src} alt={portrait.alt[locale]} width={portrait.width} height={portrait.height}
          sizes="(min-width: 64rem) 28vw, (min-width: 40rem) 40vw, 58vw" preload />
      </div>
      {/* Facts as a description list: the value is the figure, the label says what it counts. */}
      <dl className={s.facts}>
        {facts.map((fact, i) => <div key={fact.label} className={s.fact} data-at={i}>
          <dt className={s.factLabel}>{fact.label}</dt>
          <dd className={s.factValue}>{fact.value}</dd>
        </div>)}
      </dl>
    </figure>
  </section>;
}
