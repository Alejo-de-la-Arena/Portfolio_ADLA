import { caseStudies } from "./case-studies";
import { profile } from "./profile";
import { employments, projectEntries } from "./projects";
import type { ISODate, Locale, Period, Text } from "./types";

// CV text supplied by Alejo on 2026-11-30, with his cuts and corrections of the same day; it is the source
// of truth for the published PDFs. No phone number: the PDF is public (docs/cv-contraste.md).
// Dates are not stored here: each entry points to its case study, project or employment and takes its
// period from there. content/fixtures/cv-{es,en}.txt hold the literal text; cv.test.ts checks both.

/** Where an entry's period comes from. */
export type CvSource =
  | { kind: "case-study"; slug: string }
  | { kind: "project"; slug: string }
  | { kind: "employment"; employer: string };

export type CvEntry = {
  source: CvSource;
  company: string;
  role: Text;
  intro: Text;
  bullets: readonly Text[];
  /** Bullets about one project of the employer, prefixed with that project's client name. */
  projects?: readonly { slug: string; text: Text }[];
  stack: readonly string[];
};

/** Published origin, written into the static PDF; see docs/etapa-9-plan.md. */
export const cvSiteUrl = "https://adla-portfolio.vercel.app";

export const cv = {
  name: profile.name,
  title: {
    role: { es: "Desarrollador full-stack", en: "Full-Stack Developer" },
    stack: ["React", "TypeScript", "Next.js", "Supabase"],
  },
  location: "Buenos Aires, Argentina (UTC−3)",
  email: profile.contact.email,
  // The site with its trailing slash, as browsers normalize it.
  links: [cvSiteUrl + "/", ...profile.contact.links.map((link) => link.href)],
  summary: {
    heading: { es: "Perfil", en: "Summary" },
    body: {
      es: "Desarrollador full-stack que construye aplicaciones web en producción desde abril de 2024. Hice una plataforma de e-commerce que procesó más de 1.000 pedidos, paneles que los clientes operan sin depender de un desarrollador e integraciones con pasarelas de pago, operadores logísticos y CRMs. Me enfoco en lo que se rompe en producción: confirmación de pagos, reintentos, permisos y reglas de datos aplicadas en la base. Hoy profundizando en Go y sistemas con IA.",
      en: "Full-stack developer building production web apps since April 2024. I've shipped an e-commerce platform that processed 1,000+ orders, admin panels clients run on their own without a developer in the loop, and integrations with payment gateways, shipping carriers and CRMs. I focus on the parts that break in production: payment confirmation, retries, permissions and data rules enforced in the database. Currently going deeper into Go and AI systems.",
    },
  },
  freelance: {
    /** {since} is the earliest freelance period start, formatted like the entry dates. */
    heading: { es: "Experiencia: freelance (desde {since})", en: "Experience: Freelance (since {since})" },
    entries: [
      {
        source: { kind: "case-study", slug: "solution" },
        company: "Solution Perfumes",
        role: { es: "Desarrollador full-stack", en: "Full-Stack Developer" },
        intro: {
          es: "E-commerce a medida que reemplazó a Tienda Nube, para los canales minorista y mayorista. En producción de abril a octubre de 2026: la marca pasó de ~80 a ~300 pedidos mensuales, y a mediados de septiembre la plataforma había procesado 1.086 pedidos de 1.006 compradores únicos. Después, el cliente migró a Shopify por sus cambios de logística.",
          en: "Custom e-commerce platform that replaced Tienda Nube, for both retail and wholesale. In production from April to October 2026: the brand went from ~80 to ~300 monthly orders, and by mid-September the platform had processed 1,086 orders from 1,006 unique buyers. The client later moved to Shopify to make carrier changes easier.",
        },
        bullets: [
          {
            es: "Checkout con Mercado Pago donde el pago se confirma desde el servidor con Mercado Pago, nunca por la redirección; webhooks verificados con HMAC.",
            en: "Mercado Pago checkout where payments are confirmed server-side with Mercado Pago, never by the redirect; HMAC-verified webhooks.",
          },
          {
            es: "Integración con Correo Argentino (cotización, retiro en sucursal, despacho y tracking): reintentos solo ante errores de red, nunca ante 5xx, para reducir envíos duplicados.",
            en: "Correo Argentino integration (quotes, branch pickup, dispatch, tracking): retries only on network errors, never on 5xx, to reduce duplicate shipments.",
          },
          {
            es: "Meta Conversions API desde el servidor con deduplicación de eventos, y validación de stock en el servidor antes de crear pedidos.",
            en: "Server-side Meta Conversions API with event deduplication, and server-side stock checks before creating orders.",
          },
        ],
        stack: ["React", "Vite", "Node.js/Express", "Supabase (Postgres)", "Mercado Pago", "Cloudflare R2"],
      },
      {
        source: { kind: "case-study", slug: "format" },
        company: "FORMAT",
        role: { es: "Diseñador y desarrollador full-stack", en: "Designer & Full-Stack Developer" },
        intro: {
          es: "Sitio para un ciclo de música electrónica de Buenos Aires donde cada Season mensual trae su propia identidad visual, derivada de los datos.",
          en: "Website for a Buenos Aires electronic music series where each monthly Season brings its own visual identity, derived from data.",
        },
        bullets: [
          {
            es: "Panel que los organizadores operan por su cuenta (Seasons, fechas, lineups, contenido), con Server Actions y revalidación de rutas, sin redeploys.",
            en: "Admin panel the organizers run on their own (seasons, dates, lineups, media), using Server Actions and route revalidation, with no redeploys.",
          },
          {
            es: "Escritura restringida a administradores con RLS en Postgres y verificada otra vez en cada Server Action; suite de Playwright contra un Supabase local.",
            en: "Admin-only writes enforced by Postgres RLS and re-checked in every server action; Playwright suite against a local Supabase stack.",
          },
          {
            es: "Shader GLSL propio (Three.js) que dibuja una trama halftone según la Season activa.",
            en: "Custom GLSL halftone shader (Three.js) driven by the active Season.",
          },
        ],
        stack: ["Next.js 15", "React 19", "TypeScript", "Supabase", "Three.js", "Playwright"],
      },
      {
        source: { kind: "case-study", slug: "don-teofilo-amoblamientos" },
        company: "Don Teófilo Amoblamientos",
        role: { es: "Diseñador y desarrollador full-stack", en: "Designer & Full-Stack Developer" },
        intro: {
          es: "Marca, sitio y panel para una carpintería a medida; definí el alcance a partir de un pedido abierto.",
          en: "Brand identity, website and admin panel for a custom carpentry shop, scoped by me from an open brief.",
        },
        bullets: [
          {
            es: "Planos SVG generados desde datos en milímetros; reglas de visibilidad aplicadas en la base de datos con RLS.",
            en: "SVG elevation drawings generated from millimeter data; visibility rules enforced in the database with RLS.",
          },
        ],
        stack: ["React", "Vite", "Supabase"],
      },
    ] satisfies readonly CvEntry[],
    otherClients: {
      label: { es: "Otros clientes", en: "Other clients" },
      /** Project slugs; the client name comes from projects.ts. */
      slugs: ["renova-tu-cocina", "espacio-boa", "mdvproyectos", "fefe-bakes", "kyriazis"],
      notes: { kyriazis: "San Francisco" } as Readonly<Record<string, string>>,
    },
  },
  employment: {
    heading: { es: "Experiencia: relación de dependencia", en: "Experience: Employment" },
    entries: [
      {
        source: { kind: "employment", employer: "Zetenta" },
        company: "Zetenta",
        role: { es: "Web Developer", en: "Web Developer" },
        intro: {
          es: "Agencia de servicios web; más de 10 proyectos en simultáneo junto a diseñadores y PMs.",
          en: "Web agency; 10+ concurrent projects with designers and PMs.",
        },
        bullets: [],
        projects: [
          {
            slug: "manantial",
            text: {
              es: "sitio de más de 45 páginas desde Figma con Gutenberg y ACF, editable por completo por el equipo del cliente.",
              en: "45+ page site built from Figma with Gutenberg and ACF, fully editable by the client's team.",
            },
          },
          {
            slug: "go-building",
            text: {
              es: "formularios integrados con los pipelines de Kommo CRM.",
              en: "lead forms integrated with Kommo CRM pipelines.",
            },
          },
        ],
        stack: ["WordPress", "PHP", "JavaScript", "Sass", "ACF"],
      },
    ] satisfies readonly CvEntry[],
  },
  skills: {
    heading: { es: "Habilidades", en: "Skills" },
    groups: [
      { label: { es: "Lenguajes", en: "Languages" }, items: { es: "TypeScript, JavaScript, PHP, SQL; Go (aprendiendo)", en: "TypeScript, JavaScript, PHP, SQL; Go (learning)" } },
      { label: { es: "Frontend", en: "Frontend" }, items: { es: "React, Next.js (App Router), Tailwind CSS, Framer Motion, Three.js/GLSL", en: "React, Next.js (App Router), Tailwind CSS, Framer Motion, Three.js/GLSL" } },
      { label: { es: "Backend y datos", en: "Backend & data" }, items: { es: "Node.js, Express, Supabase/PostgreSQL (RLS), APIs REST, webhooks", en: "Node.js, Express, Supabase/PostgreSQL (RLS), REST APIs, webhooks" } },
      { label: { es: "Integraciones", en: "Integrations" }, items: { es: "Mercado Pago, Correo Argentino, Meta Conversions API, Kommo CRM, Resend", en: "Mercado Pago, Correo Argentino, Meta Conversions API, Kommo CRM, Resend" } },
      { label: { es: "Testing y herramientas", en: "Testing & tooling" }, items: { es: "Vitest, Playwright, Git/GitHub, Vercel, Cloudflare", en: "Vitest, Playwright, Git/GitHub, Vercel, Cloudflare" } },
    ],
  },
  education: {
    heading: { es: "Educación", en: "Education" },
    degree: { es: "Tecnicatura Universitaria en Programación de Sistemas, UCES, Buenos Aires", en: "Associate Degree in Systems Programming, UCES, Buenos Aires" },
    // Years only and not on the site, so it stays as text.
    dates: { es: "2024–2027 (prevista)", en: "2024–2027 (expected)" },
  },
  languages: {
    label: { es: "Idiomas", en: "Languages" },
    value: { es: "español (nativo), inglés (B2)", en: "Spanish (native), English (B2)" },
  },
  present: { es: "actualidad", en: "present" },
} as const;

