var CACHE_NAME = "kite-game-shell-v10";
var CORE_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/css/game.css",
  "./assets/js/game.js",
  "./assets/js/native-lifecycle.js",
  "./assets/icos/192x192.png",
  "./assets/icos/512x512.png",
  "./assets/img/share-card.png",
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(function (cache) {
        return cache.addAll(CORE_FILES);
      })
      .then(function () {
        return self.skipWaiting();
      }),
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys.map(function (key) {
            if (key.indexOf("kite-game-shell-") === 0 && key !== CACHE_NAME) {
              return caches.delete(key);
            }
          }),
        );
      })
      .then(function () {
        return self.clients.claim();
      }),
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (
    request.method !== "GET" ||
    request.headers.has("range") ||
    new URL(request.url).origin !== self.location.origin
  ) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then(function (response) {
        if (!response.ok || response.status === 206) return response;
        return caches
          .open(CACHE_NAME)
          .then(function (cache) {
            return cache.put(request, response.clone());
          })
          .then(function () {
            return response;
          });
      })
      .catch(function (error) {
        return caches.match(request).then(function (cached) {
          if (cached) return cached;
          if (request.mode === "navigate") return caches.match("./index.html");
          throw error;
        });
      }),
  );
});
