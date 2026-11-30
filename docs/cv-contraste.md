# Contraste del CV contra `web/content/` (9.2)

Fuente: `Desktop/CV/CV-Alejo_de_la_Arena-ES.pdf` y `CV-Alejo_de_la_arena-EN.pdf` (23 de septiembre de 2026), leídos el 2026-11-19 y comparados con `web/content/` tal como está publicado. El CV lo reescribe Alejo; esto marca qué contradice al sitio, qué quedó viejo y qué falta. Las propuestas de texto son orientativas.

La regla es la de la etapa 9: el CV puede resumir, pero no contradecir al sitio. Si en algún punto el que está mal es el sitio, se corrige `web/content/` en su propia rama (con los tests de copia literal) y el CV sigue a esa corrección.

## Resultado (2026-11-30)

El CV nuevo de Alejo (texto del 2026-11-30, con sus recortes y correcciones del mismo día) está en `web/content/cv.ts` y se publica como `public/cv/alejo-de-la-arena-cv-{es,en}.pdf`. Ya no contradice al sitio. Lo comprueban dos archivos de tests:

- `content/cv.test.ts` contrasta el CV con `content/`. Comprueba el texto literal (contra `content/fixtures/cv-{es,en}.txt`), que fechas y períodos se tomen del sitio, las cifras de Solution, que cada número de una experiencia aparezca en su case study o proyecto, que cada tecnología del stack esté en el sitio, los enlaces, y que no aparezcan `portfolio-adla.vercel.app`, `solutionperfumes.com` ni un teléfono.
- `content/cv-pdf.test.ts` comprueba los PDF publicados: una página A4, el mismo texto en orden de lectura (la prueba de copiar y pegar de un ATS) y los enlaces clicables. Falla si `cv.ts` cambia y no se regeneraron los PDF.

| # | Punto del contraste | Cómo quedó |
|---|---|---|
| 1 | Fechas de Solution | «feb.–sep. 2026» en el encabezado, tomado de `case-studies.ts`, y «en producción de abril a octubre de 2026» en el texto. |
| 2 | Stack de Solution | El CV dice React, Vite, Node.js/Express, Supabase (Postgres), Mercado Pago y Cloudflare R2. Vite era cierto y faltaba en el sitio: se agregó al stack del case study en un commit aparte (`fix(content): add Vite to Solution stack`). |
| 3 | Pedidos en presente | En pasado y con su fecha: «a mediados de septiembre la plataforma había procesado 1.086 pedidos de 1.006 compradores únicos», como el «al 14 de septiembre» del case study. |
| 4 | Reintentos y duplicados | «para reducir envíos duplicados» / «to reduce duplicate shipments», como el case study. |
| 5 | `solutionperfumes.com` | Ya no aparece; el nombre de Solution enlaza a su case study. Un test lo prohíbe. |
| 6 | `portfolio-adla.vercel.app` | Ya no aparece; el CV enlaza `https://adla-portfolio.vercel.app/`. Un test lo prohíbe. |
| 7 | Educación | «2024–2027 (prevista)»: la tecnicatura empezó en 2024. Decidido por Alejo; no está en el sitio. |
| 8 | Titular | «Desarrollador full-stack · React · TypeScript · Next.js · Supabase», sin WordPress ni «foco en frontend». |
| 9 | Go | «Hoy profundizando en Go» en el perfil y «Go (aprendiendo)» en habilidades, igual que el sitio. |
| 10 | FORMAT, Don Teófilo, BOA | FORMAT y Don Teófilo tienen bloque propio y enlazan a su case study en el idioma del CV. Espacio BOA pasó a «Otros clientes» para que entre en una página. |
| 11 | Habilidades | Ya no figuran Python, MongoDB, Firebase ni GSAP. Se sumaron Playwright, Vite, Three.js/GLSL y RLS. Se sacó la línea «CMS» porque WordPress y ACF ya están en el stack de Zetenta. |

Afirmaciones que el sitio no menciona y Alejo confirmó como ciertas: «más de 10 proyectos en simultáneo» en Zetenta, «desde Figma» en Manantial y «validación de stock en el servidor antes de crear pedidos» en Solution. Se quitaron del CV, por espacio, el cuarto bullet de Solution (R2 y calculadora de rentabilidad), el bullet de Yacoub y el bloque de BOA (cupos y gift cards).

Formato y publicación, resueltos: una sola columna con el orden de lectura comprobado; sin teléfono en el PDF publicado (decisión de Alejo); archivos `alejo-de-la-arena-cv-es.pdf` y `-en.pdf` en `public/cv/`, con su excepción exacta en Proxy y el enlace «Descargar CV» / «Download CV» en el bloque de contacto de la home; Bricolage para el nombre, Hanken para el texto y JetBrains Mono para contacto, fechas y stack, con el naranja del sitio solo en subrayados y marcadores. Cómo se genera: `docs/decisiones-next.md`, «Etapa 9.0: CV descargable».

Lo que sigue es el contraste original, sobre el PDF del 23 de septiembre.

## Contradicciones (hay que resolverlas antes de publicar)

