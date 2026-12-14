import type { ContentBlock, Text } from "./types";
import { otherWorkShots } from "./media.ts";

/* Every project's place on /work and its own page (2026-12-10). Names, dates, roles, stack, links and summaries
   are not repeated here: they come from case-studies.ts and projects.ts (lib/work.ts joins them). This file adds
   only what the pages need on top: order, group, accent, the two-tone line, the type of work, the gallery and,
   for the projects without a case study, their summary split into the usual sections. Nothing here is new
   information: sections come from the existing summary, the CV (cv.ts) or Alejo's confirmed corrections, and image
   descriptions say what the screenshot shows. Open questions are in docs/projects-content-review.md. */

const t = (es: string, en: string): Text => ({ es, en });
const p = (es: string, en: string): ContentBlock => ({ type: "paragraph", segments: [{ type: "text", value: { es, en } }] });

export type WorkGroup = "freelance" | "zetenta";
/** Online state of a project without a case study, as checked on its live site on 2026-12-10. */
export type WorkStatus = "live" | "offline";

export type GalleryImage = { src: string; alt: Text };
export type GalleryItem =
  /** A desktop screenshot across the gallery column. */
  | { kind: "wide"; image: GalleryImage }
  /** One or two phone screenshots side by side. */
  | { kind: "phones"; images: readonly GalleryImage[] }
  /** A short silent loop; src without extension (.webm and .mp4 sit next to it, poster at src-poster.webp). */
  | { kind: "video"; src: string; alt: Text }
  /** The case study's interactive visual (Solution, Don Teófilo, FORMAT). */
  | { kind: "visual" }
  /** A case study screenshot, by src, drawn with its annotations from case-visuals.ts. */
  | { kind: "shot"; src: string };

export type WorkPage = {
  slug: string;
  group: WorkGroup;
  /** Project colour, taken from its site, for the name on the panel: light and dark panel versions, each AA. */
  accent: { light: string; dark: string };
  /** What kind of work it was, in a few words. */
  type: Text;
  /** The line under the card on /work. */
  line: Text;
  /** Two-tone sentence on the panel: the first part in grey, the second in ink. */
  tagline: { muted: Text; strong: Text };
  /** Card image and top of the page: a 16:10 desktop screenshot. */
  cover: GalleryImage;
  gallery: readonly GalleryItem[];
  /** Optional hover-only clip; the detail gallery stays independent. */
  hoverPreview?: { src: string; alt: Text };
  /** Projects without a case study only. */
  status?: WorkStatus;
  /** More precise public status or link label when the site's current state needs qualification. */
  statusLabel?: Text;
  siteLabel?: Text;
  sections?: readonly { heading: Text; blocks: readonly ContentBlock[] }[];
};

const H = {
  context: t("Contexto", "Context"),
  built: t("Qué construí", "What I built"),
  decisions: t("Decisiones que importaron", "Decisions that mattered"),
  result: t("Resultado", "Result"),
};

const img = (slug: string, name: string, es: string, en: string): GalleryImage => ({ src: `/work/${slug}/${name}.webp`, alt: t(es, en) });

