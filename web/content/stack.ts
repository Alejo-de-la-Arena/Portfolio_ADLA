import type { StackIcon } from "./stack-icons";
import type { Text } from "./types";

/* The technologies, with what each one is backed by. The names are the CV's (content/cv.ts, skills); a test checks
   that every CV skill has an entry here and the other way round. Which projects use a technology is read from the
   projects' own stacks (projects.ts and the case studies, through lib/work.ts): `match` lists the names it goes by
   there. `evidence` adds a project whose case study says it in prose and not in its stack list; each one is
   checked against the case study's text. Nothing about projects or years is typed twice. */

/** How much weight a technology gets on the page. Set by hand (it is a statement about the work, not a count). */
export type Level = "daily" | "also" | "learning";

export type Tech = {
  id: string;
  /** Index of the CV skill group it belongs to; -1 for the CMS group. */
  group: number;
  name: string | Text;
  level: Level;
  icon?: StackIcon;
  /** Names it has in a project's stack. */
  match?: readonly string[];
  /** Projects whose case study mentions it in the text only. */
  evidence?: readonly string[];
  /** Names it has in the journey's «learned» lists (courses), which date its start before any project. */
  learned?: readonly string[];
};

export const techs: readonly Tech[] = [
  { id: "typescript", group: 0, name: "TypeScript", level: "daily", icon: "typescript", match: ["TypeScript"] },
  { id: "javascript", group: 0, name: "JavaScript", level: "also", icon: "javascript", match: ["JavaScript"], learned: ["JavaScript"] },
  { id: "php", group: 0, name: "PHP", level: "also", icon: "php", match: ["PHP"] },
  { id: "sql", group: 0, name: "SQL", level: "also", icon: "postgresql", match: ["PostgreSQL"] },
  { id: "go", group: 0, name: "Go", level: "learning", icon: "go" },
  { id: "react", group: 1, name: "React", level: "daily", icon: "react", match: ["React", "React 19"], learned: ["React"] },
  { id: "nextjs", group: 1, name: "Next.js", level: "daily", icon: "nextjs", match: ["Next.js", "Next.js 15"] },
  { id: "tailwind", group: 1, name: "Tailwind CSS", level: "also", icon: "tailwind", match: ["Tailwind", "Tailwind CSS"] },
  { id: "framer-motion", group: 1, name: "Framer Motion", level: "also", icon: "framer", match: ["Framer Motion"] },
  { id: "three", group: 1, name: "Three.js/GLSL", level: "also", icon: "three", match: ["Three.js", "GLSL"] },
  { id: "node", group: 2, name: "Node.js", level: "daily", icon: "node", match: ["Node.js"] },
  { id: "express", group: 2, name: "Express", level: "also", icon: "express", match: ["Express"] },
  { id: "supabase", group: 2, name: "Supabase/PostgreSQL", level: "daily", icon: "supabase", match: ["Supabase", "PostgreSQL", "RLS"] },
  { id: "rest", group: 2, name: { es: "APIs REST", en: "REST APIs" }, level: "also", match: ["REST API"] },
  { id: "webhooks", group: 2, name: "Webhooks", level: "also", evidence: ["solution"] },
  { id: "mercado-pago", group: 3, name: "Mercado Pago", level: "also", match: ["Mercado Pago"] },
  { id: "correo-argentino", group: 3, name: "Correo Argentino", level: "also", match: ["Correo Argentino"] },
  { id: "meta-capi", group: 3, name: "Meta Conversions API", level: "also", icon: "meta", evidence: ["solution"] },
  { id: "kommo", group: 3, name: "Kommo CRM", level: "also", match: ["Kommo CRM"] },
  { id: "resend", group: 3, name: "Resend", level: "also", icon: "resend", match: ["Resend"] },
  { id: "vitest", group: 4, name: "Vitest", level: "also", icon: "vitest" },
  { id: "playwright", group: 4, name: "Playwright", level: "also", icon: "playwright", match: ["Playwright"] },
  { id: "git", group: 4, name: "Git/GitHub", level: "also", icon: "git" },
  { id: "vercel", group: 4, name: "Vercel", level: "also", icon: "vercel", match: ["Vercel"] },
  { id: "cloudflare", group: 4, name: "Cloudflare", level: "also", icon: "cloudflare", evidence: ["solution"] },
  { id: "wordpress", group: -1, name: "WordPress", level: "also", match: ["WordPress"] },
  { id: "gutenberg", group: -1, name: "Gutenberg", level: "also", match: ["Gutenberg"] },
  { id: "acf", group: -1, name: "ACF", level: "also", match: ["ACF"] },
  { id: "elementor", group: -1, name: "Elementor", level: "also", match: ["Elementor"] },
];
