const CACHE = "eva-robot-shell-v1";
const FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./emotion.js",
  "./conexion.js",
  "./rueda.js",
  "./icon.svg",
  "./manifest.webmanifest",
  "./img/nota-manuscrita.jpg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async function () {
    try {
      var fresh = await fetch(event.request);
      return fresh;
    } catch (e) {
      return (await caches.match(event.request)) || (await caches.match("./index.html"));
    }
  })());
});
