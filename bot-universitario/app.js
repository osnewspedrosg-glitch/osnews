/* Bot Universitario Técnico OSNews — interfaz.
   Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok. */
(function () {
  "use strict";
  var B = window.BOT_UNI;
  if (!B) return;
  var $ = function (s) { return document.querySelector(s); };
  var profesion = null;
  var NA = "No disponible";
  var HOST_LIVE = "osnewspedrosg-glitch.github.io";
  var live = location.hostname === HOST_LIVE;
  var enviados = {};

  function gc(path, title) {
    if (!live || enviados[path]) return;
    enviados[path] = 1;
    var n = 0;
    (function go() {
      if (window.goatcounter && typeof window.goatcounter.count === "function") {
        try { window.goatcounter.count({ path: path, title: title, event: true }); } catch (e) {}
      } else if (n++ < 10) setTimeout(go, 800);
    })();
  }
  function leerContador(path) {
    return fetch("https://osnews-may.goatcounter.com/counter/" + encodeURIComponent(path) + ".json", { cache: "no-store" })
      .then(function (r) { if (r.status === 404) return { count: "0" }; if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { var n = parseInt(String(j.count).replace(/\D/g, ""), 10); if (isNaN(n)) throw 0; return n; });
  }
  function cargarContadores() {
    if (!live) { $("#cVisitas").textContent = NA; $("#cUsos").textContent = NA; return; }
    leerContador(location.pathname).then(function (n) { $("#cVisitas").textContent = n.toLocaleString("es-ES"); }).catch(function () { $("#cVisitas").textContent = NA; });
    leerContador("bot-universitario-uso-consulta").then(function (n) { $("#cUsos").textContent = n.toLocaleString("es-ES"); }).catch(function () { $("#cUsos").textContent = NA; });
  }
  var usosLocal = 0;
  try { usosLocal = parseInt(localStorage.getItem("bot_universitario_usos"), 10) || 0; } catch (e) {}
  function uso() {
    usosLocal++;
    try { localStorage.setItem("bot_universitario_usos", String(usosLocal)); } catch (e) {}
    $("#cLocal").textContent = String(usosLocal);
    gc("bot-universitario-uso-consulta", "Bot Universitario Técnico OSNews · consulta");
  }

  function el(tag, attrs, txt) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "class") e.className = attrs[k];
      else if (k === "html") e.innerHTML = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    if (txt != null) e.textContent = txt;
    return e;
  }

  function nombreProf(id) {
    var p = B.PROFESIONES.filter(function (x) { return x.id === id; })[0];
    return p ? p.nombre : id;
  }

  function pintarPortales() {
    var ul = $("#listaPortales");
    B.PORTALES.forEach(function (p) {
      var li = el("li");
      var a = el("a", { href: p.url, target: "_blank", rel: "noopener noreferrer" }, p.titulo);
      li.appendChild(a);
      li.appendChild(document.createTextNode(" — " + p.organizacion));
      ul.appendChild(li);
    });
  }

  function pintarProfesiones() {
    var caja = $("#profesiones");
    B.PROFESIONES.forEach(function (p) {
      var b = el("button", { type: "button", "data-id": p.id, "aria-pressed": "false" });
      b.appendChild(el("b", null, p.emoji + " " + p.nombre));
      b.appendChild(el("span", null, p.resumen));
      b.addEventListener("click", function () { elegir(p.id); });
      caja.appendChild(b);
    });
  }

  function elegir(id) {
    profesion = id;
    Array.prototype.forEach.call(document.querySelectorAll("#profesiones button"), function (b) {
      var on = b.getAttribute("data-id") === id;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.classList.toggle("on", on);
    });
    var hint = $("#hintProf");
    hint.textContent = "Profesión: " + nombreProf(id) + ". Escribe tu pregunta o pulsa un tema.";
    pintarChips(id);
    pintarDestacados(id);
    $("#errorBox").hidden = true;
    var avisoBio = $("#avisoBio");
    if (avisoBio) avisoBio.hidden = id !== "biogenetica";
  }

  function pintarDestacados(id) {
    var caja = $("#destacados");
    caja.innerHTML = "";
    var lista = B.temasDe(id).filter(function (t) { return t.origen === "osnews"; });
    if (!lista.length) { caja.hidden = true; return; }
    caja.hidden = false;
    lista.forEach(function (t) {
      var b = el("button", { type: "button" }, "Proyecto de Pedro: " + t.titulo);
      b.addEventListener("click", function () { preguntar(t.titulo); });
      caja.appendChild(b);
    });
  }

  function pintarChips(id) {
    var caja = $("#chips");
    caja.innerHTML = "";
    var uni = B.temasDe(id).filter(function (t) { return t.origen !== "osnews"; });
    uni.slice(0, 10).forEach(function (t) {
      var b = el("button", { type: "button" }, t.titulo);
      b.addEventListener("click", function () { preguntar(t.titulo); });
      caja.appendChild(b);
    });
    caja.hidden = !uni.length;
  }

  function fuentesLista(fuentes) {
    var ul = el("ul", { "class": "fuentes" });
    fuentes.forEach(function (f) {
      var li = el("li");
      var a = el("a", { href: f.url, target: "_blank", rel: "noopener noreferrer" }, f.titulo);
      li.appendChild(a);
      li.appendChild(document.createTextNode(" — " + f.organizacion));
      ul.appendChild(li);
    });
    return ul;
  }

  function ficha(tema) {
    var art = el("article", { "class": "ficha" + (tema.origen === "osnews" ? " osnews" : "") });
    if (tema.origen === "osnews") {
      art.appendChild(el("span", { "class": "etiqueta" }, "Proyecto de Pedro / OSNews · no es material universitario"));
    } else {
      art.appendChild(el("span", { "class": "etiqueta", style: "background:#143d2e;color:#a5d6a7" }, "Material universitario abierto"));
    }
    art.appendChild(el("h3", null, tema.titulo));
    var cuerpo = el("div", { "class": "cuerpo" });
    cuerpo.textContent = tema.explicacion;
    art.appendChild(cuerpo);
    if (tema.imagenes && tema.imagenes.length) {
      var gal = el("div", { "class": "galeria" });
      tema.imagenes.forEach(function (im) {
        var fig = el("figure");
        var img = el("img", { src: im.src, alt: im.pie || tema.titulo });
        fig.appendChild(img);
        fig.appendChild(el("figcaption", null, im.pie || ""));
        gal.appendChild(fig);
      });
      art.appendChild(gal);
    }
    art.appendChild(el("p", { "class": "nota" }, "Fuentes:"));
    art.appendChild(fuentesLista(tema.fuentes));
    return art;
  }

  function textoPlano(bloques) {
    return bloques.join("\n\n");
  }

  function mostrarError(msg) {
    var box = $("#errorBox");
    box.hidden = !msg;
    box.textContent = msg || "";
  }

  function render(pregunta) {
    var caja = $("#respuesta");
    caja.innerHTML = "";
    caja.setAttribute("data-estado", "ok");
    if (!profesion) {
      caja.setAttribute("data-estado", "vacio");
      caja.appendChild(el("p", null, "Elige primero una profesión."));
      return;
    }
    var r = B.buscar(profesion, pregunta);
    var plano = [];
    caja.appendChild(el("p", { "class": "nota" }, "Pregunta (" + nombreProf(profesion) + "): «" + pregunta + "»"));
    plano.push("Pregunta (" + nombreProf(profesion) + "): " + pregunta);
    if (profesion === "biogenetica") {
      caja.appendChild(el("p", { "class": "aviso salud" }, "Aviso: esta respuesta es solo informativa y educativa. No es un consejo médico ni un diagnóstico, y no sustituye la consulta con un profesional sanitario."));
      plano.push("Aviso: esta respuesta es solo informativa y educativa. No es un consejo médico ni un diagnóstico, y no sustituye la consulta con un profesional sanitario.");
    }

    if (r.ok) {
      r.resultados.forEach(function (item) {
        caja.appendChild(ficha(item.tema));
        plano.push(item.tema.titulo + "\n" + item.tema.explicacion);
        item.tema.fuentes.forEach(function (f) { plano.push("Fuente: " + f.titulo + " — " + f.url); });
      });
    } else {
      var aviso = el("div", { "class": "sin-encaje" });
      aviso.appendChild(el("p", null, "No he encontrado en esta profesión un tema que encaje de verdad con tu pregunta. No invento una respuesta ni atribuyo a una universidad un texto que ella no haya publicado."));
      plano.push("No hay un tema que encaje de verdad. No se inventa la respuesta.");
      if (r.cruzados && r.cruzados.length) {
        aviso.appendChild(el("p", null, "Lo más cercano está en otra profesión:"));
        r.cruzados.forEach(function (item) {
          aviso.appendChild(el("p", null, "· " + nombreProf(item.tema.profesion) + ": " + item.tema.titulo));
        });
      }
      caja.appendChild(aviso);
      if (r.cercanos && r.cercanos.length) {
        caja.appendChild(el("p", { "class": "nota" }, "Los cursos abiertos más cercanos en " + nombreProf(profesion) + ":"));
        r.cercanos.forEach(function (item) { caja.appendChild(ficha(item.tema)); });
      }
      if (r.destacados && r.destacados.length) {
        caja.appendChild(el("p", { "class": "nota" }, "También puedes ver estos proyectos de Pedro (no son material universitario):"));
        r.destacados.forEach(function (t) { caja.appendChild(ficha(t)); });
      }
    }
    window.BOT_UNI_RESULTADO = { pregunta: pregunta, profesion: profesion, texto: textoPlano(plano), busqueda: r };
  }

  function preguntar(texto) {
    var q = String(texto || "").trim();
    $("#pregunta").value = q;
    mostrarError("");
    if (!profesion) { mostrarError("Elige primero una profesión (el botón grande de arriba)."); return; }
    if (!q) { mostrarError("Escribe una pregunta o pulsa un tema."); return; }
    uso();
    render(q);
    var dest = $("#respuestaBox");
    if (dest && dest.scrollIntoView) dest.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("#formPregunta").addEventListener("submit", function (ev) {
    ev.preventDefault();
    preguntar($("#pregunta").value);
  });
  $("#btnLimpiar").addEventListener("click", function () {
    $("#pregunta").value = "";
    mostrarError("");
    var caja = $("#respuesta");
    caja.setAttribute("data-estado", "vacio");
    caja.innerHTML = "<p>Aún no hay pregunta. Elige una profesión y escribe algo.</p>";
    window.BOT_UNI_RESULTADO = null;
  });

  pintarProfesiones();
  pintarPortales();
  $("#cLocal").textContent = String(usosLocal);
  cargarContadores();

  // Atajos por dirección, para probar o para que lo lea una IA.
  var params = new URLSearchParams(location.search);
  var p = params.get("profesion") || params.get("p");
  var q = params.get("q") || params.get("pregunta");
  if (p) {
    var ids = B.PROFESIONES.map(function (x) { return x.id; });
    var map = { programacion: "programacion", programación: "programacion", electronica: "electronica", electrónica: "electronica", diseno: "diseno", diseño: "diseno", ia: "ia", "inteligencia-artificial": "ia", biogenetica: "biogenetica", biogenética: "biogenetica", biotecnologia: "biogenetica", biotecnología: "biogenetica", genetica: "biogenetica", genética: "biogenetica" };
    var id = map[B.normalizar(p)] || (ids.indexOf(p) >= 0 ? p : null);
    if (id) elegir(id);
  }
  if (q && profesion) preguntar(q);
})();
