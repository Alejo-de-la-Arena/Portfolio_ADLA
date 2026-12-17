# Decisiones de Next.js — revisión 2026-11-10

## Declaración, header, tema y mobile (2026-12-10)

**Paneles 3D de la declaración: CSS 3D con GSAP, no Three.js.** Tres capas DOM con `perspective` y `preserve-3d`, animadas por la línea de tiempo con scrub de ScrollTrigger dentro de `useScrollScene` (carga diferida, revertible). Solo cambian `transform` y una variable `--spread` por panel, así el navegador compone en GPU y un celular de gama media no relayoutea por cuadro. Three.js habría sumado ~150 KiB gzip, texturas cargadas a mano y una duplicación accesible para tres rectángulos. El render del servidor es la composición final quieta (paneles de frente, frase en tinta), que es la de reduced motion y sin JS; la escena solo agrega con `from()` el estado inicial. Sin dependencias nuevas.

**Tema sin parpadeo.** Según la guía instalada `01-app/02-guides/preventing-flash-before-hydration.md`: un `<script>` inline en el `<head>` del layout raíz (`lib/theme.ts`) escribe `data-theme` en `<html>` antes del primer pintado, desde `localStorage` o, si no hay elección, desde `prefers-color-scheme`. `<html>` lleva `suppressHydrationWarning` (cubre solo ese atributo, no sus hijos) y `ThemeToggle` lo reaplica en un `useLayoutEffect` por el remontaje de Strict Mode en desarrollo. Se descartó la cookie: leerla con `cookies()` en el layout saca las páginas del prerender estático (y con Cache Components bloquea cada segmento). Los colores se escriben una sola vez con `light-dark()`; el atributo solo fija `color-scheme`, así que sin JS sigue mandando el sistema. `ensureStatic` y verify-build siguen en verde: el script es HTML estático. El documento 404 del Proxy lleva el mismo script y los mismos tokens.

**Botón de tema.** `<button>` nativo cuyo nombre dice el tema al que cambia («Cambiar a tema oscuro» / «Switch to dark theme»), más una línea `role="status"` que confirma el cambio. No lleva `aria-pressed`: combinado con un nombre que cambia se anunciaría como «Cambiar a tema claro, presionado», que se contradice; el nombre ya expresa el estado. Antes de hidratar React no conoce el tema, así que dice «Cambiar tema» y el ícono lo dibuja CSS desde `data-theme`. La transición usa `document.startViewTransition({ update, types: ["theme"] })` y CSS `:active-view-transition-type(theme)`; sin soporte de tipos o con reduced motion, el cambio es directo.

**Header fijo, no sticky.** Compactarlo cambia su alto; con `sticky` el header está en el flujo y ese cambio desplazaría toda la página (CLS y saltos de ancla). Con `position: fixed` y el alto completo como `padding-top` del body, nada se mueve. Funciona con Lenis porque Lenis usa el scroll nativo y no transforma el body. Las secciones `sticky`, el pin de ScrollTrigger (`start: top <alto del header>`, `headerOffset()` en `motion.ts`) y `scroll-padding-top` usan `--header-h`. El estado compacto lo pone un listener pasivo de scroll con `requestAnimationFrame`.

**Menú del celular con `popover`.** `popovertarget` abre y cierra sin JavaScript, el navegador expone el estado expandido y maneja Escape y el cierre al tocar afuera. Desde 48 rem el mismo `<nav>` se muestra como fila (las reglas de autor ganan a la del navegador que oculta un popover cerrado), así no hay enlaces duplicados. Al navegar con un `<Link>` del menú se llama a `hidePopover()`.

**Medición** (`scripts/measure-pages.mjs`, mismo método que antes: build de producción local, Chrome; mobile 390 × 844, CPU ×4, 1,6 Mbps / 150 ms; LCP antes de scrollear):

| | main (antes) | design/statement-theme-mobile |
|---|---|---|
| `/es` LCP mobile | 4.020 / 4.080 ms (foto) | 4.680 / 4.308 / 4.728 / 2.884 ms (foto) |
| `/es` LCP desktop | 2.104 / 876 ms | 2.592 / 1.156 / 1.220 / 1.332 ms |
| `/es/work` LCP mobile | 3.724 / 3.344 ms | 1.656 / 2.392 / 1.700 / 1.080 ms |
| `/es/work` LCP desktop | 196 / 180 ms | 264 / 224 / 268 / 340 ms |
| JS `/es` mobile | 236 KiB, 15 archivos | 228–238 KiB, 14–15 archivos |

Diagnóstico del LCP mobile de la home (también presente en main): la foto termina de descargarse a los ~0,8 s, pero el primer pintado llega a los ~4,4–4,7 s. Un trace muestra ~2 s de layout forzado antes del primer pintado (más ~0,8 s después) para ~700 objetos con CPU ×4; ninguna propiedad aislada lo explica (`text-wrap`, `container-type`, `svh`, `minmax` probadas por separado). `content-visibility: auto` en las secciones bajo el pliegue lo bajó ~25 % en una prueba, pero cambia las medidas que usa ScrollTrigger (pin del recorrido, escenas), así que no se aplicó en este PR: queda como próximo paso, junto con Lighthouse en producción. La declaración suma ~80 elementos al DOM; el empeoramiento de la home está dentro de la dispersión observada pero se reporta tal cual. `/es/work` mejora porque la tarjeta inicial sube y crece. CLS 0 en la home mobile; `/es/work` mobile 0,003. El CLS desktop alto de la home ya existía en main (el script scrollea programáticamente sobre el recorrido fijado).

## Carrusel infinito y previews al hover (2026-12-10)

