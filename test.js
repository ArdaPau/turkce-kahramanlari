// İçerik denetimi. Çalıştır: node test.js
const assert = require("node:assert");
const fs = require("node:fs");
const MUFREDAT = require("./mufredat.js");
const { BECERILER, TEMALAR } = require("./icerik.js");

assert.equal(TEMALAR.map(t => t.harf).join(""), "ANADİLİM");
assert(fs.existsSync("img/hoca.webp") && fs.existsSync("img/sozyutan.webp"));

for (const ders of require("./dersler.js")) {
  assert(!ders.bilgi || fs.readFileSync("index.html", "utf8").includes(`<template id="${ders.bilgi}">`), `${ders.ad}: ${ders.bilgi} bulunamadı`);
  for (const dosya of [ders.sayfa, ders.resim, ders.sahneResmi].filter(Boolean)) {
    assert(fs.existsSync(dosya), `${ders.ad}: ${dosya} bulunamadı`);
  }
}

// Matematik: her soru türünün cevabı seçenekleriyle tutarlı mı?
const MATEMATIK = require("./matematik-icerik.js").dersler[0];
assert.deepEqual(MATEMATIK.haftalar.map(h => h.hafta), Array.from({ length: 36 }, (_, i) => i + 1));
let matSayi = 0;
for (const h of [...MATEMATIK.haftalar, ...MATEMATIK.ekDersler]) {
  assert(h.notlar.length, `${h.baslik}: konu anlatımı yok`);
  for (const { tip, soru, cevap, ipucu, aciklama, veri = {} } of h.sorular) {
    const yer = `Matematik ${h.hafta}. hafta: ${soru}`;
    matSayi++;
    assert(soru && ipucu && aciklama, `${yer}: soru, ipucu veya açıklama yok`);
    if (tip === "coktan_secmeli") {
      const adlar = veri.secenekler.map(s => s.ad ?? s);
      assert(adlar.includes(cevap) && new Set(adlar).size === adlar.length, `${yer}: seçenekler hatalı`);
    } else if (tip === "dogru_yanlis") assert.equal(typeof cevap, "boolean", yer);
    else if (tip === "sayi") assert(Number.isInteger(cevap) && cevap >= 0 && cevap <= 9999, `${yer}: cevap tuşlarla yazılamaz`);
    else if (tip === "boyama" || tip === "isaretleme") assert(cevap > 0 && cevap <= veri.parca, `${yer}: cevap şekle sığmıyor`);
    else if (tip === "siralama") assert.equal(new Set(cevap).size, cevap.length, `${yer}: parçalar farklı olmalı`);
    else if (tip === "eslestirme") assert.equal(new Set(cevap.map(c => c[1])).size, cevap.length, `${yer}: çiftler farklı olmalı`);
    else if (tip === "gruplama") assert(Object.values(cevap).every(g => veri.gruplar.includes(g)), `${yer}: grup yok`);
    else if (tip === "simetri") assert(cevap.every(n => n < veri.sutun * veri.satir && !veri.dolu.includes(n)), `${yer}: kare hatalı`);
    else assert(["toplama", "saat_kurma"].includes(tip), `${yer}: bilinmeyen tür ${tip}`);
    // Aritmetik açıklamalar gerçekten doğru mu? Örnek: "24 − 6 = 18"
    for (const [, sol, sag] of aciklama.matchAll(/(\d+(?: [+−×÷] \d+)+) = (\d+)(?![\d/]| [+−×÷])/g)) {
      assert.equal(eval(sol.replaceAll("−", "-").replaceAll("×", "*").replaceAll("÷", "/")), Number(sag), `${yer}: ${sol} = ${sag} yanlış`);
    }
  }
}

let sayi = 0;
for (const [t, tema] of TEMALAR.entries()) {
  assert(fs.existsSync(`img/${tema.kahraman.resim}.webp`), `${tema.kahraman.ad}: resim yok`);
  for (const soru of tema.duraklar.flat()) {
    const yer = `${tema.ad}: ${soru.s}`;
    sayi++;
    assert(BECERILER[soru.b], `${yer}: beceri yok`);
    // İstiklâl Marşı bir çıktı kodu değildir, programın 12. uygulama ilkesinde yer alır.
    const kod = BECERILER[soru.b].kod;
    assert(soru.b === "mars" || MUFREDAT[t].includes(kod), `${yer}: ${kod} bu temanın çıktılarında yok`);
    if (soru.b === "metin") assert(soru.m, `${yer}: okuma metni yok`);
    assert(soru.s && soru.a, `${yer}: soru veya açıklama yok`);
    if (soru.t === "sec" || soru.t === "dinle") {
      assert.equal(new Set([soru.d, ...soru.y]).size, 3, `${yer}: üç farklı seçenek olmalı`);
      if (soru.t === "dinle") assert(soru.m, `${yer}: dinleme metni yok`);
    } else if (soru.t === "sirala") {
      assert(new Set(soru.d).size === soru.d.length && soru.d.length > 2, `${yer}: parçalar farklı olmalı`);
    } else {
      assert.equal(soru.t, "eslestir", `${yer}: bilinmeyen tür`);
      assert.equal(new Set(soru.c.flat()).size, soru.c.length * 2, `${yer}: çiftler farklı olmalı`);
    }
  }
}
const kullanilan = new Set(TEMALAR.flatMap(t => t.duraklar.flat().map(s => s.b)));
assert.deepEqual(Object.keys(BECERILER).filter(b => !kullanilan.has(b)), [], "sorusu olmayan beceri var");
console.log(`Tamam: ${TEMALAR.length} tema, ${sayi} soru; matematikte ${matSayi} soru`);
