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
// Bayrak ve tahta aynı yere çizilir, yalnızca maskeleri farklıdır. "alt" maskenin altında kalan çizimdir.
const arkaCiz = (no, etiket, maske, ic, alt = "") => `<svg class="arka" viewBox="0 0 176 100" role="img" aria-label="${etiket}">
  <mask id="maske${no}" maskUnits="userSpaceOnUse" x="0" y="0" width="176" height="100">${maske}</mask>
  ${alt}<g mask="url(#maske${no})">${ic}</g></svg>`;

const bayrak = no => arkaCiz(no, "Türk bayrağı", `<g class="kil" stroke="#fff" stroke-width="2.5">${[0, 1, 2].map(darbe).join("")}</g>`, `<path fill="#e30a17" d="M0 0h176v100H0z"/>
  <g transform="translate(62)"><circle cx="50" cy="50" r="25" fill="#fff"/><circle cx="56.25" cy="50" r="20" fill="#e30a17"/><polygon fill="#fff" points="${yildiz(82.08, 50, 12.5)}"/></g>`);

// Tahta mürekkep gibi yayılır: damla (112, 44) noktasına düşer, lekeler oradan yerlerine akar.
// Her leke: merkez x, merkez y, yarıçap. Süzgeç yakın lekeleri birbirine kaynaştırır.
const LEKELER = [
  [112, 46, 42], [134, 46, 38], [90, 50, 42], [60, 47, 40], [32, 42, 27], [38, 68, 23], [150, 30, 20], [152, 66, 21],
  [167, 48, 7], [170, 24, 3.4], [122, 90, 7], [82, 92, 5], [14, 22, 6], [9, 58, 6], [56, 91, 5], [160, 88, 5],
  [171, 79, 2.6], [13, 86, 3], [5, 34, 1.8], [30, 8, 3], [172, 9, 1.8], [146, 95, 1.8]
].map(([x, y, r], n) => {
  const gecikme = r < 8 ? 0 : .05 + Math.hypot(x - 112, y - 44) * .0017; // önce küçük damlalar sıçrar
  const kenar = Array.from({ length: 40 }, (_, i) => {
    const a = i * Math.PI / 20, k = r * (1 + .05 * Math.sin(3 * a + n * 2) + .035 * Math.sin(5 * a + n * 5));
    return `${(k * Math.cos(a)).toFixed(1)} ${(k * Math.sin(a)).toFixed(1)}`;
  }).join("L");
  return `<path style="--x:${x}px;--y:${y}px;--k:${gecikme.toFixed(3)}s" d="M${kenar}Z"/>`;
}).join("");

// Tebeşirle yazılanlar. Karakterin sağında, x = 90-160 arasında kalmalı.
const YAZI = [
  "M90 15H98L93 31", "M102 20L108 27", "M108 20L102 27", // 7 ×
  "M117 22.500C112 21 112 14.5 117 14.500S122 21 117 22.5 111.5 31 117 31 122 24 117 22.5", // 8
  "M126 21H133", "M126 26H133", // =
  "M146 15H139L138.5 22C143 20 146.5 22 146.5 25.500S142 32 138 29.5", // 5
  "M157 15C151 17 149.5 22 150 27 151 32 158 32 158 26.500S151.5 21.5 150 26", // 6
  "M103 43L91 64H115.500Z", // üçgen
  "M133 43.500A10.5 10.5 0 1 0 133 64.5 10.5 10.5 0 1 0 133 43.5", "M133 43.500V64.5", // pasta
  "M131 46L125 52M131 51L123.5 58.500M131 56L126 61M131 61L129 63", // boyalı yarısı
  "M150 45.500L152.5 43V51.5", "M147.5 54.500H157.5", "M149.5 59.500C150 56.5 155.5 57 155 60.500L149.5 66H156", // 1/2
  `M${yildiz(126, 80, 8).replaceAll(" ", "L")}Z`
];
const TOZ = Array.from({ length: 260 }, (_, i) => {
  const r = k => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
  return `M${(88 + r(1) * 74).toFixed(1)} ${(10 + r(2) * 80).toFixed(1)}l${(.3 + r(3) * .9).toFixed(1)} -.4`;
}).join("");
const tahta = no => arkaCiz(no, "Üzerinde 7 × 8 = 56, üçgen, yarım pasta ve yıldız çizili matematik tahtası",
  `<filter id="kaynas" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="1.8"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -8"/></filter><g class="leke" fill="#fff" filter="url(#kaynas)">${LEKELER}</g>`,
  `<path fill="#24503d" d="M0 0h176v100H0z"/><g fill="none" stroke="#fff" stroke-linecap="round" opacity=".07"><path stroke-width="9" d="M20 24Q80 12 150 26M96 74Q130 62 160 72"/><path stroke-width="5" d="M30 60Q100 44 158 54M60 88Q110 80 146 88"/></g>
  <path class="yazi" d="${YAZI.join("")}"/><path class="toz" d="${TOZ}"/>`,
  `<path class="damla" d="M112 30C115 38 118 41 118 45A6 6 0 0 1 106 45C106 41 109 38 112 30z"/><g class="leke" fill="#173a2b" stroke="#173a2b" stroke-width="2.4" filter="url(#kaynas)">${LEKELER}</g>`);