Se conserva Next.js, React View Transitions y CSS 3D; no se añade un framework, WebGL ni una dependencia de runtime. La nueva referencia visual es la captura local de Piven Ilya aportada por Alejo: varias tarjetas visibles y fila centrada en la pantalla, manteniendo el papel, tinta y marcas rojas propios.

El motor usa una posición circular: cada proyecto ocupa la vuelta más cercana al centro y se recoloca fuera del área visible. No duplica imágenes ni enlaces en el DOM, no duplica nombres de View Transition y no crece con cada vuelta. Rueda, arrastre y flechas pasan del último al primero en ambas direcciones; Inicio/Fin siguen llevando al primer/último proyecto por el camino más corto. La fila nativa y la grilla siguen siendo el prerender completo, también sin JS y con reduced motion. En touch el gesto vertical sigue perteneciendo a la página.

Los previews reutilizan los clips locales válidos. Solo se añaden fuentes de video al interactuar con la tarjeta; se reproduce sin sonido mientras tenga hover o foco de teclado y esté visible, y se pausa al salir, arrastrar, cambiar filtros/vista, ocultar la pestaña o activar reduced motion. Con movimiento reducido y sin hover se mantiene la captura. Los proyectos sin clip válido no muestran un video ajeno, una web rota ni una animación inventada.

Versión instalada y conservada: Next.js 16.4.5. Se consultaron sus guías en web/node_modules/next/dist/docs/ antes de aplicar las decisiones.

## App Router, parámetros y tipos generados

Las carpetas son direcciones y el layout es su marco. El layout raíz sigue en app/[locale] para emitir html lang desde el HTML inicial.
Usamos PageProps y LayoutProps generados por Next, con await params. requireLocale valida el locale de la petición y usa notFound() como defensa; no lanza un Error genérico. generateStaticParams enumera contenido válido y no llama a este helper.
Proxy procesa URLs inválidas antes del layout. El slug es el número de documento del proyecto: un único id compartido por idiomas.
El layout enumera idiomas y el detalle enumera slugs; Next combina los parámetros. La unicidad del slug es global.

## Server Components

Son como una cocina que entrega el plato preparado. Las páginas y el selector son Server Components, sin estado del navegador.
Ser Server Component no significa ejecutar por petición: las páginas se prerenderizan en el build.
not-found no recibe props. Un pequeño contexto cliente comunica el idioma del layout a la frontera de error. El provider no convierte sus children de servidor en Client Components.

## Garantía estática actual

Es una inspección del edificio completo. Activamos cacheComponents: true y ensureStatic = "navigation" en el layout raíz.
Según la documentación instalada, exige el renderizado completo estático, incluso metadata y datos de petición detrás de Suspense, y valida tanto dev como build.
Reemplaza aquí a dynamic = "error", que pertenece al modelo anterior. Quitamos dynamicParams porque no está disponible con Cache Components.
No elegimos shell o prefetch porque permiten trabajo posterior por petición; force-static puede ocultar APIs de petición devolviendo valores vacíos.

ensureStatic protege el renderizado del servidor, no impide Proxy ni JavaScript del navegador. Tampoco restringe por sí solo parámetros: puede generar valores no enumerados al visitarlos.
Por eso Proxy admite únicamente las rutas derivadas del contenido y responde 404 para las demás.

El build muestra patrones genéricos ◐ además de URLs concretas ○. El verificador exige compute: static y response: complete en cada URL de contenido.
renderingMode: PARTIALLY_STATIC identifica el motor y por sí solo no indica si queda cómputo dinámico.

Fuentes locales:
- 01-app/03-api-reference/03-file-conventions/02-route-segment-config/ensureStatic.md (introducido en 16.4.0).
- 01-app/03-api-reference/03-file-conventions/02-route-segment-config/dynamicParams.md.
- 01-app/02-guides/keeping-pages-static.md.

## Prefetch durante la migración

Es conservar el recorrido entre habitaciones mientras cambiamos la inspección de construcción.
partialPrefetching: false mantiene la navegación previa al migrar a Cache Components. ensureStatic navigation funciona sin prefetch parcial.
La alternativa true incorpora un App Shell compartido y etapas de precarga; Next la recomienda para proyectos nuevos. Aquí conservamos explícitamente el comportamiento existente.
Fuente local: 01-app/02-guides/adopting-partial-prefetching.md.

## Proxy y 404

Proxy es el recepcionista. En / negocia Accept-Language, conserva query, usa 307 temporal, Vary y Cache-Control para evitar reutilizar una preferencia ajena.
En rutas con locale válido consulta el inventario del contenido. Las desconocidas reciben un documento HTML estático ES/EN y estado 404 real desde NextResponse.
Los dos documentos se construyen una vez por carga del módulo a partir del mismo diccionario, escapan HTML y usan la fuente local Hanken. No realizan renderizado de React por petición ni requieren JavaScript.
app/[locale]/not-found.tsx se conserva como frontera defensiva dentro del árbol React.

### Limitación comprobada y workaround

En esta versión, notFound() dentro de un segmento dinámico produjo HTTP 404 pero html id="__next_error__" sin lang y sin texto visible inicial.
También comprobamos que el status de una reescritura no basta para convertir una página 200 en 404. No usamos ninguna de esas dos opciones para las URLs desconocidas.
La respuesta HTML directa desde Proxy evita el bug sin cambiar la versión instalada. Es una excepción documentada al renderizado de errores mediante el árbol React, con datos y fuentes compartidos.
Se puede retirar cuando Next corrija el problema y pasen las pruebas HTTP con JavaScript ausente.

Issue oficial confirmado: https://github.com/vercel/next.js/issues/100596

