"""Prepara imágenes para la web (las pasa a WebP y las reduce).

Portada de un libro desde Open Library (por su ASIN, que casi siempre es el ISBN-10):
    python3 herramientas/imagen.py portada ASIN

Portada de un libro desde una foto o archivo que te ha pasado Omar:
    python3 herramientas/imagen.py portada ASIN ruta/a/la/foto.jpg

Foto de Omar (sustituye una de las que ya hay, con el mismo nombre):
    python3 herramientas/imagen.py foto ruta/a/la/foto.jpg img/omar-libros.webp

Necesita Pillow:  pip install pillow
"""
import io
import os
import sys
import urllib.error
import urllib.request

from PIL import Image, ImageOps

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Ancho final de cada foto de Omar (el alto se ajusta solo)
ANCHO_FOTOS = {
    "img/omar-libros.webp": 900,
    "img/omar-escribiendo.webp": 1000,
    "img/portada-si-tu-cambias.webp": 600,
}


def abrir(origen):
    im = Image.open(origen)
    im = ImageOps.exif_transpose(im)  # respeta la orientación de las fotos del móvil
    return im.convert("RGB")


def guardar(im, destino, ancho):
    if im.width > ancho:
        im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    im.save(destino, "WEBP", quality=80, method=6)
    return im.size


def portada(asin, origen=None):
    destino = os.path.join(RAIZ, "img", "portadas", f"{asin}.webp")
    if origen:
        im = abrir(origen)
    else:
        url = f"https://covers.openlibrary.org/b/isbn/{asin}-L.jpg?default=false"
        try:
            datos = urllib.request.urlopen(url, timeout=30).read()
        except urllib.error.HTTPError as e:
            if e.code == 404:
                print(f"Open Library no tiene portada para {asin}. El libro se queda con la tarjeta de texto.")
                return 2
            raise
        except urllib.error.URLError as e:
            print(f"No se puede llegar a Open Library desde aquí ({e.reason}). El libro se queda con la tarjeta de texto.")
            return 3
        im = abrir(io.BytesIO(datos))
    if im.width < 150 or im.height < 200:
        print(f"La imagen es demasiado pequeña ({im.width}x{im.height}); no la uso.")
        return 4
    w, h = guardar(im, destino, 400)
    print(f"Guardada img/portadas/{asin}.webp ({w}x{h}). Mira la imagen antes de usarla: a veces Open Library tiene escaneos raros.")
    print(f'Añade al libro:  portada: "img/portadas/{asin}.webp",')
    return 0


def foto(origen, destino):
    rel = destino.replace("\\", "/")
    ancho = ANCHO_FOTOS.get(rel, 1200)
    w, h = guardar(abrir(origen), os.path.join(RAIZ, rel), ancho)
    print(f"Guardada {rel} ({w}x{h}). Si en index.html la etiqueta <img> de esta foto tiene width/height, ponle width=\"{w}\" height=\"{h}\".")
    return 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) >= 2 and a[0] == "portada":
        sys.exit(portada(a[1], a[2] if len(a) > 2 else None))
    if len(a) == 3 and a[0] == "foto":
        sys.exit(foto(a[1], a[2]))
    print(__doc__)
    sys.exit(1)
