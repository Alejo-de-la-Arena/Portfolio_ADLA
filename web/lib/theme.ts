/* Light and dark theme. The colours live in CSS (light-dark() on every token, globals.css); the theme only picks
   the html element's color-scheme through data-theme. A visitor starts with the system preference and, once they
   choose, keeps their choice in localStorage. Without JavaScript the attribute is never set and the system
   preference applies through color-scheme: light dark. See docs/decisiones-next.md. */

export type Theme = "light" | "dark";
export const THEME_KEY = "theme";

/** Runs in <head> before the first paint (Next's «preventing flash before hydration» guide): the stored choice,
    or the system's, written as data-theme on <html>. A failing localStorage (private mode, blocked storage)
    falls back to the system. Plain ES5 on purpose: it runs before any bundle. */
export const themeScript =
  `(function(){var d=document.documentElement,t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}` +
  `if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.dataset.theme=t})()`;

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}
