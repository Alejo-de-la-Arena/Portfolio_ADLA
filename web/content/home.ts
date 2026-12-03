import { cv, freelanceSince } from "./cv";
import { employments } from "./projects";
import type { ISODate, Text } from "./types";

// Home sections added 2026-12-03 from the CV (content/cv.ts) and the case studies; nothing here is new
// information. Periods are not stored: freelance starts at the earliest freelance work and is ongoing,
// employment takes its period from projects.ts, the same sources the CV uses.

export type ExperienceItem = { name: Text; role: Text; period: { start: ISODate; end: ISODate | null }; line: Text };

const zetenta = employments.find((job) => job.employer === "Zetenta");
if (!zetenta) throw new Error("Zetenta employment missing from projects.ts");
const zetentaCv = cv.employment.entries.find((entry) => entry.company === "Zetenta");
if (!zetentaCv) throw new Error("Zetenta entry missing from cv.ts");

export const experience: readonly ExperienceItem[] = [
  {
    name: { es: "Freelance", en: "Freelance" },
    role: cv.title.role,
    period: { start: freelanceSince(), end: null },
    line: {
      es: "E-commerce, sitios y paneles para clientes de Argentina y Estados Unidos, con pasarelas de pago, operadores logísticos y CRMs integrados.",
      en: "E-commerce, websites and admin panels for clients in Argentina and the US, with payment gateways, shipping carriers and CRMs wired in.",
    },
  },
  {
    name: { es: "Zetenta", en: "Zetenta" },
    role: zetentaCv.role,
    period: { start: zetenta.period.start, end: zetenta.period.end ?? null },
    line: zetentaCv.intro,
  },
];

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