export function cvPeriod(source: CvSource): Period & { end: ISODate | null } {
  const period = source.kind === "case-study" ? caseStudies.find((study) => study.slug === source.slug)?.period
    : source.kind === "project" ? projectEntries.find((entry) => entry.slug === source.slug)?.period
    : employments.find((job) => job.employer === source.employer)?.period;
  if (!period) throw new Error("CV source without a period: " + JSON.stringify(source));
  return { start: period.start, end: period.end ?? null };
}

export function projectClient(slug: string): string {
  const entry = projectEntries.find((item) => item.slug === slug);
  if (!entry) throw new Error("Unknown project: " + slug);
  return entry.client;
}

/** Earliest start among freelance work (case studies and projects without an employer). */
export function freelanceSince(): ISODate {
  const starts = [...caseStudies.map((study) => study.period.start), ...projectEntries.flatMap((entry) => entry.employer ? [] : entry.period ? [entry.period.start] : [])];
  return [...starts].sort()[0];
}

/** "feb." / "Feb": the first three letters of the month name from Intl, with a period in Spanish. */
function shortMonth(value: ISODate, locale: Locale): string {
  const [year, month] = value.split("-").map(Number);
  const name = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(Date.UTC(year, month - 1, 1));
  return name.slice(0, 3) + (locale === "es" ? "." : "");
}
const year = (value: ISODate) => value.slice(0, 4);

