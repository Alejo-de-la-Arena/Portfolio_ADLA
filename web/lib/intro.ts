/* The first-visit intro of the home (components/home/intro.tsx). The page is always prerendered in its final
   state; this script only decides, before the first paint, whether the intro will play, so the hero is not
   shown for a frame and then taken away. See docs/decisiones-next.md, «Intro de partículas». */

export const INTRO_KEY = "intro-seen";
/** After this long without the intro taking over, the page shows the hero anyway (JavaScript failed or is slow). */
export const INTRO_FAILSAFE_MS = 9000;

/** Runs in <head>, after the theme script. It marks <html data-intro="wait"> only on the home (/es, /en), at the
    top of the page, without a hash, once per session and with motion allowed. CSS hides the hero under that mark
    only where scripting is enabled; the timer in this same script removes it if nothing else did. Plain ES5. */
export const introScript =
  `(function(){try{var d=document.documentElement,l=location;` +
  `if(!/^\\/(es|en)\\/?$/.test(l.pathname)||l.hash||sessionStorage.getItem("${INTRO_KEY}")` +
  `||matchMedia("(prefers-reduced-motion: reduce)").matches)return;` +
  `d.dataset.intro="wait";setTimeout(function(){if(d.dataset.intro==="wait")delete d.dataset.intro},${INTRO_FAILSAFE_MS})}catch(e){}})()`;
