# Contenido de proyectos: preguntas pendientes

Fase design/projects (2026-12-10). Cada proyecto tiene página en `/work/<slug>`. Los textos de los proyectos sin case study salen solo de `web/content/projects.ts`, el CV y lo visible en el sitio en vivo; nada de lo que sigue está publicado como hecho. Lo que no tenía respaldo quedó fuera y está acá como pregunta.

Las secciones que faltan en una página no se muestran (no hay títulos vacíos). Hoy ningún proyecto sin case study tiene «Qué haría distinto», y casi ninguno tiene «Decisiones que importaron» ni «Resultado».

## Para todos los proyectos sin case study

1. **Qué haría distinto:** una o dos frases por proyecto, si querés que aparezca la sección.
2. **Decisiones que importaron:** una decisión técnica real por proyecto (qué elegiste, por qué, qué descartaste). Hoy solo la tienen MDVproyectos, Fefe Bakes y Laura Kyriazis, con lo que dice `projects.ts`.
3. **Color de acento:** lo tomé de cada sitio y lo ajusté hasta llegar a AA (4,5:1) sobre el panel (`#F1F2F2` claro, `#161616` oscuro). Confirmá que se reconoce como la marca, sobre todo en Fefe Bakes (`#756B5F`, un gris cálido; el sitio no tiene un color dominante claro) y Zetenta (`#0A3D54`).
4. **Estado:** todos figuran «En producción» salvo Madero Walk. Confirmá cada uno (ver abajo Espacio BOA).
5. **Año de los proyectos de Zetenta:** muestran «2025», el año del empleo (abril–octubre de 2025), porque no hay fechas por proyecto. Si sabés el mes de cada uno, se puede afinar.

## Freelance

### Espacio BOA
- **El sitio no resuelve:** `espacioboa.com` y `www.espacioboa.com` dan `ERR_NAME_NOT_RESOLVED` (DNS) al 2026-12-10, aunque `projects.ts` dice que funciona en producción. ¿Cambió de dominio, se dio de baja o es temporal?
- Mientras tanto, la página usa la captura anterior (`/work/other/espacio-boa.webp`) y no tiene galería nueva. El enlace «Visitar sitio» sigue apuntando al dominio: ¿lo marco como fuera de línea?
- Resultado: ¿hay algo medible (reservas, consultas, uso del panel)?

### Renová Tu Cocina
- Contexto: ¿cómo trabajaba el cliente antes del portfolio con panel (redes, WhatsApp suelto, otra web)? Hoy la página no tiene Contexto.
- Resultado: ¿consultas por WhatsApp desde el sitio, obras cargadas en el panel?
- Recorté de las capturas el bloque de testimonios porque tiene nombres de clientes reales.

### MDVproyectos
- **El sitio en vivo parece un rediseño reciente.** ¿Es todavía el WordPress en el que trabajaste? Si no, las capturas actuales mostrarían trabajo de otra persona y conviene reemplazarlas.
- ¿Qué landings de campaña hiciste concretamente y qué mejoras sobre el sitio existente?

### Fefe Bakes
- **La tienda en vivo muestra «No hay productos destacados en este momento».** No la capturé así; la página usa la captura anterior. ¿Está pausada la tienda, o es un problema del sitio?
- Cómo se gestionan los pedidos: el resumen dice tienda propia; ¿con qué medio de pago y cómo le llegan los pedidos a la clienta?
- Resultado: ¿pedidos por mes, o algo que haya cambiado para el negocio?

### Laura Kyriazis Law Group
- Resultado: ¿consultas por el formulario (Resend), tráfico en inglés y español?
- ¿Qué construiste además de la migración desde Framer (formularios, contenido bilingüe, SEO)?

## Zetenta (agencia)

### Manantial
- Agregué «a partir de los diseños en Figma» porque está en el CV. ¿Qué parte fue tuya y qué parte del equipo (diseño, contenido, carga)?
- Saqué el clip de scroll de la galería. Si querés video, ¿qué sección mostrarías?

### Bajó de precio (Yacoub)
- La API externa basada en Excel: ¿quién mantiene el Excel y cada cuánto se actualiza la página? Sería una buena «Decisión que importó».
- Las capturas muestran precios y direcciones públicas del sitio; confirmá que no hay problema en mostrarlas.

### Corporativos Madero Walk
- **Fuera de línea:** la URL de `projects.ts` da 404 y la raíz no responde (timeout) al 2026-12-10. La página lo marca «Fuera de línea», sin enlace, con la captura anterior. ¿Sabés si se reemplazó por otra página?

### Exagon Impact
- ¿Qué secciones del sitio hiciste (portfolio, equipo, toda la web)? Las capturas muestran home, portfolio y equipo.

### Aeroclub Capitán Sarmiento
- ¿Fue el sitio completo o una parte? ¿Hay algo del panel o del contenido que lo diferencie?

### Zetenta.com
- **¿Cuáles fueron tus dos landings?** La captura es de la página de servicio de desarrollo web que figura en `projects.ts`; si la otra es distinta, decime cuál.
- Recorté los testimonios con nombres reales.

### Go Building
- **¿Cuáles fueron tus landings y qué pipelines?** «Pipelines» viene del CV. Sin eso, la página dice solo lo que figura en `projects.ts`.

## Solution
- Se capturó la versión archivada (`solution-topaz.vercel.app`). La colección y los videos están vacíos ahí, así que solo usé el hero y la sección «¿Cuál es tu momento?»; la vista mobile del archivo se veía rota y la saqué. El resto son las capturas del case study.