Para direcciones sin idioma válido se usa app/global-not-found.tsx, mediante experimental.globalNotFound: true.
Esa API omite layouts: importa sus propias fuentes/CSS y emite html/body. El documento global es bilingüe, con lang principal es y secciones lang es/en.
Todos los errores tienen noindex; no reciben canonical/hreflang de páginas indexables.
Corrección respecto del documento original: notFound no garantiza siempre HTTP 404 cuando ya empezó streaming; comprobamos estado, idioma y texto del HTML inicial juntos.
Fuente local: 01-app/03-api-reference/03-file-conventions/not-found.md.
Se necesita servidor Next para Proxy; no se usa output: export.

## Fuentes

Es guardar los materiales antes de abrir. Usamos next/font/local con Host Grotesk (display e interfaz), Commissioner (lectura) y JetBrains Mono (datos), desde la dirección v2 (2026-12); antes eran Hanken Grotesk y JetBrains Mono.
Los archivos Latin variables fueron descargados por next/font/google en la verificación inicial y quedaron en public/fonts con sus licencias OFL.
Elegimos local frente a Google durante build para compartir los mismos archivos con el 404 directo y evitar futuras descargas de red.
fallback: [] y adjustFontFallback: false evitan familias del sistema explícitas y fallback automático.
Tailwind redefine font-sans, font-mono y las familias por defecto del preflight; no utiliza ui-sans-serif ni ui-monospace como familias efectivas.
El navegador conserva su sustitución final si un archivo no carga; CSS no puede eliminar ese comportamiento.
Fuentes locales: 01-app/01-getting-started/13-fonts.md y 01-app/03-api-reference/02-components/font.md.

## Metadata

Es una ficha con dirección principal y traducciones equivalentes.
El helper genera metadataBase, canonical, alternates.languages es/en/x-default y Open Graph básico para cada home, listado y proyecto.
x-default apunta a la versión española equivalente, para no perder el proyecto. / continúa negociando idioma.
SITE_URL define el origen absoluto; localhost:3000 es solo el default de desarrollo y debe sustituirse antes de un build para publicar.
Los 404 llevan noindex, sin anunciar URLs de error como traducciones indexables.
Se usa Metadata API, no head manual; los valores se resuelven durante prerenderizado.

## Selector e interfaz

Link conecta habitaciones. Un único LanguageSelector recibe locale y sufijo compartido y marca el idioma actual con aria-current.
Es Server Component: la página ya conoce su idioma, no necesita usePathname.
Textos, nombres de idiomas y separadores viven en dictionary.ts. Los tokens de espaciado se validan por longitud, no por trim.

## Fechas y datos técnicos

Slug, fechas, stack e href se almacenan una vez. Texto visible traducible lleva es/en.
ISODate distingue fechas del texto libre; la validación comprueba formato YYYY-MM o YYYY-MM-DD, calendario real y orden.
Un mes se normaliza al día 1 para comparar, pero se muestra sin día.
Intl.DateTimeFormat usa el idioma y timeZone UTC para evitar retroceder un día en Argentina.

## Verificación y dependencias

pnpm verify:build usa proyectos e idiomas del contenido y requiere pnpm start en otra terminal.
Comprueba manifiesto, HTTP 200, canonical, hreflang, Open Graph, aria-current, redirecciones y 404 con lang, texto visible y noindex.
Vitest configura @/ y prueba Proxy con NextRequest. Las versiones directas son exactas; el lockfile fija las transitivas.

## Segunda revisión: archivos, inventario y canario

El matcher ya no excluye todo /fonts/: enumera los archivos públicos existentes, con puntos escapados y final de ruta. Un archivo inexistente pasa por Proxy y termina en el 404 global; un locale inválido tampoco llega al layout. requireLocale usa notFound() como defensa adicional si se invoca fuera del flujo de Proxy. Se conserva globalNotFound y el workaround localizado, sin cambiar Next 16.4.5.

app/icon.svg usa la convención de metadata de Next. Como esa convención no crea /favicon.ico, se agrega también app/favicon.ico, un ICO real de 32x32. Ambos tienen su excepción exacta. robots.txt, sitemap.xml, otros íconos y opengraph-image necesitan una excepción propia cuando existan; no excluir anticipadamente archivos inexistentes. Los recursos internos /_next/ continúan bajo control de Next.
Fuente: documentación instalada 01-app/03-api-reference/03-file-conventions/01-metadata/app-icons.md y proxy.md; https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons.

lib/routes.ts es la única fuente del inventario para Proxy y verify-build.mjs. Sus imports relativos con extensión .ts permiten ejecutarlo con Node sin resolver @/. allowImportingTsExtensions es compatible con noEmit; no cambia el runtime de Next. routes.test.ts recorre recursivamente app/[locale] y exige que cada page.tsx tenga al menos una URL en ese inventario. Agregar una página requiere actualizar el inventario; los slugs siguen derivados del contenido.

verify:build comprueba además /favicon.ico y /icon.svg (200, imagen no vacía), /fonts/no-existe.woff2 (404) y /es/no-existe (404 con lang, traducción y noindex). Se elimina la carpeta vacía app/[locale]/404.

### Canario de retirada del workaround

next-not-found.canary.test.ts está salteado por defecto. Para ejecutarlo en PowerShell:

```powershell
$env:NEXT_NOT_FOUND_CANARY = "1"
pnpm test
Remove-Item Env:NEXT_NOT_FOUND_CANARY
```

Copia la aplicación a una carpeta temporal sin proxy.ts, enlaza las dependencias instaladas, construye con webpack (permite dependencias fuera de la raíz temporal) y arranca Next en un puerto libre. No modifica ni desactiva el Proxy original. Solicita un slug inexistente en ES y EN sin JavaScript y exige HTTP 404, html lang, título traducido y noindex. El canario debe FALLAR con el bug #100596 y pasar cuando Next lo resuelva; no se invierte la aserción para validar el bug. Al pasar, revisar la retirada del documento manual y volver a ejecutar verify:build. La copia y el servidor se limpian al finalizar.

