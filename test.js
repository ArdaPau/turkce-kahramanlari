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
console.log(`Tamam: ${TEMALAR.length} tema, ${sayi} soru`);
