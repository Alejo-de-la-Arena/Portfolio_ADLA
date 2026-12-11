# Criterios de aceptación de la pasada UX/UI de la home (2026-12-11)

## Rama C: sección de proyectos

- **CLS 0 al scrollear con la rueda en desktop ancho** (1440×900, recorrido completo de la home, pasos de 100 px con `mouse.wheel`, sin saltos programáticos), medido con `layout-shift` con `hadRecentInput` en falso. En `main` y en las ramas A y B da 1,88: dos desplazamientos de 0,94.
- **Qué lo causa.** Siempre son los mismos dos eventos, atribuidos a `section.rail`, al entrar y al salir del recorrido horizontal: el `previousRect` es 0×0 y el `currentRect` es la sección entera (1440×844), porque `ScrollTrigger` fija el riel con `position: fixed` (+ un `pin-spacer`) y Chrome lo trata como un elemento que aparece. No hay salto visible (el borde superior pasa de 128 a 56 px sin discontinuidad), pero el navegador lo cuenta con un impacto de ~94 % del viewport. La declaración, que se fija con `position: sticky`, da 0.
- **Cómo se corrige.** El riel se fija con CSS `sticky` dentro de un contenedor alto (como la declaración) y `ScrollTrigger` solo lee el progreso, sin `pin`. La medición con la rueda debe dar 0 con ese cambio o la rama no se mergea.
- Resto del encargo de C (ver el plan): escalado a 1280×800 y 1366×768, causa del recorte de FORMAT confirmada en el navegador y explicada en el PR antes de rediseñar, capturas hero sin datos personales, CTA con `dialog`, barra de progreso en su propio espacio.