Comprobación 2026-11-10: el canario fue ejecutado explícitamente y reprodujo el 404 con html id="__next_error__" sin lang ni texto visible. Se conserva el workaround. La suite normal mantiene el canario salteado.

## Dirección B en las rutas reales (2026-11-12)

Los previews /[locale]/preview/a y /preview/b se retiraron: sus rutas, estilos, la fuente Archivo, las entradas de Proxy y los chequeos de verify-build. Ahora responden 404 como cualquier ruta desconocida, y verify-build lo comprueba. Esta migración no agregó decisiones de Next.js; usa las ya documentadas:

- Server Components para home, listado y case study. Las páginas siguen prerenderizadas y estáticas (verify-build: compute static y response complete).
- Un solo Client Component para el diagrama (components/system-diagram.tsx), que necesita estado, requestAnimationFrame, IntersectionObserver y matchMedia. El servidor lo prerenderiza en «todo el sistema», que es también lo que se ve sin JavaScript o con prefers-reduced-motion. El recorrido es un reducer puro (components/walkthrough.ts, con tests): si reduced motion se activa en pleno recorrido, un listener de matchMedia despacha `reducedMotion` y vuelve a la vista completa. Otro Client Component es el botón para copiar el email.
- CSS Modules por ruta (home.module.css, work.module.css, case.module.css) y globals.css con los tokens de B. El tema de cada proyecto es la variable `--field`, que se asigna inline por case study y por fila del índice.
- next/font/local para Bricolage Grotesque desde web/assets/fonts (fuera de public/, servida en /_next/static/media; el matcher de Proxy no cambia). `declarations` declara el rango de font-stretch.
- La navegación general (layout) agrega «Contacto», que apunta a /[locale]#contact, en la home.

## Visuales de proyecto (2026-11-17)

Sin decisiones nuevas de framework. Las páginas siguen como Server Components prerenderizados; `components/project-visual.tsx` es un Server Component que elige el visual por `kind`, y solo el elegido es Client Component (`elevation-plan.tsx`, `season-selector.tsx`), porque necesitan estado, temporizadores, IntersectionObserver, matchMedia y, el plano, ResizeObserver. El servidor renderiza el plano en una caja nominal de 352 × 264 con viewBox, así se ve completo sin JavaScript; el tamaño real llega antes del primer pintado. verify-build sigue exigiendo compute static y response complete.

## 404 global en Vercel (2026-11-17)

Comprobado en producción: las direcciones sin idioma válido (`/cualquier-cosa`, `/robots.txt`, `/fonts/no-existe.woff2`) respondían **200** con el documento de `global-not-found`. Las cabeceras lo explican: `X-Matched-Path: /_not-found` y `X-Nextjs-Prerender: 1`. Proxy reescribía a `/_not-found` y Vercel sirve ese prerender como una página más, con 200. `next start` sí lo responde con 404, por eso `verify:build` pasaba en local. Es el mismo límite ya anotado arriba (el status de una reescritura no convierte un 200 en 404), pero solo se ve en la plataforma.

Decisión: Proxy deja de reescribir y responde él mismo con 404, igual que en las rutas con idioma. El documento global (`globalNotFoundDocument` en `lib/not-found-document.ts`) sale del mismo diccionario y la misma plantilla que los localizados: `lang` principal `es`, una sección `lang="es"` y otra `lang="en"`, `noindex` en meta y en `X-Robots-Tag`. Se construye una vez al cargar el módulo.

Alternativas descartadas: depender de `global-not-found` (es justo lo que falla en Vercel) y un `rewrite` con status (Next no permite convertirlo así). `app/global-not-found.tsx` y `experimental.globalNotFound` quedan como frontera defensiva, como `app/[locale]/not-found.tsx`: con el matcher actual, Proxy atiende todas las direcciones salvo los archivos públicos existentes.

`verify:build` corre contra una URL desplegada con `TEST_BASE_URL` (y `SITE_URL` igual al de ese deployment). En previews con Deployment Protection, el secreto de «Protection Bypass for Automation» se pasa como `VERCEL_AUTOMATION_BYPASS_SECRET` y viaja en la cabecera `x-vercel-protection-bypass`; no se guarda en el repo. El chequeo estático sigue leyendo `.next/prerender-manifest.json` local, así que antes de correrlo se compila el mismo commit.

## Etapa 9.0: robots, sitemap, Open Graph y analítica (2026-11-17)

**`robots.txt` y `sitemap.xml`.** Usamos `app/robots.ts` y `app/sitemap.ts`, las rutas de metadata de Next, en lugar de archivos fijos en `public/`: así toman el origen de `SITE_URL` y el día del dominio cambian solas. Las dos se prerenderizan como estáticas (○). El sitemap sale de `contentSuffixes` (la misma fuente que usan Proxy y `verify:build`) con alternates `es`, `en` y `x-default`, y no lleva `lastModified` porque no hay una fecha real por página. Cada una tiene su excepción exacta en el matcher (`robots\.txt$`, `sitemap\.xml$`). `verify:build` comprueba el tipo, la línea `Sitemap:`, que las `<loc>` sean exactamente las de `contentPaths` y los hreflang de cada una.
Fuente local: 01-app/03-api-reference/03-file-conventions/01-metadata/robots.md y sitemap.md.

