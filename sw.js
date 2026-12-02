const CACHE_NAME = "elora-offline-v4.5.0";
const APP_FILES = ["./", "./index.html", "./app.html", "./confirmacao.html", "./manifest.webmanifest", "./robots.txt", "./sitemap.xml", "./assets/elora-social-1200x630.png", "./assets/elora-icon.svg", "./assets/elora-icon-inverse.svg", "./assets/elora-reversed.svg", "./assets/elora-icon-v22.svg", "./assets/elora-favicon-32-v22.png", "./assets/elora-favicon-48-v22.png", "./assets/elora-icon-180.png", "./assets/elora-icon-192.png", "./assets/elora-icon-512.png", "./assets/elora-mascot-training.png", "./assets/elora-mascot-training-animation.webm", "./assets/mascot-training-lift.png", "./assets/mascot-card-box.png", "./assets/mascot-sitting.png", "./assets/mascot-wave.png", "./assets/mascot-habits.png", "./assets/mascot-planning.png", "./assets/mascot-progress.png", "./assets/mascot-measuring.png", "./assets/mascot-cardio.png", "./assets/mascot-ver-mais.png", "./assets/mascot-historico.png", "./assets/elora-settings.js?v=4.5.0", "./assets/elora-settings.css?v=4.5.0", "./assets/sync-manager.js?v=4.5.0", "./assets/supabase-client.js", "./assets/supabase-config.js", "./assets/profile-ui.js?v=4.5.0", "./assets/profile-ui.css?v=4.5.0", "./assets/elora-cloud-bridge.js?v=4.5.0", "./assets/fonts/Pacifico-Regular-latin.woff2", "./assets/fonts/Baloo2-latin.woff2", "./assets/muscle-map-paths.js", "./assets/MUSCLEMAP-LICENSE.txt"];
self.addEventListener("install", event => event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => (key.startsWith("forge-offline-") || key.startsWith("elora-offline-")) && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) {
    if (requestUrl.hostname === "cdn.jsdelivr.net") event.respondWith(caches.open(CACHE_NAME).then(async cache => {
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    }));
    return;
  }
  if (request.mode === "navigate") {
    const url = new URL(request.url);
    const fallback = url.pathname.endsWith("/app.html") ? "./app.html" : (url.pathname === "/" || url.pathname.endsWith("/index.html") ? "./app.html" : "./index.html");
    event.respondWith(fetch(request).then(response => { if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(request, copy)); } return response; }).catch(() => caches.match(request, { ignoreSearch: true }).then(cached => cached || caches.match(fallback))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => { if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(request, copy)); } return response; })));
});







































