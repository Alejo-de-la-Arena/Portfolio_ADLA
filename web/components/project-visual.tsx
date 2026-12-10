"use client";

import dynamic from "next/dynamic";
import type { Locale } from "@/content/types";
import { formatSeasons } from "@/content/seasons";

/* One dynamic import per visual, so a case study downloads only the code of the visual it shows. This is a
   Client Component on purpose: Next 16 does not code-split a Client Component that a Server Component imports
   with next/dynamic (guides/lazy-loading.md). SSR stays on: the visual is in the HTML. */
const OrderJourney = dynamic(() => import("./visuals/order-journey").then((m) => m.OrderJourney));
const CabinetStory = dynamic(() => import("./visuals/cabinet-story").then((m) => m.CabinetStory));
const SeasonSelector = dynamic(() => import("./season-selector").then((m) => m.SeasonSelector));

export type StoryKind = "order" | "cabinet" | "seasons";
/** Last position of each visual's sequence: six stages of the order, four of the cabinet, four Seasons. */
export const storyLength: Record<StoryKind, number> = { order: 5, cabinet: 3, seasons: formatSeasons.items.length - 1 };

/** Picks the project's visual. position: where in its sequence it is (undefined: still and complete). */
export function ProjectVisual({ kind, locale, position, className }: { kind: StoryKind; locale: Locale; position?: number; className?: string }) {
  const step = position === undefined ? undefined : Math.round(position);
  switch (kind) {
    case "order": return <OrderJourney locale={locale} step={step} className={className} />;
    case "cabinet": return <CabinetStory locale={locale} position={position} className={className} />;
    case "seasons": return <SeasonSelector set={formatSeasons} locale={locale} variant="poster" step={step} className={className} />;
  }
}
