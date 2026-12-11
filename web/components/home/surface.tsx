import type { ReactNode } from "react";

export type Tone = "paper" | "sheet" | "band";

/** One full-width surface of the home. Each section sits on paper, on the sheet (a second, lighter-than-ink
    paper) or on the band (black in the light theme, a lighter grey in the dark one); globals.css defines what
    each tone does to the colour tokens, so everything inside reads the tone without knowing it. `from` is the
    tone of the surface above: as the section scrolls in, its background goes from that colour to its own, tied
    to the scroll (CSS only), so two surfaces never meet in a hard cut. */
export function Surface({ tone, from, children }: { tone: Tone; from: Tone; children: ReactNode }) {
  return <div className="surface" data-tone={tone} data-from={from !== tone ? from : undefined}>{children}</div>;
}
