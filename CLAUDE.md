# Web «Más de 100 libros que te recomiendo» · Omar Gómez Gil

Instrucciones para Claude. Quien te pide los cambios suele ser **Omar**, el dueño de la web, que **no tiene conocimientos técnicos**. Háblale en español, en frases cortas y sin jerga: nada de «commit», «rama», «PR» o «deploy» salvo que tenga que pulsar un botón con ese nombre. No le pidas que toque código.

La web está publicada en **https://libros-omar.vercel.app**. Es HTML, CSS y JavaScript sin compilación. Vercel publica sola, en uno o dos minutos, cada cambio que llega a la rama `main` de este repositorio.

## Qué hay en cada archivo

| Archivo | Qué es |
|---|---|
| `js/libros.js` | **Casi todo lo que se cambia está aquí**: la lista de libros (`window.LIBROS`), las frases de «¿Por dónde empiezo?» (`window.CAMINOS`), las categorías, los tipos y los ajustes |
| `index.html` | Textos fijos de la página (titular, introducción, bloque del libro de Omar, pie) y qué foto va en cada sitio |
| `img/` | Fotos de Omar (ver tabla más abajo) |
| `img/portadas/ASIN.webp` | Portadas de los libros |
| `css/estilos.css`, `js/app.js` | Diseño y funcionamiento. No los toques salvo que Omar pida un cambio de diseño |
| `herramientas/` | Utilidades para ti: comprobar la web y preparar imágenes. No se publican |

## Cómo trabajar

1. Haz el cambio que pide Omar.
2. Pasa la comprobación: `node herramientas/comprobar.js`. Si da algún ERROR, arréglalo antes de seguir.
3. Publica:
   - Si puedes subir directamente a `main`, hazlo.
   - Si trabajas en una rama (por ejemplo, en una sesión de Claude Code en la nube), sube la rama y abre un pull request hacia `main`. Vercel deja en el pull request un enlace de vista previa: pásaselo a Omar para que lo vea. Cuando te diga que está bien, fusiona el pull request. Si no puedes fusionarlo tú, dale el enlace del pull request y dile que pulse **«Merge pull request»** y después **«Confirm merge»**.
4. Cuéntale a Omar en una o dos frases qué has cambiado y dale el enlace de la web. Los cambios tardan uno o dos minutos en verse.

Si Omar pide algo que no está claro (por ejemplo, «quita el de Hill», cuando hay cinco libros de Hill), pregúntale antes de tocar nada.

## Añadir un libro

Cada libro es un bloque dentro de `window.LIBROS` en `js/libros.js`. **El orden de la lista es el ranking**: el primer bloque es el n.º 1. Si Omar no dice en qué puesto va, añádelo al final. Copia el formato de los que ya hay:

```js
  {
    titulo: "Hábitos atómicos",
    autor: "James Clear",
    categoria: "Desarrollo personal",
    tipos: ["Hábitos y productividad", "Psicología y mente"],
    corto: false,
    ingles: false,
    deQueVa: "James Clear explica cómo los pequeños cambios diarios, repetidos, acaban dando resultados enormes…",
    porQue: "El mejor libro práctico sobre hábitos…",
    asin: "8418118032",
    enlace: "https://www.amazon.es/dp/8418118032?tag=omargomezgil-21",
    portada: "img/portadas/8418118032.webp",
  },
```

- **`enlace`** (obligatorio): siempre `https://www.amazon.es/dp/ASIN?tag=omargomezgil-21`, con el tag de afiliado de Omar. Si Omar te pasa un enlace de Amazon, saca de ahí el ASIN, que es el código de 10 caracteres que va después de `/dp/`. Si te pasa solo el título, pídele el enlace de Amazon de la edición que quiere recomendar. No te inventes un ASIN.
- **`asin`**: el mismo código del enlace.
- **`categoria`**: una de `window.CATEGORIAS`. Decide el color de la tarjeta.
- **`tipos`**: uno o varios de `window.TIPOS`. Son los filtros de la web.
- **`corto`**: `true` si se lee en una tarde (unas 150 páginas o menos, o un libro de lectura muy ligera).
- **`ingles`**: `true` solo si la edición enlazada está en inglés.
- **`porQue`**: «Por qué te lo recomiendo». Es **la voz de Omar**: usa sus palabras. Si no te lo da, proponle una frase corta en primera persona y espera su visto bueno.
- **`deQueVa`**: «De qué va». Lo escribes tú: 2 o 3 frases neutras sobre el contenido del libro, sin repetir lo que dice `porQue`. No te inventes datos. Si no conoces bien el libro, búscalo o pregúntale.
- **`portada`**: ver el apartado siguiente. Si no hay portada, quita la línea y la web mostrará una tarjeta de texto con el color de su categoría.

