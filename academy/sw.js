/* Academia Ealdforniana — offline cache. Founding lessons open without a road. */
var CACHE = "ealdforn-academy-v2";
var ASSETS = [
  "./", "index.html", "academy.css", "academy.js",
  "engines/lesson-engine.js", "engines/progress-engine.js",
  "data/curriculum.json", "data/library.json", "data/faculty.json", "data/manuscripts.json",
  "alexandria.html", "images/alexandria-voncorven.jpg", "images/codex-sinaiticus-matthew.jpg",
  "lessons/term-01/lat-001.json", "lessons/term-01/gre-001.json",
  "lessons/term-01/bib-001.json", "lessons/term-01/hist-001.json",
  "lessons/term-01/phil-001.json"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () { return caches.match(e.request); })
  );
});
