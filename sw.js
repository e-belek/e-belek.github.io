// Cevrimdisi: butun siteler (ayni adres, kapsam /). Once ag; ag yoksa son kaydedilen kopya.
// ponytail: yalniz acilan sayfa ve modeller saklanir; hic acilmamis sayfa cevrimdisi gelmez.
const KASA = "eb-v1";
// ilk ziyarette kucuk sayfalar topluca kaydedilir (1 MB alti); 3B modeller yalniz acilinca
const ONCE = ["/", "/hakkinda/", "/restoratif/", "/ortak/tasarim.css", "/ortak/tema.js",
  "/ortak/yazi/bricolage-latin.woff2", "/ortak/yazi/bricolage-latin-ext.woff2", "/ortak/yazi/dmmono-latin.woff2", "/ortak/yazi/dmmono-latin-ext.woff2",
  "/dent-hesap/", "/dent-hesap/style.css", "/dent-hesap/partials.js", "/dent-hesap/hesaplay%C4%B1c%C4%B1.js"]
  .concat(["", "klinik.css", "klinik.js", "her-klinikte.html", "cerrahi.html", "radyoloji.html", "endodonti.html", "ortodonti.html", "pedodonti.html", "periodontoloji.html", "protez.html", "restoratif.html"].map(function (s) { return "/klinik/" + s; }))
  .concat(["index", "antibiyotik", "profilaksi", "anestezi", "florur", "akesici", "antifungal", "acil", "gebelik", "bobrek"].map(function (s) { return "/dent-hesap/" + s + ".html"; }));
self.addEventListener("install", function (e) {
  self.skipWaiting();
  // tek dosya inmezse kurulum bozulmasin: her biri ayri denenir
  e.waitUntil(caches.open(KASA).then(function (c) { return Promise.all(ONCE.map(function (u) { return c.add(u).catch(function () {}); })); }));
});
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith("http")) return;
  e.respondWith(fetch(r).then(function (y) {
    // 200 ya da CDN'den gelen opak yanit saklanir (206 parca yanit saklanamaz)
    if (y.status === 200 || y.type === "opaque") { const k = y.clone(); caches.open(KASA).then(function (c) { c.put(r, k); }); }
    return y;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: r.mode === "navigate" }).then(function (k) { return k || Response.error(); });
  }));
});
