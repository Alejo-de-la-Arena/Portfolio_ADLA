# Checklist del rediseño v2

Estado contra el pedido original de la dirección v2. Auditoría inicial: 2026-12-10 (la rama `design/v2` existía solo en local, sin commits propios). Última actualización: 2026-12-10 (declaración, header, tema y mobile).

Estado final: aprobado por Alejo el 2026-12-10 y mergeado a main para producción (https://adla-portfolio.vercel.app).

Leyenda: **HECHO** · **PARCIAL** · **PENDIENTE**. Cada HECHO se revisó con capturas a 1440 y 390 (claro, oscuro y movimiento reducido).

Preview: https://portfolio-git-design-v2-alejodla.vercel.app

## Fase posterior: proyectos

`design/projects` amplía la v2 con carrusel y filtros, grilla, transición compartida y detalle propio para los 15 proyectos. Está en revisión y no se mergea a main como parte de esta fase. Preview: https://portfolio-git-design-projects-alejodla.vercel.app/es/work (requiere sesión de Vercel).

Los [videos desktop/mobile y capturas de revisión](capturas/projects/README.md) incluyen teclado, swipe, navegación al detalle, siguiente proyecto y regreso. Se comprobaron también reduced motion, filtros sin JS y modo oscuro en inglés. La revisión corrigió una pérdida de foco con Inicio/Fin en el carrusel. Las [preguntas de contenido](projects-content-review.md) siguen abiertas.

## Se queda

| Requisito | Estado | Por qué |
|---|---|---|
| Contenido de `web/content/` intacto | HECHO | Solo se sumaron datos derivados (`home.ts`, `media.ts`, `order-journey.ts`); los tests de copia literal siguen pasando. |
| Idea de un visual interactivo por proyecto | HECHO | Los tres siguen, rediseñados. |
| Infraestructura (i18n, estático, SEO, OG, Analytics, CV PDF, 404, CI) | HECHO | Lint, typecheck, tests, build y verify-build en verde; todas las rutas siguen estáticas. |

## Dirección visual

| Requisito | Estado | Por qué |
|---|---|---|
| Fondo blanco, texto negro, mucho aire | HECHO | Tokens en `globals.css`, aplicados en home, case studies y `/work`. |
| Un acento no típico, 2 opciones, elegir una | HECHO | Rojo de corrección `#D0281A` (5,25:1) frente a ocre `#A86400`; justificación en `design-direction.md`. |
| Modo oscuro secundario bien resuelto | HECHO | Valores propios (`#FF5C47`, grises); revisado con capturas. |
| Tipografía de bleibtgleich identificada | HECHO | Akzidenz Grotesk Pro Md (Berthold, comercial), verificado con Playwright; alternativa libre Host Grotesk, diferencias documentadas. **Decisión tuya:** si querés el carácter exacto, comprar la licencia web. |
| Sans de lectura + mono para datos | HECHO | Commissioner y JetBrains Mono. |
| Experiencia de scroll narrativa (pin, revelados, 3D sutil) | HECHO | Declaración cinética, trayectoria con año que rueda, recorrido horizontal con paradas, isométrica que gira con el scroll. |
| Referencias analizadas y documentadas | HECHO | Qué se tomó de cada una en `design-direction.md`; pivenilya bloquea Playwright y se trabajó desde la descripción. |

## Home

| Requisito | Estado | Por qué |
|---|---|---|
| 1. Hero: nombre, rol, bajada, 2 CTAs, redes, foto con datos | HECHO | Foto anotada con tres datos del contenido y líneas guía rojas. |
| 2. Declaración con tipografía cinética | HECHO | ES y EN desde «Cómo trabajo»; palabras de gris a tinta con el scroll. |
| 3. Trayectoria animada 2022 → 2026 | HECHO | Fechas leídas de `web/content`; regla roja, capítulo activo y año que rueda. |
| 4. Proyectos con scroll horizontal fijo | HECHO | Solo desktop con puntero fino; se detiene en cada visual. Teclado probado: 46 focos, 0 fuera de pantalla. |
| 4b. «Otros trabajos» con capturas al final | HECHO | 12 capturas optimizadas en dos filas al final del recorrido. |
| 4c. Mobile sin scroll horizontal secuestrado | HECHO | Secuencia vertical y carrusel táctil con `scroll-snap`. |
| 5. Cómo trabajo rediseñado | HECHO | Tres principios bajo reglas de tinta, sin números. |
| 6. Stack agrupado sin barras ni logos | HECHO | Hoja de especificación: grupo y nombres como texto. |
| 7. Contacto grande | HECHO | Email como titular (corte antes de la @ en mobile), copiar, LinkedIn, GitHub, CV. |

## Visuales de proyecto

| Requisito | Estado | Por qué |
|---|---|---|
| Don Teófilo: medidas → plano → isométrica que rota → foto | HECHO | Proyección portada de `src/lib/iso.js`; gira 36°–54° sin cambiar de escala. |
| Solution: el viaje de un pedido | HECHO | Seis etapas, una decisión del case study por etapa. |
| FORMAT: póster grande que cambia con scroll o selector | HECHO | Variante `poster`; transición por fundido de tarjeta completa. |
| Versión estática con reduced motion | HECHO | Los tres se renderizan quietos y completos (también sin JS). |

## Case studies

| Requisito | Estado | Por qué |
|---|---|---|
| Estética nueva, lectura cómoda | HECHO | Títulos al margen, texto a 66ch, cifras sobre regla roja, visual con scroll. |
| Transición de página desde el panel | HECHO | `<ViewTransition name="case-<slug>">` en el título del panel y del case study. |

## Técnica

| Requisito | Estado | Por qué |
|---|---|---|
| Librerías justificadas (licencia, versión) | HECHO | GSAP 3.15.1 (licencia estándar sin costo) y Lenis 1.3.30 (MIT) en `decisiones-next.md`. |
| LCP y JS antes/después | HECHO | LCP mobile 1.104 → ~1.070 ms, desktop 172 → ~160 ms; JS 169 → 223 KiB gzip. Tabla en `decisiones-next.md`. |
| Accesibilidad | HECHO | Reduced motion completo, foco visible, teclado en el recorrido, contrastes AA medidos, sin hijack táctil. |
| Lint, typecheck, tests, build, verify-build | HECHO | Tests del diagrama y del plano viejos retirados junto con su código; el de imports dinámicos apunta a los visuales nuevos. |

## Documentación y proceso

| Requisito | Estado | Por qué |
|---|---|---|
| `design-direction.md` con la v2 y la B en «Historial» | HECHO | |
| `AGENTS.md` con reglas de estética v2 | HECHO | |
| README | HECHO | Fuentes y enlace a la dirección. |
| Commits por partes y push | HECHO | Sistema visual, hero, declaración y trayectoria, visuales, proyectos y resto, case studies. |
| Video del scroll y capturas por sección en `docs/capturas/v2/` | HECHO | `home-scroll-desktop.webm` (30 s, 1280×800) y `home-scroll-mobile.webm` (23 s, 390×844), más capturas de cada sección a 1440 y 390, sin movimiento y en oscuro. |

## Fase posterior: declaración, header, tema y mobile (2026-12-10)

`design/statement-theme-mobile`. Capturas antes/después a 390 en claro y oscuro en [capturas/statement-theme-mobile](capturas/statement-theme-mobile/README.md).

| Requisito | Estado | Por qué |
|---|---|---|
| Declaración con texto nuevo ES/EN | HECHO | «Construyo sistemas que mis clientes manejan solos, sin depender de mí.» / «I build systems my clients run on their own, without needing me.» |
| Capa 3D guiada por el scroll | HECHO | Paneles dibujados de Solution, FORMAT y Don Teófilo (Alejo eligió esquemas en vez de capturas con datos); CSS 3D + GSAP, sin Three.js. |
| Reduced motion: frase completa y paneles quietos | HECHO | El prerender es la composición final. |
| Header siempre visible, compacto al scrollear | HECHO | Fijo, papel del tema, línea fina; sin vidrio ni sombra; anclas y secciones fijas compensadas. |
| Toggle de tema accesible y sin parpadeo | HECHO | Script en `<head>`, nombre ES/EN que dice el tema destino, `role="status"`, foco visible, transición con View Transitions y sin movimiento con reduced motion. |
| Todas las páginas en los dos temas, acento y colores de proyecto AA | HECHO | Acento 5,25 / 6,87:1 en papel y 4,68 / 5,92:1 en la hoja; proyectos en `work.test.ts`. CV en pantalla siempre claro a propósito. |
| Mobile a 360, 390 y 430 | HECHO | Sin scroll horizontal; cuerpo ≥ 16 px, datos ≥ 13 px, áreas táctiles ≥ 44 px; hero con foto en el primer pantallazo; menú y tema al alcance del pulgar. |
| LCP mobile antes/después | PARCIAL | Medido y documentado en `decisiones-next.md`: `/es/work` mejora; la home sigue alrededor de 4,5 s por un layout previo al primer pintado que ya existía. Próximo paso: `content-visibility` compatible con ScrollTrigger y Lighthouse en producción. |

## Mejoras pendientes para iterar

No bloquean el lanzamiento; salen de la revisión con capturas.

1. **Tipografía:** decidir si se compra la licencia web de Akzidenz-Grotesk Pro (hoy, Host Grotesk como alternativa libre).
2. **Solution en el case study:** el viaje del pedido ocupa la mitad izquierda del ancho; aprovechar el resto (por ejemplo, la captura de cada etapa al lado).
3. **FORMAT en la home:** el póster podría crecer más en pantallas altas; hoy lo limita la columna del panel.
4. ~~**Hero en mobile:** la foto queda por debajo del primer pantallazo a 390; probar foto arriba o más grande.~~ Resuelto en design/statement-theme-mobile: la foto anotada va debajo del nombre y entra en el primer pantallazo también a 360 × 740.
5. ~~**«Otros trabajos» al final del recorrido horizontal:** el título sale de pantalla al avanzar por las tarjetas; dejarlo fijo a la izquierda.~~ Resuelto en design/projects: el título queda fijo a la izquierda sobre papel y las tarjetas pasan por debajo.
6. ~~**Tarjetas de otros trabajos:** hoy enlazan al sitio del cliente; sumar un detalle propio o un enlace a su entrada en /work.~~ Resuelto en design/projects: cada tarjeta abre `/work/<slug>`, con la captura viajando hasta el detalle.
7. **Open Graph:** revisar la imagen con la estética v2 en el Post Inspector de LinkedIn.
8. **Medición en producción:** Lighthouse mobile en la home y un case study desde el dominio real (las cifras actuales son de un build local). El LCP mobile local de la home está frenado por ~2 s de layout antes del primer pintado (ver `decisiones-next.md`, 2026-12-10).
9. **Foto de LinkedIn:** `web/public/me/linkedin-profile-photo.jpeg` sigue sin trackear y sin uso; decidir si se borra o se usa en el OG.