**Imagen de Open Graph.** `app/[locale]/opengraph-image.tsx` con `ImageResponse`: una tarjeta por idioma, de 1200 × 630, prerenderizada en el build (●), con el host de `SITE_URL`, el nombre en Bricolage a todo el ancho, una regla de 2 px y la presentación sobre el campo cian.
- `ImageResponse` no lee WOFF2 ni ejes variables. `scripts/instance-og-fonts.py` (fonttools) genera instancias TTF estáticas desde los mismos WOFF2 del sitio, con los valores del CSS: Bricolage `opsz 96, wght 800, wdth 75`, Hanken 500 y JetBrains Mono 400. Quedan en `assets/og-fonts/` con sus licencias; la OFL de las tres no declara Reserved Font Name, así que la instancia está permitida. Entre las tres son ~138 KB, contra el tope de 500 KB del bundle de `ImageResponse`.
- El alt va traducido, así que se usa `generateImageMetadata` (id `card`). Comprobado en esta versión: el loader de Next la llama con `params` vacío mientras enumera los ids para la generación estática, y con `{ locale }` al resolver la metadata y la imagen. En el primer caso devuelve solo el id.
- Una página que declara su propio `openGraph` (listado y case studies) pisa la imagen que la convención agrega en `[locale]`. Por eso `pageMetadata` declara la imagen de forma explícita (`ogImagePath(locale)` en `lib/routes.ts`, con medidas, tipo y alt), y Proxy deja pasar exactamente esas dos rutas. `twitter:card` pasa a `summary_large_image`; X toma `og:image`.
- `og:site_name` pasa a `profile.name` («Alejo de la Arena»). `siteTitle` sigue en los `<title>` («FORMAT | Portfolio de Alejo»), sin cambios.
- `verify:build` exige en cada página un único `og:image` con la URL absoluta de su idioma, el alt traducido, `og:site_name` y la tarjeta grande, y que cada imagen responda `image/png` de 1200 × 630.
Fuente local: 01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md, 04-functions/image-response.md y generate-image-metadata.md.

**Vercel Web Analytics.** Paquete `@vercel/analytics` 2.0.1, versión exacta. No usamos `<Analytics />` de `@vercel/analytics/next`: lee `useSearchParams` y deja cada página como prerender parcial (`verify:build` falló con «Incomplete prerender: /es»). En su lugar, `components/analytics.tsx` es un Client Component mínimo que llama a `inject()` una vez en un `useEffect`. Agrega el mismo script y registra las navegaciones del cliente a partir de `pushState`. Se pierde la agrupación por ruta dinámica (`/[locale]/work/[slug]`), pero las URLs son pocas y legibles. Sin cookies.
El script y sus envíos usan `/_vercel/insights/*`, así que el matcher excluye `_vercel/` igual que `_next/`: son prefijos del framework y de la plataforma, no archivos públicos. Fuera de Vercel esa ruta no existe y no se envía nada. La analítica se activa además en el panel del proyecto.

## Etapa 9.0: CV descargable (2026-11-30)

Aprobado por Alejo antes de aplicarlo. El CV en ES y EN se publica como dos PDF estáticos (`public/cv/alejo-de-la-arena-cv-{es,en}.pdf`) que salen de una página del sitio impresa con Chromium.

**Fuente.** `content/cv.ts` guarda el texto del CV en ES y EN. Las fechas no se repiten: cada experiencia apunta a su case study, proyecto o empleo y toma el período de ahí; «Otros clientes» toma los nombres de `projects.ts`, y email y perfiles salen de `profile.ts`. El mes abreviado («feb.», «Feb») se arma con las tres primeras letras del nombre largo de `Intl.DateTimeFormat` (UTC): el formato `short` de `Intl` da «sept» en español y «Feb – Sep» con espacios en inglés, que no es el texto aprobado. `content/fixtures/cv-{es,en}.txt` tienen el texto literal; `cv.test.ts` exige que `cvLines()` lo reproduzca línea por línea y contrasta fechas, cifras, stack y enlaces con el resto de `content/`.

**Página.** `app/[locale]/cv/page.tsx`, Server Component prerenderizado como estático (○), indexable (2026-12-14: Alejo pidió sacar el `noindex` salvo razón concreta; la página solo tiene lo que la home ya publica, sin teléfono ni datos privados), con `description` y `canonical` propios. No está en `contentPaths` (así queda fuera del sitemap y de los chequeos de canonical y Open Graph) sino en `cvPaths`, que Proxy deja pasar. Una columna, `@page` A4 con márgenes de 12 × 14 mm, Hanken a 10 pt para el texto, JetBrains Mono a 9 pt solo para contacto, fechas y líneas de stack, Bricolage condensada para el nombre y el naranja de `--signal` solo en subrayados y marcadores. Siempre clara, aunque el sistema esté en modo oscuro. En impresión, `globals.css` oculta la navegación del sitio.
Dos detalles que salieron del chequeo del PDF, porque cambian lo que extrae un ATS: `text-transform` cambia el texto extraído (los títulos de sección salían en mayúsculas), y una caja con `position` se pinta después del resto de la página, así que los bullets con marcador posicionado aparecían al final del texto. Por eso los títulos no se transforman y el marcador es un fondo (`linear-gradient`). El nombre va en mayúsculas en el propio texto aprobado.

**Generación.** `scripts/generate-cv.mjs` (`pnpm cv:pdf`) corre contra `next start` del mismo commit y usa `playwright-core` con `channel: "chrome"`: el Chrome instalado, sin descargar un navegador a `node_modules`. `page.pdf` con `preferCSSPageSize` y `tagged`. Chromium escribe texto real con las fuentes embebidas, un enlace por cada `<a href>` y el `<title>` como título del documento. Se corre a mano cada vez que cambia `cv.ts`.

**Chequeo.** `content/cv-pdf.test.ts` lee los PDF con `pdfjs-dist` y exige una página A4, el texto de `cvLines()` en orden de lectura (con los espacios normalizados), los enlaces de `cvLinks()` (email, sitio, LinkedIn, GitHub y los tres case studies en el idioma del CV) y el título. Si `cv.ts` o el contenido que lee cambian y nadie regeneró los PDF, falla. Corre en `pnpm test` y en el workflow `.github/workflows/web.yml` (lint, typecheck, test y build en cada PR y en main). Un cambio solo de estilo en la página no lo detecta: el texto sigue igual.

