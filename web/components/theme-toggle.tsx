"use client";

import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { themeUi as ui } from "@/content/dictionary";
import type { Locale } from "@/content/types";
import { THEME_KEY, isTheme, type Theme } from "@/lib/theme";

const DARK = "(prefers-color-scheme: dark)";

function stored(): Theme | null {
  try { const value = localStorage.getItem(THEME_KEY); return isTheme(value) ? value : null; } catch { return null; }
}
function systemTheme(): Theme { return window.matchMedia(DARK).matches ? "dark" : "light"; }

/** The theme on <html>, which the head script set before the first paint. Until the visitor chooses, a change of
    the system preference mid-visit is followed. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const media = window.matchMedia(DARK);
  const follow = () => { if (!stored()) document.documentElement.dataset.theme = systemTheme(); };
  media.addEventListener("change", follow);
  return () => { observer.disconnect(); media.removeEventListener("change", follow); };
}
function snapshot(): Theme | null {
  const value = document.documentElement.dataset.theme;
  return isTheme(value) ? value : null;
}

/** Applies a theme. The page is wiped from top to bottom into the new one, like a sheet coming off the press
    (a view transition of type «theme», globals.css). With reduced motion, or a browser without typed view
    transitions, it simply changes. */
function applyTheme(next: Theme) {
  const update = () => {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch { /* The choice lasts for this page only. */ }
  };
  if (typeof document.startViewTransition !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return update();
  try { document.startViewTransition({ update, types: ["theme"] }); } catch { update(); }
}

/** A native button that names the theme it switches to, in the page's language. Its name carries the state (the
    theme it does not show is the one it offers), so it has no aria-pressed: «Cambiar a tema claro, presionado»
    would contradict itself. A polite status line confirms the change to screen readers. With text, it is the
    larger version in the phone menu. Before hydration the theme is unknown to React: the button says «Cambiar
    tema» and the icon is drawn by CSS from data-theme, so nothing flashes. */
export function ThemeToggle({ locale, withText = false, className }: { locale: Locale; withText?: boolean; className?: string }) {
  const theme = useSyncExternalStore(subscribe, snapshot, () => null);
  const [said, setSaid] = useState("");

  // In development, Strict Mode remounts <html> and drops the attribute the head script set; put it back before
  // paint. A no-op in production, where the attribute is already there.
  useLayoutEffect(() => {
    if (!snapshot()) document.documentElement.dataset.theme = stored() ?? systemTheme();
  }, []);

  const next: Theme | null = theme ? (theme === "dark" ? "light" : "dark") : null;
  const label = next ? (next === "dark" ? ui.toDark[locale] : ui.toLight[locale]) : ui.toggle[locale];
  return <>
    <button type="button" className={`theme-toggle${className ? " " + className : ""}`} aria-label={withText ? undefined : label}
      onClick={() => {
        const target = next ?? (systemTheme() === "dark" ? "light" : "dark");
        applyTheme(target);
        setSaid(target === "dark" ? ui.darkOn[locale] : ui.lightOn[locale]);
      }}>
      <svg className="theme-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
        {/* A half-inked disc: the paper side and the ink side of the page. */}
        <circle cx="12" cy="12" r="8.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path className="theme-ink" d="M12 3.75a8.25 8.25 0 0 1 0 16.5Z" fill="currentColor" />
      </svg>
      {withText && <span>{label}</span>}
    </button>
    <span role="status" className="visually-hidden">{said}</span>
  </>;
}
