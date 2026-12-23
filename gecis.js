"use strict";
// Sayfalar arası geçiş: üç fırça darbesi ekranı kaplar, yeni sayfada aynı darbeler akıp gider.
// Her iki sayfada da <head> içinde yüklenir, yoksa yeni sayfa bir an çıplak görünür.
const GECIS_ADI = "gecis";

function gecisCiz({ renk, resim, yazi }) {
  document.querySelector(".gecis")?.remove();
  const kutu = document.createElement("div");
  kutu.className = "gecis";
  kutu.setAttribute("aria-hidden", "true");
  kutu.style.setProperty("--renk", renk);
  // Darbenin iki ucu tırtıklıdır, uçlar ekranın dışında kalır.
  const darbe = n => {
    const dis = i => (Math.abs(Math.sin((n * 9 + i) * 12.7)) * 60).toFixed(0);
    const adim = Array.from({ length: 15 }, (_, i) => i * 20 + 10);
    const sag = adim.map(y => `L${1000 - dis(y)} ${y}`).join(""), sol = adim.toReversed().map(y => `L${dis(y + 3)} ${y}`).join("");
    return `<svg class="darbe" viewBox="0 0 1000 300" preserveAspectRatio="none"><path d="M40 6Q500 -6 960 4${sag}L960 296Q500 306 40 294${sol}Z"/></svg>`;
  };
  kutu.innerHTML = [0, 1, 2].map(darbe).join("") + `<div class="gecis-orta">${resim ? '<img alt="">' : ""}<p></p></div>`;
  if (resim) kutu.querySelector("img").src = resim;
  kutu.querySelector("p").textContent = yazi || "";
  document.documentElement.append(kutu);
  return kutu;
}
const GECIS_YON = [-1, 1, -1];

function gecisYap(adres, bilgi) {
  if (document.querySelector(".gecis")) return; // çift tıklama
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { location.href = adres; return; }
  const kutu = gecisCiz(bilgi);
  kutu.querySelectorAll(".darbe").forEach((d, i) => d.animate(
    [{ transform: `translateX(${GECIS_YON[i] * 105}%)` }, { transform: "none" }],
    { duration: 480, delay: i * 170, easing: "cubic-bezier(.5, 0, .2, 1)", fill: "both" }));
  kutu.querySelector(".gecis-orta").animate([
    { transform: "translateY(60vh) scale(.8, 1.15)" },
    { transform: "translateY(-5vh) scale(.97, 1.04)", offset: .55 },
    { transform: "scale(1.07, .92)", offset: .78 },
    { transform: "none" }
  ], { duration: 720, delay: 620, easing: "ease-out", fill: "both" });
  try { sessionStorage.setItem(GECIS_ADI, JSON.stringify(bilgi)); } catch { /* yeni sayfa geçişsiz açılır */ }
  setTimeout(() => { location.href = adres; }, bilgi.yazi ? 1900 : 850);
}

function gecisAc() {
  let bilgi = null;
  try {
    bilgi = JSON.parse(sessionStorage.getItem(GECIS_ADI));
    sessionStorage.removeItem(GECIS_ADI);
  } catch { /* geçişsiz aç */ }
  if (!bilgi) return;
  const kutu = gecisCiz(bilgi);
  const ac = () => setTimeout(() => {
    kutu.querySelector(".gecis-orta").animate([
      { transform: "none" }, { transform: "translateY(3vh) scale(1.06, .93)", offset: .3 }, { transform: "translateY(-110vh)" }
    ], { duration: 520, easing: "ease-in", fill: "both" });
    kutu.querySelectorAll(".darbe").forEach((d, i) => d.animate(
      [{ transform: "none" }, { transform: `translateX(${-GECIS_YON[i] * 105}%)` }],
      { duration: 560, delay: 260 + i * 150, easing: "cubic-bezier(.6, 0, .4, 1)", fill: "both" }));
    setTimeout(() => kutu.remove(), 1200);
  }, 200);
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", ac, { once: true }) : ac();
}
gecisAc();

// Oyundan derslere dönüş
document.addEventListener("click", e => {
  const a = e.target.closest('a[href="index.html"]');
  if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  gecisYap("index.html", { renk: "#3f9fd0" });
});
// Geri tuşuyla dönünce sayfa kapalı hâliyle gelmesin.
addEventListener("pageshow", e => { if (e.persisted) document.querySelector(".gecis")?.remove(); });