export const workPages: readonly WorkPage[] = [
  {
    slug: "solution", group: "freelance",
    accent: { light: "#007785", dark: "#00E5FF" },
    type: t("E-commerce a medida", "Custom e-commerce"),
    line: t("E-commerce propio con Mercado Pago, Correo Argentino y canal mayorista.", "Its own e-commerce, with Mercado Pago, Correo Argentino and a wholesale channel."),
    tagline: { muted: t("Dejó Tienda Nube por una plataforma propia", "It left Tienda Nube for a platform of its own"), strong: t("y pasó de ~80 a ~300 pedidos por mes.", "and went from ~80 to ~300 orders a month.") },
    cover: img("solution", "hero", "Portada de la versión archivada de Solution: fondo negro, el título «Cinco fragancias. Tu momento.» y una cinta con cuotas sin interés, garantía y envío a todo el país. Vista de escritorio.", "Homepage of Solution's archived version: black background, the headline «Cinco fragancias. Tu momento.» and a ticker with interest-free instalments, warranty and nationwide shipping. Desktop view."),
    gallery: [
      { kind: "visual" },
      { kind: "video", src: "/work/solution/sistema", alt: t("El sistema de Solution en funcionamiento: un pedido recorre Checkout, Mercado Pago, Webhook verificado, Pedido confirmado, Despacho a Correo y Seguimiento de la compra.", "Solution's system running: an order goes through Checkout, Mercado Pago, Verified webhook, Order confirmed, Dispatch to Correo and Purchase tracking.") },
      { kind: "shot", src: "/work/solution/product-desktop.webp" },
      { kind: "shot", src: "/work/solution/product-mobile.webp" },
      { kind: "shot", src: "/work/solution/checkout-desktop.webp" },
      { kind: "shot", src: "/work/solution/checkout-mobile.webp" },
      { kind: "shot", src: "/work/solution/payment-desktop.webp" },
      { kind: "wide", image: img("solution", "momentos", "Sección «¿Cuál es tu momento?»: cinco fragancias, cada una con su momento del día y su ocasión, y el botón cian «Elegí el tuyo».", "The «¿Cuál es tu momento?» section: five fragrances, each with its time of day and occasion, and the cyan «Elegí el tuyo» button.") },
    ],
  },
  {
    slug: "don-teofilo-amoblamientos", group: "freelance",
    accent: { light: "#8C3B22", dark: "#AD7462" },
    type: t("Identidad visual, sitio y panel", "Visual identity, website and admin panel"),
    line: t("Marca, sitio y panel para una carpintería a medida.", "Brand, website and admin panel for a custom carpentry shop."),
    tagline: { muted: t("Mostraba su trabajo solo por WhatsApp;", "It only showed its work on WhatsApp;"), strong: t("ahora tiene marca, sitio y un panel propio.", "now it has a brand, a website and its own panel.") },
    cover: img("don-teofilo-amoblamientos", "hero", "Portada de Don Teófilo: una cocina de madera con luces colgantes, el lema «Medimos dos veces, cortamos una.» y el botón «Pedí tu presupuesto». Vista de escritorio.", "Don Teófilo homepage: a wooden kitchen with pendant lights, the headline «Medimos dos veces, cortamos una.» and the «Pedí tu presupuesto» button. Desktop view."),
    gallery: [
      { kind: "wide", image: img("don-teofilo-amoblamientos", "taller", "«Lo que hacemos en el taller»: la lista numerada de cocinas, placards, vanitorys, aberturas, alacenas y diseño integral junto a la foto de una cocina gris azulado.", "«Lo que hacemos en el taller»: the numbered list of kitchens, wardrobes, vanities, doors and windows, cabinets and full design, beside a photo of a blue-grey kitchen.") },
      { kind: "visual" },
      { kind: "video", src: "/work/don-teofilo-amoblamientos/scroll", alt: t("Recorrido por la portada de Don Teófilo, desde el lema hasta la lista de trabajos del taller.", "Scrolling through Don Teófilo's homepage, from the headline to the list of workshop services.") },
      { kind: "wide", image: img("don-teofilo-amoblamientos", "proceso", "«Así trabajamos»: cuatro pasos sobre una regla con marcas, de «Nos contactás» a «Instalamos».", "«Así trabajamos»: four steps on a marked ruler, from «Nos contactás» to «Instalamos».") },
      { kind: "phones", images: [
        img("don-teofilo-amoblamientos", "hero-mobile", "Portada de Don Teófilo en el celular: la cocina, el lema y los botones de presupuesto y proyectos.", "Don Teófilo's homepage on a phone: the kitchen, the headline and the quote and projects buttons."),
        img("don-teofilo-amoblamientos", "servicios-mobile", "Lista de servicios desplegable en el celular, con la foto de unas alacenas gris azulado.", "Expandable list of services on a phone, with a photo of blue-grey cabinets."),
      ] },
      { kind: "wide", image: img("don-teofilo-amoblamientos", "medidas", "«Empecemos por las medidas»: el formulario de contacto sobre un fondo de papel cuadriculado con reglas en milímetros.", "«Empecemos por las medidas»: the contact form on squared paper with millimetre rulers.") },
    ],
  },
  {
    slug: "format", group: "freelance",
    accent: { light: "#795FAE", dark: "#9777DA" },
    type: t("Sitio y panel de gestión", "Website and admin panel"),
    line: t("Un ciclo de música electrónica donde cada Season cambia de identidad.", "An electronic music series where every Season changes identity."),
    tagline: { muted: t("Cada Season mensual trae su propia identidad,", "Every monthly Season brings its own identity,"), strong: t("y los organizadores la publican solos.", "and the organizers publish it on their own.") },
    cover: img("format", "hero", "Portada de FORMAT: el logo sobre una trama de puntos naranja y la frase «Made by sound, shaped by people». Vista de escritorio.", "FORMAT homepage: the logo over an orange dot halftone and the line «Made by sound, shaped by people». Desktop view."),
    gallery: [
      { kind: "visual" },
      { kind: "wide", image: img("format", "ediciones", "«Ediciones anteriores»: cuatro pósters de Season, cada uno con sus colores, su fecha y su lineup.", "«Ediciones anteriores»: four Season posters, each with its own colours, date and lineup.") },
      { kind: "video", src: "/work/format/scroll", alt: t("Recorrido por la portada de FORMAT, desde la trama del inicio hasta los próximos eventos.", "Scrolling through FORMAT's homepage, from the opening halftone to the upcoming events.") },
      { kind: "phones", images: [
        img("format", "hero-mobile", "Portada de FORMAT en el celular: el logo sobre la trama naranja.", "FORMAT's homepage on a phone: the logo over the orange halftone."),
        img("format", "ediciones-mobile", "Ediciones anteriores en el celular, como una fila de pósters que se desliza.", "Past editions on a phone, as a row of posters you swipe."),
      ] },
      { kind: "wide", image: img("format", "experiencia", "«Format Experience»: el evento destacado del mes con su video y los botones de fechas y experiencia.", "«Format Experience»: the month's featured event with its video and the dates and experience buttons.") },
    ],
  },
  {
    slug: "espacio-boa", group: "freelance", status: "live",
    accent: { light: "#1F7A66", dark: "#418F7E" },
    type: t("Plataforma web con panel", "Web platform with an admin panel"),
    line: t("Agenda e inscripciones online para un café y centro holístico.", "Online schedule and registration for a café and holistic centre."),
    tagline: { muted: t("De un calendario en la pared del café", "From a calendar on the café wall"), strong: t("a una plataforma de agenda e inscripciones.", "to an online schedule and registration platform.") },
    cover: { src: "/work/other/espacio-boa.webp", alt: t("Portada de Espacio BOA: el café con plantas colgantes, el título «Café de especialidad, espacio holístico y cultural» y accesos a actividades y gastronomía.", "Espacio BOA homepage: the café with hanging plants, the headline «Café de especialidad, espacio holístico y cultural» and links to activities and food.") },
    gallery: [
      { kind: "wide", image: img("espacio-boa", "posibilidades", "«Nuestras Posibilidades»: tres tarjetas, Movimiento & Bienestar, Café & Cocina Consciente y Lugares que abrazan, cada una con su botón.", "«Nuestras Posibilidades»: three cards, Movimiento & Bienestar, Café & Cocina Consciente and Lugares que abrazan, each with its button.") },
      { kind: "video", src: "/work/espacio-boa/scroll", alt: t("Recorrido por la portada de Espacio BOA, del salón del café a las tarjetas de actividades, gastronomía y espacios.", "Scrolling through Espacio BOA's homepage, from the café room to the activities, food and spaces cards.") },
      { kind: "wide", image: img("espacio-boa", "gastronomia", "«Gastronomía BOA»: tres tarjetas ilustradas, Café, Panadería y Para Tomar, sobre un fondo de papel acuarelado.", "«Gastronomía BOA»: three illustrated cards, Café, Panadería and Para Tomar, on a watercolour paper background.") },
      { kind: "wide", image: img("espacio-boa", "espacios", "«Conocé nuestros espacios»: pestañas por ambiente y la ficha de la cafetería con su galería, capacidad, características y para qué sirve.", "«Conocé nuestros espacios»: a tab per room and the café's sheet with its gallery, capacity, features and what it suits.") },
      { kind: "wide", image: img("espacio-boa", "giftcards", "«Gift Cards»: tres tarjetas de 10.000, 15.000 y 20.000 pesos con el botón «Comprar una giftcard».", "«Gift Cards»: three cards of 10,000, 15,000 and 20,000 pesos with the «Comprar una giftcard» button.") },
      { kind: "phones", images: [
        img("espacio-boa", "hero-mobile", "Portada de Espacio BOA en el celular: el café con plantas colgantes y el título.", "Espacio BOA's homepage on a phone: the café with hanging plants and the headline."),
        img("espacio-boa", "gastronomia-mobile", "«Gastronomía BOA» en el celular, con las tarjetas una debajo de otra.", "«Gastronomía BOA» on a phone, with the cards stacked."),
      ] },
    ],
    sections: [
      { heading: H.context, blocks: [p("En BOA, las actividades del centro holístico se descubrían leyendo un calendario colgado en el café.", "At BOA, discovering the holistic center’s activities meant reading a calendar on the café wall.")] },
      { heading: H.built, blocks: [p("Desarrollé una plataforma que reúne ambos espacios, publica la agenda y permite inscribirse con anticipación.", "I built a platform that brings both spaces together, publishes the schedule, and supports advance registration.")] },
      { heading: H.result, blocks: [p("La plataforma cuenta con un panel para que uno de los dueños gestione las actividades.", "The platform includes a dashboard for one of the owners to manage activities.")] },
    ],
  },
  {
    slug: "renova-tu-cocina", group: "freelance", status: "live",
    accent: { light: "#96291C", dark: "#B86D65" },
    type: t("Sitio con panel de gestión", "Website with an admin panel"),
    line: t("Portfolio de obras con panel propio y consultas por WhatsApp.", "A portfolio of jobs with its own panel and WhatsApp inquiries."),
    tagline: { muted: t("Portfolio de obras y panel de gestión,", "A project portfolio and its admin panel,"), strong: t("hechos en un mes.", "built in one month.") },
    cover: img("renova-tu-cocina", "hero", "Portada de Renová Tu Cocina: una cocina blanca con isla, el título «Transformamos tu cocina.» y los botones «Renová tu cocina» y «Cocina desde cero». Vista de escritorio.", "Renová Tu Cocina homepage: a white kitchen with an island, the headline «Transformamos tu cocina.» and the «Renová tu cocina» and «Cocina desde cero» buttons. Desktop view."),
    gallery: [
      { kind: "wide", image: img("renova-tu-cocina", "renovar", "«Cómo querés renovar»: cuatro tipos de intervención con su plazo y el detalle de la renovación estética.", "«Cómo querés renovar»: four kinds of renovation with their timeframe and the details of the cosmetic one.") },
      { kind: "video", src: "/work/renova-tu-cocina/scroll", alt: t("Recorrido por la portada de Renová Tu Cocina, del inicio a los tipos de renovación.", "Scrolling through Renová Tu Cocina's homepage, from the top to the kinds of renovation.") },
      { kind: "wide", image: img("renova-tu-cocina", "disenos", "«Diseños de cocina pensados para tu forma de vivir»: tres estilos de cocina para comparar y la ficha de la cocina moderna integrada.", "«Diseños de cocina pensados para tu forma de vivir»: three kitchen styles to compare and the card of the integrated modern kitchen.") },
      { kind: "phones", images: [
        img("renova-tu-cocina", "hero-mobile", "Portada de Renová Tu Cocina en el celular, con los dos botones a todo el ancho.", "Renová Tu Cocina's homepage on a phone, with both buttons at full width."),
        img("renova-tu-cocina", "cocina-mobile", "Ficha de un diseño de cocina en el celular, con plazo estimado y el botón «Quiero esta cocina» por WhatsApp.", "A kitchen design card on a phone, with the estimated time and the «Quiero esta cocina» WhatsApp button."),
      ] },
      { kind: "wide", image: img("renova-tu-cocina", "proceso", "Una obra real en el carrusel de proyectos y «Cómo trabajamos» en cuatro pasos numerados.", "A real job in the projects carousel and «Cómo trabajamos» in four numbered steps.") },
    ],
    sections: [
      { heading: H.built, blocks: [p("Desarrollé en un mes el portfolio de obras y su panel de gestión con Next.js y Supabase. Los formularios preparan consultas por WhatsApp con el contexto del proyecto.", "I developed the project portfolio and management dashboard in one month using Next.js and Supabase. Forms prepare WhatsApp inquiries with project context.")] },
    ],
  },
  {
    slug: "mdvproyectos", group: "freelance", status: "live",
    statusLabel: t("Sitio rediseñado", "Site redesigned"),
    siteLabel: t("Ver sitio actual (rediseñado)", "View current site (redesigned)"),
    accent: { light: "#93201C", dark: "#B86C69" },
    type: t("Mejoras y landings sobre WordPress", "WordPress improvements and landing pages"),
    line: t("Landings, analítica de Meta y optimización de imágenes en WordPress.", "Landing pages, Meta analytics and image optimization on WordPress."),
    tagline: { muted: t("Analítica de Meta e imágenes WebP,", "Meta analytics and WebP images,"), strong: t("como parte de las mejoras sobre WordPress.", "as part of the WordPress improvements.") },
    cover: otherWorkShots.mdvproyectos,
    gallery: [],
    sections: [
      { heading: H.context, blocks: [p("El sitio actual fue rediseñado por otro desarrollador. La captura muestra la versión anterior sobre la que trabajé; mi participación fue en las mejoras y las landings de campaña. No participé en el rediseño actual.", "Another developer redesigned the current site. The screenshot shows the previous version I worked on; my contribution was the improvements and campaign landing pages. I did not take part in the current redesign.")] },
      { heading: H.built, blocks: [p("Trabajé sobre el sitio WordPress existente y desarrollé landings para campañas. Implementé analítica de Meta y optimicé las imágenes servidas en WebP.", "I worked on the existing WordPress site and developed campaign landing pages. I implemented Meta analytics and optimized images served as WebP.")] },
      { heading: H.decisions, blocks: [p("Organicé las mejoras en entregas cortas para revisar cada cambio dentro del sitio en uso.", "I organized improvements into small deliveries to review each change within the running site.")] },
    ],
  },
  {
    slug: "fefe-bakes", group: "freelance", status: "live",
    hoverPreview: { src: "/work/fefe-bakes/hover", alt: t("Scroll de la portada de Fefe Bakes hasta la presentación de la pastelera y el inicio de productos destacados.", "Scrolling through Fefe Bakes' homepage to the baker's introduction and the start of featured products.") },
    accent: { light: "#756B5F", dark: "#9C8E7E" },
    type: t("Tienda online full-stack", "Full-stack online store"),
    line: t("Tienda online con frontend en React y backend en Node.js.", "An online store with a React frontend and a Node.js backend."),
    tagline: { muted: t("Una tienda con frontend en React", "A store with a React frontend"), strong: t("y su propio backend sobre PostgreSQL.", "and its own backend on PostgreSQL.") },
    cover: { src: "/work/other/fefe-bakes.webp", alt: t("Portada de Fefe Bakes: foto de la pastelera en su cocina, su nombre y el inicio de «Productos destacados».", "Fefe Bakes homepage: the baker in her kitchen, her name and the start of the featured products.") },
    gallery: [
      { kind: "wide", image: img("fefe-bakes", "catalogo", "El catálogo: cuatro productos, cursos y recetarios digitales, cada uno con su precio en pesos y en dólares y los botones «Ver Producto» y «Agregar al carrito».", "The catalogue: four products, courses and digital recipe books, each with its price in pesos and dollars and the «Ver Producto» and «Agregar al carrito» buttons.") },
      { kind: "video", src: "/work/fefe-bakes/scroll", alt: t("Recorrido por el catálogo de Fefe Bakes, de los cursos a los recetarios.", "Scrolling through Fefe Bakes' catalogue, from the courses to the recipe books.") },
      { kind: "phones", images: [
        img("fefe-bakes", "catalogo-mobile", "El catálogo en el celular, con una tarjeta por fila.", "The catalogue on a phone, one card per row."),
      ] },
    ],
    sections: [
      { heading: H.built, blocks: [p("Desarrollé el frontend de la tienda con React y un backend Node.js/Express conectado a PostgreSQL.", "I developed the store frontend with React and a Node.js/Express backend connected to PostgreSQL.")] },
      { heading: H.decisions, blocks: [p("Separé interfaz y persistencia para mantener las responsabilidades de cada parte del sistema.", "I separated the interface from persistence to keep each part’s responsibilities distinct.")] },
      { heading: H.result, blocks: [p("La tienda sigue activa. La clienta gestiona los productos desde el panel de administración.", "The store remains active. The client manages products through the admin panel.")] },
    ],
  },
  {
    slug: "kyriazis", group: "freelance", status: "live",
    accent: { light: "#826A39", dark: "#B4934F" },
    type: t("Sitio institucional bilingüe", "Bilingual firm website"),
    line: t("El sitio de un estudio de planificación patrimonial en San Francisco.", "The website of an estate planning firm in San Francisco."),
    tagline: { muted: t("Mi primer trabajo profesional,", "My first professional project,"), strong: t("reconstruido en 2026 para no depender de un tercero.", "rebuilt in 2026 so it no longer depends on a third party.") },
    cover: img("kyriazis", "hero", "Portada de Laura Kyriazis Law Group en inglés: el nombre del estudio sobre ramas de olivo, «Secure your Legacy: Estate Planning for Everyone» y el botón dorado «Learn More». Vista de escritorio.", "Laura Kyriazis Law Group homepage in English: the firm's name over olive branches, «Secure your Legacy: Estate Planning for Everyone» and the gold «Learn More» button. Desktop view."),
    gallery: [
      { kind: "wide", image: img("kyriazis", "proposito", "«Preserve Your Heritage, Protect Your Future» en serif blanca sobre azul, junto a la foto de un abuelo que alza a su nieto.", "«Preserve Your Heritage, Protect Your Future» in white serif on blue, beside a photo of a grandfather lifting his grandson.") },
      { kind: "video", src: "/work/kyriazis/scroll", alt: t("Recorrido por la portada del estudio, del inicio a la sección de propósito.", "Scrolling through the firm's homepage, from the top to the purpose section.") },
      { kind: "wide", image: img("kyriazis", "servicios", "«Tailored Estate Planning to Preserve Your Legacy»: el retrato de la abogada y el texto que explica qué es la planificación patrimonial.", "«Tailored Estate Planning to Preserve Your Legacy»: the lawyer's portrait and the text explaining what estate planning is.") },
      { kind: "phones", images: [
        img("kyriazis", "hero-mobile", "La portada en el celular, con el selector EN / ES arriba.", "The homepage on a phone, with the EN / ES switch at the top."),
        img("kyriazis", "por-que-mobile", "«Why Estate Planning Is Essential» en el celular, a tamaño de lectura.", "«Why Estate Planning Is Essential» on a phone, at reading size."),
      ] },
    ],
    sections: [
      { heading: H.context, blocks: [p("Mi primer trabajo profesional, en abril de 2024: el sitio de un estudio de planificación patrimonial en San Francisco.", "My first professional project, in April 2024: the website for an estate planning firm in San Francisco.")] },
      { heading: H.decisions, blocks: [p("La primera versión estaba en Framer y se dio de baja por la suscripción; en 2026 la reconstruí en Next.js, con versión en inglés y español, para que no dependa de un tercero.", "The first version was built in Framer and went offline over the subscription; in 2026 I rebuilt it in Next.js, in English and Spanish, so it no longer depends on a third party.")] },
    ],
  },
  {
    slug: "manantial", group: "zetenta", status: "live",
    hoverPreview: { src: "/work/manantial/hover", alt: t("Scroll de la portada de Manantial, sus cinco unidades y el inicio de Nosotros.", "Scrolling through Manantial's homepage, its five units and the start of the about section.") },
    accent: { light: "#002B5C", dark: "#6B84A0" },
    type: t("Sitio institucional en WordPress", "WordPress institutional website"),
    line: t("Más de 45 páginas en WordPress que su equipo edita sin tocar código.", "45+ WordPress pages its team edits without touching code."),
    tagline: { muted: t("Su contenido vivía en el sitio de otra organización;", "Its content lived on another organization's site;"), strong: t("hoy tiene más de 45 páginas propias.", "now it has 45+ pages of its own.") },
    cover: img("manantial", "hero", "Portada de Manantial: una mujer mayor en primer plano, la frase «Desde hace 40 años brindamos un servicio gerontológico integral…» y cinco círculos de colores por unidad. Vista de escritorio.", "Manantial homepage: an older woman in close-up, the line «Desde hace 40 años brindamos un servicio gerontológico integral…» and five coloured circles, one per unit. Desktop view."),
    gallery: [
      { kind: "wide", image: img("manantial", "unidades", "Las cinco unidades (Edificio, Residencia, Consultorios Integrales, Investigación y Academia) como círculos de color, y el inicio de «Nosotros» sobre azul.", "The five units (Building, Residence, Clinics, Research and Academy) as coloured circles, and the start of «Nosotros» on blue.") },
      { kind: "video", src: "/work/manantial/scroll", alt: t("Recorrido por la portada de Manantial, de la foto inicial a las cinco unidades.", "Scrolling through Manantial's homepage, from the opening photo to its five units.") },
      { kind: "wide", image: img("manantial", "descripciones", "Las cinco unidades con su descripción: Edificio, Residencia, Consultorios Integrales, Investigación y Academia.", "The five units with their descriptions: Edificio, Residencia, Consultorios Integrales, Investigación and Academia.") },
      { kind: "phones", images: [
        img("manantial", "hero-mobile", "Portada de Manantial en el celular, con la frase sobre la foto y los primeros círculos.", "Manantial's homepage on a phone, with the line over the photo and the first circles."),
        img("manantial", "unidades-mobile", "Las unidades en el celular, en dos columnas, y el inicio de «Nosotros».", "The units on a phone, in two columns, and the start of «Nosotros»."),
      ] },
    ],
    sections: [
      { heading: H.context, blocks: [p("Manantial tenía su contenido dentro del sitio de otra organización, sin una web propia.", "Manantial’s content lived on another organization’s website, without a site of its own.")] },
      { heading: H.built, blocks: [p("En Zetenta, desarrollé íntegramente su sitio de más de 45 páginas con WordPress, Gutenberg y ACF, a partir de los diseños en Figma.", "At Zetenta, I developed its entire website of more than 45 pages using WordPress, Gutenberg, and ACF, from the Figma designs.")] },
      { heading: H.result, blocks: [p("Hoy el equipo edita todas las páginas sin tocar código.", "The team now edits every page without touching code.")] },
    ],
  },
  {
    slug: "yacoub", group: "zetenta", status: "live",
    accent: { light: "#A45806", dark: "#EB7E09" },
    type: t("Integración PHP sobre WordPress", "PHP integration on WordPress"),
    line: t("La página «Bajó de precio», alimentada por una API externa basada en Excel.", "The «Bajó de precio» page, fed by an external Excel-based API."),
    tagline: { muted: t("Una API externa basada en Excel,", "An external Excel-based API,"), strong: t("normalizada en PHP antes de llegar a la página.", "normalized in PHP before it reaches the page.") },
    cover: img("yacoub", "hero", "Página «Bajaron de precio» de Yacoub: el aviso para recibir alertas, filtros de ventas y alquileres, 385 propiedades y las primeras tarjetas con el precio y el porcentaje de baja. Vista de escritorio.", "Yacoub's «Bajaron de precio» page: the alert sign-up, sale and rental filters, 385 properties and the first cards with the price and how much it dropped. Desktop view."),
    gallery: [
      { kind: "wide", image: img("yacoub", "listado", "La grilla de propiedades: cada tarjeta con la etiqueta «Bajó de precio», el precio en dólares, el porcentaje de baja en verde, la dirección, el barrio y los ambientes.", "The property grid: each card with the «Bajó de precio» tag, the price in dollars, the drop in green, the address, the neighbourhood and the rooms.") },
      { kind: "video", src: "/work/yacoub/scroll", alt: t("Recorrido por la página «Bajaron de precio», de los filtros a la grilla de propiedades.", "Scrolling through the «Bajaron de precio» page, from the filters to the property grid.") },
      { kind: "phones", images: [
        img("yacoub", "hero-mobile", "La página en el celular: el aviso para crear una cuenta y los filtros apilados.", "The page on a phone: the account sign-up notice and the stacked filters."),
        img("yacoub", "listado-mobile", "Tarjetas de propiedades en el celular, una debajo de otra.", "Property cards on a phone, one under the other."),
      ] },
    ],
    sections: [
      { heading: H.built, blocks: [p("Desarrollé un backend PHP para consumir una API externa basada en Excel y normalizar los datos antes de renderizarlos en el servidor.", "I developed a PHP backend to consume an external Excel-based API and normalize its data before server rendering.")] },
    ],
  },
  {
    slug: "madero-walk", group: "zetenta", status: "offline",
    accent: { light: "#B62CB6", dark: "#CC4ACC" },
    type: t("Landings en Elementor", "Elementor landing pages"),
    line: t("Tres landings por segmento (casamientos, 15 y corporativos) con componentes a medida.", "Three segment landing pages (weddings, quinceañeras and corporate events) with custom components."),
    tagline: { muted: t("Landings por segmento en Elementor,", "Segment landing pages in Elementor,"), strong: t("con componentes propios en HTML, CSS y JavaScript.", "with custom HTML, CSS and JavaScript components.") },
    cover: { src: "/work/other/madero-walk.webp", alt: t("Landing de eventos corporativos de Madero Walk: el salón sobre el agua de noche y el título «Tu evento en Madero Walk es inolvidable.».", "Madero Walk corporate events landing: the venue over the water at night and the headline «Tu evento en Madero Walk es inolvidable.».") },
    gallery: [],
    sections: [
      { heading: H.context, blocks: [p("Hice tres landings por segmento: casamientos, fiestas de 15 y eventos corporativos. Hoy ninguna está en su dirección original y el sitio actual de Madero Walk es otro, por eso la página no tiene enlace y solo conserva la captura de la versión anterior.", "I made three segment landing pages: weddings, quinceañeras and corporate events. None of them is at its original address today and Madero Walk's current site is a different one, so this page has no link and keeps only the capture of the earlier version.")] },
      { heading: H.built, blocks: [p("Implementé tres landings en Elementor, una por segmento (casamientos, fiestas de 15 y eventos corporativos), y componentes específicos con HTML, CSS y JavaScript.", "I implemented three Elementor landing pages, one per segment (weddings, quinceañeras and corporate events), and custom HTML, CSS and JavaScript components.")] },
    ],
  },
  {
    slug: "exagon-impact", group: "zetenta", status: "live",
    hoverPreview: { src: "/work/exagon-impact/hover", alt: t("Scroll de la home de Exagon Impact Capital hasta el bloque del equipo.", "Scrolling through Exagon Impact Capital's homepage to the team section.") },
    accent: { light: "#00637B", dark: "#428C9D" },
    type: t("Secciones nuevas en WordPress", "New WordPress sections"),
    line: t("Portfolio, home y bloque de equipo para una firma de inversión de impacto.", "Portfolio, homepage and team block for an impact investment firm."),
    tagline: { muted: t("Una sección de portfolio nueva,", "A new portfolio section,"), strong: t("la home actualizada y el bloque del equipo.", "an updated homepage and the team block.") },
    cover: img("exagon-impact", "hero", "Sección Portfolio de Exagon Impact Capital: la descripción de su estrategia de inversión y los logos de Sala y SunRoof en dos tarjetas grises. Vista de escritorio.", "Exagon Impact Capital's portfolio section: the description of its investment strategy and the Sala and SunRoof logos on two grey cards. Desktop view."),
    gallery: [
      { kind: "wide", image: img("exagon-impact", "home", "Home de Exagon Impact Capital: aerogeneradores entre la niebla al amanecer y el título «Impact Through Renewable Energy & Select Sustainable Infrastructure Investments».", "Exagon Impact Capital's homepage: wind turbines in the mist at dawn and the headline «Impact Through Renewable Energy & Select Sustainable Infrastructure Investments».") },
      { kind: "video", src: "/work/exagon-impact/scroll", alt: t("Recorrido por la home de Exagon Impact Capital, del título a «Our Value Drivers».", "Scrolling through Exagon Impact Capital's homepage, from the headline to «Our Value Drivers».") },
      { kind: "wide", image: img("exagon-impact", "equipo", "El bloque del equipo: retratos en blanco y negro con nombre, cargo y un botón para ampliar, sobre fondo verde azulado y violeta.", "The team block: black-and-white portraits with name, role and a button to expand, on teal and violet backgrounds.") },
      { kind: "phones", images: [
        img("exagon-impact", "equipo-mobile", "«Meet the Team» en el celular: cada persona en una fila, con foto, nombre y cargo.", "«Meet the Team» on a phone: one person per row, with photo, name and role."),
      ] },
      { kind: "phones", images: [
        img("exagon-impact", "hero-mobile", "El portfolio de Exagon en el celular: el texto y la primera tarjeta.", "Exagon's portfolio on a phone: the text and the first card."),
        img("exagon-impact", "portfolio-mobile", "Las dos tarjetas del portfolio apiladas en el celular.", "The two portfolio cards stacked on a phone."),
      ] },
    ],
    sections: [
      { heading: H.built, blocks: [p("Creé la sección de portfolio, actualicé la home y desarrollé el bloque “Conocé al equipo”.", "I created the portfolio section, updated the homepage, and developed the “Meet the team” block.")] },
    ],
  },
  {
    slug: "aeroclub", group: "zetenta", status: "live",
    accent: { light: "#416CB5", dark: "#5080D1" },
    type: t("Rendimiento web", "Web performance"),
    line: t("Auditoría y mejoras de carga para una escuela de vuelo.", "A loading audit and fixes for a flight school."),
    tagline: { muted: t("Una auditoría de carga", "A loading audit"), strong: t("y mejoras en imágenes, CSS crítico y fuentes.", "and fixes to images, critical CSS and fonts.") },
    cover: img("aeroclub", "hero", "Portada del Aeroclub Capitán Sarmiento: una avioneta sobre campos al atardecer y el título «Escuela de vuelo y vuelos de bautismo». Vista de escritorio.", "Aeroclub Capitán Sarmiento homepage: a light aircraft over fields at sunset and the headline «Escuela de vuelo y vuelos de bautismo». Desktop view."),
    gallery: [
      { kind: "wide", image: img("aeroclub", "escuela", "«Escuela de vuelo»: un piloto en la cabina y la lista de cursos de piloto privado, instructor y piloto comercial.", "«Escuela de vuelo»: a pilot in the cockpit and the list of private pilot, instructor and commercial pilot courses.") },
      { kind: "video", src: "/work/aeroclub/scroll", alt: t("Recorrido por la portada del Aeroclub, del video inicial a la escuela de vuelo.", "Scrolling through the Aeroclub's homepage, from the opening video to the flight school.") },
      { kind: "wide", image: img("aeroclub", "pista", "«Nuestra pista»: orientación 03/21, 910 × 30 m de césped con balizas y radio 123.5 MHz, sobre una foto aérea del aeródromo.", "«Nuestra pista»: runway 03/21, 910 × 30 m of grass with lights and radio 123.5 MHz, over an aerial photo of the airfield.") },
      { kind: "phones", images: [
        img("aeroclub", "hero-mobile", "Portada del Aeroclub en el celular.", "The Aeroclub's homepage on a phone."),
        img("aeroclub", "aeronaves-mobile", "Vuelos de bautismo y «Nuestras aeronaves» en el celular.", "Discovery flights and «Nuestras aeronaves» on a phone."),
      ] },
    ],
    sections: [
      { heading: H.built, blocks: [p("Audité la carga del sitio y trabajé sobre imágenes, lazy loading, CSS crítico y fuentes.", "I audited site loading and worked on images, lazy loading, critical CSS, and fonts.")] },
    ],
  },
  {
    slug: "zetenta-site", group: "zetenta", status: "live",
    accent: { light: "#0A3D54", dark: "#678795" },
    type: t("Landings de servicios", "Service landing pages"),
    line: t("Landings de servicios para el sitio de la propia agencia.", "Service landing pages for the agency's own site."),
    tagline: { muted: t("Dos landings de servicios", "Two service landing pages"), strong: t("para el sitio de la propia agencia.", "for the agency's own website.") },
    cover: img("zetenta-site", "hero", "Landing de diseño y desarrollo web de Zetenta: una mano con un celular que muestra un sitio de Lexus, el título «Diseño y Desarrollo de Sitios Web & Ecommerce» y una franja coral. Vista de escritorio.", "Zetenta's web design and development landing: a hand holding a phone showing a Lexus site, the headline «Diseño y Desarrollo de Sitios Web & Ecommerce» and a coral band. Desktop view."),
    gallery: [
      { kind: "wide", image: img("zetenta-site", "servicios", "«Servicios de Diseño UX/UI y Desarrollo Web»: la lista de servicios con íconos de tilde y una foto de dos personas frente a una computadora.", "«Servicios de Diseño UX/UI y Desarrollo Web»: the list of services with check icons and a photo of two people at a computer.") },
      { kind: "video", src: "/work/zetenta-site/scroll", alt: t("Recorrido por la landing de servicios de Zetenta, del inicio a los casos de éxito.", "Scrolling through Zetenta's services landing, from the top to the success stories.") },
      { kind: "wide", image: img("zetenta-site", "casos", "«Casos de éxito en Diseño y Desarrollo Web»: una grilla de proyectos de la agencia, con Lexus, Disney Cars y CRIBA Real Estate.", "«Casos de éxito en Diseño y Desarrollo Web»: a grid of the agency's projects, with Lexus, Disney Cars and CRIBA Real Estate.") },
      { kind: "phones", images: [
        img("zetenta-site", "hero-mobile", "La landing de Zetenta en el celular, con la franja coral debajo del título.", "Zetenta's landing on a phone, with the coral band under the headline."),
        img("zetenta-site", "casos-mobile", "Los casos de éxito en el celular, como mosaico de proyectos.", "The success stories on a phone, as a mosaic of projects."),
      ] },
    ],
    sections: [
      { heading: H.built, blocks: [p("Construí dos landings de servicios y contribuí al portfolio del sitio de Zetenta.", "I built two service landing pages and contributed to Zetenta’s portfolio.")] },
    ],
  },
  {
    slug: "go-building", group: "zetenta", status: "live",
    accent: { light: "#037888", dark: "#2B8E9B" },
    type: t("Landings con integración a CRM", "Landing pages with a CRM integration"),
    line: t("Landings con formularios conectados a Kommo CRM para una desarrolladora.", "Landing pages with forms connected to Kommo CRM for a property developer."),
    tagline: { muted: t("Dos landings", "Two landing pages"), strong: t("con formularios conectados a los pipelines de Kommo CRM.", "with forms connected to Kommo CRM pipelines.") },
    cover: img("go-building", "hero", "Portada de Go Building: una familia en una cocina luminosa y el título «Una nueva experiencia, hacia tu próximo hogar». Vista de escritorio.", "Go Building homepage: a family in a bright kitchen and the headline «Una nueva experiencia, hacia tu próximo hogar». Desktop view."),
    gallery: [
      { kind: "wide", image: img("go-building", "proyectos", "Fotos de los edificios Glow+ con su dirección y su estado de obra, y el inicio de «Otros proyectos».", "Photos of the Glow+ buildings with their address and construction status, and the start of «Otros proyectos».") },
      { kind: "video", src: "/work/go-building/scroll", alt: t("Recorrido por la portada de Go Building, de la foto inicial a los proyectos.", "Scrolling through Go Building's homepage, from the opening photo to the projects.") },
      { kind: "wide", image: img("go-building", "cifras", "«Líderes en desarrollo habitacional»: tres cifras de la empresa sobre fondo arena y la sección «Diseñamos desde el final».", "«Líderes en desarrollo habitacional»: three company figures on a sand background and the «Diseñamos desde el final» section.") },
      { kind: "phones", images: [
        img("go-building", "hero-mobile", "Portada de Go Building en el celular.", "Go Building's homepage on a phone."),
        img("go-building", "proyectos-mobile", "«Otros proyectos» en el celular, con el estado de cada edificio sobre la foto.", "«Otros proyectos» on a phone, with each building's status over the photo."),
      ] },
    ],
    sections: [
      { heading: H.built, blocks: [p("Desarrollé dos landings e integré sus formularios con los pipelines de Kommo CRM.", "I developed two landing pages and integrated their forms with Kommo CRM pipelines.")] },
    ],
  },
];

export const findWorkPage = (slug: string) => workPages.find((page) => page.slug === slug);