const ESYA = {
  kalem: `<svg viewBox="0 0 40 120"><path fill="#ff9aa2" d="M8 14Q8 4 20 4t12 10v8H8z"/><path fill="#cfd8e3" d="M8 22h24v9H8z"/><path fill="#ffc83d" d="M8 31h24v57H8z"/><path fill="#eba91c" d="M24 31h8v57h-8z"/><path fill="#fbe3c4" d="M8 88h24L20 116z"/><path fill="#1c2b50" d="M15.700 106h8.600L20 116z"/></svg>`,
  kagit: `<svg viewBox="0 0 90 112"><path fill="#fff" d="M6 4h58l20 20v84H6z"/><path fill="#d5dfea" d="M64 4v20h20z"/><path stroke="#9fb4cc" stroke-width="5" stroke-linecap="round" d="M20 42h48M20 58h40M20 74h48M20 90h28"/></svg>`,
  hokka: `<svg viewBox="0 0 110 130"><path fill="#fff" d="M52 82Q50 30 98 4 104 50 62 84z"/><path stroke="#b9c8da" stroke-width="3" fill="none" d="M54 92Q64 46 94 12"/><path fill="#2f4a86" d="M20 88h64q12 34-6 38H26Q8 122 20 88z"/><path fill="#1c2b50" d="M28 76h48v14H28z"/></svg>`,
  tebesir: `<svg viewBox="0 0 40 120"><path fill="#fff" d="M9 12Q9 4 20 4t11 8v50H9z"/><path fill="#d5dfea" d="M24 4.600Q31 6 31 12v50h-7z"/><path fill="#5bb8e8" d="M6 56h28v58H6z"/><path fill="#3f9fd0" d="M25 56h9v58h-9z"/><path fill="#fff" d="M6 68h28v7H6z"/></svg>`,
  cetvel: `<svg viewBox="0 0 44 120"><path fill="#ffc83d" d="M6 4h32v112H6z"/><path fill="#eba91c" d="M31 4h7v112h-7z"/><path stroke="#1c2b50" stroke-width="3.5" stroke-linecap="round" d="M8 16h14M8 27h8M8 38h14M8 49h8M8 60h14M8 71h8M8 82h14M8 93h8M8 104h14"/></svg>`,
  gonye: `<svg viewBox="0 0 110 120"><path fill="#ff9aa2" fill-rule="evenodd" d="M8 6L104 114H8zM30 62V92H57z"/><path fill="#e8737e" d="M8 104h87l9 10H8z"/><path stroke="#1c2b50" stroke-width="3.5" stroke-linecap="round" d="M11 40h7M11 54h7M11 68h7M11 82h7"/></svg>`
};

const golge = d => `<svg class="durus" viewBox="0 0 530 822" aria-hidden="true">
  <g fill="${d.renk}"><rect x="160" y="470" width="210" height="290" rx="80"/>
  <rect x="95" y="520" width="90" height="180" rx="45" transform="rotate(16 140 610)"/><rect x="345" y="520" width="90" height="180" rx="45" transform="rotate(-16 390 610)"/>
  <rect x="172" y="690" width="86" height="132" rx="34"/><rect x="272" y="690" width="86" height="132" rx="34"/><circle cx="265" cy="262" r="256"/></g>
  <path fill="#1c2b50" opacity=".13" d="M385 36A256 256 0 1 1 60 415 270 270 0 0 0 385 36z"/>
  <text x="265" y="372" font-size="320">?</text><text x="265" y="652" font-size="${d.simge.length > 1 ? 82 : 130}">${d.simge}</text></svg>`;

const liste = document.getElementById("dersler");
liste.innerHTML = DERSLER.map((d, no) => {
  return `<li class="ders${d.bayrak || d.tahta ? " arkali" : ""}${d.sayfa ? " acik" : ""}" style="--renk:${d.renk};--no:${no}">
    ${d.bayrak ? bayrak(no) : d.tahta ? tahta(no) : ""}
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
