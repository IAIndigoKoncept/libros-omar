# 100 libros · Omar Gómez Gil

Landing estática con el top 100 de libros de Omar. HTML, CSS y JavaScript sin dependencias ni paso de compilación.

## Qué tiene

- **Top 10 y del 11 al 100**, ordenados por el ranking de Omar.
- **Filtros por tipo** (Psicología y mente, Dinero e inversión, Ventas y marketing, Emprendimiento, Liderazgo, Hábitos, Estoicismo, Estrategia, Propósito e ikigai, Relaciones, Familia y crianza, Espiritualidad, Fe, Historia y biografías, Fábulas y novelas), **«Se lee en una tarde»**, buscador (título, autor, tipo o tema) y ordenar por ranking, título o autor.
- **Ficha de cada libro**: de qué va, por qué lo recomienda Omar (su texto), botón a Amazon con su enlace de afiliado, guardar, marcar como leído, compartir y tres libros relacionados.
- **Tarjetas tipográficas por categoría** en lugar de portadas (indicación de Omar: nada de portadas descargadas de Google o Amazon). Cada una de sus 7 categorías tiene su color y su motivo.
- **«¿Por dónde empiezo?»**: el visitante elige su situación («Quiero ordenar mi dinero», «Lidero un equipo»...) o para quién es el regalo y Omar le recomienda tres.
- **Mi lista y leídos**: se guardan en el navegador de cada visitante, con contador «Has leído X de 100».
- **Sorpréndeme**: abre un libro al azar.

## Qué hay en la carpeta

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página |
| `js/libros.js` | **Lo único que hay que tocar.** Ajustes, tipos, «¿Por dónde empiezo?» y los 100 libros |
| `js/app.js` | La lógica: filtros, fichas, recomendador, guardados |
| `css/estilos.css` | Estilos (misma identidad que la web de Omar) |
| `img/` | Foto de Omar, portada de su libro, foto del pie e imagen para compartir |
| `vercel.json` | Configuración mínima para Vercel |

## Publicar en Vercel

No necesita compilación. En Vercel: **Framework Preset = Other**, sin *Build Command*, y como *Output Directory* la raíz.

- **Con GitHub:** sube la carpeta a un repositorio y en vercel.com → *Add New → Project* impórtalo.
- **Desde la terminal:** dentro de la carpeta, `npx vercel` (vista previa) y `npx vercel --prod` (producción).

Para probarla en local: `npx serve .` y abre la dirección que te indique.

## Antes de publicar

1. **Afiliación.** Ya está: los 100 libros llevan el enlace de Omar (`https://www.amazon.es/dp/ASIN?tag=omargomezgil-21`), el botón lleva `rel="sponsored nofollow noopener"` y el aviso de Amazon sale en el pie. Si algún enlace no lleva `tag=`, la web se lo añade sola con `amazonTag`.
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
- **Portadas reales:** cuando la API de Amazon esté activa, se puede añadir `portada: "ruta-o-url"` a cada libro y la tarjeta tipográfica queda debajo como respaldo.
- **Tipos nuevos:** añádelos a `window.TIPOS` y úsalos en los libros. Si un libro lleva un tipo que no existe, sale un aviso en la consola del navegador.
- **«¿Por dónde empiezo?»:** en `window.CAMINOS`, cada situación tiene un título, una frase de Omar y tres libros escritos con su título exacto.

## Enlaces que se pueden compartir

- `/#libro-habitos-atomicos` abre directamente la ficha de un libro (el botón «Compartir» de la ficha genera este enlace).
- `/?tipo=Dinero%20e%20inversión` abre la lista filtrada por ese tipo.
- `/?corta=1` muestra solo los que se leen en una tarde.
