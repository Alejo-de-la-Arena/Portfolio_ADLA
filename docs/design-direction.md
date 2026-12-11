# Dirección visual v2: «trabajo anotado»

Para quién: hiring managers que quieren ver si construyo sistemas reales, y clientes que muchas veces entran desde el celular.
Qué tiene que pasar: primero se entiende quién soy y cómo trabajo; después, cada proyecto se ve funcionando antes de leer una línea.
Qué reemplaza: la dirección B «Cartel» (blanco y negro absolutos, campos de color planos y display condensada gigante), que se sentía retro y poco profesional. Queda resumida en [Historial](#historial).

## Concepto

Papel blanco, tinta negra y una sola marca de color: el rojo con el que un ingeniero corrige un plano. Todo lo que se muestra es trabajo real, y el rojo solo aparece donde algo se mide, se señala o está pasando ahora: las cotas del mueble, las líneas guía que unen la foto con sus datos, la regla que se llena en la trayectoria, el paso actual del pedido, la página actual del menú. Nunca rellena un bloque.

Lo memorable se concentra en dos lugares: la frase cinética de la declaración y los visuales de los proyectos. Lo demás queda quieto, con mucho aire y una columna de lectura cómoda.

## Tipografía

- **Host Grotesk** (OFL, Element Type), 300–800: display, títulos e interfaz. En 600 con interletrado negativo para los tamaños grandes.
- **Commissioner** (OFL), 100–900: texto de lectura, a 19 px con interlineado 1,62 y medida de 66 caracteres.
- **JetBrains Mono** (OFL): solo datos reales (fechas, períodos, milímetros, stack, códigos). Nunca como etiqueta decorativa.

**La fuente de bleibtgleich.dev.** Inspeccionada con Playwright el 2026-12-10: `font-family: "Akzidenz Grotesk Pro"` en títulos y texto, archivo `AkzidenzGroteskPro-Md.woff2` (peso Medium). Akzidenz-Grotesk es de Berthold y es **comercial**, así que no se copia ni se descarga. La alternativa libre elegida es Host Grotesk: un grotesco con la misma raíz (Akzidenz, fines del siglo XIX), de remates horizontales, contraste bajo y proporciones normales, sin la geometría de Inter ni la frialdad de un neogrotesco suizo. Diferencias: Host Grotesk es un poco más ancha y abierta, la «a» y la «g» son más simples, la «R» tiene la pierna recta en vez de curva, y su Medium es algo más liviano que el Md de Berthold (por eso se usa 600 en display). Si Alejo quiere el carácter exacto, la licencia web de Akzidenz-Grotesk Pro se compra en Berthold/MyFonts y se reemplaza solo `lib/fonts.ts` y los archivos de `public/fonts`.

## Paleta

| Rol | Claro | Oscuro | Contraste |
|---|---|---|---|
| Papel | `#FFFFFF` | `#000000` | — |
| Tinta | `#000000` | `#FFFFFF` | 21:1 |
| Texto secundario | `#5C5C5C` | `#A3A3A3` | 6,7:1 / 8,3:1 |
| Tenue (texto grande antes de revelarse, separadores) | `#8C8C8C` | `#737373` | 3,4:1 / 4,4:1 |
| Reglas | `#E4E4E4` | `#262626` | decorativas |
| Acento | `#D0281A` | `#FF5C47` | 5,25:1 / 6,9:1 (sirve como texto) |
| Banda (solo en la home) | `#111111` | `#232323` | texto blanco 18,9:1 / 15,7:1 |
| Texto secundario sobre banda | `#A3A3A3` | `#B3B3B3` | 7,5:1 / 7,5:1 |
| Tenue sobre banda (separadores) | `#8C8C8C` | `#9A9A9A` | 5,6:1 / 5,6:1 |
| Reglas sobre banda | `#333333` | `#3D3D3D` | decorativas |
| Acento sobre banda | `#FF5C47` | `#FF5C47` | 6,2:1 / 5,1:1 |

**El acento: dos opciones.**
1. **Rojo de corrección `#D0281A`** (elegida). Es el color con el que se marca un plano o se corrige un texto: encaja con lo que el sitio muestra (cotas, medidas, decisiones señaladas) y le da al rojo un trabajo, no un adorno. Llega a AA como texto sobre blanco, así que puede marcar estados y enlaces sin restricciones, y no es el azul SaaS, el violeta ni el verde neón.
2. **Ocre de lápiz de carpintero `#A86400`** (descartada). Cálido y artesanal, 4,7:1 sobre blanco. Se descartó porque ata todo el sitio a Don Teófilo, en oscuro pierde fuerza al aclararlo y, junto al blanco, se acerca a la paleta «crema + terracota» que se lee como plantilla.

El modo oscuro no invierte sin más: negro puro, grises propios y un rojo más claro (`#FF5C47`) que mantiene el contraste. FORMAT conserva su papel gris y su tinta en los dos modos, porque es la identidad del cliente.

**Cambio de tema (2026-12-10).** El visitante arranca con la preferencia del sistema y puede elegir con el botón del header; la elección se recuerda. Cada token está escrito una vez con `light-dark()` y el tema solo fija `color-scheme`. La hoja del detalle (`--sheet`) es `#F1F2F2` / `#161616`; el acento queda en 4,68:1 y 5,92:1 sobre ella, y los colores de cada proyecto se comprueban contra las dos hojas en `work.test.ts`. El CV en pantalla sigue siempre claro, porque es la vista previa de un documento para imprimir. El cambio de tema baja como un pliego que sale de la prensa (barrido de arriba abajo, 560 ms); con movimiento reducido es instantáneo. El ícono es un disco a medio entintar: el lado de papel y el lado de tinta de la página.

## Ritmo de superficies de la home (2026-12-11)

La home deja de ser un solo fondo. Tres superficies, con tokens para los dos temas en `globals.css` (`--sheet`, `--band` y los `--band-*`, comprobados en `lib/surfaces.test.ts`): **papel** (el de siempre), **hoja** (`--sheet`: `#F1F2F2` / `#161616`) y **banda** (negra en claro, `#232323` en oscuro, más clara que el negro puro). Orden: hero (papel), declaración (banda), trayectoria (papel), proyectos (hoja), cómo trabajo (papel), stack (banda), contacto (papel). Las demás páginas siguen sobre papel.

- **Cómo se aplica.** `components/home/surface.tsx` envuelve cada sección y fija su tono con `data-tone`; el tono reescribe `--paper`, `--ink`, `--muted`, `--faint`, `--rule`, `--accent` y `--on-accent` para todo lo que tiene adentro, así que los componentes no saben sobre qué están. También fija `color: var(--ink)`: sin eso el texto hereda la tinta del body (la frase de la declaración quedaba negra sobre negro).
- **Paneles de la declaración.** Sobre la banda quedan invertidos: toman los tokens de la banda (fondo de banda, borde y texto blancos, rojo `#FF5C47` para el estado actual). No hay variante propia.
- **Transición.** Cada superficie sabe de qué color viene (`data-from`). Al entrar, su fondo va del color de la de arriba al propio durante su margen superior (donde todavía no hay texto), con `animation-timeline: view()`; el borde nace sin contraste y llega a su valor al terminar la rampa, sin salto. Sin soporte o con movimiento reducido se ve el color final. Un degradado más largo no se hizo a propósito: el texto tendría que pasar por un gris medio y perdería el AA.
- **Rojo en la banda.** `--on-accent` pasa a negro (el blanco sobre `#FF5C47` da 2,9:1).

**Gestos en rojo (todos líneas):** la regla bajo la última línea de la declaración se dibuja cuando la frase termina de leerse; cada principio de «Cómo trabajo» tiene una regla roja de 2 px que se dibuja al entrar (CSS `view()`, sin JS); la regla de la trayectoria ya se llenaba.

**Profundidad.** `data-parallax="title"` (los títulos de sección corren un poco más rápido que la página) y `"mark"` (los principios con su regla, un poco menos) con `animation-timeline: view()`, solo `transform`, la mitad de recorrido en celulares, quietos con movimiento reducido. El retrato del hero tiene el suyo. Los proyectos quedan afuera porque están fijados.

## Estructura de la home y coreografía del scroll

1. **Hero.** A la izquierda, el nombre en dos líneas, el rol del CV, la bajada (resto del titular de `profile.ts`), «Ver proyectos» y «Descargar CV», y GitHub, LinkedIn y email. A la derecha, la foto con tres datos sacados del contenido (desde cuándo está en producción, pedidos procesados en Solution, idiomas), unidos a la foto por líneas guía rojas que terminan en un punto. Única animación: al cargar, los puntos aparecen, las líneas corren hasta los datos y los datos se asientan (CSS, sin JS). El nombre y la foto pintan de entrada para no atrasar el LCP. Detrás, una retícula técnica muy tenue (`HeroGrid`, canvas, líneas de 1 px a ~5 % de tinta cada 48 px; las celdas cerca del puntero suben a ~17 %; sin puntero, la retícula solo se desplaza con el scroll). Arranca en tiempo ocioso después del primer pintado, no dibuja cuadros mientras nada se mueve ni cuando el hero está fuera de pantalla, y con movimiento reducido se dibuja una vez, quieta. Sin gradientes: cada línea es un trazo plano. Al scrollear, nombre, foto y notas se desplazan a ritmos levemente distintos (3, 7 y −2,5 svh en el primer pantallazo; CSS `animation-timeline: scroll()`, solo `transform`, dentro de `@supports`). Ver [Hero y trayectoria](#hero-y-trayectoria-2026-12-11). En celulares y tablets la foto anotada va inmediatamente debajo del nombre, antes del rol y la bajada, para que la cara entre en el primer pantallazo (también a 360 × 740).
2. **Declaración.** «Construyo sistemas / que mis clientes / manejan solos, / sin depender / de mí.» (EN: «I build systems / my clients run / on their own, / without / needing me.»), dada por Alejo el 2026-12-10. Resume el segundo principio de «Cómo trabajo». Líneas escalonadas sobre una grilla de cuatro columnas; la sección queda fija (sticky nativo, debajo del header) mientras las palabras pasan de gris a tinta al ritmo del scroll; la sección mide 150 svh (eran 260) y la frase se completa en cerca de la mitad del recorrido. Al lado (abajo en el celular), los paneles de administración de Solution, FORMAT y Don Teófilo, dibujados: arrancan acostados en isométrica sobre la mesa y separados en profundidad, como las capas de un plano; con el scroll se levantan, giran y quedan de frente en cascada, como ventanas de «la pantalla del cliente», con Solution adelante y su estado actual («Despachado a Correo») marcado en rojo. Ver [Declaración con paneles](#declaración-con-paneles-2026-12-10).
3. **Trayectoria.** 2022 → 2026, un capítulo por año con las fechas leídas de `web/content`. Una regla roja se llena a medida que se lee, el capítulo actual queda en tinta y los demás en gris, y en desktop un panel fijo a la izquierda acompaña la lectura (año, línea de tiempo y stack; ver [Hero y trayectoria](#hero-y-trayectoria-2026-12-11)).
4. **Proyectos.** En desktop con puntero fino y movimiento permitido, la sección se sostiene con `position: sticky` dentro de un contenedor alto (sin `pin` de ScrollTrigger, que provocaba CLS 1,6–1,9: Chrome contaba como desplazamiento la aparición del elemento fijado) y el scroll vertical mueve una pista de costado: se detiene en cada proyecto, se desliza al siguiente y termina en «Otros trabajos» (12 capturas en dos filas). El escenario tiene tres filas propias (título, diapositivas, barra roja de avance), así que la barra nunca tapa contenido, y todo se dimensiona con `min(1vw, 1,55svh)` para que cada diapositiva entre entera en 1280 × 800 y 1366 × 768. La protagonista de cada diapositiva es la captura hero del sitio del proyecto, con un **adelanto automático corto** en una esquina (Solution: el pedido recorriendo sus seis etapas; Don Teófilo: el mueble base girando en isométrica; FORMAT: las cuatro Seasons, una tras otra). El adelanto corre solo mientras está a la vista y la pestaña visible, a ~24 cuadros por segundo, y con movimiento reducido queda quieto en el primer paso. El botón «Ver el sistema en funcionamiento» abre un `<dialog>` nativo con el recorrido completo (reproducir/pausar, volver a empezar y un deslizador operable con teclado); Esc o clic afuera lo cierran y el foco vuelve al botón. Con movimiento reducido el dialog muestra el visual completo y quieto, sin reproductor. Sin JavaScript el botón es un enlace a `#visual-<slug>` en la página del caso. En celulares y tablets es una secuencia vertical (texto, captura con adelanto, botón) y «Otros trabajos» una fila que se desliza con el dedo. **Nunca se secuestra el scroll táctil.** Con teclado, enfocar un enlace de otro panel lleva el recorrido a ese panel. El telón de papel detrás del título de «Otros trabajos» solo existe cuando la fila ya llegó (`data-arrived`); antes cubría a FORMAT (era la causa del corte).
5. **Cómo trabajo.** Los tres principios, cada uno bajo una regla de tinta con una roja encima que se dibuja al entrar. Sin números: no son una secuencia.
6. **Tecnologías.** Una hoja de especificación con evidencia, sobre la banda. Tres niveles de peso, sin barras ni porcentajes (los fija a mano `content/stack.ts`, porque son una afirmación sobre el trabajo): **Todos los días** (React, TypeScript, Next.js, Supabase/PostgreSQL, Node.js), **También uso** (agrupadas como en el CV, más CMS) y **Aprendiendo** (Go, sin proyectos todavía). Cada fila lleva el nombre con su marca de una sola tinta (Simple Icons, CC0, como datos SVG en `content/stack-icons.ts`; las que no tienen marca, y todo el grupo CMS, van solo con texto), «desde» el año de su proyecto o curso más antiguo y los proyectos donde corrió, leídos de los `stack` de `projects.ts` y los case studies (`lib/stack.ts`; los pocos casos que el case study dice en prosa y no en su lista están declarados como `evidence` y verificados). En desktop, un índice de proyectos fijo al costado: pasar el cursor, enfocar o presionar una tecnología marca sus proyectos con una línea roja y baja el resto al tono tenue (AA sobre la banda), y al revés. Una marca nunca va sola ni en grilla (ver AGENTS.md). En celulares el índice no está y cada fila nombra sus proyectos.
7. **Contacto.** Una ficha: a la izquierda la bajada, el email a escala de título (no más de 2,75 rem, en el celular se corta antes de la @), «Copiar email» y las acciones (CV relleno, LinkedIn y GitHub con contorno); a la derecha una hoja de datos con Disponibilidad, Zona horaria (con la hora local, calculada en el cliente: el render inicial no lleva hora, así que no hay desajuste de hidratación) y Tipo de rol. Gesto rojo: una regla de 2 px bajo el título que se dibuja al entrar la sección (CSS `view()`, ya dibujada con movimiento reducido). Sin tiempo de respuesta.

Movimiento: cada animación responde al scroll o a una acción y explica algo (qué se lee, en qué etapa está un proyecto, dónde estoy). No hay entradas de «aparecer y subir» en cada sección.

## Visuales de proyecto

En la home ya no viajan con el scroll: la diapositiva lleva un adelanto corto y el recorrido completo se abre en un dialog (ver Proyectos). Los tres reciben su posición desde afuera (el reproductor del dialog, el scroll de la página del caso o nada) y tienen una versión quieta completa, que es la de `prefers-reduced-motion`, la de sin JavaScript y la del render del servidor.

- **Solution: el viaje de un pedido** (`components/visuals/order-journey.tsx`, datos en `content/order-journey.ts`). Checkout → Mercado Pago → webhook verificado → pedido confirmado → despacho a Correo → seguimiento de la compra. Una etiqueta «Pedido #orderId» viaja por la regla; las etapas pasadas quedan en tinta con la regla roja detrás, la actual muestra su decisión técnica en una línea, las siguientes esperan en gris (AA). Cada decisión sale del case study; la última etapa es el seguimiento de la compra en Meta, el único «tracking» que el case study describe. Quieta: las seis etapas con sus decisiones, en orden.
- **Don Teófilo: de medidas a mueble** (`components/visuals/cabinet-story.tsx`, `lib/iso-geometry.ts`). Las medidas del bajo mesada (1.200 × 860 × 580 mm) → su plano frontal que se dibuja con las cotas → el mismo mueble en isométrica, con la proyección portada de `src/lib/iso.js` del sitio del cliente, que gira entre 36° y 54° con el scroll (la escala se calcula una vez para todo el rango, así no «respira») → una cocina terminada del taller. Se entiende sin leer: números, dibujo, volumen, foto. Quieta: las cuatro etapas como secuencia de cuadros.
- **FORMAT: el póster que cambia de identidad** (`components/season-selector.tsx`, variante `poster`). El póster grande pasa por las cuatro Seasons con el scroll o con el selector; cada cambio funde una tarjeta completa nueva sobre la anterior, sin interpolar colores. Con el scroll como control no hay ciclo automático.

## Case studies

Encabezado con el cliente como título grande y lo construido como subtítulo; el título viaja desde el panel de la home (React `<ViewTransition>` con nombre compartido `case-<slug>`). Debajo, las cifras sobre la regla roja (solo Solution las tiene), el visual narrado por scroll (sticky nativo, un tercio de pantalla por etapa) y la columna de lectura: títulos al margen en desktop, texto a 66 caracteres, capturas con sus anotaciones. El movimiento está en el encabezado y el visual; el texto se lee quieto.

## Proyectos: el pliego en la imprenta (2026-12-10)

Cada uno de los 15 proyectos tiene su página. La idea que ordena `/work` y el detalle es la de un pliego de imprenta: las capturas son las hojas, las marcas de corte encuadran la que se está mirando y el «fuera de registro» es lo que se ve cuando una hoja está en movimiento.

**Carrusel de `/work`** (`components/work/work-browser.tsx`). Una fila centrada en la pantalla, con unas tres capturas visibles en desktop y fragmentos de las vecinas en los bordes. Las tarjetas ocupan aproximadamente el 30% del ancho y giran sobre un tambor de impresión; se conserva más aire arriba y abajo, siguiendo la captura de Piven Ilya aportada por Alejo. La del centro queda entre cuatro marcas de corte en rojo, con el nombre y una línea centrados debajo; el contador «03 / 15» identifica su posición en el catálogo. Las tarjetas de los bordes muestran dos planchas corridas detrás de la imagen, una de tinta y una roja, como un pliego fuera de registro; el corrimiento crece con la distancia al centro y con la velocidad. Es el cambio cromático de la referencia, traducido a la paleta propia. El título comparte fila con los filtros centrados (Todos · Freelance · Zetenta, con su cantidad) y la vista (Carrusel o Grilla). Filtros y vista funcionan con radios y `:has()`, antes de hidratar.

Entrada: rueda, arrastre con inercia, flechas, Re Pág/Av Pág, Inicio/Fin y swipe; el foco con Tab también lleva el tambor a la tarjeta enfocada. El recorrido animado es infinito en ambas direcciones: primero y último son vecinos, sin extremos vacíos. Cada proyecto tiene un solo enlace y una sola imagen; las tarjetas se recolocan fuera de la vista al completar una vuelta. Inicio/Fin toman el camino más corto al primer/último proyecto. En táctil el gesto vertical sigue siendo scroll de la página (`touch-action: pan-y`): no hay secuestro del scroll. Al volver de un detalle, el carrusel aparece en ese proyecto.

**Preview al hover o foco de teclado.** Un clip real de scroll vertical se funde sobre la captura de la tarjeta. Solo carga al interactuar y se pausa al salir, mover el carrusel, ocultar la pestaña o pedir reduced motion. En touch y sin movimiento se conserva la captura. Se reutilizan ocho clips de las galerías y se suman previews propios de Manantial, Exagon y Fefe Bakes; sus páginas de detalle no cambian. Solution (archivo con partes rotas), BOA (dominio vencido), MDV (desarrollo sustituido) y Madero Walk (fuera de línea) mantienen su captura: no se simula un scroll ni se muestra trabajo ajeno.

Sin movimiento (reduced motion o sin JS) es una fila nativa con `scroll-snap` o la grilla, con el mismo contenido y los mismos enlaces.

**Transición tarjeta → detalle.** La captura de la tarjeta viaja hasta el hero del detalle (React `<ViewTransition>` con nombre `work-<slug>`, 620 ms). Lo mismo hacen «Siguiente proyecto» y las tarjetas de «Otros trabajos» de la home. Con reduced motion es un fundido de 180 ms.

**Página de detalle** (`app/[locale]/work/[slug]`). En desktop, la galería ocupa el 65% izquierdo y el panel, el 35% derecho, fijo (sticky), en otro tono (`#F1F2F2`; `#161616` en oscuro). En el panel: «← Todos los proyectos», el índice «05 / 15», el nombre grande en el color del proyecto (su único uso del color, siempre AA sobre el panel), una frase en dos tonos (gris y después negro), la descripción corta y la hoja de datos (Año, Rol, Cliente, Tipo de trabajo, Stack, Estado, Links). La columna izquierda intercala las secciones (Contexto, Qué construí, Decisiones que importaron, Resultado, Qué haría distinto; solo las que tienen contenido) con la galería: capturas de escritorio enteras, pares de mobile, recortes y clips sin sonido que se cargan al acercarse y se reproducen mientras están a la vista. Solution, Don Teófilo y FORMAT conservan todo su case study y su visual interactivo. En mobile el orden es imagen principal, panel, galería.

Movimiento del detalle: las capturas se «imprimen» (un recorte que se abre de arriba hacia abajo) y derivan levemente con el scroll, con `animation-timeline: view()` de CSS, sin JS, dentro de `@supports` y sin reduced motion.

**Home.** Las tarjetas de «Otros trabajos» abren la página del proyecto con la misma captura que en `/work`. Al final del recorrido horizontal, el título «Otros trabajos» queda fijo a la izquierda sobre papel, y las tarjetas pasan por debajo.

## Header (2026-12-10)

Fijo arriba, sobre el papel del tema, sin vidrio ni sombra. A 4,5 rem de alto al principio de la página; al scrollear baja a 3,5 rem y aparece una línea fina del color de las reglas en su borde. La página conserva el alto completo como relleno, así que compactarlo no mueve nada. Secciones fijas, el recorrido horizontal y las anclas se ubican debajo del header compacto (`--header-h`, `scroll-padding-top`).

En el celular (menos de 48 rem) la barra muestra el nombre, el botón de tema y «Menú». El menú es un `popover` nativo que sube desde el borde inferior, al alcance del pulgar: secciones a 30 px con 56 px de alto, idiomas, el botón de tema con texto y «Cerrar». Funciona antes de hidratar y sin JavaScript.

## Declaración con paneles (2026-12-10)

Los paneles son **esquemas**, no capturas: los reales tienen pedidos y datos de clientes, y Alejo eligió dibujarlos. Solo se escriben rótulos y estados que el case study dice que el cliente maneja desde su panel (pedidos y su envío en Solution; la Season con su color, fechas, lineup, flyer y «Publicar» sin redeploy en FORMAT; un mueble nuevo con su foto ya en WebP en Don Teófilo). Todo valor es una barra gris: no hay cifras inventadas. Un epígrafe visible lo aclara. Si Alejo aporta capturas sin datos personales, pueden reemplazar el interior de cada panel sin cambiar la escena.

Técnica: CSS 3D (`perspective`, `preserve-3d`) con la línea de tiempo de GSAP/ScrollTrigger; solo se mueven `transform` y una variable `--spread` por panel. Sin Three.js. En el celular el estado inicial es más chato y chico para no pisar la frase. Sin movimiento (reduced motion, sin JS, render del servidor) se ve la composición final quieta: la frase en tinta y los paneles de frente en cascada.

## Hero y trayectoria (2026-12-11)

**Header sobre la home.** El nombre se repetía a la vez en el header y en el hero y chocaba, así que mientras el título del hero está en pantalla el header lleva el monograma «AdlA»; cuando el título sale, el nombre completo lo reemplaza (`IntersectionObserver` sobre `#hero-title`). Los dos comparten una celda de la grilla del enlace, así que el ancho es el del nombre y nada se mueve. El enlace conserva `aria-label="Alejo de la Arena"` en los dos estados. En las demás páginas se ve siempre el nombre. Sin JavaScript, la home queda con el monograma.

**Trayectoria.** Mismos textos. En pantallas anchas con movimiento, un panel fijo junto a la lista:
- el año ya no es un bloque de ~13 vw: mide `clamp(3,25 rem, 6,2 vw, 5,75 rem)` y es una fila de ruedas de dígitos; de 2022 a 2026 solo gira la última;
- una línea de tiempo con un punto por año: la parte roja llega hasta el año actual y los puntos alcanzados se vuelven rojos (gris con borde hasta entonces); en la lista, cada capítulo tiene su punto sobre la regla con el mismo código;
- el stack se suma: cada capítulo agrega las tecnologías de sus proyectos (leídas de `projects.ts` y los case studies, sin repetir lo ya visto; 2023 agrega JavaScript y React por el título de los cursos) y las del capítulo actual llevan un subrayado rojo; un contador dice cuántas hay;
- los casos de estudio enlazados llevan subrayado rojo fijo: son los hitos.
En celulares y en la versión quieta no hay panel: cada capítulo termina con «Se suma» y sus tecnologías en JetBrains Mono. El año de cada capítulo baja a `clamp(2,25 rem, 9 vw, 3,25 rem)`.

## Mobile (2026-12-10)

Revisado a 360, 390 y 430 px, con y sin movimiento: sin scroll horizontal, cuerpo de 19–20 px, etiquetas y datos de 13 px o más (el `code` de la etapa de seguimiento de Solution subió a 13 px) y áreas táctiles de 44 px (los enlaces de la trayectoria ganaron relleno sin mover las líneas). Los títulos de sección crecen con el ancho del celular (`min(11.5vw, 3.75rem)`). En `/work` la tarjeta ocupa el 86% del ancho y queda pegada a los filtros, en vez de centrada en una pantalla mayormente vacía. En el detalle, la captura principal y las capturas anchas van a sangre completa y los pares de celular comparten el ancho.

## Qué se tomó de cada referencia

Analizadas con Playwright el 2026-12-10 (capturas y estructura; ningún código, asset ni texto copiado).

- **bleibtgleich.dev**: la tipografía (identificada arriba) y la idea de frase cinética que se revela con el scroll. Usa GSAP y Lenis; de ahí también la decisión técnica de usar el mismo par.
- **proofofwork.studio**: secciones encadenadas con elementos fijos (sticky) mientras cambia el contenido; tomado para la declaración y el año fijo de la trayectoria.
- **sandrabamboo.com**: secciones fijadas (pin) donde pasan varias cosas antes de seguir; tomado para el recorrido de proyectos que se detiene en cada visual.
- **lovelyfriendly.com**: narrativa con mucho ocurriendo en poco espacio y tipografía como protagonista; tomado como permiso para que la declaración ocupe la pantalla entera.
- **pivenilya.com/portfolio**: bloquea el acceso automatizado (la página devuelve una pantalla vacía de 900 px), así que se trabajó desde la descripción: hero «info + foto + datos» y proyectos en scroll horizontal animado. La versión propia anota la foto como un plano y detiene el recorrido en cada proyecto en vez de solo deslizar tarjetas. Para la fase de proyectos (2026-12-10) se volvió a intentar con Claude in Chrome, pero la extensión no estaba conectada, así que el carrusel curvo, las marcas de esquina, el cambio cromático y el detalle partido salen de la descripción del brief, no de la página.

## Qué revisé contra los defaults

- Nada de etiquetas en mayúsculas sobre los títulos ni flechas agregadas a los enlaces. El único «→» es el de la cifra «~80 → ~300», que es contenido.
- La numeración solo aparece donde hay secuencia real: los años y las etapas.
- Sin tarjetas con sombra suave ni gradientes; las capturas llevan un borde de 1 px del color de las reglas.
- El rojo nunca rellena un bloque grande: es línea, punto, subrayado o texto.

## Historial

**Etapa 9 (2026-11): direcciones A «Plano» y B «Cartel».** Se prototiparon dos direcciones a partir de los sistemas dibujados. A era un plano de ingeniería con Archivo condensado; B, la elegida, usaba Bricolage Grotesque en 800 y ancho 75, blanco y negro puros, un campo de color plano por proyecto (cian de Solution `#35D3EA`, roble de Don Teófilo `#CF9A63`, violeta de FORMAT `#9777DA`, siempre con texto negro) y un naranja señal `#D9480F` para foco y navegación. La home mostraba el nombre a todo el ancho y los case studies como carteles numerados; los visuales eran un diagrama de cajas de la arquitectura de Solution con un paquete recorriendo diez pasos, el plano de Don Teófilo dibujado en ciclo desde `src/data/alzados.js` y el selector de Seasons de FORMAT. Se reemplazó en diciembre de 2026 por sentirse retro y poco profesional.

Sigue vigente de esa etapa: los datos de los alzados en `content/elevations.ts` y su geometría portada en `lib/elevation-geometry.ts` (de ahí salen `placeCota` y las cotas de la isométrica), la lógica de color de FORMAT en `lib/season-theme.ts` con sus formas portadas, las anotaciones de capturas medidas en píxeles en `content/case-visuals.ts` y la regla de que cada cifra aparezca literal en el texto del case study.
