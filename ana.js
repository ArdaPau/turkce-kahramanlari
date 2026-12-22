"use strict";

// Ölçüler Türk Bayrağı Kanunu'ndaki oranlardır (en 1, boy 1,5 birim).
function yildiz(x, y, r) {
  return Array.from({ length: 10 }, (_, i) => {
    const aci = Math.PI + i * Math.PI / 5, u = i % 2 ? r * 0.381966 : r;
    return `${(x + u * Math.cos(aci)).toFixed(2)},${(y + u * Math.sin(aci)).toFixed(2)}`;
  }).join(" ");
}
// Bayrak dikdörtgen değildir: üç fırça darbesi maskeyi açtıkça ortaya çıkar.
// Her darbe, boyları biraz farklı kıllardan oluşur. Uçların tırtıklı görünmesi bundandır.
const KIL = 21;
function darbe(n) {
  const y0 = 21 + n * 29, geri = n === 1;
  return Array.from({ length: KIL }, (_, i) => {
    const oynat = k => Math.abs(Math.sin((n * 37 + i * 12.9 + k) * 78.2)) * 7;
    // Ortadaki kıllar daha uzağa gider, darbenin ucu yuvarlak biter.
    const uc = ((i - (KIL - 1) / 2) / (KIL / 2)) ** 2 * 9;
    const y = y0 + (i - (KIL - 1) / 2) * 1.6, sol = 3 + uc + n * 2 + oynat(1), sag = 173 - uc - [0, 5, 2][n] - oynat(5);
    const [x1, x2] = geri ? [sag, sol] : [sol, sag];
    const egim = geri ? -3 : 3;
    return `<path pathLength="1" style="--n:${n};--k:${(oynat(9) / 120).toFixed(3)}s" d="M${x1.toFixed(1)} ${(y + egim).toFixed(1)}Q88 ${(y - 5).toFixed(1)} ${x2.toFixed(1)} ${(y - egim).toFixed(1)}"/>`;
  }).join("");
}
const bayrak = no => `<svg class="bayrak" viewBox="0 0 176 100" role="img" aria-label="Türk bayrağı">
  <mask id="firca${no}" maskUnits="userSpaceOnUse" x="0" y="0" width="176" height="100"><g fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round">${[0, 1, 2].map(darbe).join("")}</g></mask>
  <g mask="url(#firca${no})"><path fill="#e30a17" d="M0 0h176v100H0z"/>
  <g transform="translate(62)"><circle cx="50" cy="50" r="25" fill="#fff"/><circle cx="56.25" cy="50" r="20" fill="#e30a17"/><polygon fill="#fff" points="${yildiz(82.08, 50, 12.5)}"/></g></g></svg>`;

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
liste.innerHTML = DERSLER.map((d, no) => {
  return `<li class="ders${d.bayrak ? " bayrakli" : ""}${d.sayfa ? " acik" : ""}" style="--renk:${d.renk};--no:${no}">
    ${d.odev ? '<i class="odev-isigi"></i>' : ""}
    ${d.bayrak ? bayrak(no) : ""}
    ${d.esyalar.map((e, i) => `<span class="esya e${i}" style="--i:${i}" aria-hidden="true">${ESYA[e] || `<b>${e}</b>`}</span>`).join("")}
    <div class="figur"><div class="govde">
      ${d.resim ? `<img class="durus" src="${d.resim}" alt=""><img class="durus poz" src="${d.sahneResmi || d.resim}" alt="">` : golge(d)}
    </div></div>
    <button type="button" class="alan" aria-pressed="false"><span><b>${d.ad}</b><small></small></span></button>
  </li>`;
}).join("");

const bilgi = document.getElementById("bilgi");
let aktif = null, secimAni = 0;

function ilerlemeOku(d) {
  try { return d.ilerleme?.() || null; } catch { return null; /* kayıt yok veya bozuk */ }
}
// Tabelada durum yazar, seçili derste ise ne olacağı: Başla, Devam et.
function tabelalariYaz() {
  DERSLER.forEach((d, n) => {
    const i = ilerlemeOku(d), li = liste.children[n];
    const bitti = i && i.biten >= i.toplam;
    li.querySelector("small").textContent =
      !d.sayfa ? "Yakında"
      : li === aktif ? (bitti ? "Tekrar oyna" : i?.biten ? "Devam et" : "Başla")
      : d.odev ? "Ödevin var"
      : bitti ? "Tamamlandı" : i?.biten ? `${i.biten}/${i.toplam} durak` : "Hazır";
  });
}

function bilgiGoster(d) {
  if (!d) { bilgi.replaceChildren(); return; }
  const i = ilerlemeOku(d), kalan = i ? i.toplam - i.biten : 0;
  bilgi.style.setProperty("--renk", d.renk);
  bilgi.innerHTML = `<section class="tanitim"><div>
      <div><h2>${d.kahraman || d.ad}</h2>
      <p>${d.tanitim || "Bu dersin kahramanı yakında burada olacak."}</p>
      ${d.odev ? "<p><b>Bu dersten ödevin var.</b></p>" : ""}</div>
      ${d.sayfa ? `<button type="button" class="dugme">${d.ad} dersine ${i?.biten && kalan ? "devam et" : "başla"}</button>` : ""}
    </div></section>`;
  bilgi.querySelector(".dugme")?.addEventListener("click", () => basla(d));
  const sablon = d.bilgi && document.getElementById(d.bilgi);
  if (sablon) bilgi.append(sablon.content.cloneNode(true));
  const kadro = bilgi.querySelector("#kadro"); // Türkçenin kahramanları icerik.js'den gelir
  if (kadro) kadro.innerHTML = TEMALAR.map(({ ad, renk, kahraman }) =>
    `<li style="--renk:${renk}"><img src="img/${kahraman.resim}.webp" alt="" loading="lazy"><h3>${kahraman.ad}</h3><p>${ad}</p></li>`).join("");
}

function sec(ders) {
  aktif?.classList.remove("aktif");
  aktif = ders;
  aktif?.classList.add("aktif");
  secimAni = performance.now();
  liste.classList.toggle("secim", !!aktif);
  for (const li of liste.children) li.querySelector(".alan").setAttribute("aria-pressed", li === aktif);
  tabelalariYaz();
  bilgiGoster(DERSLER[[...liste.children].indexOf(aktif)]);
}

function basla(d) {
  gecisYap(d.sayfa, { renk: d.renk, resim: d.sahneResmi || d.resim, yazi: `${d.ad} başlıyor!` });
}

// İlk tıklama karakteri öne çıkarır, ikincisi dersi başlatır.
[...liste.children].forEach((ders, n) => {
  const d = DERSLER[n];
  ders.querySelector(".alan").addEventListener("click", () => {
    if (ders !== aktif) return sec(ders);
    if (performance.now() - secimAni < 500) return; // çift tıklama seçimi atlatmasın
    if (d.sayfa) return basla(d);
    ders.querySelector(".alan span").animate(
      [0, -7, 6, -4, 0].map(x => ({ translate: `${x}px` })), { duration: 320 });
  });
});
// Geri tuşuyla dönünce karakter seçili kalmasın, ilerleme de yenilensin.
addEventListener("pageshow", () => sec(null));