**Publicación.** Cada PDF tiene su excepción exacta en el matcher (`cv/alejo-de-la-arena-cv-(?:es|en)\.pdf$`). El bloque de contacto de la home enlaza al del idioma de la página con `download`. `verify:build` exige 200 y `application/pdf` en los dos, `/es/cv` y `/en/cv` estáticas, indexables, con descripción y canonical, y el enlace de descarga en cada home.
Fuente local: 01-app/03-api-reference/04-functions/generate-metadata.md (`robots`).

## Etapa 9.0: revisión de Codex (2026-11-30)

**Analytics solo en producción de Vercel.** `inject()` corría también en `next dev`, en un `next start` local y en los previews. Ahora `components/analytics.tsx` lo llama solo si `process.env.NEXT_PUBLIC_VERCEL_ENV === "production"`. Es una variable de entorno de framework que Vercel expone a Next.js en cada build (`production`, `preview` o `development`), siempre que la opción «Automatically expose System Environment Variables» del proyecto siga activa, que es el valor por defecto. Next la reemplaza por su valor en el bundle durante el build, siempre que se lea de forma literal; un test lo exige. `NODE_ENV` no sirve: vale `production` también en los previews. Comprobado en esta versión con Turbopack: con la variable definida, el chunk queda con `("production")`; sin definir, queda la lectura de `process.env`, que en el navegador da `undefined`, así que no se inyecta nada.
Fuentes: 01-app/02-guides/environment-variables.md («Bundling Environment Variables for the Browser») y vercel.com/docs/environment-variables/framework-environment-variables.

**`SITE_URL` obligatoria en Vercel.** `resolveSiteUrl()` en `lib/metadata.ts` hace fallar el build si corre en Vercel (`VERCEL=1`, presente en todos los builds de la plataforma, incluidos los previews) y `SITE_URL` falta, es local (`localhost`, `127.0.0.1`, `[::1]`) o es el portfolio anterior (`portfolio-adla.vercel.app`). Fuera de Vercel sigue el fallback a `http://localhost:3000` para desarrollo. Como también aplica a los previews, `SITE_URL` tiene que estar definida en Preview, no solo en Production. En un preview, el canonical apunta igual a producción, y eso está bien porque los previews llevan `noindex`.

**CI con verificación HTTP.** `.github/workflows/web.yml` compila con `SITE_URL=https://adla-portfolio.vercel.app`, levanta `next start`, espera a que `/es` responda y corre `verify:build` contra él. Así, en cada PR se comprueban canonical, hreflang, sitemap, Open Graph, 404, CV y PDF con el origen de producción.

## Etapa 9.1: movimiento y UX (2026-12-03)

**Transiciones entre páginas con `<ViewTransition>` de React.** React 19.3 trae el componente y Next 16 trata cada navegación como una transición, así que se activa sin configuración ni dependencias nuevas. Descarté una librería de animación (Framer Motion, etc.): sumaba peso y un ciclo de montaje propio para algo que el navegador ya hace con la View Transitions API. Sin soporte del navegador, la navegación funciona igual pero sin animar.
- El layout envuelve `<main>` en `<ViewTransition default="page">`: la página vieja se va en 140 ms y la nueva entra con una subida corta. El header tiene su propio `view-transition-name`, así que no parpadea.
- El campo de color del cartel en la home y el encabezado del case study comparten `name="field-<slug>"` con `share="field-morph"` y `default="none"`: al abrir un caso, el bloque del proyecto crece hasta convertirse en el encabezado. Las capturas se recortan arriba a la izquierda en vez de estirarse. El morph se forma cuando la página destino ya está precargada; si no, entra con el fundido de página.
- Con `prefers-reduced-motion` no se anima ningún pseudo-elemento de transición.
Fuente local: 01-app/02-guides/view-transitions.md y 01-app/03-api-reference/02-components/link.md (`transitionTypes`).

**Entrada de los carteles con scroll timelines de CSS.** Solo los carteles de la home, nunca cada sección: al entrar en pantalla, las capturas suben el último tramo hasta el borde del campo, y la de mobile un poco más atrás. Usa `animation-timeline: view()` dentro de `@supports` y `prefers-reduced-motion: no-preference`, sin JS. Está atada a la posición del scroll, así que no se repite ni hace esperar. Anima `translate` para que el `transform` del hover siga componiendo.

**Navegación con página actual.** `components/site-nav.tsx` es un Client Component con `usePathname`; marca Inicio o Proyectos (un case study cuenta como Proyectos) con `aria-current` y la barra naranja gruesa que la dirección reserva para «estás acá».

## Dirección v2: movimiento y scroll (2026-12-10)