| # | CV dice | El sitio dice (`web/content/`) | Propuesta |
|---|---|---|---|
| 1 | Solution: «feb. 2026 – abr. 2026» | Trabajo feb.–sep. 2026; en producción abr.–oct. 2026 (`case-studies.ts`, `period` y `roleLine`) | «feb. 2026 – sep. 2026». Si entra, «en producción abr.–oct. 2026». |
| 2 | Solution, stack: «Next.js, TypeScript, Node.js, Supabase, TailwindCSS, Vercel» | «SPA en React, API en Node/Express y Supabase»; stack: React, Node.js, Mercado Pago, REST API, Correo Argentino, Auth | Alinear con lo que es cierto. Si la tienda era React + Express, sacar Next.js, TypeScript y Tailwind de esa línea. Si el sitio está mal, se corrige el sitio. |
| 3 | Solution: «supera los 1.000 pedidos de más de 1.000 compradores únicos» (presente) | «Al 14 de septiembre de 2026 había procesado 1.086 pedidos de 1.006 compradores únicos». La tienda está archivada: el cliente migró a Shopify | Pasado y con la fecha: «procesó 1.086 pedidos de 1.006 compradores únicos (al 14/9/2026)». El presente da a entender que sigue en uso. |
| 4 | «reintentos ante fallas de red para no duplicar envíos» | «Esto reduce los despachos duplicados pero no los elimina, porque un timeout también puede significar que el envío se creó» | «reintentos solo ante errores de red, para reducir despachos duplicados». Es justo el matiz que el case study cuenta como aprendizaje. |
| 5 | Enlace a `solutionperfumes.com` | El sitio enlaza la versión archivada `solution-topaz.vercel.app` (checkout desactivado) | Hoy `solutionperfumes.com` es la tienda en Shopify, que no hiciste vos. Enlazar el case study (`/es/work/solution`) o la versión archivada. |
| 6 | Portfolio: `portfolio-adla.vercel.app` | `https://adla-portfolio.vercel.app` | La redirección de 9.1 lo cubre, pero el CV nuevo enlaza directo. |

## Quedó viejo o desalineado

| # | Qué | Propuesta |
|---|---|---|
| 7 | **Educación:** «2023 – nov. 2026 (finalización prevista)». Ya es noviembre de 2026. | Poner el estado real: «título en trámite», «finalizada en …» o la nueva fecha prevista. No está en el sitio; lo decidís vos. |
| 8 | **Titular:** «Full-Stack Developer · React · Next.js · Node.js · WordPress» y «con foco en frontend». El sitio dice «Desarrollador full-stack. Construyo aplicaciones web que operan negocios reales — React, TypeScript, Supabase. Hoy profundizando en Go y sistemas con IA.» | Partir de `profile.headline` (ES/EN). WordPress puede seguir en habilidades, no en el titular. «Foco en frontend» choca con un portfolio cuyos tres casos son full-stack. |
| 9 | **Go no aparece.** | Igual que en el sitio: «profundizando en Go», no como skill de producción, hasta que el Lab v1 esté publicado. |
| 10 | **FORMAT y Don Teófilo** están en «Otros clientes», pero en el sitio son dos de los tres case studies destacados. Espacio BOA tiene bloque propio y en el sitio es una entrada compacta. | Darle bloque a FORMAT (ago. 2026 – en curso; Next.js 15, React 19, TypeScript, Supabase, Playwright) o a Don Teófilo (jul.–oct. 2026; diseño, identidad y desarrollo; React, Vite, Supabase con RLS), y pasar BOA a una línea si falta espacio. Fechas y stack, tal cual están en `case-studies.ts`. |
| 11 | **Habilidades** que el sitio no respalda: Python, MongoDB, Firebase, GSAP, Express (salvo Solution y Fefe Bakes). Faltan algunas que el sitio sí muestra: Playwright, Vite, Three.js/GLSL, RLS en Postgres. | No es contradicción, pero en una entrevista te pueden preguntar por cualquiera. Dejar lo que puedas defender con un proyecto. |

## Lo que coincide (no tocar)

- Zetenta, abr. 2025 – oct. 2025, relación de dependencia; Manantial (+45 páginas, Gutenberg y ACF), Yacoub y Go Building con Kommo CRM.
- Espacio BOA, sep.–nov. 2025.
- Freelance desde abril de 2024 (Laura Kyriazis Law Group, abril de 2024).
- De ~80 a ~300 pedidos mensuales en Solution.
- LinkedIn y GitHub, con las mismas URLs que `profile.ts`.

## Formato y publicación

- **Orden de lectura del PDF.** Al extraer el texto (lo que hace un ATS), el orden sale mezclado: «Idiomas» aparece antes del resumen, la columna de contacto se intercala con la experiencia, y la descripción y los bullets de Solution quedan **al final**, después de las habilidades. La causa es el diseño en dos columnas con cajas superpuestas. Para la versión publicada: una sola columna, o bien exportar y comprobar que copiar y pegar todo el texto da el orden correcto (es la prueba de «terminado» de 9.2).
- **Teléfono.** El PDF que se publica en el sitio lo puede descargar cualquiera, incluidos los scrapers. Recomendación: la versión del sitio, sin teléfono (email, LinkedIn y GitHub alcanzan); la versión con teléfono, para mandar a mano.
- **Nombres de archivo.** Propuesta: `Alejo-de-la-Arena-CV-ES.pdf` y `Alejo-de-la-Arena-CV-EN.pdf`, que es lo que ve un recruiter en su carpeta de descargas. En el sitio se sirven desde `public/cv/`, con su excepción exacta en Proxy, y el enlace en Contacto apunta al del idioma de la página.
- Tipografía: el CV ya usa una display condensada y negro sobre gris. Si querés que se vea de la misma familia que el sitio, Bricolage para el nombre y Hanken para el texto (las dos OFL), sin el violeta de los títulos.
