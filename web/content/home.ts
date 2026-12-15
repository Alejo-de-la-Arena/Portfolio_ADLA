import { caseStudies } from "./case-studies";
import { caseVisuals } from "./case-visuals";
import { cv, formatCvPeriod, freelanceSince } from "./cv";
import { employments, projectEntries } from "./projects";
import { formatSeasons } from "./seasons";
import type { ISODate, Locale, Period, Text } from "./types";
import { formatDate } from "@/lib/dates";
import { formatCount } from "@/lib/format-count";

// Home copy for direction v2 (2026-12-04). Nothing here is new information: dates come from the case studies,
// projects.ts and the CV; the 2022 and 2023 chapters and the course names were given by Alejo on 2026-12-04.

const t = (es: string, en: string): Text => ({ es, en });

/* ---------- Hero ---------- */

/** The role, as the CV title states it, and the rest of the headline in profile.ts as the lead. */
export const heroLead = t(
  "Construyo aplicaciones web que operan negocios reales — React, TypeScript, Supabase. Hoy profundizando en Go y sistemas con IA.",
  "I build production web apps that run real businesses — React, TypeScript, Supabase. Currently going deeper into Go and AI systems.",
);

const solutionMetric = caseVisuals.find((v) => v.slug === "solution")?.metrics.find((m) => m.kind === "count" && m.asOf);
if (!solutionMetric || solutionMetric.kind !== "count") throw new Error("Solution's order count missing from case-visuals.ts");
const solutionOrders = solutionMetric.value;

/** Three facts noted around the portrait, each one taken from the content. */
export function heroFacts(locale: Locale): { value: string; label: string }[] {
  return [
    { value: formatDate(freelanceSince(), locale), label: t("en producción desde", "in production since")[locale] },
    { value: formatCount(solutionOrders, locale), label: t("pedidos procesados en Solution", "orders processed at Solution")[locale] },
    { value: "ES / EN", label: cv.languages.value[locale] },
  ];
}

/* ---------- Declaration ---------- */

/** One sentence, set as stacked lines; indent is the line's step to the right (0–3). It sums up the second
    principle of «Cómo trabajo» (panels the client runs alone), the one the sketched panels next to it show.
    Given by Alejo on 2026-12-10. */
export const declaration: { es: readonly { text: string; indent: number }[]; en: readonly { text: string; indent: number }[] } = {
  es: [
    { text: "Construyo sistemas", indent: 0 },
    { text: "que mis clientes", indent: 1 },
    { text: "manejan solos,", indent: 0 },
    { text: "sin depender", indent: 2 },
    { text: "de mí.", indent: 3 },
  ],
  en: [
    { text: "I build systems", indent: 0 },
    { text: "my clients run", indent: 1 },
    { text: "on their own,", indent: 0 },
    { text: "without", indent: 2 },
    { text: "needing me.", indent: 3 },
  ],
};

const latestSeason = formatSeasons.items[formatSeasons.items.length - 1];

/** The admin panels next to the declaration, drawn as sketches (not screenshots: the real ones hold customer
    data). Only labels and states are written; every value is a grey bar, so no figure is invented. Each label
    names something the case study says the client does from the panel: Solution's owners follow orders and their
    shipping, FORMAT's organizers publish a Season without a redeploy, Don Teófilo publishes a piece from a phone,
    with the photo turned into WebP in the browser. Brand names stay as they are. */
export const statementPanels = {
  caption: t(
    "Esquemas de los paneles de administración que entregué a Solution, FORMAT y Don Teófilo.",
    "Sketches of the admin panels I handed over to Solution, FORMAT and Don Teófilo.",
  ),
  orders: {
    client: "Solution",
    title: t("Pedidos", "Orders"),
    columns: [t("Pedido", "Order"), t("Estado", "Status")],
    states: [t("Pago verificado", "Payment verified"), t("Retiro en sucursal", "Branch pickup"), t("Despachado a Correo", "Shipped with Correo")],
    /** Index of the state marked as the current one, in red. */
    current: 2,
  },
  season: {
    client: "FORMAT",
    title: t("Season", "Season"),
    name: latestSeason.nombre, number: latestSeason.numero, colour: latestSeason.colores[0],
    fields: [t("Fechas", "Dates"), t("Lineup", "Lineup"), t("Flyer", "Flyer")],
    action: t("Publicar", "Publish"),
    note: t("sin redeploy", "no redeploy"),
  },
  catalog: {
    client: "Don Teófilo",
    title: t("Nuevo mueble", "New piece"),
    fields: [t("Categoría", "Category"), t("Material", "Material"), t("Precio", "Price")],
    photo: "WebP",
    action: t("Publicar", "Publish"),
  },
} as const;