export function formatCvMonth(value: ISODate, locale: Locale): string {
  return shortMonth(value, locale) + " " + year(value);
}

/** "Feb–Sep 2026", "Aug 2026 – present", "Nov 2024 – Apr 2025". */
export function formatCvPeriod(period: Period & { end: ISODate | null }, locale: Locale): string {
  if (period.end === null) return formatCvMonth(period.start, locale) + " – " + cv.present[locale];
  if (period.start === period.end) return formatCvMonth(period.start, locale);
  if (year(period.start) === year(period.end)) return shortMonth(period.start, locale) + "–" + formatCvMonth(period.end, locale);
  return formatCvMonth(period.start, locale) + " – " + formatCvMonth(period.end, locale);
}

/** The CV links each entry that has a case study to its page, in the CV's language. */
export function cvEntryUrl(entry: CvEntry, locale: Locale): string | null {
  return entry.source.kind === "case-study" ? cvSiteUrl + "/" + locale + "/work/" + entry.source.slug : null;
}

/** Every link the PDF must carry, in reading order. */
export function cvLinks(locale: Locale): string[] {
  return ["mailto:" + cv.email, ...cv.links, ...[...cv.freelance.entries, ...cv.employment.entries].flatMap((entry) => cvEntryUrl(entry, locale) ?? [])];
}

