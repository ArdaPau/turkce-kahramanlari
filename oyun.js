"use strict";

const KAYIT_ADI = "turkce-kahramanlari";
const CAN = 5;
const ekran = document.getElementById("ekran");
const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Kayıt ----------
const BOS_KAYIT = { puan: 0, yildiz: {}, beceri: {}, seri: 0, sonGun: "" };
let kayit = { ...BOS_KAYIT };
try {
  kayit = { ...BOS_KAYIT, ...JSON.parse(localStorage.getItem(KAYIT_ADI)) };
} catch { /* bozuk kayıt: yeni oyunla başla */ }

function kaydet() {
  try { localStorage.setItem(KAYIT_ADI, JSON.stringify(kayit)); } catch { /* gizli sekmede kayıt kapalı olabilir */ }
}

// ---------- Yardımcılar ----------
const kacis = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const yazi = s => kacis(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>").replace(/__/g, '<span class="bosluk"></span>');
const bekle = ms => new Promise(r => setTimeout(r, ms));
const gun = (fark = 0) => { const t = new Date(); t.setDate(t.getDate() + fark); return t.toLocaleDateString("sv"); };

function karistir(dizi) {
  const d = [...dizi];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

const DURAKLAR = TEMALAR.flatMap((tema, t) => tema.duraklar.map((sorular, d) => ({ tema, t, d, sorular, id: `${t}-${d}` })));
const acikMi = i => i === 0 || kayit.yildiz[DURAKLAR[i - 1].id] > 0;
const temaBitti = t => TEMALAR[t].duraklar.every((_, d) => kayit.yildiz[`${t}-${d}`] > 0);

// ---------- Ses ----------
let sesBaglami;
function bip(notalar) {
  try {
    sesBaglami ??= new AudioContext();
    notalar.forEach(([frekans, an, sure]) => {
      const o = sesBaglami.createOscillator(), g = sesBaglami.createGain();
      const basla = sesBaglami.currentTime + an;
      o.type = "triangle"; o.frequency.value = frekans;
      g.gain.setValueAtTime(0.18, basla);
      g.gain.exponentialRampToValueAtTime(0.001, basla + sure);
      o.connect(g).connect(sesBaglami.destination);
      o.start(basla); o.stop(basla + sure);
    });
  } catch { /* ses desteklenmiyorsa sessiz devam */ }
}
const SES = {
  dogru: () => bip([[523, 0, .15], [784, .1, .25]]),
  yanlis: () => bip([[220, 0, .2], [165, .15, .3]]),
  atis: () => bip([[330, 0, .1], [660, .05, .15]]),
  isabet: () => bip([[110, 0, .3], [880, .05, .2]]),
  zafer: () => bip([[523, 0, .2], [659, .15, .2], [784, .3, .2], [1047, .45, .5]])
};

const turkceSes = () => window.speechSynthesis?.getVoices().find(v => v.lang.startsWith("tr"));
window.speechSynthesis?.getVoices(); // sesler geç yüklenir, listeyi önceden iste
function oku(metin) {
  const ses = turkceSes();
  if (!ses) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(metin.replace(/\*\*|__/g, " "));
  u.voice = ses; u.lang = "tr-TR"; u.rate = 0.9;
  speechSynthesis.speak(u);
  return true;
}

function goster(html, sinif) {
  window.speechSynthesis?.cancel();
  ekran.className = sinif;
  ekran.innerHTML = html;
  scrollTo(0, 0);
}
const tikla = (secici, is) => ekran.querySelectorAll(secici).forEach(e => e.addEventListener("click", () => is(e)));

// ---------- Harita ----------
function harfler() {
  const kutu = (t, i) => `<span class="harf ${temaBitti(i) ? "acik" : ""}" style="--renk:${t.renk}">${temaBitti(i) ? t.harf : ""}</span>`;
  const h = TEMALAR.map(kutu);
  const sayi = TEMALAR.filter((_, i) => temaBitti(i)).length;
  return `<div class="harfler" role="img" aria-label="Kurtarılan harf: ${sayi} / 8">${h.slice(0, 3).join("")}<i></i>${h.slice(3).join("")}</div>`;
}

const rakipAdi = i => DURAKLAR[i].d ? "Sözyutan" : DURAKLAR[i].tema.golge;
const yildizlar = (y, sinif = "") => `<span class="yildizlar ${sinif}" role="img" aria-label="${y} yıldız">${"★".repeat(y)}<i>${"★".repeat(3 - y)}</i></span>`;

// gelinen: az önce ilk kez kazanılan bölüm. Verilirse kahraman oradan sıradaki bölüme ilerler.
function harita(gelinen) {
  const siradaki = DURAKLAR.findIndex((d, i) => acikMi(i) && !kayit.yildiz[d.id]);
  const seri = kayit.sonGun >= gun(-1) ? kayit.seri : 0;
  const bolum = (t, d) => {
    const i = DURAKLAR.findIndex(x => x.t === t && x.d === d), y = kayit.yildiz[`${t}-${d}`] || 0;
    const durum = y ? "bitti" : i === siradaki ? "siradaki" : "kapali";
    return `
      <button class="bolum ${d ? "patron" : ""} ${durum}" data-durak="${i}" ${acikMi(i) ? "" : "disabled"}
        aria-label="${i + 1}. bölüm, rakip: ${rakipAdi(i)}${y ? `, ${y} yıldız` : i === siradaki ? ", sıradaki" : ", kilitli"}">
        <span class="madalyon">${d ? `<img src="img/sozyutan.webp" alt="">` : i + 1}</span>
        ${d ? `<span class="harf ${y ? "acik" : ""}">${y ? TEMALAR[t].harf : "?"}</span>` : ""}
        ${y ? yildizlar(y) : i === siradaki ? `<b class="basla">Başla</b>` : ""}
      </button>`;
  };
  goster(`
    <header class="ust">
      <strong>Türkçe</strong>
      ${harfler()}
      <span>${kayit.puan} puan</span>
      <span>${seri} günlük seri</span>
      <button class="ince" id="karne">Karnem</button>
      <a class="ince" href="index.html">Dersler</a>
    </header>
    <main class="yol">
      <svg class="patika" aria-hidden="true"><path class="kenar"/><path class="toprak"/><path class="gidilen"/></svg>
      ${TEMALAR.map((tema, t) => {
        const acik = acikMi(t * 2);
        const yer = DURAKLAR[siradaki]?.t === t ? `bolumde-${DURAKLAR[siradaki].d}` : "";
        return `
        <section class="bolge ${acik ? "" : "kilitli"} ${t % 2 ? "ters" : ""}" style="--renk:${tema.renk}">
          <div class="saha">
            ${MANZARA[t]}
            <div class="tabela"><small>${t + 1}. tema</small><h2>${tema.ad}</h2><p>${tema.kahraman.ad}</p></div>
            ${bolum(t, 0)}${bolum(t, 1)}
            <button class="kahraman ${yer}" data-kart="${t}" ${acik ? "" : "disabled"} aria-label="${tema.kahraman.ad} kartını aç">
              <img src="img/${tema.kahraman.resim}.webp" alt="">
            </button>
          </div>
        </section>`;
      }).join("")}
      <section class="bitis">
        <h2>Yolun sonu</h2>
        <p>${siradaki < 0 ? "Bütün harfleri kurtardın!" : "Sözyutan bu sekiz harfi yuttu. Rakipleri yen, harfleri geri al!"}</p>
        ${harfler()}
        <button class="dugme" id="belge" ${siradaki < 0 ? "" : "disabled"}>Belgeni al</button>
      </section>
    </main>`, "harita");
  tikla("[data-durak]", e => {
    const i = +e.dataset.durak, { t, d, id } = DURAKLAR[i];
    // Yeni bir temaya girerken önce kahraman tanıtılır.
    d === 0 && !kayit.yildiz[id] ? kart(t, i) : rakip(i);
  });
  tikla("[data-kart]", e => kart(+e.dataset.kart));
  tikla("#karne", karne);
  tikla("#belge", belge);

  const hedef = ekran.querySelector(".siradaki") ?? ekran.querySelector(".bitis");
  const yuru = gelinen !== undefined && siradaki === gelinen + 1 && !azHareket;
  patikaCiz(yuru ? gelinen : siradaki);
  (yuru ? ekran.querySelector(`[data-durak="${gelinen}"]`) : hedef).scrollIntoView({ block: "center" });
  if (yuru) ilerle(gelinen, siradaki);
}

// Patika bölümlerin ortasından geçer, `varilan` bölüme kadar sarıya boyanır (-1: hepsi).
let patikaUzunluk = [], patikaVarilan = 0;
function patikaCiz(varilan = patikaVarilan) {
  const svg = ekran.querySelector(".patika");
  if (!svg) return;
  patikaVarilan = varilan;
  const kok = svg.getBoundingClientRect();
  const noktalar = [...ekran.querySelectorAll(".madalyon")].map(e => {
    const r = e.getBoundingClientRect();
    return [r.left - kok.left + r.width / 2, r.top - kok.top + r.height / 2];
  });
  noktalar.push([kok.width / 2, kok.height - 180]);
  const [cizgi, ...diger] = svg.querySelectorAll("path");
  let d = `M${noktalar[0]}`;
  patikaUzunluk = noktalar.map(([x, y], i) => {
    if (!i) return 0;
    const [px, py] = noktalar[i - 1], orta = (py + y) / 2;
    d += `C${px} ${orta} ${x} ${orta} ${x} ${y}`;
    cizgi.setAttribute("d", d);
    return cizgi.getTotalLength();
  });
  diger.forEach(p => p.setAttribute("d", d));
  const boy = patikaUzunluk.at(varilan);
  // 0 uzunluktaki yuvarlak uçlu çizgi nokta bırakır, o yüzden başta gizlenir.
  Object.assign(diger[1].style, { strokeDasharray: `${boy} 99999`, visibility: boy ? "" : "hidden" });
}
addEventListener("resize", () => patikaCiz());

// Kazanılan bölümden sıradakine: yol boyanır, kahraman yürür, yeni bölüm açılır.
async function ilerle(eski, yeni) {
  const dugme = ekran.querySelector(`[data-durak="${yeni}"]`), adam = ekran.querySelector(`[data-kart="${DURAKLAR[yeni].t}"]`);
  const [yol, , boya] = ekran.querySelectorAll(".patika path");
  const u1 = patikaUzunluk[eski], u2 = patikaUzunluk[yeni], sure = 1500;
  const ayniTema = DURAKLAR[eski].t === DURAKLAR[yeni].t;
  dugme.classList.add("aciliyor");
  const son = yol.getPointAtLength(u2), ilk = yol.getPointAtLength(u1);
  // Aynı temada kahraman yolu yürür; yeni temada kendi yerinden zıplayarak yola katılır.
  if (!ayniTema) adam.classList.add("bekliyor");
  else adam.style.transform = `translate(${ilk.x - son.x}px, ${ilk.y - son.y}px)`;
  await bekle(500);
  if (!dugme.isConnected) return;
  dugme.scrollIntoView({ block: "center", behavior: "smooth" });
  boya.style.visibility = "";
  boya.animate([{ strokeDasharray: `${u1} 99999` }, { strokeDasharray: `${u2} 99999` }], { duration: sure, easing: "ease-in-out", fill: "forwards" });
  if (ayniTema) {
    adam.animate(Array.from({ length: 41 }, (_, i) => {
      const n = yol.getPointAtLength(u1 + (u2 - u1) * i / 40), adim = Math.abs(Math.sin(i / 40 * Math.PI * 6));
      return { transform: `translate(${n.x - son.x}px, ${n.y - son.y - adim * 14 + Math.sin(i / 40 * Math.PI) * 52}px) rotate(${i % 40 ? Math.sin(i / 40 * Math.PI * 6) * 4 : 0}deg)` };
    }), { duration: sure, easing: "ease-in-out", fill: "forwards" });
  }
  await bekle(sure);
  if (!dugme.isConnected) return;
  if (!ayniTema) {
    const once = adam.getBoundingClientRect();
    adam.classList.remove("bekliyor");
    const sonra = adam.getBoundingClientRect(), x = once.left - sonra.left, y = once.top - sonra.top;
    adam.animate([
      { transform: `translate(${x}px, ${y}px)` },
      { transform: `translate(${x / 2}px, ${Math.min(y, 0) - 70}px)`, easing: "ease-in" },
      { transform: "none" }
    ], { duration: 700, easing: "ease-out" });
    await bekle(700);
    if (!dugme.isConnected) return;
  }
  patikaVarilan = yeni;
  dugme.classList.remove("aciliyor");
  dugme.classList.add("acildi");
  SES.dogru();
}

// ---------- Rakip ekranı ----------
function rakip(i) {
  const { tema, sorular, id, t, d } = DURAKLAR[i], y = kayit.yildiz[id] || 0;
  goster(`
    <article class="karsilasma" style="--renk:${tema.renk}">
      <div class="taraf biz">
        <img src="img/${tema.kahraman.resim}.webp" alt="">
        <p><b>${tema.kahraman.ad}</b>${tema.kahraman.unvan}</p>
      </div>
      <div class="taraf onlar">
        <img class="${d ? "" : "golge"}" src="img/sozyutan.webp" alt="">
        <p><b>${rakipAdi(i)}</b>${d ? "Harf yutan canavar" : "Sözyutan'ın gölgesi"}</p>
      </div>
      <strong class="vs" aria-hidden="true">VS</strong>
      <div class="bilgi">
        <h1>${i + 1}. bölüm${d ? ": Büyük düello" : ""}</h1>
        <p>${d ? temaBitti(t) ? `“${tema.harf}” harfini kurtardın. Yeniden meydan oku!` : "Kazanırsan yuttuğu harfi geri alırsın!" : "Onu yenersen Sözyutan'ın yolu açılır."}</p>
        <p>${sorular.length} soru ${yildizlar(y)}</p>
        <ul>${[...new Set(sorular.map(s => BECERILER[s.b].ad))].map(ad => `<li>${ad}</li>`).join("")}</ul>
        <footer>
          <button class="ince" id="geri">Haritaya dön</button>
          <button class="dugme" id="basla">Düelloya başla</button>
        </footer>
      </div>
    </article>`, "rakip-ekrani");
  tikla("#geri", () => harita());
  tikla("#basla", () => duello(i));
}

// ---------- Kahraman kartı ----------
function kart(t, durakNo) {
  const { kahraman: k, renk, not } = TEMALAR[t];
  goster(`
    <article class="kart" style="--renk:${renk}">
      <img src="img/${k.resim}.webp" alt="${k.ad}">
      <div>
        <small>${k.unvan}</small>
        <h1>${k.ad}</h1>
        <p>${k.tanitim}</p>
        <p><b>Eserleri:</b> ${k.eser}</p>
        ${k.soz ? `<blockquote>${k.soz}</blockquote>` : ""}
        ${not ? `<p class="not">${not}</p>` : ""}
        <button class="ince" id="dinle">Sesli dinle</button>
      </div>
      <footer>
        <button class="ince" id="geri">Haritaya dön</button>
        ${durakNo === undefined ? "" : `<button class="dugme" id="basla">Rakibini gör</button>`}
      </footer>
    </article>`, "kart-ekrani");
  if (!turkceSes()) ekran.querySelector("#dinle").hidden = true;
  tikla("#dinle", () => oku(`${k.ad}. ${k.tanitim}`));
  tikla("#geri", () => harita());
  tikla("#basla", () => rakip(durakNo));
}

// ---------- Düello ----------
async function duello(durakNo) {
  const { tema, sorular, id, d, t } = DURAKLAR[durakNo], rakipAd = rakipAdi(durakNo);
  const kuyruk = karistir(sorular);
  const ilkDeneme = new Set(sorular);
  let can = CAN, vurus = 0, hata = 0, puan = 0, bitti = false;

  goster(`
    <div class="sahne" style="--renk:${tema.renk}">
      ${MANZARA[t]}
      <button class="ince cik" id="cik">Çık</button>
      <div class="cubuk canavar-can" aria-label="Rakibin gücü"><b>${rakipAd}</b><span><i></i></span></div>
      <div class="canlar" aria-live="polite"></div>
      <img class="oyuncu" src="img/${tema.kahraman.resim}.webp" alt="${tema.kahraman.ad}">
      <img class="canavar ${d ? "" : "golge"}" src="img/sozyutan.webp" alt="${rakipAd}">
      <span class="mermi" hidden></span>
      <div class="patlama" hidden></div>
    </div>
    <div class="panel" aria-live="polite"></div>`, "duello");

  const sec = s => ekran.querySelector(s);
  const panel = sec(".panel"), oyuncu = sec(".oyuncu"), canavar = sec(".canavar");
  const eskiYildiz = kayit.yildiz[id] || 0;
  tikla("#cik", () => { bitti = true; harita(); });

  const guncelle = () => {
    sec(".canavar-can i").style.width = `${100 - vurus / sorular.length * 100}%`;
    sec(".canlar").innerHTML = `<span aria-label="${can} can">${"♥".repeat(can)}<i>${"♥".repeat(CAN - can)}</i></span>`;
  };
  guncelle();

  while (kuyruk.length && !bitti) {
    const soru = kuyruk.shift();
    const dogru = await soruSor(panel, soru);
    if (bitti) return;

    // Karneye yalnızca ilk deneme yazılır; tekrar soruları başarıyı şişirmez.
    if (ilkDeneme.delete(soru)) {
      const b = kayit.beceri[soru.b] ??= { dogru: 0, toplam: 0 };
      b.toplam++; if (dogru) b.dogru++;
      kaydet();
    }

    if (dogru) {
      SES.dogru();
      const guc = await nisanAl(panel);
      if (bitti) return;
      const tam = Math.abs(guc - 50) <= 12;
      await at(sec(".mermi"), oyuncu, canavar, tema.harf, tam);
      if (bitti) return;
      vurus++; puan += tam ? 15 : 10;
      SES.isabet();
      await patlat(sec(".patlama"), canavar, tam ? "Tam isabet! +15" : "İsabet! +10");
    } else {
      SES.yanlis(); hata++; can--;
      kuyruk.push(soru);
      await at(sec(".mermi"), canavar, oyuncu, "?", false);
      if (bitti) return;
      guncelle();
      oyuncu.classList.add("sarsil");
      await aciklama(panel, soru, can === 0);
      oyuncu.classList.remove("sarsil");
      if (can === 0) can = CAN; // çocuk oyundan atılmaz, Hoca canlarını tazeler
    }
    if (bitti) return;
    guncelle();
  }
  if (bitti) return;

  const yildiz = hata === 0 ? 3 : hata <= 2 ? 2 : 1;
  const harfYeni = !temaBitti(t);
  kayit.yildiz[id] = Math.max(eskiYildiz, yildiz);
  kayit.puan += puan;
  if (kayit.sonGun !== gun()) {
    kayit.seri = kayit.sonGun === gun(-1) ? kayit.seri + 1 : 1;
    kayit.sonGun = gun();
  }
  kaydet();
  SES.zafer();
  canavar.classList.add("yenildi");
  await bekle(azHareket ? 0 : 900);
  if (!bitti) sonuc({ tema, yildiz, puan, hata, harfYeni: harfYeni && temaBitti(t), durakNo, ilk: !eskiYildiz });
}

function soruSor(panel, soru) {
  return new Promise(coz => {
    const dinleme = soru.t === "dinle" && turkceSes();
    const baslik = { sec: "Doğru cevabı seç", dinle: dinleme ? "Dinle ve cevapla" : "Oku ve cevapla", sirala: "Sıraya koy", eslestir: "Eşleştir" }[soru.t];
    panel.innerHTML = `
      <small class="beceri">${baslik}</small>
      ${dinleme ? `<button class="dugme" id="oku">Metni dinle</button>` : soru.m ? `<p class="metin">${yazi(soru.m)}</p>` : ""}
      <p class="soru">${yazi(soru.s)}</p>
      <div class="cevap ${soru.t}"></div>`;
    const alan = panel.querySelector(".cevap");
    if (dinleme) {
      panel.querySelector("#oku").onclick = () => oku(soru.m);
      oku(soru.m);
    }

    if (soru.t === "sec" || soru.t === "dinle") {
      karistir([soru.d, ...soru.y]).forEach(c => {
        const dg = document.createElement("button");
        dg.className = c.length === 1 ? "secenek isaret" : "secenek"; dg.textContent = c;
        dg.onclick = () => coz(c === soru.d);
        alan.append(dg);
      });
    } else if (soru.t === "sirala") {
      alan.innerHTML = `<div class="dizilen" aria-label="Senin sıran"></div><div class="havuz"></div><button class="dugme" disabled>Kontrol et</button>`;
      const [dizilen, havuz, kontrol] = alan.children;
      let k; do k = karistir(soru.d); while (k.join() === soru.d.join());
      k.forEach(c => {
        const dg = document.createElement("button");
        dg.className = "parca"; dg.textContent = c;
        dg.onclick = () => {
          (dg.parentNode === havuz ? dizilen : havuz).append(dg);
          kontrol.disabled = havuz.children.length > 0;
        };
        havuz.append(dg);
      });
      kontrol.onclick = () => coz([...dizilen.children].map(e => e.textContent).join("|") === soru.d.join("|"));
    } else {
      let secili = null, kalan = soru.c.length, hatasiz = true;
      const sutun = (yan) => {
        const kutu = document.createElement("div");
        karistir(soru.c).forEach(cift => {
          const dg = document.createElement("button");
          dg.className = "secenek"; dg.textContent = cift[yan];
          dg.onclick = () => {
            if (!secili || secili.yan === yan) {
              secili?.dg.classList.remove("secili");
              secili = { dg, cift, yan }; dg.classList.add("secili");
              return;
            }
            const es = secili; secili = null;
            es.dg.classList.remove("secili");
            if (es.cift === cift) {
              [dg, es.dg].forEach(e => { e.disabled = true; e.classList.add("tamam"); });
              if (--kalan === 0) coz(hatasiz);
            } else {
              hatasiz = false;
              [dg, es.dg].forEach(e => { e.classList.add("yanlis"); setTimeout(() => e.classList.remove("yanlis"), 500); });
            }
          };
          kutu.append(dg);
        });
        alan.append(kutu);
      };
      sutun(0); sutun(1);
    }
  });
}

function nisanAl(panel) {
  return new Promise(coz => {
    panel.innerHTML = `
      <p class="soru">Doğru! Şimdi nişan al.</p>
      <div class="guc"><i class="hedef"></i><i class="ibre"></i></div>
      <button class="dugme buyuk">Ateş!</button>
      <p class="ipucu">İbre yeşil bölgedeyken bas, fazla puan kazan.</p>`;
    const ibre = panel.querySelector(".ibre"), dugme = panel.querySelector("button");
    const bas = performance.now(), periyot = azHareket ? 3600 : 1800;
    let yer = 0;
    const ciz = simdi => {
      if (!ibre.isConnected) return;
      const x = ((simdi - bas) % periyot) / periyot;
      yer = Math.max(0, (x < .5 ? x : 1 - x) * 200);
      ibre.style.left = `${yer}%`;
      requestAnimationFrame(ciz);
    };
    requestAnimationFrame(ciz);
    dugme.onclick = () => { panel.innerHTML = ""; coz(yer); };
    dugme.focus();
  });
}

async function at(mermi, kimden, kime, harf, parlak) {
  SES.atis();
  const s = mermi.parentNode.getBoundingClientRect();
  const orta = e => { const r = e.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2]; };
  const [x1, y1] = orta(kimden), [x2, y2] = orta(kime);
  mermi.textContent = harf; mermi.hidden = false;
  mermi.classList.toggle("parlak", parlak);
  const tepe = Math.min(y1, y2) - s.height * .45;
  const kareler = Array.from({ length: 21 }, (_, i) => {
    const p = i / 20, q = 1 - p;
    return { transform: `translate(${q * x1 + p * x2}px, ${q * q * y1 + 2 * q * p * tepe + p * p * y2}px) translate(-50%, -50%) rotate(${p * 540}deg)` };
  });
  // Süre zamanlayıcıyla ölçülür: arka plandaki sekmede animasyon olayı gelmeyebilir.
  const sure = azHareket ? 200 : 750;
  mermi.animate(kareler, { duration: sure, fill: "forwards" });
  await bekle(sure);
  mermi.hidden = true;
}

async function patlat(kutu, hedef, metin) {
  const s = kutu.parentNode.getBoundingClientRect(), r = hedef.getBoundingClientRect();
  kutu.style.left = `${r.left - s.left + r.width / 2}px`;
  kutu.style.top = `${r.top - s.top + r.height / 3}px`;
  kutu.textContent = metin; kutu.hidden = false;
  hedef.classList.add("sarsil");
  await bekle(800);
  hedef.classList.remove("sarsil"); kutu.hidden = true;
}

function aciklama(panel, soru, canBitti) {
  return new Promise(coz => {
    const hoca = canBitti ? "Canların bitti ama üzülme! Biraz dinlendin, canların yenilendi." : HOCA_SOZLERI[Math.floor(Math.random() * HOCA_SOZLERI.length)];
    panel.innerHTML = `
      <div class="hoca">
        <img src="img/hoca.webp" alt="Nasreddin Hoca">
        <div><p>${hoca}</p><p class="acikla">${yazi(soru.a)}</p><p class="ipucu">Bu soru birazdan yine gelecek.</p></div>
      </div>
      <button class="dugme">Anladım</button>`;
    const dg = panel.querySelector("button");
    dg.onclick = coz; dg.focus();
  });
}

function sonuc({ tema, yildiz, puan, hata, harfYeni, durakNo, ilk }) {
  const son = durakNo === DURAKLAR.length - 1;
  goster(`
    <div class="sonuc-kutu" style="--renk:${tema.renk}">
      <img src="img/${tema.kahraman.resim}.webp" alt="">
      <h1>${harfYeni ? "Bir harf kurtardın!" : `${rakipAdi(durakNo)} yenildi!`}</h1>
      <p>${durakNo + 1}. bölüm tamamlandı</p>
      ${harfYeni ? `<span class="harf acik dev">${tema.harf}</span>` : ""}
      ${yildizlar(yildiz, "buyuk")}
      <p>+${puan} puan${hata ? `, ${hata} yanlış` : ", hiç yanlış yok"}</p>
      ${harfler()}
      <button class="dugme" id="devam">${son ? "Belgeni al" : ilk ? "Sonraki bölüme ilerle" : "Haritaya dön"}</button>
      <button class="ince" id="tekrar">Tekrar oyna</button>
    </div>`, "sonuc");
  tikla("#devam", () => son ? belge() : harita(ilk ? durakNo : undefined));
  tikla("#tekrar", () => duello(durakNo));
}

// ---------- Karne ve belge ----------
function karne() {
  const satir = Object.entries(BECERILER).map(([k, b]) => {
    const v = kayit.beceri[k];
    const yuzde = v ? Math.round(v.dogru / v.toplam * 100) : null;
    const durum = yuzde === null ? "Henüz çalışılmadı" : yuzde >= 80 ? "Çok iyi" : yuzde >= 50 ? "Gelişiyor" : "Tekrar etmeli";
    return `<tr><td>${b.ad}</td><td>${b.kod}</td><td><span class="cubuk"><span><i style="width:${yuzde ?? 0}%"></i></span></span></td><td>${v ? `${v.dogru}/${v.toplam}` : "-"}</td><td>${durum}</td></tr>`;
  }).join("");
  goster(`
    <article class="kagit">
      <h1>Türkçe karnesi</h1>
      <p>${new Date().toLocaleDateString("tr-TR")} · ${kayit.puan} puan · ${TEMALAR.filter((_, i) => temaBitti(i)).length}/8 tema tamamlandı</p>
      <div class="tablo"><table>
        <thead><tr><th>Beceri</th><th>MEB kodu</th><th>Başarı</th><th>Doğru</th><th>Durum</th></tr></thead>
        <tbody>${satir}</tbody>
      </table></div>
      <p class="ipucu">Yalnızca soruların ilk denemeleri sayılır. Kodlar MEB İlkokul Türkçe Dersi Öğretim Programı'ndan alınmıştır.</p>
      <footer class="yazdirma">
        <button class="ince" id="geri">Haritaya dön</button>
        <button class="dugme" id="yazdir">Yazdır</button>
      </footer>
    </article>`, "kagit-ekrani");
  tikla("#geri", () => harita());
  tikla("#yazdir", () => print());
}

function belge() {
  goster(`
    <article class="kagit belge">
      ${harfler()}
      <h1>Türkçe Kahramanı Belgesi</h1>
      <p>Sekiz kahramanla birlikte Sözyutan'ı yendi ve <b>ANA DİLİM</b> sözünün bütün harflerini kurtardı.</p>
      <div class="kadro">${TEMALAR.map(t => `<img src="img/${t.kahraman.resim}.webp" alt="${t.kahraman.ad}">`).join("")}</div>
      <p>${new Date().toLocaleDateString("tr-TR")} · ${kayit.puan} puan</p>
      <footer class="yazdirma">
        <button class="ince" id="geri">Haritaya dön</button>
        <button class="dugme" id="yazdir">Yazdır</button>
      </footer>
    </article>`, "kagit-ekrani");
  tikla("#geri", () => harita());
  tikla("#yazdir", () => print());
}

harita();
document.fonts?.ready.then(() => patikaCiz()); // yazı tipi gelince yerler kayabilir
