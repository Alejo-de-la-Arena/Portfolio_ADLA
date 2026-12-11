import type { Text } from "./types";

// Home copy supplied by Alejo on 2026-11-12. The name is not translated, so it is stored once.
export const profile = {
  name: "Alejo de la Arena",
  // Short form of the name for the header while the hero already shows it in full.
  monogram: "AdlA",
  headline: {
    es: "Desarrollador full-stack. Construyo aplicaciones web que operan negocios reales — React, TypeScript, Supabase. Hoy profundizando en Go y sistemas con IA.",
    en: "Full-stack developer building production web apps — React, TypeScript, Supabase. Currently going deeper into Go and AI systems.",
  },
  availability: {
    es: "Buenos Aires · UTC−3 · Abierto a roles full-stack remotos o híbridos.",
    en: "Buenos Aires · UTC−3 · Open to remote or hybrid full-stack roles.",
  },
  // The same availability line, split for the contact sheet (the line above stays for the footer and the CV).
  sheet: {
    place: "Buenos Aires",
    timeZone: "America/Argentina/Buenos_Aires",
    utc: "UTC−3",
    status: { es: "Abierto a roles full-stack", en: "Open to full-stack roles" },
    role: { es: "Full-stack · remoto o híbrido", en: "Full-stack · remote or hybrid" },
  },
  contact: {
    email: "alejodelaarenaa@gmail.com",
    links: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/alejo-de-la-arena/" },
      { label: "GitHub", href: "https://github.com/Alejo-de-la-Arena" },
    ],
  },
} as const satisfies {
  name: string; monogram: string; headline: Text; availability: Text;
  sheet: { place: string; timeZone: string; utc: string; status: Text; role: Text };
  contact: { email: string; links: readonly { label: string; href: string }[] };
};
