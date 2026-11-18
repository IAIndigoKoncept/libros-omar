# Más de 100 libros · Omar Gómez Gil

Landing estática con los libros que recomienda Omar (ahora 111). HTML, CSS y JavaScript sin dependencias ni paso de compilación.

## Qué tiene

- **Top 10 y del 11 al final**, ordenados por el ranking de Omar. Los 11 libros que añadió el 17/11 van del 101 al 111.
- **Filtros por tipo** (Psicología y mente, Dinero e inversión, Ventas y marketing, Emprendimiento, Liderazgo, Hábitos, Estoicismo, Estrategia, Propósito e ikigai, Relaciones, Familia y crianza, Espiritualidad, Fe, Historia y biografías, Fábulas y novelas), **«Se lee en una tarde»**, buscador (título, autor, tipo o tema) y ordenar por ranking, título o autor.
- **Ficha de cada libro**: de qué va, por qué lo recomienda Omar (su texto), botón a Amazon con su enlace de afiliado, guardar, marcar como leído, compartir y tres libros relacionados.
- **Portadas de Open Library** (indicación de Omar del 17/11), descargadas una vez y servidas desde `img/portadas/`. Nada de Google ni de Amazon. Si un libro no tiene portada, sale su **tarjeta tipográfica**: cada una de las 7 categorías tiene su color y su motivo.
- **«¿Por dónde empiezo?»**: el visitante elige su situación («Quiero ordenar mi dinero», «Lidero un equipo»...) o para quién es el regalo y Omar le recomienda tres.
- **Mi lista y leídos**: se guardan en el navegador de cada visitante, con contador «Has leído X de 111».
- **Sorpréndeme**: abre un libro al azar.

## Qué hay en la carpeta

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página |
| `js/libros.js` | **Lo único que hay que tocar.** Ajustes, tipos, «¿Por dónde empiezo?» y los libros |
| `js/app.js` | La lógica: filtros, fichas, recomendador, guardados |
| `css/estilos.css` | Estilos (misma identidad que la web de Omar) |
| `img/` | Foto de Omar, portada de su libro, foto del pie e imagen para compartir |
| `img/portadas/` | Portadas de los libros (`ASIN.webp`), de Open Library |
| `vercel.json` | Configuración mínima para Vercel |

## Publicar en Vercel

No necesita compilación. En Vercel: **Framework Preset = Other**, sin *Build Command*, y como *Output Directory* la raíz.

- **Con GitHub:** sube la carpeta a un repositorio y en vercel.com → *Add New → Project* impórtalo.
- **Desde la terminal:** dentro de la carpeta, `npx vercel` (vista previa) y `npx vercel --prod` (producción).

Para probarla en local: `npx serve .` y abre la dirección que te indique.

## Antes de publicar

1. **Afiliación.** Ya está: todos los libros llevan el enlace de Omar (`https://www.amazon.es/dp/ASIN?tag=omargomezgil-21`), el botón lleva `rel="sponsored nofollow noopener"` y el aviso de Amazon está escrito en el HTML del pie (visible siempre, no depende de JavaScript). Si algún enlace no lleva `tag=`, la web se lo añade sola con `amazonTag`.
2. **Revisión de Omar.** Omar tiene que ver la URL antes de publicar: quitar los libros que no ha leído y validar los textos.
3. **Dirección.** Está publicada en `https://libros-omar.vercel.app` (Vercel `ia-1502`, repositorio `IAIndigoKoncept/libros-omar`). Cada cambio que se suba a GitHub se publica solo. Si se le pone un dominio propio, cambia `og:url`, `og:image` y `canonical` en `index.html`.
4. **Sesión Punto de Cambio.** Cuando exista la página de reserva, pon el enlace en `enlaceSesion`: aparecerá en el bloque del libro de Omar y debajo de cada recomendación de «¿Por dónde empiezo?».
5. **Textos.** «Por qué te lo recomiendo» es el texto de Omar. «De qué va», la introducción y las frases de «¿Por dónde empiezo?» hay que validarlas con él.

