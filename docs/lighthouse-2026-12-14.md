# Lighthouse local, 2026-12-14

Build de producción (main + D + E) servido con `next start` en la ZenBook; Lighthouse 13.8, preset por defecto (móvil, 4× CPU) y `--preset=desktop`. Una corrida por página, antes de los arreglos de F: la máquina es lenta y el ruido es alto, valen como orden de magnitud. El preview de Vercel está protegido; conviene repetir sobre él.

| Página | Perf | A11y | BP | SEO | LCP ms | CLS | TBT ms |
|---|---|---|---|---|---|---|---|
| es-cv-desktop | 100 | 100 | 100 | 54 | 256 | 0.000 | 37 |
| es-cv-mobile | 74 | 100 | 100 | 54 | 913 | 0.000 | 1466 |
| es-desktop | 100 | 97 | 100 | 100 | 374 | 0.000 | 35 |
| es-mobile | 81 | 97 | 100 | 100 | 1525 | 0.000 | 752 |
| es-work-desktop | 100 | 100 | 100 | 100 | 646 | 0.000 | 26 |
| es-work-espacio-boa-desktop | 100 | 100 | 100 | 100 | 385 | 0.000 | 33 |
| es-work-espacio-boa-mobile | 93 | 100 | 100 | 100 | 1371 | 0.000 | 304 |
| es-work-mobile | 92 | 100 | 100 | 100 | 2787 | 0.002 | 224 |
| es-work-solution-desktop | 100 | 100 | 100 | 100 | 340 | 0.000 | 31 |
| es-work-solution-mobile | 93 | 100 | 100 | 100 | 1290 | 0.000 | 325 |

## Hallazgos
- **CLS 0** en todas las páginas, también con rueda y en 7 tamaños (`scripts/audit-pages.mjs`).
- **A11y 97 en la home**: `label-content-name-mismatch` (corregido en F: el monograma ahora es contenido generado y los enlaces ES/EN empiezan con su texto visible) y `color-contrast` en las palabras de la declaración, que arrancan a 14 % de opacidad por diseño hasta que el scroll las lee. El estado final cumple AA; no lo cambié.
- **/cv SEO 54**: tenía `noindex` y no tenía descripción. Alejo pidió sacar el `noindex` si no hacía falta: no hay razón (solo publica lo que ya está en la home, sin teléfono), así que se quitó y se agregó descripción y canonical.
- **TBT móvil alto** (home ~750 ms, /cv ~1500 ms con 4× CPU): lo dominan el JS compartido (framework + GSAP, 233 KiB) y una tarea sin atribuir de ~1,1 s en /cv; no es nuevo en D ni E (JS igual que antes). Pendiente de comparar contra `main` en una máquina sin carga.
- **/work móvil LCP 2,8 s**: la imagen carga en 60 ms; los ~600 ms de render delay son el cambio al carrusel mejorado (PR #13), no la red.
- Aviso de consola `preloaded using link preload but not used` en escritorio: Next precarga el CSS de /work por el prefetch del enlace del header. Inocuo.
