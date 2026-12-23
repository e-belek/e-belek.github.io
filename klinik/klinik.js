// Klinik el kitabi: bolum listesi, arama, kart suzgeci. Duz JS, bagimlilik yok.
// Yeni bolum: dosyayi ekle, asagida hazir: true yap, /sw.js ONCE listesine yaz.
var BOLUMLER = [
  { dosya: "her-klinikte", ad: "Her klinikte", alt: "anamnez, enfeksiyon kontrolü, acil durum", hazir: true },
  { dosya: "cerrahi", ad: "Cerrahi", alt: "ağız, diş ve çene cerrahisi", hazir: true },
  { dosya: "radyoloji", ad: "Radyoloji", alt: "ağız, diş ve çene radyolojisi", hazir: true },
  { dosya: "endodonti", ad: "Endodonti", alt: "kanal tedavisi", hazir: true },
  { dosya: "ortodonti", ad: "Ortodonti", alt: "muayene, analiz, aparey", hazir: true },
  { dosya: "pedodonti", ad: "Pedodonti", alt: "çocuk diş hekimliği", hazir: true },
  { dosya: "periodontoloji", ad: "Periodontoloji", alt: "diş eti hastalıkları", hazir: true },
  { dosya: "protez", ad: "Protez", alt: "sabit ve hareketli protez", hazir: true },
  { dosya: "restoratif", ad: "Restoratif", alt: "dolgu, çürük", hazir: true }
];

// arama metni: kucuk harf, Turkce harfler duz ("calisma boyu" da bulur)
function duz(s) {
  return s.toLocaleLowerCase("tr").replace(/[ıîİ]/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
    .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/â/g, "a");
}
console.assert(duz("Çalışma Boyu IŞIK İğne") === "calisma boyu isik igne", "duz() bozuk");

function el(etiket, ozellik, metin) {
  var e = document.createElement(etiket);
  for (var k in ozellik) e.setAttribute(k, ozellik[k]);
  if (metin) e.textContent = metin;
  return e;
}

// uc sutunlu tablo dar ekranda alt alta dizilir; hucre kendi sutun basligini tasir
document.querySelectorAll("table.uc").forEach(function (t) {
  var b = [].map.call(t.rows[0].cells, function (h) { return h.textContent; });
  [].forEach.call(t.rows, function (r) { [].forEach.call(r.cells, function (h, i) { h.setAttribute("data-th", b[i]); }); });
});

// ---- bolum sayfasi: icindekiler, suzgec, hepsini ac ----
var kartlar = [].slice.call(document.querySelectorAll(".islem"));
var icindekiler = document.getElementById("icindekiler");
if (icindekiler) kartlar.forEach(function (k) {
  icindekiler.appendChild(el("a", { href: "#" + k.id }, k.querySelector("h2").textContent));
});
var suz = document.getElementById("suz");
if (suz) suz.addEventListener("input", function () {
  var q = duz(suz.value.trim());
  kartlar.forEach(function (k) { k.hidden = q !== "" && duz(k.textContent).indexOf(q) < 0; });
});
var hepsi = document.getElementById("hepsi");
if (hepsi) hepsi.addEventListener("click", function () {
  var ac = hepsi.getAttribute("aria-pressed") !== "true";
  document.querySelectorAll(".islem details").forEach(function (d) { d.open = ac; });
  hepsi.setAttribute("aria-pressed", ac);
  hepsi.textContent = ac ? "Ayrıntıları kapat" : "Ayrıntıları aç";
});

// ---- giris sayfasi: bolum kutulari + butun bolumlerde arama ----
var kutular = document.getElementById("bolumler");
if (kutular) BOLUMLER.forEach(function (b) {
  var a = b.hazir ? el("a", { "class": "cip", href: b.dosya + ".html" }, b.ad) : el("span", { "class": "cip yakinda" }, b.ad);
  a.appendChild(el("small", {}, b.hazir ? b.alt : "yakında"));
  kutular.appendChild(a);
});

var ara = document.getElementById("ara"), sonuc = document.getElementById("sonuc"), dizin = null;
// ponytail: dizin dosyasi yok; ilk aramada hazir bolum sayfalari indirilip kartlari okunur (9 kucuk sayfa)
function dizinKur() {
  return dizin || (dizin = Promise.all(BOLUMLER.filter(function (b) { return b.hazir; }).map(function (b) {
    return fetch(b.dosya + ".html").then(function (y) { return y.text(); }).then(function (html) {
      var d = new DOMParser().parseFromString(html, "text/html");
      return [].map.call(d.querySelectorAll(".islem"), function (k) {
        return { bolum: b.ad, baslik: k.querySelector("h2").textContent, adres: b.dosya + ".html#" + k.id, metin: duz(k.textContent) };
      });
    }).catch(function () { return []; });
  })).then(function (l) { return [].concat.apply([], l); }));
}
if (ara) ara.addEventListener("input", function () {
  var q = duz(ara.value.trim());
  if (q.length < 2) { sonuc.hidden = true; return; }
  dizinKur().then(function (kayitlar) {
    if (q !== duz(ara.value.trim())) return;   // bu arada yazi degisti
    var bulunan = kayitlar.filter(function (k) { return k.metin.indexOf(q) >= 0; });
    // basliginda gecen kart one gelir
    bulunan.sort(function (a, b) { return (duz(b.baslik).indexOf(q) >= 0) - (duz(a.baslik).indexOf(q) >= 0); });
    sonuc.textContent = "";
    bulunan.forEach(function (k) {
      var a = el("a", { href: k.adres }, k.baslik);
      a.appendChild(el("small", {}, k.bolum));
      sonuc.appendChild(a);
    });
    if (!bulunan.length) sonuc.appendChild(el("p", { "class": "soluk" }, "Sonuç yok. Yalnız hazır bölümlerde aranır."));
    sonuc.hidden = false;
  });
});
