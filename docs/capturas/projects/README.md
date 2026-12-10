# Revisión de proyectos

Fase `design/projects`, 2026-12-10. Build de producción local con `SITE_URL=https://adla-portfolio.vercel.app`, Chrome 158 instalado y Playwright. Mobile es emulación táctil de Chromium, no una prueba en un teléfono físico. No se mergea esta fase a main.

Preview: https://portfolio-git-design-projects-alejodla.vercel.app/es/work (requiere sesión de Vercel; la solicitud sin sesión redirige a SSO con HTTP 302).

Corrección de contenido posterior a estos recorridos (2026-12-10): Alejo confirmó el dominio vencido de BOA, la sustitución del desarrollo de MDV y la gestión de productos de Fefe Bakes por la clienta. El código actual refleja esos datos; MDV usa su captura histórica y ya no publica las imágenes ni el clip del rediseño ajeno. Los videos conservan el registro de la revisión de navegación anterior a esta confirmación.

## Recorridos

- [Desktop, 1440 × 900](recorrido-desktop.webm): Inicio/Fin con recuperación del foco, dos flechas rápidas, rueda, filtro Zetenta, grilla, regreso al carrusel, Solution, galería completa, siguiente proyecto y regreso a Don Teófilo en el carrusel.
- [Mobile, 390 × 844](recorrido-mobile.webm): swipe horizontal táctil, filtros, grilla, Solution, galería completa, siguiente proyecto y regreso al proyecto recordado.

Las capturas `desktop-01` a `desktop-05` y `mobile-01` a `mobile-05` corresponden al carrusel, grilla filtrada, detalle, siguiente proyecto y regreso. `mobile-reduced-motion`, `mobile-sin-js` y `mobile-oscuro-en` muestran los filtros y la grilla, más el detalle de Manantial, en cada variante. Sin JS y con movimiento reducido se comprobó también la fila nativa antes de cambiar a grilla.

`review.json` registra los perfiles que completó el script. Las grabaciones y capturas se inspeccionaron visualmente; no se agregó una suite de tests de interfaz.

## Verificación

- Lint y TypeScript; suite existente: 479 tests pasan, canario de Next 404 salteado por defecto.
- Build y `verify:build`: páginas completas y estáticas, metadatos, idiomas, 404, CV, imágenes y clips.
- Recorrido con teclado, rueda y swipe; filtros y grilla; recuerdo del proyecto; navegación con reduced motion y sin JS; sin errores de página en los recorridos grabados ni desbordamiento horizontal en las vistas comprobadas.
- Inspección de las cabeceras de los 15 detalles en inglés, oscuro y reduced motion, a 1440 × 900.
- Comprobación adicional de Inicio/Fin rápidos, salida con Shift+Tab durante el movimiento, arrastre, reduced motion activado durante la visita y swipe vertical real sobre el carrusel emulado.

Durante la revisión se reprodujo una pérdida de foco al saltar entre extremos con Inicio/Fin: la tarjeta destino estaba oculta en el arco del carrusel y no podía recibir foco. Ahora el escenario conserva el foco mientras se desplaza y lo entrega al enlace cuando la tarjeta llega al centro. Si el visitante sale con Tab, no se le devuelve el foco por la fuerza.

Las cifras comparativas y las dos mediciones posteriores del build entregado están en [decisiones-next.md](../../decisiones-next.md#proyectos-carrusel-transición-y-detalle-2026-12-10). En estas últimas, Solution dio un LCP mobile de unos 3,2 s; queda pendiente el perfil de rendimiento en el despliegue real. Las preguntas de contenido siguen en [projects-content-review.md](../../projects-content-review.md).

## Reproducir

Con `pnpm build` y el servidor de producción levantado, desde `web/`:

```sh
node scripts/record-projects.mjs http://localhost:3200
```

El segundo argumento opcional cambia el directorio de salida. Usa Chrome instalado y la grabación de Playwright; no incorpora dependencias de runtime. Los archivos intermedios de `.raw/` quedan fuera de Git. Los videos entregados se comprimieron después con FFmpeg (VP9, CRF 38, sin audio y conservando la resolución).
