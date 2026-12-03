// Comprueba que la web está bien antes de publicar.
// Uso (desde la carpeta del proyecto):  node herramientas/comprobar.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const raiz = path.join(__dirname, "..");
const errores = [];
const avisos = [];

// 1. js/libros.js tiene que cargar sin errores
const ctx = { window: {}, console };
try {
  vm.runInNewContext(fs.readFileSync(path.join(raiz, "js/libros.js"), "utf8"), ctx);
} catch (e) {
  console.error("ERROR: js/libros.js no se puede leer (falta una coma, una comilla o una llave):\n" + e.message);
  process.exit(1);
}
const { AJUSTES, CATEGORIAS, TIPOS, CAMINOS, LIBROS } = ctx.window;
const TAG = "omargomezgil-21";
if (!AJUSTES || AJUSTES.amazonTag !== TAG) errores.push(`AJUSTES.amazonTag tiene que ser "${TAG}"`);

// 2. Cada libro
const titulos = new Set();
LIBROS.forEach((l, i) => {
  const n = `n.º ${i + 1} «${l.titulo || "sin título"}»`;
  if (!l.titulo || !l.autor) errores.push(`${n}: falta título o autor`);
  if (titulos.has(l.titulo)) errores.push(`${n}: título repetido`);
  titulos.add(l.titulo);
  if (!CATEGORIAS.includes(l.categoria)) errores.push(`${n}: categoría «${l.categoria}» no existe (usa una de window.CATEGORIAS)`);
  (l.tipos || []).forEach((t) => { if (!TIPOS.includes(t)) errores.push(`${n}: tipo «${t}» no existe (usa uno de window.TIPOS)`); });
  if (!(l.tipos || []).length) errores.push(`${n}: no tiene ningún tipo`);
  if (!l.deQueVa) errores.push(`${n}: falta «deQueVa»`);
  if (!l.porQue) errores.push(`${n}: falta «porQue» (el texto de Omar)`);
  if (!l.enlace) errores.push(`${n}: falta el enlace de Amazon`);
  else {
    if (!l.enlace.startsWith("https://www.amazon.es/")) errores.push(`${n}: el enlace no es de amazon.es`);
    if (!l.enlace.includes("tag=" + TAG)) errores.push(`${n}: el enlace no lleva ?tag=${TAG}`);
    if (l.asin && !l.enlace.includes(l.asin)) avisos.push(`${n}: el enlace no contiene su ASIN ${l.asin}`);
  }
  if (l.portada && !fs.existsSync(path.join(raiz, l.portada))) errores.push(`${n}: no existe la portada ${l.portada}`);
});

// 3. «¿Por dónde empiezo?»: los libros se nombran por su título exacto
[...(CAMINOS.paraTi || []), ...(CAMINOS.paraRegalar || [])].forEach((c) => {
  (c.libros || []).forEach((t) => { if (!titulos.has(t)) errores.push(`«¿Por dónde empiezo?» → «${c.titulo}»: no hay ningún libro titulado «${t}»`); });
});

// 4. Lo obligatorio de Amazon en index.html
const html = fs.readFileSync(path.join(raiz, "index.html"), "utf8");
const aviso = "En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables.";
if (!html.includes(aviso)) errores.push("index.html: falta el aviso de afiliado de Amazon en el pie (es obligatorio)");
if (/id="aviso-afiliado"[^>]*hidden/.test(html)) errores.push("index.html: el aviso de afiliado está oculto (quita «hidden»)");
if (!/id="ficha-amazon"[^>]*rel="sponsored nofollow noopener"/.test(html)) errores.push('index.html: el botón de Amazon tiene que llevar rel="sponsored nofollow noopener"');
(html.match(/src="(img\/[^"]+)"/g) || []).forEach((m) => {
  const f = m.slice(5, -1).split("?")[0]; // sin el ?v= que fuerza a recargar la foto
  if (!fs.existsSync(path.join(raiz, f))) errores.push(`index.html: no existe la imagen ${f}`);
});

avisos.forEach((a) => console.log("AVISO: " + a));
if (errores.length) {
  errores.forEach((e) => console.log("ERROR: " + e));
  console.log(`\n${errores.length} error(es). No publiques hasta arreglarlos.`);
  process.exit(1);
}
console.log(`Todo bien: ${LIBROS.length} libros, ${LIBROS.filter((l) => l.portada).length} con portada.`);