/* ---------- Journey ---------- */

export type JourneyItem =
  | { kind: "text"; title: Text; line?: Text }
  /** Course titles are proper names, shown in Spanish in both versions (lang="es"). */
  | { kind: "courses"; title: Text; courses: readonly { name: string; provider: string }[] }
  | { kind: "degree" }
  | { kind: "project"; slug: string; line: Text }
  | { kind: "case"; slug: string; line: Text }
  | { kind: "employment"; employer: string; line: Text };

/** `learned`: technologies a chapter adds that no project of it carries (the 2023 courses are JavaScript and
    React by their own titles). Projects and case studies bring their stack from their own entries. */
export type JourneyChapter = { year: number; title: Text; items: readonly JourneyItem[]; learned?: readonly string[] };

export const journey: readonly JourneyChapter[] = [
  {
    year: 2022, title: t("Por mi cuenta", "On my own"),
    items: [{ kind: "text", title: t("Empiezo a aprender desarrollo web por mi cuenta", "I start teaching myself web development") }],
  },
  {
    year: 2023, title: t("Cursos", "Courses"), learned: ["JavaScript", "React"],
    items: [{ kind: "courses", title: t("Tres cursos de JavaScript y React", "Three JavaScript and React courses"), courses: [
      { name: "React: de cero a experto", provider: "Udemy" },
      { name: "JavaScript Moderno", provider: "Udemy" },
      { name: "Carrera Frontend ReactJS", provider: "Coderhouse" },
    ] }],
  },
  {
    year: 2024, title: t("Facultad y primeros clientes", "University and first clients"),
    items: [
      { kind: "degree" },
      { kind: "project", slug: "kyriazis", line: t("Mi primer trabajo profesional: el sitio de un estudio de planificación patrimonial en San Francisco.", "My first professional project: the website for an estate planning firm in San Francisco.") },
      { kind: "project", slug: "fefe-bakes", line: t("Tienda con frontend en React y backend Node.js/Express sobre PostgreSQL.", "A store with a React frontend and a Node.js/Express backend on PostgreSQL.") },
      { kind: "project", slug: "mdvproyectos", line: t("Landings de campaña, analítica de Meta y optimización de imágenes en WordPress.", "Campaign landing pages, Meta analytics and image optimization on WordPress.") },
    ],
  },
  {
    year: 2025, title: t("Agencia, jornada completa", "Agency, full-time"),
    items: [
      { kind: "employment", employer: "Zetenta", line: t("Web Developer en jornada completa: más de 10 proyectos en simultáneo junto a diseñadores y PMs.", "Full-time Web Developer: 10+ concurrent projects with designers and PMs.") },
      { kind: "project", slug: "espacio-boa", line: t("Plataforma de agenda e inscripciones, con un panel para que uno de los dueños gestione las actividades.", "A schedule and registration platform, with a dashboard for one of the owners to manage activities.") },
    ],
  },
  {
    year: 2026, title: t("Freelance", "Freelance"),
    items: [
      { kind: "case", slug: "solution", line: t("E-commerce a medida: de ~80 a ~300 pedidos por mes.", "Custom e-commerce: from ~80 to ~300 orders a month.") },
      { kind: "project", slug: "renova-tu-cocina", line: t("Portfolio de obras y panel de gestión, en un mes.", "Project portfolio and management dashboard, in one month.") },
      { kind: "case", slug: "don-teofilo-amoblamientos", line: t("Marca, sitio y panel para una carpintería a medida.", "Brand, website and admin panel for a custom carpentry shop.") },
      { kind: "case", slug: "format", line: t("Cada Season mensual con su propia identidad visual, publicada desde el panel.", "Each monthly Season with its own visual identity, published from the panel.") },
    ],
  },
];

