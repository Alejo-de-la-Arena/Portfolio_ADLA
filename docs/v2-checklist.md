# Checklist del rediseño v2

Estado contra el pedido original de la dirección v2. Se actualiza al cerrar cada ítem.
Auditoría inicial: 2026-12-10. La rama `design/v2` existía solo en local, sin commits propios: todo lo avanzado estaba sin commitear.

Leyenda: **HECHO** · **PARCIAL** · **PENDIENTE**

## Se queda

| Requisito | Estado | Por qué |
|---|---|---|
| Contenido de `web/content/` intacto (case studies, entradas, experiencia, CV) | HECHO | Solo se agregaron `home.ts` (datos de la home armados desde el contenido) y `media.ts` (imágenes); los textos no cambiaron. |
| Idea de un visual interactivo por proyecto | HECHO | Siguen el diagrama, el plano y el selector; se rediseñan abajo. |
| Infraestructura (i18n, estático, SEO, OG, Analytics, CV PDF, 404, CI) | PARCIAL | Todo sigue en pie y los tests pasan; falta re-verificar build y verify-build con la home nueva. |

## Dirección visual

| Requisito | Estado | Por qué |
|---|---|---|
| Fondo blanco, texto negro, mucho aire | PARCIAL | Tokens en `globals.css`; las secciones nuevas todavía no existen. |
| Un acento no típico, 2 opciones justificadas, elegir una | PARCIAL | Elegido rojo de corrección `#D0281A` (5,25:1); falta documentar las dos opciones y la elección. |
| Modo oscuro secundario bien resuelto | PARCIAL | Tokens oscuros definidos; falta revisarlo en cada sección. |
| Tipografía de bleibtgleich identificada; libre o alternativa | PARCIAL | Es Akzidenz-Grotesk (comercial): se usa Host Grotesk (OFL) como alternativa. Falta explicar la diferencia y avisar por la licencia. |
| Sans de lectura + mono para datos | HECHO | Commissioner y JetBrains Mono en `lib/fonts.ts`. |
| Experiencia de scroll narrativa (pin, revelados, 3D sutil) | PARCIAL | Base lista (`components/motion/`: GSAP + ScrollTrigger diferidos, Lenis solo en desktop); faltan las escenas. |
| Referencias analizadas y documentadas | PENDIENTE | No hay notas de qué se tomó de cada sitio. |

## Home

| Requisito | Estado | Por qué |
|---|---|---|
| 1. Hero: nombre, rol, bajada, 2 CTAs, redes, foto con 2–3 datos | PARCIAL | Datos y foto listos (`heroLead`, `heroFacts`, `portrait`); falta el componente. |
| 2. Declaración con tipografía cinética | PARCIAL | Texto ES/EN en `home.ts`; falta la escena. |
| 3. Trayectoria animada 2022 → 2026 | PARCIAL | Datos con fechas desde el contenido (`journey`); falta la sección. |
| 4. Proyectos con scroll horizontal fijo | PENDIENTE | La home todavía muestra los pósters de la dirección B. |
| 4b. «Otros trabajos» con capturas al final del recorrido | PARCIAL | 12 capturas optimizadas en `public/work/other/` y `media.ts`; falta la tarjeta. |
| 4c. Mobile sin scroll horizontal secuestrado | PARCIAL | `WIDE` limita el pin a desktop con puntero fino; falta la secuencia mobile. |
| 5. Cómo trabajo rediseñado | PENDIENTE | Sigue la versión de la dirección B. |
| 6. Stack agrupado sin barras ni logos | PARCIAL | `skillGroups` arma los grupos del CV + CMS; falta la presentación. |
| 7. Contacto grande: email (copiar), LinkedIn, GitHub, CV | PENDIENTE | Hoy está dentro del hero viejo. |

## Visuales de proyecto

| Requisito | Estado | Por qué |
|---|---|---|
| Don Teófilo: medidas → plano con cotas → isométrica que rota → foto real | PENDIENTE | Foto real lista; el componente sigue siendo el plano cíclico. |
| Solution: el viaje de un pedido, una decisión por etapa | PENDIENTE | Sigue el diagrama de cajas. |
| FORMAT: póster grande que cambia de Season con scroll o selector | PENDIENTE | Sigue el selector de la dirección B. |
| Los tres con versión estática para reduced motion | PENDIENTE | Depende de los tres anteriores. |

## Case studies

| Requisito | Estado | Por qué |
|---|---|---|
| Estética nueva, lectura cómoda (medida, aire, jerarquía) | PARCIAL | `case.module.css` empezó a migrar; falta revisarlo con capturas. |
| Transición de página desde el panel al case study | PARCIAL | Ya hay un crossfade con `ViewTransition`; falta la transición desde el panel. |

## Técnica

| Requisito | Estado | Por qué |
|---|---|---|
| Librerías elegidas y justificadas en `decisiones-next.md` (licencia, versión) | PARCIAL | GSAP 3.15.1 y Lenis 1.3.30 instalados; falta la justificación escrita. |
| LCP y peso de JS de la home antes/después | PENDIENTE | Se mide main como línea de base. |
| Accesibilidad: reduced motion, teclado, AA, sin hijack mobile | PENDIENTE | Se revisa al cerrar cada sección. |
| Lint, typecheck, tests, build, verify-build; tests viejos actualizados | PARCIAL | Lint, typecheck y tests pasan; falta build y verify-build. |

## Documentación y proceso

| Requisito | Estado | Por qué |
|---|---|---|
| `docs/design-direction.md` con la v2 y la B en «Historial» | PENDIENTE | Sigue describiendo las direcciones A y B. |
| `AGENTS.md` con reglas de estética v2 | PENDIENTE | |
| README si menciona la estética vieja | PENDIENTE | |
| Commits por partes y push para preview | PARCIAL | La rama no estaba en remoto; primer push con esta auditoría. |
| Video del scroll (desktop y mobile) y capturas por sección en `docs/capturas/v2/` | PENDIENTE | Al final. |
