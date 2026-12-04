/* ============================================================
   Más de 100 libros · Omar Gómez Gil
   Pinta la página a partir de js/libros.js. No hace falta tocar
   este archivo para cambiar libros, textos, tipos o enlaces.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Datos ---------- */
  var A = window.AJUSTES || {};
  var TIPOS = window.TIPOS || [];
  var CATEGORIAS = window.CATEGORIAS || [];
  var CAMINOS = window.CAMINOS || { paraTi: [], paraRegalar: [] };
  var LIBROS = (window.LIBROS || []).map(function (l, i) {
    return Object.assign({ tipos: [], corto: false, ingles: false, categoria: "", deQueVa: "", porQue: "" }, l, { i: i, puesto: i + 1, slug: slug(l.titulo) });
  });
  var TOTAL = LIBROS.length;
  var porTitulo = {};
  LIBROS.forEach(function (l) {
    porTitulo[l.titulo] = l;
    l.tipos.forEach(function (t) {
      if (TIPOS.indexOf(t) === -1) console.warn("[libros] Tipo desconocido en «" + l.titulo + "»: " + t);
    });
  });

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var punteroFino = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Utilidades ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function dos(n) { return n < 10 ? "0" + n : String(n); }
  function normal(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function cambiarURL(estadoH, titulo, url) { try { history.replaceState(estadoH, titulo, url); } catch (e) { /* vista previa sin historial */ } }
  function slug(s) { return normal(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function plural(n, uno, varios) { return n + " " + (n === 1 ? uno : varios); }
  function primeraFrase(s) {
    var partes = String(s).match(/[^.!?]+[.!?]+(\s|$)/g) || [s];
    var out = "";
    for (var k = 0; k < partes.length; k++) { out += partes[k]; if (out.length >= 70) break; }
    return out.trim();
  }
  function enlaceAmazon(l) {
    var tagA = (A.amazonTag || "").trim();
    if (l.enlace) {
      // El enlace de Omar ya lleva su ID; si alguno no lo lleva, se le añade.
      if (tagA && /amazon\./.test(l.enlace) && !/[?&]tag=/.test(l.enlace)) {
        return l.enlace + (l.enlace.indexOf("?") === -1 ? "?" : "&") + "tag=" + encodeURIComponent(tagA);
      }
      return l.enlace;
    }
    var dominio = (A.amazonDominio || "www.amazon.es").replace(/^https?:\/\//, "").replace(/\/$/, "");
    var tag = (A.amazonTag || "").trim();
    var url;
    if (l.asin && l.asin.trim()) url = "https://" + dominio + "/dp/" + encodeURIComponent(l.asin.trim());
    else {
      var q = l.autor && l.autor !== "Varios autores" ? l.titulo + " " + l.autor : l.titulo;
      url = "https://" + dominio + "/s?k=" + encodeURIComponent(q) + "&i=stripbooks";
    }
    if (tag) url += (url.indexOf("?") === -1 ? "?" : "&") + "tag=" + encodeURIComponent(tag);
    return url;
  }
  function claseCategoria(l) {
    var k = CATEGORIAS.indexOf(l.categoria);
    if (l.categoria && k === -1) console.warn("[libros] Categoría desconocida en «" + l.titulo + "»: " + l.categoria);
    return "tipo--" + (k === -1 ? "otra" : slug(l.categoria));
  }
  function contarTipo(t) { return LIBROS.filter(function (l) { return l.tipos.indexOf(t) !== -1; }).length; }

  // Guardados y leídos: se quedan en el navegador de cada visitante.
  function leerSet(k) { try { return new Set(JSON.parse(localStorage.getItem(k) || "[]")); } catch (e) { return new Set(); } }
  function escribirSet(k, s) { try { localStorage.setItem(k, JSON.stringify(Array.from(s))); } catch (e) { /* modo privado */ } }
  var CLAVE_G = "libros-omar:guardados", CLAVE_L = "libros-omar:leidos";
  var guardados = leerSet(CLAVE_G), leidos = leerSet(CLAVE_L);

  var tostadaT;
  function tostada(txt) {
    var t = $("#tostada");
    t.textContent = txt;
    t.classList.add("visible");
    clearTimeout(tostadaT);
    tostadaT = setTimeout(function () { t.classList.remove("visible"); }, 2400);
  }

  /* ---------- Enlaces configurables ---------- */
  var destinos = { web: A.enlaceWeb, libro: A.enlaceLibro, sesion: A.enlaceSesion };
  $$("[data-enlace]").forEach(function (a) {
    var url = destinos[a.getAttribute("data-enlace")];
    if (url) { a.href = url; a.hidden = false; }
    else if (a.getAttribute("data-enlace") === "sesion") a.hidden = true;
  });
  $("#num-libros").textContent = TOTAL;
  $("#num-tipos").textContent = TIPOS.length;
  $("#num-total").textContent = TOTAL;

  /* ---------- Cabecera con fondo al hacer scroll ---------- */
  var cab = $("#cabecera");
  function alScroll() { cab.classList.toggle("con-fondo", window.scrollY > 40); }
  alScroll();
  window.addEventListener("scroll", alScroll, { passive: true });

  /* ---------- Contadores ---------- */
  function pintarContadores() {
    var g = LIBROS.filter(function (l) { return guardados.has(l.titulo); }).length;
    var r = LIBROS.filter(function (l) { return leidos.has(l.titulo); }).length;
    $("#num-guardados").textContent = g;
    $("#ir-mi-lista").classList.toggle("tiene", g > 0);
    $("#num-leidos").textContent = r;
    $("#barra-leidos").style.width = (TOTAL ? (r / TOTAL) * 100 : 0) + "%";
    var c = $('.chip[data-filtro="guardados"] .chip__n');
    if (c) c.textContent = g;
    return { g: g, r: r };
  }

  /* ---------- Portadas ---------- */
  function tapaTipografica(l) {
    // Solo <span>: va dentro de un <button>.
    // --v cambia un poco la posición del motivo para que no haya dos tarjetas iguales seguidas.
    return '<span class="tipo ' + claseCategoria(l) + '" style="--v:' + (l.puesto % 3) + '" aria-hidden="true">' +
      '<span class="tipo__arriba">' + esc(l.categoria || l.tipos[0] || "") + "</span>" +
      '<span class="tipo__motivo"></span>' +
      '<span class="tipo__abajo"><span class="tipo__raya"></span><span class="tipo__titulo">' + esc(l.titulo) + "</span>" +
      '<span class="tipo__autor">' + esc(l.autor) + "</span></span></span>";
  }
  function tapaImagen(l, lazy, alt) {
    if (!l.portada) return "";
    return '<img src="' + esc(l.portada) + '" alt="' + esc(alt || "") + '" width="400" height="600" decoding="async"' + (lazy ? ' loading="lazy"' : "") + ">";
  }
  // Muestra la imagen cuando carga; si falla, se queda la portada tipográfica.
  function activarImagenes(raiz) {
    $$("img", raiz).forEach(function (img) {
      if (img.dataset.listo || !img.closest(".libro__tapa, .ficha__portada, .reco__tapa, .rel__tapa, .top__tapa")) return;
      img.dataset.listo = "1";
      var mal = function () { img.remove(); };
      var ok = function () { if (img.naturalWidth > 1) img.classList.add("cargada"); else mal(); };
      if (img.complete) ok(); else { img.addEventListener("load", ok); img.addEventListener("error", mal); }
    });
  }
  var CORAZON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';

  /* ---------- Tarjetas ---------- */
  function tarjeta(l, conPuesto, lazy) {
    var g = guardados.has(l.titulo), r = leidos.has(l.titulo);
    return '<li><div class="tarjeta' + (r ? " es-leido" : "") + '">' +
      '<button type="button" class="libro" data-libro="' + l.i + '" aria-label="' +
      esc(l.titulo + ", de " + l.autor + ". Puesto " + l.puesto + (r ? ". Leído" : "") + ". Ver de qué va y por qué leerlo") + '">' +
      '<span class="libro__marco' + (conPuesto ? " con-puesto" : "") + '"><span class="libro__tapa">' + tapaTipografica(l) + tapaImagen(l, lazy) +
      (r ? '<span class="marca-leido">✓ Leído</span>' : "") + "</span>" +
      (conPuesto ? '<span class="libro__puesto" aria-hidden="true">' + dos(l.puesto) + "</span>" : "") + "</span>" +
      '<span class="libro__titulo">' + esc(l.titulo) + "</span>" +
      '<span class="hud libro__autor">' + esc(l.autor) + "</span>" +
      (l.corto ? '<span class="hud libro__corto">Se lee en una tarde</span>' : "") +
      "</button>" +
      '<button type="button" class="corazon" data-guardar="' + l.i + '" aria-pressed="' + g + '" aria-label="' +
      esc((g ? "Quitar de mi lista: " : "Guardar en mi lista: ") + l.titulo) + '">' + CORAZON + "</button>" +
      "</div></li>";
  }
  function bloqueTop(libros) {
    var items = libros.map(function (l) {
      var g = guardados.has(l.titulo), r = leidos.has(l.titulo);
      return '<li class="top__item"><div class="top__fila' + (r ? " es-leido" : "") + '">' +
        '<button type="button" class="top__libro" data-libro="' + l.i + '" aria-label="' +
        esc("Número " + l.puesto + ": " + l.titulo + ", de " + l.autor + (r ? ". Leído" : "") + ". Ver de qué va y por qué leerlo") + '">' +
        '<span class="display top__num" aria-hidden="true">' + dos(l.puesto) + "</span>" +
        '<span class="top__tapa">' + tapaTipografica(l) + tapaImagen(l, false) + "</span>" +
        '<span class="top__info"><span class="top__titulo">' + esc(l.titulo) + "</span>" +
        '<span class="hud top__autor">' + esc(l.autor) + (r ? ' <span class="top__leido">· ✓ Leído</span>' : "") + "</span>" +
        '<span class="top__porque">' + esc(primeraFrase(l.porQue)) + "</span></span>" +
        "</button>" +
        '<button type="button" class="corazon corazon--fila" data-guardar="' + l.i + '" aria-pressed="' + g + '" aria-label="' +
        esc((g ? "Quitar de mi lista: " : "Guardar en mi lista: ") + l.titulo) + '">' + CORAZON + "</button>" +
        "</div></li>";
    }).join("");
    return '<section class="bloque bloque--top" aria-label="Top 10">' +
      '<div class="px bloque__cab"><h2 class="display bloque__titulo">Top 10</h2><div class="bloque__der"><p class="hud">Los imprescindibles</p></div></div>' +
      '<ol class="px top">' + items + "</ol></section>";
  }
  function bloque(o) {
    var lista = o.libros.map(function (l) { return tarjeta(l, o.conPuesto, o.lazy !== false); }).join("");
    return '<section class="bloque' + (o.top ? " bloque--top" : "") + '" aria-label="' + esc(o.titulo) + '">' +
      '<div class="px bloque__cab"><h2 class="display bloque__titulo">' + esc(o.titulo) + "</h2>" +
      '<div class="bloque__der">' + (o.nota ? '<p class="hud">' + esc(o.nota) + "</p>" : "") +
      (o.quitar ? '<button type="button" class="quitar" data-accion="quitar">Quitar filtros</button>' : "") + "</div></div>" +
      (o.top ? '<ul class="fila">' + lista + "</ul>" : '<ul class="px rejilla">' + lista + "</ul>") + "</section>";
  }

  /* ---------- Filtros ---------- */
  var estado = { tipo: null, guardados: false, corto: false, q: "", orden: "ranking" };
  var visibles = []; // orden en pantalla, para «anterior / siguiente» en la ficha
  var cont = $("#libros"), chips = $("#chips"), vivo = $("#estado"), barra = $("#barra");

  var ICONO_RELOJ = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 8v4l3 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  chips.innerHTML =
    '<button type="button" class="chip chip--alt" data-filtro="guardados" aria-pressed="false">' + CORAZON + 'Mi lista <span class="chip__n">0</span></button>' +
    '<button type="button" class="chip chip--alt" data-filtro="corto" aria-pressed="false">' + ICONO_RELOJ + 'Se lee en una tarde <span class="chip__n">' +
    LIBROS.filter(function (l) { return l.corto; }).length + "</span></button>" +
    '<span class="chips__sep" aria-hidden="true"></span>' +
    '<button type="button" class="chip" data-tipo="" aria-pressed="true">Todos <span class="chip__n">' + TOTAL + "</span></button>" +
    TIPOS.map(function (t) {
      return '<button type="button" class="chip" data-tipo="' + esc(t) + '" aria-pressed="false">' + esc(t) + ' <span class="chip__n">' + contarTipo(t) + "</span></button>";
    }).join("");

  function filtrar() {
    var q = normal(estado.q.trim());
    var res = LIBROS.filter(function (l) {
      if (estado.tipo && l.tipos.indexOf(estado.tipo) === -1) return false;
      if (estado.guardados && !guardados.has(l.titulo)) return false;
      if (estado.corto && !l.corto) return false;
      if (q && normal([l.titulo, l.autor, l.tipos.join(" "), l.deQueVa].join(" ")).indexOf(q) === -1) return false;
      return true;
    });
    if (estado.orden === "titulo") res.sort(function (a, b) { return normal(a.titulo).replace(/^[^a-z0-9]+/, "").localeCompare(normal(b.titulo).replace(/^[^a-z0-9]+/, ""), "es"); });
    if (estado.orden === "autor") res.sort(function (a, b) { return normal(a.autor).localeCompare(normal(b.autor), "es"); });
    return res;
  }
  function hayFiltro() { return !!(estado.tipo || estado.guardados || estado.corto || estado.q.trim()); }

  function pintar() {
    var html = "", res = filtrar(), conPuesto = estado.orden === "ranking";
    visibles = res;

    if (!hayFiltro() && estado.orden === "ranking") {
      var top = res.slice(0, 10), resto = res.slice(10);
      html = bloqueTop(top) +
        (resto.length ? bloque({ titulo: "Del 11 al " + TOTAL, libros: resto, conPuesto: true }) : "");
      vivo.textContent = "Mostrando los " + TOTAL + " libros por ranking";
    } else if (res.length) {
      var titulo = estado.guardados ? "Mi lista" : estado.tipo ? estado.tipo : estado.q.trim() ? "Resultados" :
        estado.corto ? "Para leer en una tarde" : "Los " + TOTAL;
      var extra = [];
      if (estado.guardados && estado.tipo) extra.push(estado.tipo);
      if (estado.corto && (estado.guardados || estado.tipo || estado.q.trim())) extra.push("en una tarde");
      if (estado.q.trim() && titulo !== "Resultados") extra.push("«" + estado.q.trim() + "»");
      var nota = plural(res.length, "libro", "libros") + (extra.length ? " · " + extra.join(" · ") : "");
      html = bloque({ titulo: titulo, nota: nota, libros: res, conPuesto: conPuesto, quitar: hayFiltro() });
      vivo.textContent = nota;
    } else if (estado.guardados && !guardados.size) {
      html = '<div class="px"><div class="vacio"><p class="display vacio__titulo">Tu lista está vacía.</p>' +
        "<p>Toca el corazón de cualquier libro y lo tendrás aquí, aunque cierres la página. Ideal para apuntarte los que quieres leer o regalar.</p>" +
        '<button type="button" class="pastilla hud" data-accion="quitar">Ver los ' + TOTAL + "</button></div></div>";
      vivo.textContent = "Tu lista está vacía";
    } else {
      html = '<div class="px"><div class="vacio"><p class="display vacio__titulo">No está en la lista.</p>' +
        "<p>No hay ningún libro con estos filtros" + (estado.q.trim() ? " que coincida con «" + esc(estado.q.trim()) + "»" : "") +
        ". Prueba con otra palabra o quita algún filtro.</p>" +
        '<button type="button" class="pastilla hud" data-accion="quitar">Quitar filtros</button></div></div>';
      vivo.textContent = "Sin resultados";
    }

    cont.innerHTML = html;
    activarImagenes(cont);
    activarInclinacion(cont);

    $$(".chip[data-tipo]", chips).forEach(function (c) { c.setAttribute("aria-pressed", String((c.dataset.tipo || null) === estado.tipo)); });
    $('.chip[data-filtro="guardados"]', chips).setAttribute("aria-pressed", String(estado.guardados));
    $('.chip[data-filtro="corto"]', chips).setAttribute("aria-pressed", String(estado.corto));
    $("#ordenar").value = estado.orden;
    pintarContadores();
    // Que el filtro elegido se vea en la fila de tipos (móvil).
    var elegido = estado.tipo ? $('.chip[aria-pressed="true"][data-tipo]', chips) : null;
    if (elegido && (elegido.offsetLeft < chips.scrollLeft || elegido.offsetLeft + elegido.offsetWidth > chips.scrollLeft + chips.clientWidth)) {
      chips.scrollLeft = Math.max(0, elegido.offsetLeft - 48);
    }
    flechas();
  }

  function guardarURL() {
    var u = new URL(location.href);
    u.searchParams.delete("tipo"); u.searchParams.delete("corta");
    if (estado.tipo) u.searchParams.set("tipo", estado.tipo);
    if (estado.corto) u.searchParams.set("corta", "1");
    cambiarURL(null, "", u.pathname + u.search + u.hash);
  }
  function irALista(forzar) {
    // La barra es «sticky»: se mide desde la sección anterior, que no se mueve.
    var ancla = $("#resumen");
    var y = ancla.offsetTop + ancla.offsetHeight - cab.offsetHeight;
    if (forzar || window.scrollY > y) window.scrollTo({ top: y, behavior: reducido ? "auto" : "smooth" });
  }
  function cambiar(cambios, forzar) {
    Object.assign(estado, cambios);
    pintar(); guardarURL(); irALista(forzar);
  }
  function quitarFiltros() {
    $("#buscar").value = "";
    cambiar({ tipo: null, guardados: false, corto: false, q: "" });
  }

  chips.addEventListener("click", function (e) {
    var c = e.target.closest(".chip");
    if (!c) return;
    if (c.dataset.filtro === "guardados") cambiar({ guardados: !estado.guardados });
    else if (c.dataset.filtro === "corto") cambiar({ corto: !estado.corto });
    else cambiar({ tipo: c.dataset.tipo || null });
  });
  $("#ordenar").addEventListener("change", function (e) { cambiar({ orden: e.target.value }); });
  var espera;
  $("#buscar").addEventListener("input", function (e) {
    clearTimeout(espera);
    espera = setTimeout(function () { estado.q = e.target.value; pintar(); }, 140);
  });
  $("#ir-mi-lista").addEventListener("click", function () {
    $("#buscar").value = "";
    cambiar({ guardados: true, tipo: null, corto: false, q: "" }, true);
  });
  $("#sorpresa").addEventListener("click", function () {
    var lista = visibles.length ? visibles : LIBROS;
    var l = lista[Math.floor(Math.random() * lista.length)];
    abrir(l);
  });
  cont.addEventListener("click", function (e) {
    var g = e.target.closest("[data-guardar]");
    if (g) { alternarGuardado(LIBROS[+g.dataset.guardar]); return; }
    var b = e.target.closest("[data-libro]");
    if (b) { abrir(LIBROS[+b.dataset.libro], b); return; }
    if (e.target.closest('[data-accion="quitar"]')) quitarFiltros();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName) && !ficha.open) {
      e.preventDefault(); irALista(true); $("#buscar").focus();
    }
  });

  // Flechas para la fila de tipos con ratón
  function flechas() {
    var izq = chips.scrollLeft > 4, der = chips.scrollLeft + chips.clientWidth < chips.scrollWidth - 4;
    $("#chips-izq").classList.toggle("visible", izq);
    $("#chips-der").classList.toggle("visible", der);
  }
  chips.addEventListener("scroll", flechas, { passive: true });
  window.addEventListener("resize", flechas);
  $("#chips-izq").addEventListener("click", function () { chips.scrollBy({ left: -chips.clientWidth * 0.7 }); });
  $("#chips-der").addEventListener("click", function () { chips.scrollBy({ left: chips.clientWidth * 0.7 }); });

  /* ---------- Guardar, leído y compartir ---------- */
  function alternarGuardado(l) {
    var ya = guardados.has(l.titulo);
    if (ya) guardados.delete(l.titulo); else guardados.add(l.titulo);
    escribirSet(CLAVE_G, guardados);
    if (estado.guardados) pintar();
    else $$('[data-guardar="' + l.i + '"]', cont).forEach(function (b) {
      b.setAttribute("aria-pressed", String(!ya));
      b.setAttribute("aria-label", (!ya ? "Quitar de mi lista: " : "Guardar en mi lista: ") + l.titulo);
    });
    pintarContadores();
    if (actual === l) pintarAcciones(l);
    tostada(ya ? "Quitado de tu lista" : "Guardado en tu lista");
  }
  function alternarLeido(l) {
    var ya = leidos.has(l.titulo);
    if (ya) leidos.delete(l.titulo); else leidos.add(l.titulo);
    escribirSet(CLAVE_L, leidos);
    var n = pintarContadores().r;
    pintar();
    if (actual === l) pintarAcciones(l);
    tostada(ya ? "Marcado como no leído" : n === TOTAL ? "¡Los " + TOTAL + "! Eres una máquina" : "Uno más. Llevas " + n + " de " + TOTAL);
  }
  function enlaceLibro(l) { return location.origin + location.pathname + "#libro-" + l.slug; }
  function compartir(l) {
    var url = enlaceLibro(l);
    var texto = "«" + l.titulo + "», de " + l.autor + ". Uno de los " + TOTAL + " libros que recomienda Omar Gómez Gil.";
    function copiar() {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(function () { tostada("Enlace copiado"); }, function () { tostada(url); });
      } else tostada(url);
    }
    if (navigator.share) {
      navigator.share({ title: l.titulo, text: texto, url: url }).catch(function (err) {
        if (!err || err.name !== "AbortError") copiar(); // si el navegador no deja compartir, se copia el enlace
      });
    } else copiar();
  }

  /* ---------- Inclinación 3D al pasar el ratón ---------- */
  function activarInclinacion(raiz) {
    if (reducido || !punteroFino) return;
    $$(".libro__marco", raiz).forEach(function (m) {
      var tapa = m.querySelector(".libro__tapa");
      m.addEventListener("mousemove", function (e) {
        var r = m.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        tapa.style.transform = "rotateY(" + (x * 16).toFixed(2) + "deg) rotateX(" + (-y * 16).toFixed(2) + "deg)";
      });
      m.addEventListener("mouseleave", function () { tapa.style.transform = ""; });
    });
  }

  /* ---------- ¿Por dónde empiezo? ---------- */
  var modo = "paraTi", elegida = -1;
  var AYUDAS = {
    paraTi: "Elige lo que más se parezca a tu momento y te digo mis tres.",
    paraRegalar: "¿Buscas un regalo con sentido? Dime para quién es y te digo mis tres.",
  };
  function pintarSituaciones() {
    $("#empieza-ayuda").textContent = AYUDAS[modo];
    $("#situaciones").innerHTML = (CAMINOS[modo] || []).map(function (c, k) {
      return '<button type="button" class="situacion" data-k="' + k + '" aria-pressed="' + (k === elegida) + '">' + esc(c.titulo) + "</button>";
    }).join("");
    $$(".pestana").forEach(function (p) { p.setAttribute("aria-selected", String(p.dataset.modo === modo)); p.tabIndex = p.dataset.modo === modo ? 0 : -1; });
    $("#panel-caminos").setAttribute("aria-labelledby", modo === "paraTi" ? "tab-ti" : "tab-regalo");
  }
  function pintarEleccion() {
    var caja = $("#eleccion");
    var c = (CAMINOS[modo] || [])[elegida];
    if (!c) { caja.innerHTML = ""; return; }
    var libros = c.libros.map(function (t) {
      if (!porTitulo[t]) console.warn("[libros] En CAMINOS falta el libro «" + t + "»");
      return porTitulo[t];
    }).filter(Boolean);
    caja.innerHTML =
      '<p class="eleccion__frase">' + esc(c.frase) + '</p><p class="hud eleccion__firma">Omar · ' + esc(modo === "paraTi" ? "Mis tres para ti" : "Mis tres para regalar") + "</p>" +
      '<div class="tres">' + libros.map(function (l) {
        return '<article class="reco">' +
          '<button type="button" class="reco__tapa" data-libro="' + l.i + '" aria-label="Ver la ficha de ' + esc(l.titulo) + '">' + tapaTipografica(l) + tapaImagen(l, true) + "</button>" +
          '<div><p class="hud reco__puesto">N.º ' + dos(l.puesto) + "</p>" +
          '<h3 class="reco__titulo">' + esc(l.titulo) + '</h3><p class="hud reco__autor">' + esc(l.autor) + "</p>" +
          '<p class="reco__texto">' + esc(primeraFrase(l.porQue)) + "</p>" +
          '<div class="reco__botones"><button type="button" class="boton boton--borde boton--peq" data-libro="' + l.i + '">Por qué leerlo</button>' +
          '<a class="boton boton--claro boton--peq" href="' + esc(enlaceAmazon(l)) + '" target="_blank" rel="sponsored nofollow noopener">Ver en Amazon</a></div></div></article>';
      }).join("") + "</div>" +
      (A.enlaceSesion && modo === "paraTi" ? '<div class="eleccion__sesion"><p>¿Prefieres que lo hablemos tú y yo?</p><a class="boton boton--borde boton--peq" href="' + esc(A.enlaceSesion) + '" target="_blank" rel="noopener">Reservar la Sesión Punto de Cambio</a></div>' : "");
    activarImagenes(caja);
  }
  $(".pestanas").addEventListener("click", function (e) {
    var p = e.target.closest(".pestana");
    if (!p || p.dataset.modo === modo) return;
    modo = p.dataset.modo; elegida = -1;
    pintarSituaciones(); pintarEleccion();
  });
  $(".pestanas").addEventListener("keydown", function (e) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    modo = modo === "paraTi" ? "paraRegalar" : "paraTi"; elegida = -1;
    pintarSituaciones(); pintarEleccion();
    $('.pestana[data-modo="' + modo + '"]').focus();
  });
  $("#situaciones").addEventListener("click", function (e) {
    var b = e.target.closest(".situacion");
    if (!b) return;
    elegida = +b.dataset.k === elegida ? -1 : +b.dataset.k;
    pintarSituaciones(); pintarEleccion();
  });
  $("#eleccion").addEventListener("click", function (e) {
    var b = e.target.closest("[data-libro]");
    if (b) abrir(LIBROS[+b.dataset.libro], b);
  });

  /* ---------- Ficha ---------- */
  var ficha = $("#ficha");
  var actual = null, origen = null;
  var nativo = typeof ficha.showModal === "function";

  function relacionados(l) {
    return LIBROS.filter(function (o) { return o !== l; }).map(function (o) {
      var comun = o.tipos.filter(function (t) { return l.tipos.indexOf(t) !== -1; }).length;
      return { o: o, c: comun };
    }).filter(function (x) { return x.c > 0; }).sort(function (a, b) {
      return b.c - a.c || a.o.puesto - b.o.puesto;
    }).slice(0, 3).map(function (x) { return x.o; });
  }
  function pintarAcciones(l) {
    var g = guardados.has(l.titulo), r = leidos.has(l.titulo);
    var bg = $("#ficha-guardar"), br = $("#ficha-leido");
    bg.setAttribute("aria-pressed", String(g)); bg.querySelector("span").textContent = g ? "Guardado" : "Guardar";
    br.setAttribute("aria-pressed", String(r)); br.querySelector("span").textContent = r ? "Leído" : "Ya lo he leído";
  }
  function rellenar(l) {
    actual = l;
    $("#ficha-tipos").innerHTML = l.tipos.map(function (t) {
      return '<button type="button" class="ficha__tipo" data-tipo="' + esc(t) + '" aria-label="Ver todos los libros de ' + esc(t) + '">' + esc(t) + "</button>";
    }).join("");
    $("#ficha-puesto").textContent = "N.º " + dos(l.puesto) + " de " + TOTAL;
    $("#ficha-corto").hidden = !l.corto;
    $("#ficha-ingles").hidden = !l.ingles;
    $("#ficha-titulo").textContent = l.titulo;
    $("#ficha-autor").textContent = l.autor;
    $("#ficha-va").textContent = l.deQueVa;
    $("#ficha-porque").textContent = l.porQue;
    var p = $("#ficha-portada");
    p.innerHTML = tapaTipografica(l) + tapaImagen(l, false, "Portada de " + l.titulo);
    activarImagenes(p);
    var a = $("#ficha-amazon");
    a.href = enlaceAmazon(l);
    a.setAttribute("aria-label", "Ver «" + l.titulo + "» en Amazon (se abre en otra pestaña)");
    pintarAcciones(l);
    var rel = relacionados(l);
    $("#ficha-rel").innerHTML = rel.map(function (o) {
      return '<li><button type="button" data-rel="' + o.i + '"><span class="rel__tapa">' + tapaTipografica(o) + tapaImagen(o, true) + "</span>" +
        '<span class="rel__titulo">' + esc(o.titulo) + "</span></button></li>";
    }).join("");
    activarImagenes($("#ficha-rel"));
    $(".ficha__rel").hidden = !rel.length;
    var k = visibles.indexOf(l);
    $("#ficha-ant").disabled = k <= 0;
    $("#ficha-sig").disabled = k === -1 || k >= visibles.length - 1;
    cambiarURL(null, "", location.pathname + location.search + "#libro-" + l.slug);
    ficha.scrollTop = 0;
  }
  function abrir(l, desde) {
    if (!l) return;
    if (visibles.indexOf(l) === -1) visibles = LIBROS.slice();
    origen = desde || document.activeElement;
    rellenar(l);
    if (!ficha.open) {
      if (nativo) ficha.showModal(); else ficha.setAttribute("open", "");
      document.body.classList.add("ficha-abierta");
    }
  }
  function cerrar() { if (nativo && ficha.open) ficha.close(); else { ficha.removeAttribute("open"); alCerrar(); } }
  function alCerrar() {
    document.body.classList.remove("ficha-abierta");
    cambiarURL(null, "", location.pathname + location.search);
    var b = actual && $('.libro[data-libro="' + actual.i + '"]', cont);
    var destino = b || (origen && document.contains(origen) ? origen : null);
    if (destino) destino.focus({ preventScroll: true });
  }
  ficha.addEventListener("close", alCerrar);
  $("#ficha-cerrar").addEventListener("click", cerrar);
  ficha.addEventListener("click", function (e) {
    if (e.target === ficha) {
      var r = ficha.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { cerrar(); return; }
    }
    var t = e.target.closest(".ficha__tipo");
    if (t) {
      cerrar();
      $("#buscar").value = "";
      cambiar({ tipo: t.dataset.tipo, guardados: false, q: "" }, true);
      return;
    }
    var r2 = e.target.closest("[data-rel]");
    if (r2) rellenar(LIBROS[+r2.dataset.rel]);
  });
  function mover(d) {
    var k = visibles.indexOf(actual) + d;
    if (k >= 0 && k < visibles.length) rellenar(visibles[k]);
  }
  $("#ficha-ant").addEventListener("click", function () { mover(-1); });
  $("#ficha-sig").addEventListener("click", function () { mover(1); });
  $("#ficha-guardar").addEventListener("click", function () { alternarGuardado(actual); });
  $("#ficha-leido").addEventListener("click", function () { alternarLeido(actual); });
  $("#ficha-compartir").addEventListener("click", function () { compartir(actual); });
  ficha.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") mover(-1);
    if (e.key === "ArrowRight") mover(1);
    if (e.key === "Escape" && !nativo) cerrar();
  });

  /* ---------- Arranque ---------- */
  var params = new URLSearchParams(location.search);
  var tipoURL = params.get("tipo");
  if (tipoURL && TIPOS.indexOf(tipoURL) !== -1) estado.tipo = tipoURL;
  if (params.get("corta") === "1") estado.corto = true;
  pintar();
  pintarSituaciones();
  requestAnimationFrame(flechas);


  /* ---------- Lista de espera del libro de Omar ---------- */
  // Si AJUSTES.listaEspera tiene la dirección del formulario de Lovable,
  // la persona se apunta aquí mismo. Si está vacía, la mandamos al formulario de su web.
  var EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  $$(".espera").forEach(function (f) {
    var msg = f.querySelector(".espera__msg");
    var boton = f.querySelector(".espera__boton");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var nombre = f.nombre.value.trim(), email = f.email.value.trim();
      f.nombre.setAttribute("aria-invalid", String(!nombre));
      f.email.setAttribute("aria-invalid", String(!EMAIL_OK.test(email)));
      msg.className = "espera__msg";
      if (!nombre) { msg.textContent = "Dime tu nombre."; msg.classList.add("mal"); f.nombre.focus(); return; }
      if (!EMAIL_OK.test(email)) { msg.textContent = "Revisa el email, parece que falta algo."; msg.classList.add("mal"); f.email.focus(); return; }
      var casilla = f.querySelector('[name="consiento"]');
      casilla.closest(".espera__consiento").classList.toggle("mal", !casilla.checked);
      if (!casilla.checked) { msg.textContent = "Marca la casilla para poder avisarte."; msg.classList.add("mal"); casilla.focus(); return; }
      if (!A.listaEspera) {
        // Plan B: su formulario de siempre
        window.open(A.enlaceLibro || "https://omar-gomez-gil-story.lovable.app/#libro-form", "_blank", "noopener");
        return;
      }
      boton.disabled = true; boton.textContent = "Apuntándote…";
      fetch(A.listaEspera, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre: nombre, email: email, origen: "libros-" + (f.dataset.origen || "web") })
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        f.classList.add("hecho");
        msg.textContent = "¡Hecho, " + nombre.split(" ")[0] + "! Te aviso el primero cuando salga.";
        msg.classList.add("ok");
        try { localStorage.setItem("omar-lista-espera", "1"); } catch (x) {}
      }).catch(function () {
        msg.textContent = "No se ha podido enviar. Prueba otra vez en un momento.";
        msg.classList.add("mal");
      }).then(function () {
        boton.disabled = false; boton.textContent = "Apuntarme a la lista de espera";
      });
    });
  });

  var m = /^#libro-(.+)$/.exec(decodeURIComponent(location.hash));
  if (m) {
    var buscado = /^\d+$/.test(m[1]) ? LIBROS[+m[1] - 1] : LIBROS.filter(function (l) { return l.slug === m[1]; })[0];
    if (buscado) abrir(buscado);
  }

  // Datos estructurados para buscadores: la lista ordenada de libros.
  try {
    var ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Más de 100 libros que te recomiendo · Omar Gómez Gil",
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      numberOfItems: TOTAL,
      itemListElement: LIBROS.map(function (l) {
        return { "@type": "ListItem", position: l.puesto, item: { "@type": "Book", name: l.titulo, author: { "@type": "Person", name: l.autor }, description: l.deQueVa } };
      })
    });
    document.head.appendChild(ld);
  } catch (e) { /* sin datos estructurados no pasa nada */ }
})();
