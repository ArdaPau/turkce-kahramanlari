"use strict";

const KAYIT_ADI = "turkce-kahramanlari";
const CAN = 5;
const ekran = document.getElementById("ekran");
const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Kayıt ----------
const BOS_KAYIT = { ad: "", puan: 0, yildiz: {}, beceri: {}, seri: 0, sonGun: "" };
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

// ---------- Açılış ----------
function acilis() {
  goster(`
    <img class="acilis-hoca" src="img/hoca.webp" alt="Nasreddin Hoca">
    <form class="acilis-kutu">
      <h1>Türkçe Kahramanları</h1>
      <p>Sözyutan adlı canavar, <b>ANA DİLİM</b> sözünün sekiz harfini yuttu. Sekiz büyük kahraman harfleri geri almak için seni bekliyor.</p>
      <label for="ad">Senin adın ne?</label>
      <input id="ad" maxlength="20" autocomplete="off" required>
      <button class="dugme">Yola çık</button>
      <a class="geri-baglanti" href="index.html">Derslere dön</a>
    </form>`, "acilis");
  ekran.querySelector("form").addEventListener("submit", e => {
    e.preventDefault();
    const ad = ekran.querySelector("#ad").value.trim();
    if (!ad) return;
    kayit.ad = ad; kaydet(); harita();
  });
}

// ---------- Harita ----------
function harfler() {
  const kutu = (t, i) => `<span class="harf ${temaBitti(i) ? "acik" : ""}" style="--renk:${t.renk}">${temaBitti(i) ? t.harf : ""}</span>`;
  const h = TEMALAR.map(kutu);
  const sayi = TEMALAR.filter((_, i) => temaBitti(i)).length;
  return `<div class="harfler" role="img" aria-label="Kurtarılan harf: ${sayi} / 8">${h.slice(0, 3).join("")}<i></i>${h.slice(3).join("")}</div>`;
}

