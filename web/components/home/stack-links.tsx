"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** The cross between technologies and projects. The page is rendered on the server with data attributes (a
    technology lists its projects, a project lists its technologies); this only marks them: hover or focus on one
    marks the other side with data-hit, and a press on a technology keeps it marked until the next press. Works by
    changing attributes, so nothing re-renders and the server markup stays the single source. Without it the page is
    the complete list, just without the cross. */
export function StackLinks({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let pinned: string | null = null;
    // Marks that the press-to-see-projects behaviour is running: only then do narrow screens fold the project names.
    el.dataset.interactive = "";

    const marked = (kind: "tech" | "project", id: string) => {
      const source = el.querySelector<HTMLElement>(`[data-${kind}="${CSS.escape(id)}"]`);
      if (!source) return [];
      const other = kind === "tech" ? "project" : "tech";
      const ids = (source.dataset[kind === "tech" ? "projects" : "techs"] ?? "").split(" ").filter(Boolean);
      return [source, ...ids.flatMap((x) => [...el.querySelectorAll<HTMLElement>(`[data-${other}="${CSS.escape(x)}"]`)])];
    };
    const clear = () => { delete el.dataset.hl; el.querySelectorAll("[data-hit]").forEach((n) => n.removeAttribute("data-hit")); };
    const show = (kind: "tech" | "project", id: string) => {
      clear();
      const hits = marked(kind, id);
      if (!hits.length) return;
      el.dataset.hl = "";
      hits.forEach((n) => n.setAttribute("data-hit", ""));
    };
    const restore = () => { if (pinned) show("tech", pinned); else clear(); };
    const target = (node: EventTarget | null) => {
      const hit = (node as HTMLElement | null)?.closest<HTMLElement>("[data-tech], [data-project]");
      if (!hit) return null;
      return hit.dataset.tech ? { kind: "tech" as const, id: hit.dataset.tech } : { kind: "project" as const, id: hit.dataset.project! };
    };

    const enter = (event: Event) => {
      if (event instanceof PointerEvent && event.pointerType !== "mouse") return;
      const t = target(event.target);
      if (t) show(t.kind, t.id);
    };
    const leave = (event: Event) => {
      if (event instanceof PointerEvent && event.pointerType !== "mouse") return;
      const next = (event as FocusEvent | PointerEvent).relatedTarget;
      const t = target(next);
      if (t) show(t.kind, t.id); else restore();
    };
    const press = (event: MouseEvent) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-tech] button");
      if (!button) return;
      const id = button.closest<HTMLElement>("[data-tech]")!.dataset.tech!;
      pinned = pinned === id ? null : id;
      el.querySelectorAll<HTMLButtonElement>("[data-tech] button").forEach((b) => b.setAttribute("aria-pressed", String(b === button && pinned !== null)));
      restore();
    };

    el.addEventListener("pointerover", enter);
    el.addEventListener("pointerout", leave);
    el.addEventListener("focusin", enter);
    el.addEventListener("focusout", leave);
    el.addEventListener("click", press);
    return () => {
      delete el.dataset.interactive;
      el.removeEventListener("pointerover", enter);
      el.removeEventListener("pointerout", leave);
      el.removeEventListener("focusin", enter);
      el.removeEventListener("focusout", leave);
      el.removeEventListener("click", press);
    };
  }, []);

  return <div ref={root} className={className}>{children}</div>;
}