**GSAP 3.15.1 con ScrollTrigger y Lenis 1.3.30.** Versiones actuales en npm al 2026-12-10. GSAP pasó a una licencia estándar sin costo («Standard 'no charge' license», gsap.com/standard-license) que incluye todos sus plugins y permite uso comercial; Lenis es MIT.
- Por qué GSAP y no Motion: lo central de la v2 es el scroll (secciones fijadas, un recorrido horizontal con paradas, escenas que avanzan por etapas). ScrollTrigger resuelve pin, scrub, timelines con etiquetas y recálculo en resize en una sola pieza probada; Motion tiene `useScroll`, pero el pin y el recorrido horizontal con paradas habría que construirlos a mano. Las View Transitions de React siguen haciendo las transiciones de página, sin librería.
- Por qué Lenis: suaviza la rueda y el trackpad en desktop y comparte reloj con ScrollTrigger (`gsap.ticker`). No cambia la dirección ni la distancia del scroll, sigue la posición nativa (teclado, anclas y barra funcionan) y **se apaga en pantallas táctiles** y con movimiento reducido.
- Carga diferida: `components/motion/motion.ts` importa GSAP y ScrollTrigger con `import()` después de hidratar y solo si el movimiento está permitido. Todas las páginas se prerenderizan en su estado final y quieto; una escena solo agrega movimiento encima, dentro de `gsap.context`, y al desmontarse o activarse reduced motion se revierte todo. Así la versión sin animaciones es la página misma, no una alternativa.
- Sin 3D con WebGL: el único 3D es la isométrica de Don Teófilo, que es SVG calculado con la proyección portada del cliente. Three.js habría sumado ~150 KiB para algo que el SVG ya resuelve nítido y accesible.
- Lo que no usa JavaScript: la declaración y la trayectoria se sostienen con `position: sticky` nativo (también en celulares); las líneas guía del hero son una animación CSS de carga.
- Scroll horizontal solo con `(min-width: 64rem) and (pointer: fine)` y movimiento permitido. En táctil, la sección es vertical y «Otros trabajos» usa `overflow-x` con `scroll-snap`, que se mueve solo con el dedo.

**Medición de la home** (build de producción local, Chrome 159 vía Playwright; mobile emulado como Moto G4 con CPU ×4 y red de 1,6 Mbps / 150 ms):

| | main (dirección B) | design/v2 |
|---|---|---|
| LCP desktop 1440 | 172 ms | 148–176 ms |
| LCP mobile | 1.104 ms (texto) | 1.060–1.076 ms (foto) |
| JS de la home | 169 KiB gzip (547 KiB sin comprimir), 14 archivos | 223 KiB gzip (686 KiB sin comprimir), 15 archivos |

El JS que suma la v2 (+54 KiB gzip) es sobre todo GSAP + ScrollTrigger + Lenis, cargados después de la hidratación, fuera del camino del primer pintado: el LCP no empeoró. En mobile el elemento LCP pasó a ser la foto del hero (antes era texto); llega con `preload` y un `sizes` ajustado a su ancho real. main se midió en una corrida; v2, en dos.

## Proyectos: carrusel, transición y detalle (2026-12-10)

**Carrusel con CSS 3D y un motor propio, no WebGL.** Las tarjetas son elementos del DOM ubicados sobre un cilindro con `translate3d` y `rotateY` (`components/work/work-browser.tsx`); un `requestAnimationFrame` interpola la posición y lee rueda, arrastre con inercia, teclado y foco.
- Por qué no WebGL (Three.js u OGL): cada tarjeta tiene que seguir siendo un enlace real, con foco, texto alternativo en ES y EN y lectura por lectores de pantalla. Además las imágenes cargan con `next/image` (AVIF/WebP, `srcset` por ancho, placeholder borroso) y la View Transition de la tarjeta al detalle parte de ese mismo `<img>`. En WebGL las capturas serían texturas: habría que duplicar el DOM para la accesibilidad, cargar las imágenes a mano y la transición compartida no tendría de dónde salir. Sumaba además ~40 KiB (OGL) a ~150 KiB (Three.js) gzip.
- Qué se resigna: una deformación real de la imagen (curvatura del plano, distorsión por velocidad). El cambio cromático se resolvió como un «fuera de registro» de imprenta: dos planchas (tinta y rojo) corridas detrás de la captura, que se mueven con `transform` y `opacity`, nunca con `filter`.
- Rendimiento: solo se escriben `transform`, `opacity`, `z-index` y una variable `--off` por tarjeta y por cuadro; el bucle se detiene cuando la posición llega al destino. El motor y sus listeners existen solo con movimiento permitido y vista de carrusel; si no, la fila es nativa con `scroll-snap`.
- Sin dependencias nuevas de runtime.

**Filtros y vista con radios y `:has()`.** Funcionan antes de hidratar y sin JS; React solo guarda la elección en `sessionStorage` (leída con `useSyncExternalStore`, así el render del servidor y el primero del cliente coinciden). El último proyecto visto también va a `sessionStorage` (`components/work/remember.ts`) para que el carrusel vuelva a él.

**Transición compartida con `<ViewTransition>` de React.** El mismo mecanismo que ya usaban los case studies: nombre `work-<slug>` en la imagen de la tarjeta (en `/work` y en la home), en el hero del detalle y en «Siguiente proyecto», con `share="work-morph"` (620 ms, `object-fit: cover` arriba para que no haya salto de recorte). Con reduced motion, todas las transiciones pasan a un fundido de 180 ms. Sin librería.

**Detalle estático para los 15 proyectos.** `generateStaticParams` sobre `content/work.ts`; el proxy deja pasar los slugs y los clips enumerados (`lib/routes.ts`). Los clips (`components/work/lazy-video.tsx`) tienen `preload="none"`: las fuentes WebM y MP4 se agregan cuando el video está a 300 px de la pantalla y se reproduce solo mientras se ve más de un tercio; con reduced motion muestra controles en vez de reproducirse solo.

**Capturas.** `scripts/capture-projects.mjs` (playwright-core, ya instalado) toma hero 1440 y 390, secciones y un clip de scroll; `scripts/optimize-projects.mjs` las pasa a WebP (máx. 1440 px; 780 los de mobile) con placeholder borroso, y los clips a WebM VP9 y MP4 H.264 de 960 px, sin audio, con póster. `next/image` sirve AVIF o WebP según el navegador (`images.formats` en `next.config.ts`).
- **sharp 0.35.5** (Apache-2.0), devDependency exacta: lo usan los scripts de optimización. Next ya lo usa para optimizar imágenes en producción; declararlo hace que los scripts lo resuelvan.
- **ffmpeg 8.0** se usa como herramienta del sistema, no como dependencia del proyecto.

