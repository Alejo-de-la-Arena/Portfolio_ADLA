# Capturas: declaración, header, tema y mobile (2026-12-10)

Rama `design/statement-theme-mobile`. Capturas a 390 × 844 (DPR 2, touch emulado), en tema claro y oscuro, tomadas con `web/scripts/capture-sections.mjs` contra el build de producción local:

```powershell
node scripts/capture-sections.mjs http://localhost:3200 ../docs/capturas/statement-theme-mobile before 390   # main
node scripts/capture-sections.mjs http://localhost:3200 ../docs/capturas/statement-theme-mobile after 390    # esta rama
```

Nombre: `<before|after>-390-<light|dark>-<sección>.jpg`. Cada sección se lleva al borde superior (debajo del header si es fijo) y se espera a que su escena de scroll se asiente.

| Sección | Qué mirar |
|---|---|
| `home-hero` | Antes la foto quedaba debajo del primer pantallazo; ahora va debajo del nombre. |
| `home-declaration`, `home-declaration-mid` | Frase nueva y los paneles: inclinados a mitad del recorrido, de frente al final. |
| `home-header-scrolled` | Header fijo compacto con línea fina (antes no acompañaba el scroll). |
| `home-journey`, `home-principles`, `home-stack`, `home-contact` | Títulos más grandes en el celular; enlaces de la trayectoria con área de 44 px. |
| `home-visual-*`, `home-others`, `home-projects` | Visuales de Solution, Don Teófilo y FORMAT en los dos temas. |
| `work-carousel` | Tarjeta al 86% del ancho, pegada a los filtros. |
| `detail-*` | Fefe Bakes: captura principal a sangre, hoja de datos en los dos temas; visual de Solution. |
| `not-found`, `cv` | 404 del Proxy con el tema; el CV en pantalla se mantiene claro a propósito. |

El estado antes no tenía selector de tema: allí «oscuro» es la preferencia del sistema emulada. El menú del celular abierto se revisó aparte (popover inferior con secciones, idiomas, tema y «Cerrar»).
