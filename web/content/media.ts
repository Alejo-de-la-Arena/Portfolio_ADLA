import type { Text, WorkImage } from "./types";

// Images added with direction v2 (2026-12-04). Screenshots of the other work come from the previous portfolio
// (public/images/experiencia/), resized to 1600 px WebP; the kitchen photo is one the client publishes on
// its own site (src/assets/images/inicio/servicios/). Dimensions are checked against the files by images.test.ts.

const t = (es: string, en: string): Text => ({ es, en });
const shot = (slug: string, width: number, height: number, alt: Text): WorkImage =>
  ({ src: `/work/other/${slug}.webp`, width, height, alt, variant: "desktop" });

export const portrait: WorkImage = {
  src: "/me/alejo-de-la-arena.webp", width: 1023, height: 1537, variant: "mobile",
  alt: t("Alejo de la Arena, de camisa blanca y brazos cruzados, sobre fondo gris.", "Alejo de la Arena in a white shirt, arms crossed, against a grey background."),
};

/** Real photo of a Don Teófilo kitchen: the last stage of its visual, after the drawing. */
export const donTeofiloPhoto: WorkImage = {
  src: "/work/don-teofilo-amoblamientos/cocina-alacenas.webp", width: 1174, height: 1174, variant: "desktop",
  alt: t("Cocina terminada de Don Teófilo: bajo mesadas y alacenas gris azulado con cajones y puertas, estantes de madera clara y una isla.",
    "A finished Don Teófilo kitchen: blue-grey base and wall cabinets with drawers and doors, light wood shelves and an island."),
};

/** One screenshot per compact entry (content/projects.ts), keyed by slug. */
export const otherWorkShots: Readonly<Record<string, WorkImage>> = {
  "espacio-boa": shot("espacio-boa", 1600, 803, t("Portada de Espacio BOA: el café con plantas colgantes, el título «Café de especialidad, espacio holístico y cultural» y accesos a actividades y gastronomía.", "Espacio BOA homepage: the café with hanging plants, the headline «Café de especialidad, espacio holístico y cultural» and links to activities and food.")),
  "renova-tu-cocina": shot("renova-tu-cocina", 1600, 805, t("Portada de Renová Tu Cocina: cocina blanca con isla, el título «Transformamos tu cocina.» y un botón de WhatsApp.", "Renová Tu Cocina homepage: a white kitchen with an island, the headline «Transformamos tu cocina.» and a WhatsApp button.")),
  mdvproyectos: shot("mdvproyectos", 1600, 804, t("Versión anterior de MDVproyectos, sobre la que trabajé: cocina blanca con bacha de acero y el título «Proyectos a medida».", "The previous version of MDVproyectos that I worked on: a white kitchen with a steel sink and the headline «Proyectos a medida».")),
  "fefe-bakes": shot("fefe-bakes", 1600, 804, t("Portada de Fefe Bakes: foto de la pastelera en su cocina, su nombre y el inicio de «Productos destacados».", "Fefe Bakes homepage: the baker in her kitchen, her name and the start of the featured products.")),
  kyriazis: shot("kyriazis", 1600, 771, t("Portada de Laura Kyriazis Law Group en español: título del estudio sobre ramas de olivo y el botón «Conocé más».", "Laura Kyriazis Law Group homepage in Spanish: the firm's name over olive branches and a «Conocé más» button.")),
  manantial: shot("manantial", 1600, 802, t("Portada de Manantial: el lema sobre fondo azul y cinco círculos de colores para Edificio, Residencia, Consultorios, Investigación y Academia.", "Manantial homepage: the tagline on a blue background and five coloured circles for its building, residence, clinics, research and academy.")),
  yacoub: shot("yacoub", 1600, 803, t("Página «Bajaron de precio» de Yacoub: filtros, 190 propiedades y tarjetas con el precio y el porcentaje de baja.", "Yacoub's «Bajaron de precio» page: filters, 190 properties and cards with the price and how much it dropped.")),
  "madero-walk": shot("madero-walk", 1600, 799, t("Landing de eventos corporativos de Madero Walk: el salón sobre el agua de noche y el título «Tu evento en Madero Walk es inolvidable.».", "Madero Walk corporate events landing: the venue over the water at night and the headline «Tu evento en Madero Walk es inolvidable.».")),
  "exagon-impact": shot("exagon-impact", 1600, 808, t("Sección Portfolio de Exagon Impact Capital con los logos de Sala y SunRoof.", "Exagon Impact Capital's portfolio section with the Sala and SunRoof logos.")),
  aeroclub: shot("aeroclub", 1600, 795, t("Portada del Aeroclub Capitán Sarmiento: vista aérea de la pista y el título «Escuela de vuelo y vuelos de bautismo».", "Aeroclub Capitán Sarmiento homepage: an aerial view of the airstrip and the headline «Escuela de vuelo y vuelos de bautismo».")),
  "zetenta-site": shot("zetenta-site", 1600, 800, t("Landing de servicios de Zetenta: un celular con un sitio de Lexus y el título «Diseño y desarrollo de sitios web & ecommerce».", "Zetenta services landing: a phone showing a Lexus site and the headline «Diseño y desarrollo de sitios web & ecommerce».")),
  "go-building": shot("go-building", 1600, 799, t("Portada de Go Building: una familia en una cocina luminosa y el título «Una nueva experiencia, hacia tu próximo hogar».", "Go Building homepage: a family in a bright kitchen and the headline «Una nueva experiencia, hacia tu próximo hogar».")),
};

/** Every image added here, for Proxy's inventory and the dimension check. */
export const mediaImages: readonly WorkImage[] = [portrait, donTeofiloPhoto, ...Object.values(otherWorkShots)];