/** "https://www.linkedin.com/in/x/" → "linkedin.com/in/x". */
export function displayUrl(href: string): string {
  return href.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
}

export const cvEntryHeading = (entry: CvEntry, locale: Locale) =>
  entry.company + ": " + entry.role[locale] + " | " + formatCvPeriod(cvPeriod(entry.source), locale);
export const cvStackLine = (stack: readonly string[]) => "Stack: " + stack.join(", ") + ".";
export const cvOtherClients = (locale: Locale) => cv.freelance.otherClients.label[locale] + ": " + cv.freelance.otherClients.slugs
  .map((slug) => projectClient(slug) + (cv.freelance.otherClients.notes[slug] ? " (" + cv.freelance.otherClients.notes[slug] + ")" : "")).join(", ") + ".";

/** The CV as plain text in reading order: what a copy-paste or an ATS should get from the PDF. */
export function cvLines(locale: Locale): string[] {
  const entry = (item: CvEntry) => [
    cvEntryHeading(item, locale),
    item.intro[locale],
    ...item.bullets.map((bullet) => bullet[locale]),
    ...(item.projects ?? []).map((project) => projectClient(project.slug) + ": " + project.text[locale]),
    cvStackLine(item.stack),
  ];
  return [
    cv.name.toUpperCase(),
    [cv.title.role[locale], ...cv.title.stack].join(" · "),
    [cv.location, cv.email].join(" · "),
    cv.links.map(displayUrl).join(" · "),
    cv.summary.heading[locale],
    cv.summary.body[locale],
    cv.freelance.heading[locale].replace("{since}", formatCvMonth(freelanceSince(), locale)),
    ...cv.freelance.entries.flatMap(entry),
    cvOtherClients(locale),
    cv.employment.heading[locale],
    ...cv.employment.entries.flatMap(entry),
    cv.skills.heading[locale],
    ...cv.skills.groups.map((group) => group.label[locale] + ": " + group.items[locale]),
    cv.education.heading[locale],
    cv.education.degree[locale] + " | " + cv.education.dates[locale],
    cv.languages.label[locale] + ": " + cv.languages.value[locale],
  ];
}
