(function () {
  "use strict";

  function card(item) {
    var a = document.createElement("a");
    a.className = "card" + (item.thumb ? "" : " sin-foto");
    a.href = item.url;
    if (/^https?:/i.test(item.url)) {
      a.rel = "noopener noreferrer";
      a.target = "_blank";
    }
    if (item.thumb) {
      var img = document.createElement("img");
      img.src = item.thumb;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.width = 112;
      img.height = 84;
      a.appendChild(img);
    }
    var box = document.createElement("div");
    var title = document.createElement("strong");
    title.textContent = item.title;
    var desc = document.createElement("span");
    desc.textContent = item.desc || "";
    box.appendChild(title);
    box.appendChild(desc);
    a.appendChild(box);
    return a;
  }

  function fill(id, items) {
    var box = document.getElementById(id);
    if (!box) return;
    box.textContent = "";
    (items || []).forEach(function (item) {
      box.appendChild(card(item));
    });
    if (!items || !items.length) {
      var p = document.createElement("p");
      p.className = "lead";
      p.textContent = "No hay elementos publicados en esta lista.";
      box.appendChild(p);
    }
  }

  Promise.all([
    fetch("catalog.json", { cache: "no-store" }).then(function (r) { return r.json(); }),
    fetch("videos.json", { cache: "no-store" }).then(function (r) { return r.json(); })
  ]).then(function (pair) {
    var catalog = pair[0];
    var videos = pair[1];
    fill("lista-musica", videos.musica);
    fill("lista-libros", catalog.libros);
    fill("lista-libros-videos", videos.librosVideos);
    fill("lista-apps", catalog.apps);
    fill("lista-debate-pages", catalog.debatePages);
    fill("lista-debates", videos.debates);
  }).catch(function () {
    ["lista-musica", "lista-libros", "lista-apps", "lista-debates"].forEach(function (id) {
      var box = document.getElementById(id);
      if (box) box.textContent = "No se pudieron cargar las listas. Recarga la página.";
    });
  });
})();