/** Interface strings of the projects section: the call to see each system running and its dialog. */
export const projectUi = {
  watch: t("Ver el sistema en funcionamiento", "See the system running"),
  running: t("el sistema en funcionamiento", "the system running"),
  close: t("Cerrar", "Close"),
  play: t("Reproducir", "Play"),
  pause: t("Pausar", "Pause"),
  replay: t("Volver a empezar", "Start over"),
  stage: t("Etapa", "Stage"),
  of: t("de", "of"),
  progress: t("Avance del recorrido", "Walkthrough progress"),
} as const;

/** Interface strings of the path's scroll scene. */
export const journeyUi = {
  stackSoFar: t("Stack hasta acá", "Stack so far"),
  added: t("Se suma", "Added"),
  technologies: t("tecnologías", "technologies"),
  timeline: t("Línea de tiempo", "Timeline"),
} as const;

/** The stack each chapter adds, read from the stack of its projects and case studies (nothing typed twice):
    technologies already seen in an earlier chapter are not repeated. `total` is the running count. */
const techAliases: Readonly<Record<string, string>> = { Tailwind: "Tailwind CSS", "Next.js 15": "Next.js", "React 19": "React" };
const canonicalTech = (name: string) => techAliases[name] ?? name;

export function journeyStack(): readonly { year: number; added: readonly string[]; total: number }[] {
  const seen = new Set<string>();
  return journey.map((chapter) => {
    const found: string[] = [...(chapter.learned ?? [])];
    for (const item of chapter.items) {
      if (item.kind === "project") found.push(...(projectEntries.find((e) => e.slug === item.slug)?.stack ?? []));
      else if (item.kind === "case") found.push(...(caseStudies.find((c) => c.slug === item.slug)?.stack ?? []));
      else if (item.kind === "employment") for (const e of projectEntries) if (e.employer === item.employer) found.push(...e.stack);
    }
    // «Tailwind» and «Tailwind CSS», or «React» and «React 19», are one technology: count it once, under its stack name.
    const added = found.map(canonicalTech).filter((name) => !seen.has(name) && seen.add(name));
    return { year: chapter.year, added, total: seen.size };
  });
}

export type ResolvedJourneyItem = { key: string; title: string; titleLang?: "es"; meta: string | null; start: ISODate | null; line: string | null; tag?: string; list?: { name: string; provider: string }[]; href?: string };

const periodOf = (period: Period) => ({ start: period.start, end: period.end ?? null });

/** Titles, periods and lines in the page's language. Periods are read from their source, never stored here. */
export function resolveJourneyItem(item: JourneyItem, locale: Locale): ResolvedJourneyItem {
  switch (item.kind) {
    case "text":
      return { key: item.title.en, title: item.title[locale], meta: null, start: null, line: item.line?.[locale] ?? null };
    case "courses":
      return { key: item.title.en, title: item.title[locale], meta: null, start: null, line: null, list: [...item.courses] };
    case "degree":
      return { key: "degree", title: cv.education.degree[locale], meta: cv.education.dates[locale], start: null, line: null };
    case "project": {
      const entry = projectEntries.find((e) => e.slug === item.slug);
      if (!entry?.period) throw new Error("Journey project without a period: " + item.slug);
      return { key: item.slug, title: entry.name[locale], meta: formatCvPeriod(periodOf(entry.period), locale), start: entry.period.start, line: item.line[locale] };
    }
    case "case": {
      const study = caseStudies.find((s) => s.slug === item.slug);
      if (!study) throw new Error("Journey case study missing: " + item.slug);
      const name = cv.freelance.entries.find((e) => e.source.kind === "case-study" && e.source.slug === item.slug)?.company ?? item.slug;
      return { key: item.slug, title: name, meta: formatCvPeriod(periodOf(study.period), locale), start: study.period.start, line: item.line[locale], href: `/${locale}/work/${item.slug}` };
    }
    case "employment": {
      const job = employments.find((e) => e.employer === item.employer);
      if (!job) throw new Error("Journey employment missing: " + item.employer);
      return { key: item.employer, title: job.employer, tag: job.relationship[locale], meta: formatCvPeriod(periodOf(job.period), locale), start: job.period.start, line: item.line[locale] };
    }
  }
}

