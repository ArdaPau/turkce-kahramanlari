"use strict";

// Ölçüler Türk Bayrağı Kanunu'ndaki oranlardır (en 1, boy 1,5 birim).
function yildiz(x, y, r) {
  return Array.from({ length: 10 }, (_, i) => {
    const aci = Math.PI + i * Math.PI / 5, u = i % 2 ? r * 0.381966 : r;
    return `${(x + u * Math.cos(aci)).toFixed(2)},${(y + u * Math.sin(aci)).toFixed(2)}`;
  }).join(" ");
}
const BAYRAK = `<svg class="bayrak" viewBox="0 0 150 100" role="img" aria-label="Türk bayrağı">
  <path fill="#e30a17" d="M0 0h150v100H0z"/><circle cx="50" cy="50" r="25" fill="#fff"/>
  <circle cx="56.25" cy="50" r="20" fill="#e30a17"/><polygon fill="#fff" points="${yildiz(82.08, 50, 12.5)}"/></svg>`;

const ESYA = {
  kalem: `<svg viewBox="0 0 40 120"><path fill="#ff9aa2" d="M8 14Q8 4 20 4t12 10v8H8z"/><path fill="#cfd8e3" d="M8 22h24v9H8z"/><path fill="#ffc83d" d="M8 31h24v57H8z"/><path fill="#eba91c" d="M24 31h8v57h-8z"/><path fill="#fbe3c4" d="M8 88h24L20 116z"/><path fill="#1c2b50" d="M15.700 106h8.600L20 116z"/></svg>`,
  kagit: `<svg viewBox="0 0 90 112"><path fill="#fff" d="M6 4h58l20 20v84H6z"/><path fill="#d5dfea" d="M64 4v20h20z"/><path stroke="#9fb4cc" stroke-width="5" stroke-linecap="round" d="M20 42h48M20 58h40M20 74h48M20 90h28"/></svg>`,
  hokka: `<svg viewBox="0 0 110 130"><path fill="#fff" d="M52 82Q50 30 98 4 104 50 62 84z"/><path stroke="#b9c8da" stroke-width="3" fill="none" d="M54 92Q64 46 94 12"/><path fill="#2f4a86" d="M20 88h64q12 34-6 38H26Q8 122 20 88z"/><path fill="#1c2b50" d="M28 76h48v14H28z"/></svg>`
};

const golge = d => `<svg class="durus" viewBox="0 0 530 822" aria-hidden="true">
  <g fill="${d.renk}"><rect x="160" y="470" width="210" height="290" rx="80"/>
  <rect x="95" y="520" width="90" height="180" rx="45" transform="rotate(16 140 610)"/><rect x="345" y="520" width="90" height="180" rx="45" transform="rotate(-16 390 610)"/>
  <rect x="172" y="690" width="86" height="132" rx="34"/><rect x="272" y="690" width="86" height="132" rx="34"/><circle cx="265" cy="262" r="256"/></g>
  <path fill="#1c2b50" opacity=".13" d="M385 36A256 256 0 1 1 60 415 270 270 0 0 0 385 36z"/>
  <text x="265" y="372" font-size="320">?</text><text x="265" y="652" font-size="${d.simge.length > 1 ? 82 : 130}">${d.simge}</text></svg>`;

const liste = document.getElementById("dersler");
liste.innerHTML = DERSLER.map(d => {
  const etiket = d.sayfa ? `a href="${d.sayfa}"` : `button type="button" aria-disabled="true"`;
  return `<li class="ders" style="--renk:${d.renk}">
    <div class="isik"></div>
    ${d.bayrak ? BAYRAK : ""}
    <div class="figur">
      ${d.resim ? `<img class="durus" src="${d.resim}" alt=""><img class="durus poz" src="${d.sahneResmi || d.resim}" alt="">` : golge(d)}
    </div>
    ${d.esyalar.map((e, i) => `<span class="esya e${i}" aria-hidden="true">${ESYA[e] || `<b>${e}</b>`}</span>`).join("")}
    <div class="tanitim">
      <strong>${d.kahraman || d.ad}</strong>
      <p>${d.tanitim || "Bu dersin kahramanı yakında burada olacak."}</p>
      ${d.sayfa ? "<em>Derse girmek için tıkla</em>" : ""}
    </div>
    <${etiket} class="alan"><span><b>${d.ad}</b><small></small></span></${d.sayfa ? "a" : "button"}>
  </li>`;
}).join("");

