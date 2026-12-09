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
