# LinkedIn: versión final

Lista para copiar y pegar, campo por campo. Sale del borrador (`docs/linkedin-draft.md`), que a su vez sale del CV y de `web/content/`: no agrega datos. Zetenta va como jornada completa en relación de dependencia.

En «Información de contacto» → «Sitio web», poné https://adla-portfolio.vercel.app (tipo: Portfolio). Cargá el perfil en español como principal y sumá el inglés con «Añadir perfil en otro idioma».

La ubicación de Zetenta no está en el CV: completala vos si querés.

---

## Español

### Titular
```text
Desarrollador full-stack · React, TypeScript, Supabase · Construyo aplicaciones web que operan negocios reales · Aprendiendo Go y sistemas con IA
```

### Acerca de
```text
Construyo aplicaciones web en producción desde abril de 2024.

El proyecto más grande fue el e-commerce propio de Solution Perfumes: reemplazó a Tienda Nube y, mientras estuvo en producción, la marca pasó de unos 80 a unos 300 pedidos por mes. Para mediados de septiembre de 2026 había procesado 1.086 pedidos de 1.006 compradores.

Lo que más me interesa es lo que se rompe en producción: que un pago se confirme desde el servidor y no por una redirección, que un reintento no duplique un envío, que los permisos y las reglas de datos vivan en la base y no solo en la interfaz.

También me importa que el cliente no dependa de mí para el día a día. Por eso entrego paneles que opera solo: los organizadores de FORMAT cargan sus fechas y lineups sin redeploys, y en Don Teófilo las reglas de publicación están en la base de datos.

Trabajo con React, Next.js, TypeScript, Node.js y Supabase/PostgreSQL, e integré Mercado Pago, Correo Argentino, Meta Conversions API y Kommo CRM. Ahora estoy profundizando en Go y en sistemas con IA.

Estoy en Buenos Aires (UTC−3) y abierto a roles full-stack remotos o híbridos.

Casos de estudio, con diagramas y decisiones: https://adla-portfolio.vercel.app
```

### Experiencia

#### Desarrollador full-stack · Autónomo

- **Cargo:** Desarrollador full-stack
- **Tipo de empleo:** Autónomo
- **Empresa:** Autónomo
- **Ubicación:** Buenos Aires, Argentina
- **Fechas:** abr. 2024 – actualidad

**Descripción:**
```text
E-commerce, sitios y paneles para clientes de Argentina y Estados Unidos.

Solution Perfumes (feb.–sep. 2026). E-commerce a medida para venta minorista y mayorista. La marca pasó de ~80 a ~300 pedidos mensuales y la plataforma procesó 1.086 pedidos de 1.006 compradores únicos.
- Checkout con Mercado Pago: el pago se confirma desde el servidor, nunca por la redirección, y los webhooks se verifican con HMAC.
- Integración con Correo Argentino (cotización, retiro en sucursal, despacho y tracking), con reintentos solo ante errores de red para no duplicar envíos.
- Meta Conversions API desde el servidor con deduplicación de eventos, y validación de stock antes de crear cada pedido.

FORMAT (ago. 2026 – actualidad). Sitio para un ciclo de música electrónica de Buenos Aires donde cada Season mensual trae su propia identidad visual.
- Panel que los organizadores operan solos (Seasons, fechas, lineups, contenido), sin redeploys.
- Escritura solo para administradores, con RLS en Postgres y verificada otra vez en cada Server Action.
- Shader GLSL propio con Three.js que cambia con la Season activa.

Don Teófilo Amoblamientos (jul.–oct. 2026). Marca, sitio y panel para una carpintería a medida. Definí el alcance a partir de un pedido abierto.
- Planos SVG generados desde medidas en milímetros.
- Reglas de visibilidad aplicadas en la base de datos con RLS.

Otros clientes: Renová Tu Cocina, Espacio BOA, MDVproyectos, Fefe Bakes, Laura Kyriazis Law Group (San Francisco).
```

**Aptitudes:** React, Next.js, TypeScript, Node.js, Supabase, PostgreSQL, Mercado Pago

#### Web Developer · Zetenta