## Portadas de los libros

Regla de Omar: las portadas salen de **Open Library**, o de una foto que haga él mismo. **Nunca de Google ni copiadas de la web de Amazon.**

- Desde Open Library: `python3 herramientas/imagen.py portada ASIN`. Si Open Library no tiene portada, o no puedes llegar a su web desde tu entorno, el libro se queda con la tarjeta de texto. Díselo a Omar.
- Desde una foto de Omar: `python3 herramientas/imagen.py portada ASIN ruta/a/la/foto.jpg`.
- Mira siempre la imagen antes de usarla. Open Library a veces tiene escaneos de la página interior o portadas de otro libro.
- El script necesita Pillow. Si falta: `pip install pillow`.

## Quitar un libro o cambiar el orden

- **Quitar**: borra su bloque entero de `window.LIBROS`, con sus llaves y la coma. Si el título aparece en `window.CAMINOS` («¿Por dónde empiezo?»), sustitúyelo allí por otro libro parecido y díselo a Omar. Puedes borrar también su portada de `img/portadas/`.
- **Cambiar de puesto**: mueve el bloque a su nueva posición. Los números, el Top 10 y los contadores se recalculan solos.

## Fotos de Omar

| Archivo | Dónde sale | Formato |
|---|---|---|
| `img/omar-libros.webp` | Foto grande de la portada de la web | Vertical, 2:3 |
| `img/omar-escribiendo.webp` | Fondo del pie, oscurecida | Vertical, 2:3 |
| `img/portada-si-tu-cambias.webp` | Cubierta del libro de Omar, «Si tú cambias, todo cambia» | Cubierta de libro |
| `img/compartir.jpg` | Imagen que sale al compartir el enlace en WhatsApp o redes | Horizontal, 1200 × 630 |

Para cambiar una foto, sustituye el archivo conservando su nombre: `python3 herramientas/imagen.py foto ruta/a/la/foto.jpg img/omar-libros.webp`. Si la foto nueva tiene otra proporción, actualiza el `width` y el `height` de su etiqueta `<img>` en `index.html`; el script te dice los valores. Para `compartir.jpg`, recórtala a 1200 × 630 y guárdala como JPG.

**Después de cambiar una foto, sube el número `?v=` de esa imagen en `index.html`** (por ejemplo, de `?v=2` a `?v=3`). Las fotos se guardan 7 días en la caché del navegador y, si no, quien ya visitó la web sigue viendo la antigua.

**Si Omar te manda una foto en el chat y no puedes guardarla como archivo**, pídele que la suba aquí: https://github.com/IAIndigoKoncept/libros-omar/upload/main/fotos-nuevas
Tiene que arrastrar la foto y pulsar el botón verde **«Commit changes»**. Después la tendrás en `fotos-nuevas/`: úsala y borra esa carpeta cuando acabes. Esa carpeta no se publica en la web.

## Textos y frases

- **Titular, introducción, bloque del libro de Omar y pie**: en `index.html`.
- **Frases de «¿Por dónde empiezo?»**: en `window.CAMINOS` dentro de `js/libros.js`. `paraTi` son situaciones («Quiero vender más») y `paraRegalar` son personas a las que regalar. Cada una tiene `titulo`, una `frase` de Omar y tres libros, escritos con su **título exacto** tal como aparece en `window.LIBROS`.
- **«Por qué te lo recomiendo» de cada libro**: el campo `porQue` de ese libro.

## Lo que no se toca nunca

- El **aviso de afiliado del pie** (`id="aviso-afiliado"`): «En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables.» Es obligatorio y tiene que verse siempre.
- El `rel="sponsored nofollow noopener"` y el `target="_blank"` del botón «Ver en Amazon».
- El tag `omargomezgil-21` en los enlaces y en `AJUSTES.amazonTag`.
- Nada de portadas de Google ni de Amazon.
- Si cambias el dominio de la web, actualiza `og:url`, `og:image` y `canonical` en `index.html`.

`node herramientas/comprobar.js` revisa todo esto. Pásalo siempre antes de publicar.
