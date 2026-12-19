// Tema: sistem ayarini izler; dugmeyle yapilan secim saklanir (butun siteler ayni adreste, secim ortak).
// <head> icinde yuklenir ki sayfa yanlis temayla acilip degismesin.
try { const t = localStorage.getItem("tema"); if (t) document.documentElement.dataset.tema = t; } catch {}
function temaKoyu() {
  const t = document.documentElement.dataset.tema;
  return t ? t === "koyu" : matchMedia("(prefers-color-scheme: dark)").matches;
}
// dugme, basinca gecilecek temayi yazar
function temaYaz() {
  document.querySelectorAll(".tema-dugme").forEach(function (d) {
    d.textContent = temaKoyu() ? "açık" : "koyu";
    d.setAttribute("aria-label", temaKoyu() ? "Açık temaya geç" : "Koyu temaya geç");
  });
}
function tema() {
  document.documentElement.dataset.tema = temaKoyu() ? "acik" : "koyu";
  try { localStorage.setItem("tema", document.documentElement.dataset.tema); } catch {}
  temaYaz();
}
document.addEventListener("DOMContentLoaded", temaYaz);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", temaYaz);

// Cevrimdisi kullanim: /sw.js butun siteleri kapsar
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(function () {});
// Yazdirirken acilir kartlarin hepsi acik basilir. 3B siteler baskiAdimlari() tanimlar:
// { baslik, ek, adimlar: [[ad, { ne, nasil, kontrol } ya da { metin }]] }; baskida sahne yerine butun adimlarin metni basilir.
// ek: sayfanin kendi yazdigi HTML (secili disin olculeri, cizimi); basliktan sonra gelir.
const BASKI_ETIKET = { ne: "Ne yapılır", nasil: "Nasıl", kontrol: "Kontrol" };
addEventListener("beforeprint", function () {
  document.querySelectorAll("details:not([open])").forEach(function (d) { d.open = true; d.dataset.baski = 1; });
  // her baskinin sonunda kaynak; secmeli sayfada yalniz secili secenegin basildigi notu
  const n = document.createElement("p"); n.className = "baski-kaynak";
  n.textContent = (typeof baskiAdimlari === "function" || document.querySelector(".secim:not(.form .secim)") ? "Seçmeli bölümlerde yalnız ekranda seçili seçenek basılmıştır. " : "") +
    "Kaynak: Ahmet Efe Belek, " + location.origin + location.pathname + ". Lisans: CC BY-NC-SA 4.0.";
  document.body.append(n);
  if (typeof baskiAdimlari !== "function") return;
  const b = baskiAdimlari(), k = document.createElement("div"); k.className = "baski-adim";
  k.innerHTML = "<h1></h1>" + (b.ek || ""); k.firstChild.textContent = b.baslik;
  if (!b.adimlar.length) k.insertAdjacentHTML("beforeend", "<p>Adımlar henüz yüklenmedi. Sayfa tam açıldıktan sonra yeniden yazdırılmalıdır.</p>");
  b.adimlar.forEach(function (a) {
    const h = document.createElement("h2"); h.textContent = a[0]; k.append(h);
    Object.entries(a[1] || {}).forEach(function (e) {
      if (!e[1]) return;
      if (BASKI_ETIKET[e[0]]) { const t = document.createElement("h3"); t.textContent = BASKI_ETIKET[e[0]]; k.append(t); }
      const p = document.createElement("p"); p.textContent = e[1]; k.append(p);
    });
  });
  n.before(k);
});
addEventListener("afterprint", function () {
  document.querySelectorAll("details[data-baski]").forEach(function (d) { d.open = false; delete d.dataset.baski; });
  document.querySelectorAll(".baski-adim, .baski-kaynak").forEach(function (k) { k.remove(); });
});
