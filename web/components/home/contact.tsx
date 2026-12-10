import { dictionary as d, visualUi as ui } from "@/content/dictionary";
import { profile } from "@/content/profile";
import type { Locale } from "@/content/types";
import { cvPdfPath } from "@/lib/routes";
import { CopyButton } from "@/components/copy-button";
import { DownloadLink } from "@/components/download-link";
import s from "./contact.module.css";

/** Contact, large and plain: the email set across the width with its copy button, then the profiles and the CV.
    The nav's «Contacto» lands here (#contact). */
export function Contact({ locale }: { locale: Locale }) {
  const [user, domain] = profile.contact.email.split("@");
  return <section id="contact" className={s.contact} aria-labelledby="contact-title" tabIndex={-1}>
    <h2 id="contact-title" className={s.title}>{ui.contact[locale]}</h2>
    <p className={s.lead}>{profile.availability[locale]}</p>
    <div className={s.emailRow}>
      <a href={`mailto:${profile.contact.email}`} className={s.email}><span>{user}</span><wbr /><span>@{domain}</span></a>
      <CopyButton value={profile.contact.email} locale={locale} className={s.copy} />
    </div>
    <ul className={s.links}>
      {profile.contact.links.map((link) => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}
      <li><DownloadLink href={cvPdfPath(locale)}>{d.downloadCv[locale]}</DownloadLink></li>
    </ul>
  </section>;
}