## Cambiar libros

Cada libro es un bloque en `window.LIBROS`, y **el orden de la lista es el ranking**: el primer bloque es el n.º 1.

```js
{
  titulo: "Hábitos atómicos",
  autor: "James Clear",
  categoria: "Desarrollo personal",     // una de window.CATEGORIAS (estilo de la tarjeta)
  tipos: ["Hábitos y productividad"],   // uno o varios de window.TIPOS (filtros)
  corto: false,                          // true = «Se lee en una tarde»
  ingles: false,                         // true = la edición enlazada está en inglés
  deQueVa: "De qué trata el libro…",
  porQue: "Por qué lo recomienda Omar…",
  asin: "8418118032",
  enlace: "https://www.amazon.es/dp/8418118032?tag=omargomezgil-21",
},
```

- **Enlace a Amazon:** si `enlace` está relleno, se usa tal cual. Si no, y hay `asin`, va directo a la ficha del libro. Si no hay ninguno, va a la búsqueda de Amazon con título y autor. Para convertir mejor, pon el `asin` de la edición que quiere recomendar Omar.
- **Quitar un libro** (los que Omar no haya leído): borra su bloque entero. El número del titular, el «Del 11 al…» y los contadores se ajustan solos. Si el libro sale en `window.CAMINOS`, cámbialo allí por otro.
- **Libro nuevo:** copia un bloque, pon el ASIN de la edición y el enlace con el formato `https://www.amazon.es/dp/ASIN?tag=omargomezgil-21`.
- **Portada:** campo `portada: "img/portadas/ASIN.webp"`. Para un libro nuevo, descarga `https://covers.openlibrary.org/b/isbn/ASIN-L.jpg?default=false` (si da 404, no hay), pásala a WebP de 400 px de ancho y guárdala en `img/portadas/`. Sin portada, se ve la tarjeta tipográfica.
- **Tipos nuevos:** añádelos a `window.TIPOS` y úsalos en los libros. Si un libro lleva un tipo que no existe, sale un aviso en la consola del navegador.
- **«¿Por dónde empiezo?»:** en `window.CAMINOS`, cada situación tiene un título, una frase de Omar y tres libros escritos con su título exacto.

## Enlaces que se pueden compartir

- `/#libro-habitos-atomicos` abre directamente la ficha de un libro (el botón «Compartir» de la ficha genera este enlace).
- `/?tipo=Dinero%20e%20inversión` abre la lista filtrada por ese tipo.
- `/?corta=1` muestra solo los que se leen en una tarde.

## Portadas (versión del 18/11)

- **69** son la portada exacta de la edición enlazada (Open Library por ISBN = ASIN).
- **25** son de otra edición en español del mismo libro, también de Open Library, porque la del ISBN no existe: 7 Las 33 estrategias de la guerra, 12 Ikigai: los secretos de Japón para una vida larga y feliz, 13 El método Ikigai, 14 Empieza con el porqué, 17 Cartas a Lucilio, 19 El obstáculo es el camino, 20 El ego es el enemigo, 27 Los 7 hábitos de la gente altamente efectiva, 29 Cómo ganar amigos e influir sobre las personas, 44 Despierta, 57 El inversor inteligente, 58 Antifrágil, 61 Conversaciones cruciales, 66 Organízate con eficacia, 69 El arte de amar, 71 El profeta, 72 Confesiones, 73 Imitación de Cristo, 80 Grit, 86 El principito, 94 El libro tibetano de la vida y de la muerte, 96 ¿Quién se ha llevado mi queso?, 102 Las leyes del éxito, 103 La actitud mental positiva, 106 Psicología de ventas.
- **17** no tienen portada en Open Library y llevan la tarjeta tipográfica.
- La de *La actitud mental positiva* por ISBN era un escaneo de la portadilla; se ha usado la de otra edición.