**Medición** (build de producción local, Chrome vía Playwright, `scripts/measure-pages.mjs`; mobile con CPU ×4 y red de 1,6 Mbps / 150 ms; LCP leído antes de hacer scroll, CLS después de recorrer toda la página):

| | main | design/projects |
|---|---|---|
| `/es/work` LCP desktop | 736 ms | 592 ms |
| `/es/work` LCP mobile | 1.520 ms | 876 ms |
| `/es/work` CLS | 0 | 0 |
| `/es/work` JS | 237 KiB gzip, 16 archivos | 241 KiB gzip, 16 archivos |
| `/es/work/solution` LCP desktop / mobile | 192 / 1.004 ms (texto) | 200 / 1.036 ms (captura del hero) |
| `/es/work/solution` CLS | 0 | 0 |
| `/es/work/solution` JS | 239 KiB gzip | 243 KiB gzip |
| `/es/work/renova-tu-cocina` (no existía) | — | LCP 156 / 988 ms, CLS 0, 241 KiB |

El carrusel suma ~4 KiB gzip. En el detalle de Solution el LCP pasó a ser la captura del hero (antes, el título), servida con `priority`. Una corrida por versión.

**Cierre de revisión (2026-12-10).** Los [recorridos grabados](capturas/projects/README.md) usan el build de producción local y Chrome 158, a 1440 × 900 y 390 × 844 con touch emulado. Se conserva el motor CSS 3D sin dependencias nuevas. Se corrigió el foco al usar Inicio/Fin: el escenario acepta foco programático mientras la tarjeta destino está oculta fuera del arco; lo entrega al enlace al llegar al centro, siempre que el visitante no haya salido con Tab. El script de grabación comprueba el foco del primer y último enlace además de las flechas rápidas. El preview requiere sesión de Vercel, por lo que la comprobación HTTP completa y las grabaciones de esta revisión se hicieron en local.

**Medición posterior del build entregado.** Dos corridas con `measure-pages.mjs`, Chrome 158 y los mismos perfiles definidos en el script (mobile: CPU ×4, 1,6 Mbps, 150 ms):

- `/es/work`: LCP desktop 1.068 / 1.436 ms; mobile 1.740 / 1.952 ms. JS desktop 241 KiB (16 archivos), mobile 235 KiB (15).
- `/es/work/solution`: LCP desktop 384 / 364 ms; mobile 3.268 / 3.232 ms. JS desktop 243 KiB (17 archivos), mobile 237 KiB (16).
- CLS 0 en ambas páginas y ambos perfiles, después de recorrer las páginas completas.

Estas corridas son posteriores a la prioridad de carga de la primera tarjeta y al arreglo de foco. No reemplazan la comparación histórica anterior: no se reconstruyó main con este entorno y cambió la versión de Chrome. El LCP mobile de Solution salió consistentemente más alto que en el registro previo; queda pendiente perfilarlo con Lighthouse sobre el despliegue real (punto 8 del checklist v2). Un diagnóstico adicional encontró que su hero optimizado pesa unos 8 KiB y termina de llegar antes de 1 s: el retraso observado es posterior a la descarga, por lo que no se atribuye sin evidencia al tamaño de la captura. No se presentan estas mediciones locales como una mejora demostrada en producción.

## Intro de partículas (primera visita a la home)

**Qué hace.** La primera vez que se abre la home en una sesión, una nube de partículas gira, se arma el nombre y el retrato del hero (halftone, con el tamaño del punto según la luminosidad) y se disuelve sobre el hero real, que aparece debajo. Dura unos 3,6 s. Cualquier clic, tecla, scroll o toque la salta. El puntero empuja partículas mientras dura.

**Canvas 2D propio, sin librerías.** Unas 9.000 partículas (4.200 en pantallas chicas o con pocos núcleos) en arrays planos, un solo `fill` por color. WebGL no aporta nada visible a esta escala y sumaría JS; GSAP no hace falta porque la trayectoria es una función del tiempo. Cero dependencias nuevas.

**Los objetivos salen del hero ya maquetado** (`components/home/intro.tsx`): el nombre se dibuja con su propia fuente en un canvas auxiliar y se lee de vuelta; el retrato se recorta igual que el hero (`cover`, 50% 18%). Lo que forman las partículas coincide con lo que se revela, también en inglés, en oscuro y en móvil.

**Estado final prerenderizado.** El HTML sale con el hero completo. Un script de `<head>` (`lib/intro.ts`) marca `<html data-intro="wait">` solo en `/es` y `/en`, sin hash, una vez por sesión (`sessionStorage`) y sin `prefers-reduced-motion`. Bajo esa marca el CSS oculta el hero (`visibility`, conserva el layout para medirlo) y pausa sus animaciones de carga, solo dentro de `@media (scripting: enabled)`. Sin JavaScript, con reduced motion, en visitas repetidas o con ancla, el hero está ahí desde el primer pintado.

**Salidas de emergencia.** El mismo script quita la marca a los 9 s; el efecto la quita si no puede arrancar (scroll > 0, sin contexto 2D, sin puntos que muestrear); la espera de fuentes y foto tiene un techo de 2,5 s.

**Costo honesto.** En la primera visita el hero real se revela a los ~3,6 s, así que el LCP de esa visita se mueve al final de la intro. Las visitas siguientes, el CV, `/work` y todo lo demás no cambian. Si el LCP de la primera visita pesa más que el efecto, la intro se apaga borrando `<Intro />` de `app/[locale]/page.tsx` y `introScript` del layout.

**No cubre.** Entrar primero por otra página y llegar después a la home por navegación interna no la dispara (el script solo mira la carga inicial). No se probó en teléfono físico.