/* ---------- How I work ---------- */

export const howIWork: readonly { title: Text; body: Text }[] = [
  {
    title: { es: "Sistemas en producción", en: "Systems in production" },
    body: {
      es: "Me enfoco en lo que se rompe en producción: confirmación de pagos, reintentos, permisos y reglas de datos aplicadas en la base. En Solution, un pago se confirma desde el servidor, nunca por la redirección.",
      en: "I focus on the parts that break in production: payment confirmation, retries, permissions and data rules enforced in the database. At Solution, a payment is confirmed server-side, never by the redirect.",
    },
  },
  {
    title: { es: "Paneles que el cliente opera solo", en: "Panels clients run on their own" },
    body: {
      es: "Entrego paneles para que el cliente publique sin depender de un desarrollador: los organizadores de FORMAT cargan Seasons, fechas y lineups sin redeploys.",
      en: "I hand over admin panels so clients can publish without a developer in the loop: FORMAT’s organizers add seasons, dates and lineups with no redeploys.",
    },
  },
  {
    title: { es: "Decisiones documentadas", en: "Documented decisions" },
    body: {
      es: "Dejo por escrito qué decidí y por qué, para que quien toque el sistema después no tenga que adivinar. Cada caso de estudio de este sitio tiene sus decisiones que importaron.",
      en: "I write down what I decided and why, so whoever touches the system next doesn’t have to guess. Every case study on this site lists the decisions that mattered.",
    },
  },
];

/* ---------- Stack ---------- */

/** CMS work comes from the compact entries; each name must appear in one of their stacks. */
const cmsNames = ["WordPress", "Gutenberg", "ACF", "Elementor"];
for (const name of cmsNames) {
  if (!projectEntries.some((entry) => entry.stack.includes(name))) throw new Error("CMS without a project: " + name);
}

/** Interface strings of the contact section. */
export const contactUi = {
  lead: t("Para roles full-stack, proyectos o una conversación.", "For full-stack roles, projects or a conversation."),
  availability: t("Disponibilidad", "Availability"),
  timeZone: t("Zona horaria", "Time zone"),
  localTime: t("hora local", "local time"),
  role: t("Tipo de rol", "Type of role"),
  sheet: t("Datos", "Details"),
} as const;

/** Interface strings of the technologies section. */
export const stackUi = {
  daily: t("Todos los días", "Every day"),
  also: t("También uso", "Also use"),
  learning: t("Aprendiendo", "Learning"),
  learningNote: t("En estudio, sin proyectos todavía", "Studying it now, no projects yet"),
  since: t("desde", "since"),
  projects: t("Proyectos", "Projects"),
  projectsHint: t("Pasá el cursor o enfocá una tecnología para ver dónde la usé.", "Hover or focus a technology to see where I used it."),
  more: t("más", "more"),
  pressHint: t("Resalta sus proyectos", "Highlights its projects"),
} as const;

export type SkillGroup = { label: string; items: { name: string; note?: string }[] };

/** The CV's skill groups split into names, plus a CMS group; «(aprendiendo)» becomes a note on its item. */
export function skillGroups(locale: Locale): SkillGroup[] {
  const groups = cv.skills.groups.map((group) => ({
    label: group.label[locale],
    items: group.items[locale].split(/[,;]\s*/).map((raw) => {
      const match = raw.match(/^(.*?)\s*\((.+)\)$/);
      // "Supabase/PostgreSQL (RLS)" keeps its parenthesis: it is part of the name, not a note.
      return match && /aprendiendo|learning/.test(match[2]) ? { name: match[1], note: match[2] } : { name: raw };
    }),
  }));
  return [...groups, { label: "CMS", items: cmsNames.map((name) => ({ name })) }];
}