function harita() {
  const siradaki = DURAKLAR.findIndex((d, i) => acikMi(i) && !kayit.yildiz[d.id]);
  const seri = kayit.sonGun >= gun(-1) ? kayit.seri : 0;
  goster(`
    <header class="ust">
      <strong>${kacis(kayit.ad)}</strong>
      <span>${kayit.puan} puan</span>
      <span>${seri} günlük seri</span>
      <button class="ince" id="karne">Karnem</button>
      <a class="ince" href="index.html">Dersler</a>
    </header>
    ${harfler()}
    ${siradaki < 0 ? `<button class="dugme belge-ac" id="belge">Belgeni al</button>` : ""}
    <main class="yol">
      ${TEMALAR.map((tema, t) => {
        const ilk = DURAKLAR.findIndex(d => d.t === t);
        const acik = acikMi(ilk);
        return `
        <section class="tema ${acik ? "" : "kilitli"} ${t % 2 ? "ters" : ""}" style="--renk:${tema.renk}">
          <button class="tema-kahraman" data-kart="${t}" ${acik ? "" : "disabled"} aria-label="${tema.kahraman.ad} kartını aç">
            <img src="img/${tema.kahraman.resim}.webp" alt="" loading="lazy">
          </button>
          <div class="tema-bilgi">
            <small>${t + 1}. tema</small>
            <h2>${tema.ad}</h2>
            <p>${tema.kahraman.ad}</p>
            <div class="duraklar">
              ${tema.duraklar.map((_, d) => {
                const i = ilk + d, y = kayit.yildiz[`${t}-${d}`] || 0;
                return `<button class="durak ${i === siradaki ? "siradaki" : ""} ${y ? "bitti" : ""}" data-durak="${i}" ${acikMi(i) ? "" : "disabled"}>
                  ${d ? "Büyük düello" : "Alıştırma"}
                  <span class="yildizlar" aria-label="${y} yıldız">${"★".repeat(y)}<i>${"★".repeat(3 - y)}</i></span>
                </button>`;
              }).join("")}
            </div>
          </div>
        </section>`;
      }).join("")}
    </main>`, "harita");
  tikla("[data-durak]", e => kart(DURAKLAR[e.dataset.durak].t, +e.dataset.durak));
  tikla("[data-kart]", e => kart(+e.dataset.kart));
  tikla("#karne", karne);
  tikla("#belge", belge);
  ekran.querySelector(".siradaki")?.scrollIntoView({ block: "center" });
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
        ${durakNo === undefined ? "" : `<button class="dugme" id="basla">Düelloya başla</button>`}
      </footer>
    </article>`, "kart-ekrani");
  if (!turkceSes()) ekran.querySelector("#dinle").hidden = true;
  tikla("#dinle", () => oku(`${k.ad}. ${k.tanitim}`));
  tikla("#geri", harita);
  tikla("#basla", () => duello(durakNo));
}

// ---------- Düello ----------
async function duello(durakNo) {
  const { tema, sorular, id, d, t } = DURAKLAR[durakNo];
  const kuyruk = karistir(sorular);
  const ilkDeneme = new Set(sorular);
  let can = CAN, vurus = 0, hata = 0, puan = 0, bitti = false;

  goster(`
    <div class="sahne" style="--renk:${tema.renk}">
      <button class="ince cik" id="cik">Çık</button>
      <div class="cubuk canavar-can" aria-label="Sözyutan'ın gücü"><b>Sözyutan</b><span><i></i></span></div>
      <div class="canlar" aria-live="polite"></div>
      <img class="oyuncu" src="img/${tema.kahraman.resim}.webp" alt="${tema.kahraman.ad}">
      <img class="canavar" src="img/sozyutan.webp" alt="Sözyutan">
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
  if (!bitti) sonuc({ tema, yildiz, puan, hata, harfYeni: harfYeni && temaBitti(t), durakNo, d });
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

function sonuc({ tema, yildiz, puan, hata, harfYeni, durakNo }) {
  const son = durakNo === DURAKLAR.length - 1;
  goster(`
    <div class="sonuc-kutu" style="--renk:${tema.renk}">
      <img src="img/${tema.kahraman.resim}.webp" alt="">
      <h1>${harfYeni ? "Bir harf kurtardın!" : "Sözyutan kaçtı!"}</h1>
      ${harfYeni ? `<span class="harf acik dev">${tema.harf}</span>` : ""}
      <p class="yildizlar buyuk" aria-label="${yildiz} yıldız">${"★".repeat(yildiz)}<i>${"★".repeat(3 - yildiz)}</i></p>
      <p>+${puan} puan${hata ? `, ${hata} yanlış` : ", hiç yanlış yok"}</p>
      ${harfler()}
      <button class="dugme" id="devam">${son ? "Belgeni al" : "Devam et"}</button>
      <button class="ince" id="tekrar">Tekrar oyna</button>
    </div>`, "sonuc");
  tikla("#devam", son ? belge : harita);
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
      <h1>${kacis(kayit.ad)} - Türkçe karnesi</h1>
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
  tikla("#geri", harita);
  tikla("#yazdir", () => print());
}

function belge() {
  goster(`
    <article class="kagit belge">
      ${harfler()}
      <h1>Türkçe Kahramanı Belgesi</h1>
      <p class="isim">${kacis(kayit.ad)}</p>
      <p>Sekiz kahramanla birlikte Sözyutan'ı yendi ve <b>ANA DİLİM</b> sözünün bütün harflerini kurtardı.</p>
      <div class="kadro">${TEMALAR.map(t => `<img src="img/${t.kahraman.resim}.webp" alt="${t.kahraman.ad}">`).join("")}</div>
      <p>${new Date().toLocaleDateString("tr-TR")} · ${kayit.puan} puan</p>
      <footer class="yazdirma">
        <button class="ince" id="geri">Haritaya dön</button>
        <button class="dugme" id="yazdir">Yazdır</button>
      </footer>
    </article>`, "kagit-ekrani");
  tikla("#geri", harita);
  tikla("#yazdir", () => print());
}

kayit.ad ? harita() : acilis();