- **Cargo:** Web Developer
- **Tipo de empleo:** Jornada completa (relación de dependencia)
- **Empresa:** Zetenta
- **Fechas:** abr. 2025 – oct. 2025

**Descripción:**
```text
Agencia de servicios web. Trabajé en más de 10 proyectos en simultáneo junto a diseñadores y PMs.
- Manantial: sitio de más de 45 páginas desde Figma con Gutenberg y ACF, que el equipo del cliente edita por completo.
- Go Building: formularios conectados a los pipelines de Kommo CRM.

Aptitudes: WordPress · PHP · JavaScript · Sass · ACF
```

**Aptitudes:** 

---

## English

### Headline
```text
Full-stack developer · React, TypeScript, Supabase · I build web apps that run real businesses · Learning Go and AI systems
```

### About
```text
I've been shipping production web apps since April 2024.

The biggest one so far was Solution Perfumes' own e-commerce platform. It replaced their Tienda Nube store, and while it was live the brand went from about 80 to about 300 orders a month. By mid-September 2026 it had handled 1,086 orders from 1,006 buyers.

The part I care about most is what breaks in production: confirming a payment on the server instead of trusting a redirect, making sure a retry can't ship the same order twice, keeping permissions and data rules in the database rather than only in the UI.

I also want clients to run things without me. That's why I hand over admin panels they can use on their own: FORMAT's organizers publish their dates and lineups without a redeploy, and Don Teófilo's publishing rules live in the database.

I work with React, Next.js, TypeScript, Node.js and Supabase/PostgreSQL, and I've integrated Mercado Pago, Correo Argentino, the Meta Conversions API and Kommo CRM. Right now I'm going deeper into Go and AI systems.

Based in Buenos Aires (UTC−3), open to remote or hybrid full-stack roles.

Case studies, with diagrams and the decisions behind them: https://adla-portfolio.vercel.app
```

### Experience

#### Full-Stack Developer · Self-employed

- **Title:** Full-Stack Developer
- **Employment type:** Self-employed
- **Company:** Self-employed
- **Location:** Buenos Aires, Argentina
- **Dates:** Apr 2024 – Present

**Description:**
```text
E-commerce platforms, websites and admin panels for clients in Argentina and the US.

Solution Perfumes (Feb–Sep 2026). Custom e-commerce for retail and wholesale. Monthly orders went from ~80 to ~300, and the platform processed 1,086 orders from 1,006 unique buyers.
- Mercado Pago checkout where payments are confirmed server-side, never by the redirect, with HMAC-verified webhooks.
- Correo Argentino integration (quotes, branch pickup, dispatch, tracking), retrying only on network errors so shipments don't get duplicated.
- Server-side Meta Conversions API with event deduplication, and stock checks before every order is created.

FORMAT (Aug 2026 – Present). Website for a Buenos Aires electronic music series where each monthly Season has its own visual identity.
- Admin panel the organizers run on their own (seasons, dates, lineups, media), with no redeploys.
- Admin-only writes enforced by Postgres RLS and checked again in every server action.
- Custom GLSL shader in Three.js that changes with the active Season.

Don Teófilo Amoblamientos (Jul–Oct 2026). Brand identity, website and admin panel for a custom carpentry shop. I scoped it myself from an open brief.
- SVG elevation drawings generated from millimeter measurements.
- Visibility rules enforced in the database with RLS.

Other clients: Renová Tu Cocina, Espacio BOA, MDVproyectos, Fefe Bakes, Laura Kyriazis Law Group (San Francisco).
```

**Skills:** React, Next.js, TypeScript, Node.js, Supabase, PostgreSQL, Mercado Pago

#### Web Developer · Zetenta

- **Title:** Web Developer
- **Employment type:** Full-time
- **Company:** Zetenta
- **Dates:** Apr 2025 – Oct 2025

**Description:**
```text
Web agency. I worked on 10+ projects at a time alongside designers and PMs.
- Manantial: a 45+ page site built from Figma with Gutenberg and ACF, fully editable by the client's team.
- Go Building: lead forms connected to Kommo CRM pipelines.
```

**Skills:** WordPress, PHP, JavaScript, Sass, ACF
