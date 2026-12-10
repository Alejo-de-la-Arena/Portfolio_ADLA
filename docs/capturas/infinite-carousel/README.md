# Carrusel infinito y previews

Rama `design/infinite-carousel`, 2026-12-10. Iteración del carrusel de `/work` sobre la fase de proyectos ya publicada. Las páginas de detalle y la home conservan su estructura.

La composición sigue la captura local de Piven Ilya aportada por Alejo: varias tarjetas visibles, fila centrada y texto bajo el proyecto central. Conserva el papel blanco, las marcas de corte rojas y el fuera de registro propios. No se usa código, video ni imagen de esa referencia dentro de la interfaz.

## Qué cambió

- Unas tres tarjetas visibles en desktop, con vecinos a ambos lados incluso en el primer y último proyecto.
- Posición circular para rueda, arrastre, flechas y swipe. Los filtros mantienen su propio anillo. Inicio/Fin toman el camino más corto.
- Un único enlace, imagen y nombre de View Transition por proyecto; ninguna copia adicional después de completar vueltas.
- Video de scroll al hacer hover o enfocar una tarjeta con teclado. Carga al interactuar y se pausa al salir, mover el carrusel, cambiar de vista/filtro, ocultar la pestaña o activar reduced motion. Sin hover o con reduced motion, la captura queda visible.
- Once previews: ocho clips existentes y tres nuevos de Manantial, Exagon y Fefe Bakes. Son grabaciones reales de sus sitios en vivo, optimizadas a 960 × 600, sin sonido, con WebM y MP4. Los nuevos clips son independientes de la galería del detalle.

Solution no tiene preview porque el archivo tiene partes rotas; BOA tiene el dominio vencido; el trabajo de MDV fue reemplazado y solo hay una captura histórica; Madero Walk está fuera de línea. Esos cuatro proyectos siguen presentes con su captura.

## Comprobaciones

Lint, typecheck, 482 tests (un canario omitido por defecto), build y `verify:build` pasan. Las páginas siguen completamente estáticas y los tres previews nuevos responden por el inventario de Proxy. Se conservaron los checks de traducciones, fechas, imágenes, metadatos y CV.

El motor circular tiene tres tests de lógica crítica: vecinos en la unión último/primero, coordenadas después de múltiples vueltas positivas y negativas, y ruta corta al seleccionar un proyecto. No se agregó una suite de tests de UI.

Además del recorrido grabado, se probaron tres vueltas completas en ambos sentidos, ausencia de duplicados, descarga diferida y reproducción al hover, salida del hover, reduced motion activado durante la visita y ancho mobile sin desbordamiento. Los videos y capturas se generan con el build de producción local, Chrome instalado a 1440 × 900 y touch emulado a 390 × 844; no es una prueba en un dispositivo físico.

También se comprobaron la unión último/primero con rueda y con el filtro Zetenta activo, la reproducción de los tres clips nuevos en grilla y el gesto vertical táctil sin descargas de video. El hover no cambia el scroll de la página ni la posición de sus encabezados.

Videos: [desktop](recorrido-desktop.webm) y [mobile](recorrido-mobile.webm). `desktop-01b-hover.png` muestra el clip de Don Teófilo. `review.json` enumera los perfiles completados. Las grabaciones de revisión se comprimen en VP9 sin audio, conservando su resolución.

Medición local de `/es/work` con `measure-pages.mjs` (una corrida, Chrome 158; mobile con CPU ×4 y red de 1,6 Mbps / 150 ms): LCP desktop 880 ms, mobile 3.788 ms; CLS 0 en ambos perfiles; JS 242 KiB / 16 archivos en desktop y 236 KiB / 15 archivos en mobile. Es aproximadamente 1 KiB más de JS que el registro local anterior. Se verificó por separado que no se descargan clips antes del hover/foco ni por touch. El LCP mobile requiere validación en el despliegue real; esta corrida no demuestra una mejora de rendimiento respecto de main ni reemplaza Lighthouse en producción.

## Reproducir la revisión

Con el servidor de producción levantado, desde `web/`:

```sh
node scripts/record-projects.mjs http://localhost:3200 ../docs/capturas/infinite-carousel
```

El recorrido desktop incluye el preview de Don Teófilo, el paso en ambos sentidos entre primero/último, Inicio/Fin, flechas rápidas, rueda, filtros, grilla, detalle, siguiente proyecto y regreso. El de mobile incluye swipe y la misma navegación al detalle. También genera vistas sin JS, con reduced motion y en inglés/oscuro.

Los scripts `capture-hover-previews.mjs` y `optimize-hover-previews.mjs` permiten rehacer los tres clips nuevos a partir de URLs del contenido; los cuadros deben revisarse antes de optimizar. La selección limita Manantial a 550 px y Fefe Bakes a 450 px para evitar grabar principalmente el pie de página. Exagon usa su home, que forma parte de los aportes documentados; su página de portfolio cabe en una sola pantalla.
