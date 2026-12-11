import { dictionary as d, visualUi as ui } from "@/content/dictionary";
import { contactUi } from "@/content/home";
import { profile } from "@/content/profile";
import type { Locale } from "@/content/types";
import { cvPdfPath } from "@/lib/routes";
import { CopyButton } from "@/components/copy-button";
import { DownloadLink } from "@/components/download-link";
import { LocalTime } from "./local-time";
import s from "./contact.module.css";

/** Contact as a short sheet: on the left the way in (the address at the scale of a heading, its copy button and the
    actions), on the right the details a recruiter looks for (availability, time zone with the time there, type of
    role). A red rule under the title is drawn as the section comes into view. The nav's «Contacto» lands here. */
export function Contact({ locale }: { locale: Locale }) {
  const [user, domain] = profile.contact.email.split("@");
  const { sheet } = profile;
  return <section id="contact" className={s.contact} aria-labelledby="contact-title" tabIndex={-1}>
    <h2 id="contact-title" className={s.title} data-parallax="title">{ui.contact[locale]}</h2>
    <span className={s.rule} aria-hidden="true" />
    <div className={s.layout}>
      <div className={s.way}>
        <p className={s.lead}>{contactUi.lead[locale]}</p>
        <div className={s.emailRow}>
          <a href={`mailto:${profile.contact.email}`} className={s.email}><span>{user}</span><wbr /><span>@{domain}</span></a>
          <CopyButton value={profile.contact.email} locale={locale} className={s.copy} />
        </div>
        <ul className={s.actions} aria-label={d.profiles[locale]}>
          <li><DownloadLink href={cvPdfPath(locale)} className={s.primary}>{d.downloadCv[locale]}</DownloadLink></li>
          {profile.contact.links.map((link) => <li key={link.href}><a href={link.href} className={s.action}>{link.label}</a></li>)}
        </ul>
      </div>
      <dl className={s.sheet} aria-label={contactUi.sheet[locale]}>
        <div className={s.item}><dt>{contactUi.availability[locale]}</dt><dd>{sheet.status[locale]}</dd></div>
        <div className={s.item}><dt>{contactUi.timeZone[locale]}</dt>
          <dd>{sheet.place} · {sheet.utc}<span className={s.clock}><LocalTime timeZone={sheet.timeZone} locale={locale} className={s.time} /><span className={s.clockLabel}>{contactUi.localTime[locale]}</span></span></dd></div>
        <div className={s.item}><dt>{contactUi.role[locale]}</dt><dd>{sheet.role[locale]}</dd></div>
      </dl>
    </div>
  </section>;
}
