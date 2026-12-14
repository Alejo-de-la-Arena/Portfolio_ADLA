# Reglas del repositorio

- TypeScript strict, sin any.
- Contenido como datos tipados en web/content/. ES y EN obligatorios para texto visible traducible, incluidos textos de interfaz.
- Las citas textuales de marca de un cliente se muestran en su idioma original, marcadas con su atributo lang.
- slug es un id técnico único compartido por todos los idiomas. Fechas, stack y destinos de enlaces se almacenan una sola vez.
- Fechas: strings ISO YYYY-MM o YYYY-MM-DD con tipo propio ISODate y validación de calendario. Formatear por idioma con Intl.DateTimeFormat y timeZone: "UTC".
- Estética (dirección v2, docs/design-direction.md): fondo blanco, tinta negra y un solo acento, el rojo de corrección (--accent). El modo oscuro es secundario y usa sus propios valores. La home alterna tres superficies con tokens propios para los dos temas (papel, hoja y banda: negra en claro, gris más claro que el negro en oscuro); fuera de la home el fondo es el papel. El rojo sigue siendo línea, punto o subrayado, nunca relleno de la banda.
- Fuentes permitidas: Host Grotesk (display e interfaz), Commissioner (lectura) y JetBrains Mono (solo datos reales: fechas, medidas, stack, código). Nada de Inter, Roboto ni fuentes del sistema.
- Prohibido: gradientes decorativos, sombras de tarjeta genéricas, el rojo como relleno de bloques, etiquetas en mayúsculas sobre los títulos, numeración donde no hay secuencia, barras o porcentajes de nivel en skills, grillas de logos (un logo de tecnología, monocromo y de 20 px o menos, junto a su nombre dentro de una fila de texto está permitido; nunca como elemento suelto ni en grilla), animaciones de entrada genéricas en cada sección y scroll secuestrado en pantallas táctiles.
- Todo movimiento respeta prefers-reduced-motion con una versión quieta completa; las páginas se prerenderizan en ese estado final.
- Cada decisión de framework se explica antes de aplicarla.
- Cada tarea en su rama, con PR; el PR es la revisión. Se puede mergear a main cuando el CI está en verde.
- Testing liviano: no agregar tests salvo lógica crítica.