document.getElementById("kadro").innerHTML = TEMALAR.map(({ ad, renk, kahraman }) =>
  `<li style="--renk:${renk}"><img src="img/${kahraman.resim}.webp" alt="" loading="lazy"><h3>${kahraman.ad}</h3><p>${ad}</p></li>`).join("");

let aktif = null;
function sahneyeAl(ders) {
  if (ders === aktif) return;
  aktif?.classList.remove("aktif");
  aktif = ders;
  aktif?.classList.add("aktif");
  document.body.classList.toggle("sahnede", !!aktif);
}

for (const ders of liste.children) {
  const alan = ders.querySelector(".alan");
  let ilkDokunus = false;
  alan.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") sahneyeAl(ders); });
  alan.addEventListener("pointerleave", e => { if (e.pointerType !== "touch" && aktif === ders) sahneyeAl(null); });
  // Dokunmatikte fare yoktur: ilk dokunuş ışığı yakar, ikincisi derse girer.
  alan.addEventListener("pointerdown", e => { ilkDokunus = e.pointerType === "touch" && aktif !== ders; });
  alan.addEventListener("click", e => {
    if (ilkDokunus) { e.preventDefault(); sahneyeAl(ders); }
    ilkDokunus = false;
  });
  alan.addEventListener("focus", () => { if (alan.matches(":focus-visible") && !ilkDokunus) sahneyeAl(ders); });
  alan.addEventListener("blur", () => { if (aktif === ders) sahneyeAl(null); });
}
document.addEventListener("pointerdown", e => { if (!e.target.closest(".alan")) sahneyeAl(null); });

// Tabelalardaki durum yazıları, karşılama ve başla düğmesi kayıtlı ilerlemeye göre değişir.
function ilerlemeOku(d) {
  try { return d.ilerleme?.() || null; } catch { return null; /* kayıt yok veya bozuk */ }
}
function durumuGoster() {
  const durumlar = DERSLER.map(d => ({ d, i: ilerlemeOku(d) }));
  durumlar.forEach(({ d, i }, n) => {
    liste.children[n].querySelector("small").textContent =
      !d.sayfa ? "Yakında" : !i?.biten ? "Başla" : i.biten < i.toplam ? `${i.biten}/${i.toplam} durak` : "Tamamlandı";
  });
  const acik = durumlar.filter(({ d }) => d.sayfa);
  // Yarım kalan ders öne çıkar. Hiç yoksa ve tek ders açıksa o önerilir, yoksa seçim öğrencinindir.
  const oneri = acik.find(({ i }) => i?.biten && i.biten < i.toplam) || (acik.length === 1 ? acik[0] : null);
  const ad = durumlar.find(({ i }) => i?.ad)?.i.ad;
  const { d, i } = oneri || {};
  const bitti = i && i.biten >= i.toplam;
  document.getElementById("karsilama").textContent = (ad ? `Merhaba ${ad}! ` : "") + (
    !oneri ? "Bir kahraman seç ve başla."
    : bitti ? `${d.ad} dersinin bütün duraklarını bitirdin.`
    : i?.biten ? `${d.ad} dersinde ${i.toplam - i.biten} durak kaldı.`
    : `${d.kahraman || d.ad} seni bekliyor.`);
  const basla = document.getElementById("basla");
  basla.hidden = !oneri;
  if (oneri) {
    basla.href = d.sayfa;
    basla.textContent = `${d.ad} dersi${bitti ? "ni aç" : i?.biten ? "ne devam et" : "ne başla"}`;
  }
}
// Geri tuşuyla dönünce sahne açık kalmasın, ilerleme de yenilensin.
addEventListener("pageshow", () => { sahneyeAl(null); durumuGoster(); });
