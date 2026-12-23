// Matematik oyunu (Yıldız Yolu). Sorular matematik-icerik.js dosyasındadır, her şey tarayıcıda çalışır.
// Hata olursa { kod, mesaj } taşıyan bir ApiHatasi fırlatır.
class ApiHatasi extends Error {
  constructor(kod, mesaj) {
    super(mesaj);
    this.kod = kod;
  }
}

const api = (() => {
const karma=(s)=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0};
const randomInt=(a,b)=>{if(b===undefined){b=a;a=0}return a+Math.floor(Math.random()*(b-a))};
// Bütün "gün" hesapları Türkiye saatine göre yapılır.
const bicim = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' });

const gun = (tarih = new Date()) => bicim.format(tarih); // 2026-12-23
const gunEkle = (g, n) => {
  const t = new Date(`${g}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
};
const gunFarki = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

const haftaBasi = (g) => {
  const haftaninGunu = (new Date(`${g}T00:00:00Z`).getUTCDay() + 6) % 7; // pazartesi = 0
  return gunEkle(g, -haftaninGunu);
};
// Oyunun kuralları. Hepsi saf fonksiyon: veritabanı yok.

const EN_COK_CAN = 5;
const CAN_DAKIKA = 20; // her 20 dakikada bir kalp yenilenir
const EN_COK_DONDURMA = 2;
const HEDEFLER = [30, 60, 100];
const LIGLER = ['Bronz', 'Gümüş', 'Altın', 'Elmas'];
const TEKRAR_GUNLERI = [1, 3, 7];

const XP = {
  ilkDeneme: 10,
  ikinciDeneme: 5,
  bilinenDers: 3,
  tekrar: 5,
  dersBitti: 20,
  hatasizDers: 10,
  hafta: 20,
  unite: 50,
  hatasizUnite: 100,
  atolye: 2,
};

/* Seviye n için gereken toplam XP: 0, 100, 300, 600, 1000, 1500 … */
const esik = (n) => 50 * n * (n - 1);
const UNVANLAR = [
  'Yıldız Çırağı',
  'Gökyüzü Gözcüsü',
  'Ay Gezgini',
  'Gezegen Kâşifi',
  'Kuyruklu Yıldız',
  'Takımyıldız Ustası',
  'Gözlemevi Bilgini',
];
function seviye(xp) {
  let no = 1;
  while (esik(no + 1) <= xp) no++;
  return { no, unvan: UNVANLAR[Math.min(UNVANLAR.length - 1, Math.floor((no - 1) / 3))], taban: esik(no), tavan: esik(no + 1) };
}

/* Kalpler zamanla kendiliğinden yenilenir; kayıtlı değer yalnızca değişince yazılır. */
function canHesapla(can, canZamani, simdi = new Date()) {
  if (can >= EN_COK_CAN) return { can: EN_COK_CAN, zaman: simdi, sonrakiDakika: null };
  const aralik = CAN_DAKIKA * 60000;
  const gecen = Math.max(0, simdi - new Date(canZamani));
  const kazanilan = Math.floor(gecen / aralik);
  if (can + kazanilan >= EN_COK_CAN) return { can: EN_COK_CAN, zaman: simdi, sonrakiDakika: null };
  return { can: can + kazanilan, zaman: new Date(simdi - (gecen % aralik)), sonrakiDakika: Math.ceil((aralik - (gecen % aralik)) / 60000) };
}

/* Günlük seri: bir gün kaçırılırsa ve seri dondurma varsa seri korunur. */
function seriIlerlet({ seri, sonGun, dondurma }, bugun) {
  if (sonGun === bugun) return { seri, dondurma, korundu: 0, yeniGun: false };
  const kacan = sonGun ? gunFarki(sonGun, bugun) - 1 : Infinity;
  const korundu = kacan > 0 && kacan <= dondurma ? kacan : 0;
  const yeni = kacan === 0 || korundu ? seri + 1 : 1;
  const kalan = dondurma - korundu;
  return { seri: yeni, dondurma: yeni % 7 === 0 ? Math.min(EN_COK_DONDURMA, kalan + 1) : kalan, korundu, yeniGun: true };
}
/* Ekranda gösterilen seri: artık kurtarılamayacaksa 0 görünür. */
const gorunenSeri = ({ seri, sonGun, dondurma }, bugun) => (sonGun && gunFarki(sonGun, bugun) - 1 <= dondurma ? seri : 0);

/* Aralıklı tekrar: doğru bildikçe 1, 3 ve 7 gün sonra sorulur; yanlışta başa döner. */
function tekrarPlanla({ kutu, sonrakiTekrar }, dogru, bugun) {
  if (!dogru) return { kutu: 0, sonrakiTekrar: gunEkle(bugun, TEKRAR_GUNLERI[0]), ogrenildi: false };
  if (sonrakiTekrar > bugun) return { kutu, sonrakiTekrar, ogrenildi: false }; // erken çözmek alıştırmadır, takvimi değiştirmez
  const yeni = kutu + 1;
  if (yeni >= TEKRAR_GUNLERI.length) return { kutu: yeni, sonrakiTekrar, ogrenildi: true };
  return { kutu: yeni, sonrakiTekrar: gunEkle(bugun, TEKRAR_GUNLERI[yeni]), ogrenildi: false };
}

const yildizHesapla = (yanlisSayisi) => (yanlisSayisi === 0 ? 3 : yanlisSayisi <= 2 ? 2 : 1);

/* Hafta sonunda ilk 3 bir üst lige çıkar; kalabalık ligde son 3 bir alt lige iner. */
function yeniLig(lig, sira, kisi) {
  if (sira <= 3) return Math.min(LIGLER.length - 1, lig + 1);
  return kisi > 6 && sira > kisi - 3 ? Math.max(0, lig - 1) : lig;
}
// Soruların öğrenciye gidecek hâlini hazırlar ve cevapları değerlendirir.
// Doğru cevap hiçbir zaman istemciye önceden gönderilmez.

function karistir(dizi, tohum) {
  const puan = (x, i) =>
    String(karma(`${tohum}:${i}:${JSON.stringify(x)}`)).padStart(10,'0');
  const sonuc = dizi
    .map((x, i) => [puan(x, i), x])
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([, x]) => x);
  const ayni = sonuc.length > 1 && sonuc.every((x, i) => x === dizi[i]);
  return ayni ? [...sonuc.slice(1), sonuc[0]] : sonuc;
}

function soruHazirla(s, tohum = '') {
  const t = `${tohum}:${s.id}`;
  const veri = { ...s.veri };
  if (s.tip === 'coktan_secmeli' && veri.secenekler.every((x) => typeof x === 'string')) veri.secenekler = karistir(veri.secenekler, t);
  if (s.tip === 'siralama') veri.ogeler = karistir(s.cevap, t);
  if (s.tip === 'gruplama') veri.ogeler = karistir(Object.keys(s.cevap), t);
  if (s.tip === 'eslestirme') {
    veri.sol = s.cevap.map(([a], i) => (typeof a === 'string' ? a : { ad: `${i + 1}. çizim`, gorsel: a.gorsel }));
    veri.sag = karistir(
      s.cevap.map(([, b]) => b),
      t,
    );
  }
  return { id: s.id, tip: s.tip, soru: s.soru, gorsel: s.gorsel, veri, dersKod: s.ders_kod };
}

const sade = (x) =>
  String(x ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.!?,’']+$/u, '');
const esitYazi = (a, b) => ['tr', 'en'].some((dil) => sade(a).toLocaleLowerCase(dil) === sade(b).toLocaleLowerCase(dil));
const ayniDizi = (a, b) => Array.isArray(a) && a.length === b.length && a.every((x, i) => x === b[i]);

const DENETLE = {
  coktan_secmeli: (c, d) => c === d,
  dogru_yanlis: (c, d) => c === d,
  sayi: (c, d) => c !== '' && Number(c) === d,
  boyama: (c, d) => c === d,
  toplama: (c, d) => c === d,
  isaretleme: (c, d) => c === d,
  saat_kurma: (c, d) => c?.saat % 12 === d.saat % 12 && c?.dakika === d.dakika,
  bosluk_doldurma: (c, d) => sade(c) !== '' && d.some((x) => esitYazi(c, x)),
  siralama: (c, d) => ayniDizi(c, d),
  eslestirme: (c, d) =>
    ayniDizi(
      c,
      d.map(([, b]) => b),
    ),
  gruplama: (c, d) => Object.keys(d).every((k) => c?.[k] === d[k]),
  simetri: (c, d) => Array.isArray(c) && c.length === d.length && d.every((x) => c.includes(x)),
};
const TIPLER = Object.keys(DENETLE);
const dogruMu = (s, cevap) => cevap != null && DENETLE[s.tip](cevap, s.cevap) === true;

/* İki seçenekli sorularda ikinci deneme anlamsızdır; diğerlerinde ipucundan sonra bir hak daha var. */
const denemeHakki = (s) => (s.tip === 'dogru_yanlis' || s.veri.secenekler?.length === 2 ? 1 : 2);

const saatYaz = ({ saat, dakika }) => `${String(saat).padStart(2, '0')}.${String(dakika).padStart(2, '0')}`;
function cevapMetni(s) {
  const d = s.cevap;
  switch (s.tip) {
    case 'dogru_yanlis':
      return d ? 'Doğru' : 'Yanlış';
    case 'sayi':
      return `${d} ${s.veri.birim ?? ''}`.trim();
    case 'bosluk_doldurma':
      return d[0];
    case 'siralama':
      return d.join(d.some((x) => x.includes(' ')) ? ' → ' : ' ');
    case 'eslestirme':
      return d.map(([a, b]) => (typeof a === 'string' ? `${a} – ${b}` : b)).join(', ');
    case 'gruplama':
      return s.veri.gruplar
        .map(
          (g) =>
            `${g}: ${Object.keys(d)
              .filter((k) => d[k] === g)
              .join(', ')}`,
        )
        .join(' • ');
    case 'saat_kurma':
      return saatYaz(d);
    case 'coktan_secmeli':
      return d;
    default:
      return null; // boyama, simetri, işaretleme: açıklama yeterli
  }
}

/* Kademeli ipucu: önce düşündüren ipucu, sonra işi kolaylaştıran ikinci ipucu. */
function ipucu(s, kademe) {
  if (kademe <= 1) return { metin: s.ipucu };
  const d = s.cevap;
  switch (s.tip) {
    case 'coktan_secmeli': {
      if (s.veri.secenekler.length < 3) return null;
      const yanlis = s.veri.secenekler.map((x) => x.ad ?? x).find((x) => x !== d);
      return { metin: 'Bir seçeneği birlikte eleyelim. Şimdi daha kolay!', ele: yanlis };
    }
    case 'sayi':
      return { metin: `Aradığın sayı ${String(d).length} basamaklı.` };
    case 'bosluk_doldurma':
      return { metin: `İlk harfi “${d[0][0]}”, ${d[0].length} harfli.` };
    case 'siralama':
      return { metin: `İlk sıraya “${d[0]}” gelir.` };
    case 'eslestirme':
      return typeof d[0][0] === 'string' ? { metin: `Birini ben söyleyeyim: ${d[0][0]} – ${d[0][1]}.` } : null;
    case 'gruplama':
      return { metin: `“${Object.keys(d)[0]}” şu gruba girer: ${Object.values(d)[0]}.` };
    default:
      return null;
  }
}
// Rozet koşulları tek bir istatistik satırı üzerinden değerlendirilir.
const ROZETLER = [
  ['ilk_yildiz', 'İlk Yıldız', 'İlk dersini bitir', (i) => i.ders >= 1],
  ['bes_hafta', '5 Hafta Tamam', '5 haftanın derslerini bitir', (i) => i.hafta >= 5],
  ['seri_3', '3 Günlük Seri', '3 gün üst üste çalış', (i) => i.en_uzun_seri >= 3],
  ['seri_7', '7 Günlük Seri', '7 gün üst üste çalış', (i) => i.en_uzun_seri >= 7],
  ['hata_avcisi', 'Hata Avcısı', 'Yanlış yaptığın 10 soruyu sonradan doğru çöz', (i) => i.duzeltilen >= 10],
  ['hatasiz', 'Kusursuz Beşli', '5 dersi üç yıldızla bitir', (i) => i.uc_yildiz >= 5],
  ['hedef', 'Hedefi Vuran', 'Günlük XP hedefine 5 gün ulaş', (i) => i.hedef_gun >= 5],
  ['sampiyon', 'Haftanın Şampiyonu', 'Haftayı liginde birinci bitir', (i) => i.birincilik >= 1],
  ['on_iki_hafta', 'Sayı Ustası', '12 haftanın derslerini bitir', (i) => i.hafta >= 12],
  ['yari_yol', 'Yolun Yarısı', '18 haftanın derslerini bitir', (i) => i.hafta >= 18],
  ['islem', 'İşlem Ustası', 'Dört işlem haftalarını da geçip 25. haftayı bitir', (i) => i.hafta >= 25],
  ['yil_sonu', '36 Hafta', 'Yılın bütün haftalarını bitir', (i) => i.hafta >= 36],
].map(([kod, ad, aciklama, kosul]) => ({ kod, ad, aciklama, kosul }));

const secim = (dizi) => dizi[randomInt(dizi.length)];
const OVGU = ['Harika!', 'Tam isabet!', 'Çok iyi düşündün!', 'Süpersin!', 'İşte bu!'];
const OVGU2 = ['Bak, ipucuyla kendin buldun!', 'Pes etmedin ve başardın!', 'Yeniden denemek işe yaradı!'];
const DESTEK = ['Harika deneme! Bir ipucuna ne dersin?', 'Çok yaklaştın. İpucuna bakıp bir daha dene.', 'Güzel düşündün, bir adım daha!'];
const ACIKLA = ['Bunu birlikte öğrenelim.', 'Yanlışlar en iyi öğretmendir.', 'Olsun! Şimdi nedenine bakalım.'];

function jimnastikSorulari(hafta) {
  const turler = ['+', '−', ...(hafta >= 18 ? ['×', '×'] : []), ...(hafta >= 21 ? ['÷', '÷'] : [])];
  const buyuk = hafta >= 15;
  return Array.from({ length: 8 }, (_, i) => {
    const t = secim(turler);
    let a = randomInt(2, 11);
    let b = randomInt(2, 11);
    let cevap;
    let ip;
    if (t === '+') {
      a = randomInt(12, buyuk ? 451 : 61);
      b = randomInt(5, buyuk ? 451 : 40);
      cevap = a + b;
      ip = 'Önce büyük basamakları topla, sonra küçükleri ekle.';
    }
    if (t === '−') {
      a = randomInt(40, buyuk ? 901 : 100);
      b = randomInt(5, a - 9);
      cevap = a - b;
      ip = 'Çıkan sayıdan eksilene doğru sayarak ilerle.';
    }
    if (t === '×') {
      cevap = a * b;
      ip = `${a} sayısını ${b} kez toplamayı düşün.`;
    }
    if (t === '÷') {
      cevap = a;
      a *= b;
      ip = `Hangi sayı ${b} ile çarpılınca ${a} eder?`;
    }
    return {
      id: `j${i}`,
      tip: 'sayi',
      soru: `${a} ${t} ${b} kaç eder?`,
      veri: { birim: '' },
      cevap,
      ipucu: ip,
      aciklama: `${a} ${t} ${b} = ${cevap}`,
      ders_kod: 'm',
    };
  });
}

/* Sunucunun yaptığı işler, tarayıcının içinde. Kurallar ve cevap denetimi sunucudaki dosyalarla aynıdır. */
const ANAHTAR = 'matematik-kahramanlari';
const DERSLER = ICERIK.dersler.map(({ kod, ad }) => ({ kod, ad }));
const KONULAR = [], SORULAR = new Map(), ICERIGI = new Map();
{
  let k = 0, s = 0;
  const ekle = (d, h, ek) => {
    const konu = { id: ++k, hafta: h.hafta, ders: d.kod, baslik: h.baslik, ek, uniteId: ICERIK.sinif.uniteler.find((u) => h.hafta >= u.ilkHafta && h.hafta <= u.sonHafta).no };
    const sorular = h.sorular.map((q) => ({ veri: {}, ...q, id: ++s, ders_kod: d.kod }));
    sorular.forEach((q) => SORULAR.set(q.id, { ...q, konu }));
    KONULAR.push(konu);
    ICERIGI.set(konu.id, { notlar: h.notlar, sorular });
  };
  for (let h = 0; h < 36; h++) ICERIK.dersler.forEach((d) => ekle(d, d.haftalar[h], false));
  ICERIK.dersler.forEach((d) => (d.ekDersler ?? []).forEach((h) => ekle(d, h, true)));
}
const ASIL = KONULAR.filter((k) => !k.ek);
let depo = { kisiler: [], etkin: null };
try { depo = JSON.parse(localStorage.getItem(ANAHTAR)) ?? depo; } catch { /* depolama kapalıysa bellekte çalışır */ }
const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(depo)); } catch { /* aynı */ } };
const hata = (kod, mesaj) => { throw new ApiHatasi(kod, mesaj); };
const ben = () => depo.kisiler.find((k) => k.eposta === depo.etkin);
const yeniKisi = (x) => ({ avatar: 0, xp: 0, can: 5, canZamani: Date.now(), kalpAcik: true, kilitsiz: false, seri: 0, enUzun: 0, sonGun: null, dondurma: 1, hedef: 60, lig: 0, yildiz: {}, cevap: [], hatalar: {}, gunluk: {}, rozet: [], odul: [], gecmis: [], ...x });

// Üyelik yok, isim sorulmaz: tek öğrenci vardır ve kaydı bu tarayıcıda durur.
if (!depo.kisiler?.length) depo = { kisiler: [yeniKisi({ ad: 'Kâşif', eposta: 'bu-cihaz' })], etkin: 'bu-cihaz' };

/* ---- lig: örnek öğrenciler ve bu cihazdaki hesaplar ---- */
const ORNEKLER = [['Zeynep', 'Emir', 'Defne', 'Yusuf', 'Asya', 'Kerem', 'Ela', 'Mert'], ['Nil', 'Can', 'Duru', 'Ömer', 'Ada', 'Kaan', 'Lina', 'Ali'], ['Eylül', 'Mete', 'Azra', 'Poyraz', 'Masal', 'Aras', 'Beren', 'Efe'], ['İpek', 'Bora', 'Melis', 'Deniz', 'Öykü', 'Çınar', 'Selin', 'Uras']];
const gunlerArasi = (a, b) => { const o = []; for (let g = a; g <= b; g = gunEkle(g, 1)) o.push(g); return o; };
const ornekXp = (ad, i, lig, g) => { const zar = karma(ad + g) % 256; return zar < 60 ? 0 : Math.round((zar / 5 + 15) * (0.5 + (i + lig) / 9)); };
const haftaXp = (k, bas, son) => gunlerArasi(bas, son).reduce((t, g) => t + (k.gunluk[g]?.xp ?? 0), 0);
function ligSirala(lig, bas, son) {
  const satir = [...ORNEKLER[lig].map((ad, i) => ({ ad, avatar: i % 6, ornek: true, xp: gunlerArasi(bas, son).reduce((t, g) => t + ornekXp(ad, i, lig, g), 0) })),
    ...depo.kisiler.filter((k) => k.lig === lig).map((k) => ({ ad: k.ad, avatar: k.avatar, ornek: false, eposta: k.eposta, xp: haftaXp(k, bas, son) }))];
  return satir.sort((a, b) => b.xp - a.xp).map((s, i) => ({ ...s, sira: i + 1 }));
}
function haftayiKapat(k) {
  const bu = haftaBasi(gun()), gecen = gunEkle(bu, -7);
  if (k.kapananHafta === undefined) k.kapananHafta = gecen;
  if (k.kapananHafta >= gecen) return;
  k.kapananHafta = gecen;
  const t = ligSirala(k.lig, gecen, gunEkle(bu, -1)), s = t.find((x) => x.eposta === k.eposta);
  if (!s.xp) return;
  k.gecmis.push({ hafta: gecen, lig: k.lig, sira: s.sira, xp: s.xp });
  k.lig = yeniLig(k.lig, s.sira, t.length);
}

/* ---- öğrenci durumu ---- */
function ogrenci(k) {
  const bugun = gun(), b = k.gunluk[bugun] ?? { xp: 0, dogru: 0, ders: 0 }, can = canHesapla(k.can, k.canZamani), sb = { seri: k.seri, sonGun: k.sonGun, dondurma: k.dondurma };
  const acik = Object.values(k.hatalar).filter((h) => !h.ogrenildi);
  return { ad: k.ad, eposta: k.eposta, avatar: k.avatar, sinif: { no: ICERIK.sinif.no, ad: ICERIK.sinif.ad, kademe: ICERIK.sinif.kademe }, xp: k.xp, seviye: seviye(k.xp),
    can: { acik: k.kalpAcik, sayi: can.can, enCok: EN_COK_CAN, sonrakiDakika: can.sonrakiDakika },
    seri: { gun: gorunenSeri(sb, bugun), enUzun: k.enUzun, dondurma: k.dondurma, bugunTamam: k.sonGun === bugun }, bugun: { ...b, hedef: k.hedef },
    hatalar: { toplam: acik.length, bugun: acik.filter((h) => h.sonrakiTekrar <= bugun).length }, kilitsiz: k.kilitsiz,
    rozetler: ROZETLER.map((r) => ({ kod: r.kod, ad: r.ad, aciklama: r.aciklama, var: k.rozet.includes(r.kod) })) };
}
function xpEkle(k, xp, { dogru = 0, ders = 0 } = {}) {
  const bugun = gun(), s = seriIlerlet({ seri: k.seri, sonGun: k.sonGun, dondurma: k.dondurma }, bugun);
  k.xp += xp; k.seri = s.seri; k.enUzun = Math.max(k.enUzun, s.seri); k.sonGun = bugun; k.dondurma = s.dondurma;
  const g = (k.gunluk[bugun] ??= { xp: 0, dogru: 0, ders: 0 });
  g.xp += xp; g.dogru += dogru; g.ders += ders;
  return s;
}
function canDegistir(k, fark) {
  const c = canHesapla(k.can, k.canZamani);
  if (!k.kalpAcik) return c.can;
  k.can = Math.min(EN_COK_CAN, Math.max(0, c.can + fark)); k.canZamani = c.zaman.getTime();
  return k.can;
}
function rozetBak(k) {
  const h = Object.values(k.hatalar);
  const i = { en_uzun_seri: k.enUzun, ders: Object.keys(k.yildiz).length, uc_yildiz: Object.values(k.yildiz).filter((y) => y === 3).length, hafta: k.odul.filter((o) => o.startsWith('hafta:')).length, duzeltilen: h.filter((x) => x.kutu > 0 || x.ogrenildi).length, hedef_gun: Object.values(k.gunluk).filter((g) => g.xp >= k.hedef).length, birincilik: k.gecmis.filter((g) => g.sira === 1).length };
  return ROZETLER.filter((r) => !k.rozet.includes(r.kod) && r.kosul(i)).map((r) => (k.rozet.push(r.kod), r.ad));
}
const hafta1 = (h) => ASIL.find((k) => k.hafta === h && k.ders === 'm').id;
function harita(k) {
  const konular = KONULAR.map((n) => { const yildiz = k.yildiz[n.id] ?? 0; return { ...n, yildiz, durum: yildiz ? 'tamam' : k.kilitsiz || n.hafta === 1 || k.yildiz[hafta1(n.hafta - 1)] ? 'aktif' : 'kilitli' }; });
  const asil = konular.filter((n) => !n.ek), biten = asil.filter((n) => n.yildiz).length;
  const siradaki = asil.find((n) => n.ders === 'm' && !n.yildiz) ?? asil.find((n) => !n.yildiz);
  const uniteler = ICERIK.sinif.uniteler.map((u) => { const bitti = asil.filter((n) => n.uniteId === u.no && n.ders === 'm').every((n) => n.yildiz); return { ...u, id: u.no, bitti, hikaye: bitti ? u.hikaye : null }; });
  return { dersler: DERSLER, atolyeler: k.odul.filter((o) => o.startsWith('atolye:')).map((o) => o.slice(7)), uniteler, konular, biten, toplam: asil.length, yuzde: Math.round((biten / asil.length) * 100), siradaki: siradaki?.id ?? null };
}

/* ---- çalışmalar ---- */
const calismalar = new Map();
let calismaNo = 0;
function baslat(k, { tur, konuId }) {
  let sorular, konu = null, notlar = [];
  if (tur === 'ders') {
    const d = harita(k).konular.find((x) => x.id === konuId) ?? hata('YOK', 'Bu dersi bulamadım.');
    if (d.durum === 'kilitli') hata('KILITLI', `Önce ${d.hafta - 1}. haftanın matematik yıldızını yak, bu ders açılsın.`);
    if (k.kalpAcik && canHesapla(k.can, k.canZamani).can === 0) hata('KALP_YOK', 'Kalplerin dinleniyor.');
    ({ notlar, sorular } = ICERIGI.get(konuId));
    konu = { id: d.id, baslik: d.baslik, hafta: d.hafta, ders: d.ders, ek: d.ek };
  } else if (tur === 'tekrar') {
    sorular = Object.entries(k.hatalar).filter(([, h]) => !h.ogrenildi).sort((a, b) => (a[1].sonrakiTekrar < b[1].sonrakiTekrar ? -1 : a[1].sonrakiTekrar > b[1].sonrakiTekrar ? 1 : b[1].yanlis - a[1].yanlis)).slice(0, 8).map(([id]) => SORULAR.get(Number(id)));
    if (!sorular.length) hata('BOS', 'Hata kutun bomboş. Tebrikler!');
  } else sorular = jimnastikSorulari(Math.max(0, ...ASIL.filter((x) => x.ders === 'm' && k.yildiz[x.id]).map((x) => x.hafta)) + 1);
  const id = `c${++calismaNo}`;
  calismalar.set(id, { id, tur, konu, sorular, deneme: {}, kapandi: {}, ipucu: {}, dogru: 0, yanlis: 0, xp: 0 });
  return { id, tur, konu, notlar, sorular: sorular.map((s) => soruHazirla(s, id + Date.now())) };
}
function ipucuVer(c, s) {
  const kademe = Math.min(2, (c.ipucu[s.id] = (c.ipucu[s.id] ?? 0) + 1));
  return { kademe, ...(ipucu(s, kademe) ?? ipucu(s, 1)), devamiVar: kademe === 1 && ipucu(s, 2) !== null };
}
function cevapla(k, c, s, cevap) {
  if (c.kapandi[s.id]) hata('CEVAPLANDI', 'Bu soruyu zaten bitirdik.');
  const deneme = (c.deneme[s.id] = (c.deneme[s.id] ?? 0) + 1), dogru = dogruMu(s, cevap), kapandi = dogru || deneme >= denemeHakki(s), bugun = gun();
  if (kapandi) c.kapandi[s.id] = true;
  let can = null, xp = 0, seri = null;
  if (c.tur !== 'jimnastik') {
    k.cevap.push([s.id, dogru ? 1 : 0, deneme, bugun]);
    if (c.tur === 'tekrar' && kapandi) {
      const h = k.hatalar[s.id], p = tekrarPlanla(h, dogru && deneme === 1, bugun);
      Object.assign(h, { kutu: p.kutu, sonrakiTekrar: p.sonrakiTekrar, ogrenildi: p.ogrenildi, yanlis: h.yanlis + (dogru ? 0 : 1) });
      if (dogru) can = canDegistir(k, 1);
    }
    if (c.tur === 'ders' && !dogru && deneme === 1) k.hatalar[s.id] = { ...tekrarPlanla({}, false, bugun), yanlis: (k.hatalar[s.id]?.yanlis ?? 0) + 1 };
    if (c.tur === 'ders' && !dogru && kapandi) can = canDegistir(k, -1);
  }
  if (dogru) {
    xp = c.tur !== 'ders' ? XP.tekrar : k.yildiz[c.konu.id] ? XP.bilinenDers : deneme === 1 ? XP.ilkDeneme : XP.ikinciDeneme;
    seri = xpEkle(k, xp, { dogru: 1 });
    c.dogru++; c.xp += xp;
  } else if (deneme === 1) c.yanlis++;
  const ortak = { dogru, kapandi, xp, can, seri: seri?.yeniGun ? seri : null };
  if (dogru) return { ...ortak, baslik: secim(deneme === 1 ? OVGU : OVGU2), aciklama: s.aciklama };
  if (!kapandi) { c.ipucu[s.id] ??= 1; return { ...ortak, baslik: secim(DESTEK), ipucu: s.ipucu, ipucuDevami: ipucu(s, 2) !== null }; }
  return { ...ortak, baslik: secim(ACIKLA), dogruCevap: cevapMetni(s), aciklama: s.aciklama };
}
function bitir(k, c) {
  if (!c.sorular.every((s) => c.kapandi[s.id])) hata('EKSIK', 'Cevaplanmamış soru var.');
  if (c.bitti) hata('CEVAPLANDI', 'Bu çalışma zaten bitti.');
  c.bitti = true;
  const haberler = [], once = k.gunluk[gun()]?.xp ?? 0, xp0 = k.xp;
  let ek = 0, yildiz = null;
  if (c.tur === 'ders') {
    yildiz = yildizHesapla(c.yanlis);
    if (!k.yildiz[c.konu.id]) ek += XP.dersBitti + (c.yanlis ? 0 : XP.hatasizDers);
    k.yildiz[c.konu.id] = Math.max(k.yildiz[c.konu.id] ?? 0, yildiz);
    if (!c.konu.ek) {
      const odul = (kod, xp, metin, tur) => { if (k.odul.includes(kod)) return; k.odul.push(kod); ek += xp; haberler.push({ tur, metin: xp ? `${metin} ${xp} XP daha kazandın.` : metin }); };
      const u = ICERIK.sinif.uniteler.find((x) => c.konu.hafta >= x.ilkHafta && c.konu.hafta <= x.sonHafta), un = ASIL.filter((x) => x.uniteId === u.no);
      if (un.filter((x) => x.hafta === c.konu.hafta).every((x) => k.yildiz[x.id])) odul(`hafta:${c.konu.hafta}`, XP.hafta, `${c.konu.hafta}. hafta tamam!`, 'hafta');
      if (un.every((x) => k.yildiz[x.id])) odul(`unite:${u.no}`, XP.unite, `“${u.ad}” ünitesi bitti!`, 'unite');
      if (un.every((x) => k.yildiz[x.id] === 3)) odul(`unite-hatasiz:${u.no}`, XP.hatasizUnite, `“${u.ad}” ünitesinin bütün dersleri üç yıldız!`, 'unite');
      if (un.filter((x) => x.ders === 'm').every((x) => k.yildiz[x.id])) odul(`hikaye:${u.no}`, 0, `Hikâye açıldı! ${u.hikaye}`, 'hikaye');
    }
  }
  if (c.tur === 'jimnastik') canDegistir(k, 1);
  xpEkle(k, ek, { ders: c.tur === 'ders' ? 1 : 0 });
  rozetBak(k).forEach((ad) => haberler.push({ tur: 'rozet', metin: `Yeni rozet: ${ad}` }));
  const b = ogrenci(k);
  if (b.seviye.no > seviye(xp0 - c.xp).no) haberler.push({ tur: 'seviye', metin: `${b.seviye.no}. seviyeye ulaştın: ${b.seviye.unvan}!` });
  if (b.bugun.xp >= k.hedef && once - c.xp < k.hedef) haberler.push({ tur: 'hedef', metin: 'Bugünkü XP hedefine ulaştın!' });
  return { tur: c.tur, konu: c.konu, yildiz, xp: c.xp + ek, dogru: c.dogru, toplam: c.sorular.length, yanlis: c.yanlis, haberler, ben: b };
}

/* ---- rapor ---- */
function rapor(k) {
  const bugun = gun(), ilk = gunEkle(bugun, -6), birinci = k.cevap.filter((c) => c[2] === 1 && SORULAR.has(c[0]));
  const oran = (l) => (l.length ? Math.round((100 * l.filter((c) => c[1]).length) / l.length) : null), konuOf = (c) => SORULAR.get(c[0]).konu;
  const grup = new Map();
  birinci.filter((c) => c[3] >= ilk).forEach((c) => { const n = konuOf(c); if (!grup.has(n.id)) grup.set(n.id, { ...n, l: [] }); grup.get(n.id).l.push(c); });
  const kon = [...grup.values()].filter((g) => g.l.length >= 3).map(({ l, ...g }) => ({ ...g, soru: l.length, yuzde: oran(l) }));
  const gel = new Map();
  Object.entries(k.hatalar).filter(([, h]) => h.kutu > 0 || h.ogrenildi).forEach(([id]) => { const n = SORULAR.get(Number(id)).konu; gel.set(n.id, { baslik: n.baslik, ders: n.ders, adet: (gel.get(n.id)?.adet ?? 0) + 1 }); });
  return { ozet: { cevap: birinci.length, yuzde: oran(birinci) },
    dersler: DERSLER.map((d) => ({ ...d, hafta: ASIL.filter((x) => x.ders === d.kod && k.yildiz[x.id]).length, yuzde: oran(birinci.filter((c) => konuOf(c).ders === d.kod)) })),
    gunler: gunlerArasi(ilk, bugun).map((g) => ({ gun: g, xp: k.gunluk[g]?.xp ?? 0, dogru: k.gunluk[g]?.dogru ?? 0 })),
    uniteler: ICERIK.sinif.uniteler.map((u) => { const l = ASIL.filter((x) => x.uniteId === u.no); return { no: u.no, ad: u.ad, toplam: l.length, biten: l.filter((x) => k.yildiz[x.id]).length, yuzde: oran(birinci.filter((c) => konuOf(c).uniteId === u.no)) }; }),
    haftalar: Array.from({ length: 36 }, (_, i) => ({ hafta: i + 1, toplam: ASIL.filter((x) => x.hafta === i + 1).length, biten: ASIL.filter((x) => x.hafta === i + 1 && k.yildiz[x.id]).length })),
    gelisen: [...gel.values()].sort((a, b) => b.adet - a.adet).slice(0, 4),
    guclu: kon.filter((x) => x.yuzde >= 85).sort((a, b) => b.yuzde - a.yuzde || b.soru - a.soru).slice(0, 5), gelisecek: kon.filter((x) => x.yuzde <= 75).sort((a, b) => a.yuzde - b.yuzde).slice(0, 5) };
}

/* ---- adresler ---- */
function yonlendir(yol, yontem, g = {}) {
  const k = ben();
  haftayiKapat(k);
  if (yol === '/ben') {
    if (yontem === 'PATCH') { if ('avatar' in g) k.avatar = g.avatar; if ('gunlukHedef' in g) k.hedef = g.gunlukHedef; if ('kalpAcik' in g) k.kalpAcik = g.kalpAcik; if ('kilitsiz' in g) k.kilitsiz = g.kilitsiz; }
    return ogrenci(k);
  }
  if (yol === '/harita') return harita(k);
  if (yol === '/rapor') return rapor(k);
  if (yol === '/hatalar') {
    const l = Object.entries(k.hatalar);
    return { bugun: gun(), ogrenilen: l.filter(([, h]) => h.ogrenildi).length, hatalar: l.filter(([, h]) => !h.ogrenildi).map(([id, h]) => { const s = SORULAR.get(Number(id)); return { id: s.id, soru: s.soru, tip: s.tip, ders: s.konu.ders, baslik: s.konu.baslik, hafta: s.konu.hafta, kutu: h.kutu, sonrakiTekrar: h.sonrakiTekrar }; }).sort((a, b) => (a.sonrakiTekrar < b.sonrakiTekrar ? -1 : 1)) };
  }
  if (yol === '/lig') {
    const bas = haftaBasi(gun()), t = ligSirala(k.lig, bas, gun()), s = t.find((x) => x.eposta === k.eposta), son = k.gecmis.at(-1);
    return { lig: { no: k.lig, ad: LIGLER[k.lig], hepsi: LIGLER }, bitis: gunEkle(bas, 7), kisi: t.length, siram: s.sira, gecenHafta: son ? { ...son, lig: LIGLER[son.lig] } : null, satirlar: t.slice(0, 20).map(({ eposta, ...x }) => ({ ...x, ben: eposta === k.eposta })) };
  }
  if (yol === '/atolye') { if (g.bitti && !k.odul.includes(`atolye:${g.kod}`)) k.odul.push(`atolye:${g.kod}`); const a = `${gun()}`; if (k.atolyeGun !== a) { k.atolyeGun = a; k.atolye = 0; } if (++k.atolye > 15) return { xp: 0 }; xpEkle(k, XP.atolye); return { xp: XP.atolye }; }
  if (yol === '/calisma') return baslat(k, g);
  const [, , id, is] = yol.split('/'), c = calismalar.get(id) ?? hata('SURESI_DOLDU', 'Bu çalışmaya uzun ara verdik. Yeniden başlatalım mı?');
  const s = c.sorular.find((x) => x.id === g.soruId);
  return is === 'ipucu' ? ipucuVer(c, s) : is === 'cevap' ? cevapla(k, c, s, g.cevap) : bitir(k, c);
}
return async (yol, { yontem = 'GET', govde } = {}) => { const r = yonlendir(yol, yontem, govde); if (yontem !== 'GET') kaydet(); return structuredClone(r); };

})();
const gonder = (yol, govde = {}) => api(yol, { yontem: 'POST', govde });

// Soru ve ders notlarında kullanılan SVG çizimler. Dış kütüphane kullanılmaz.
/* ---------- yardımcılar ---------- */
const SEL =
  'M50 2 64 16.200 84 16 83.800 36 98 50 83.800 64 84 84 64 83.800 50 98 36 83.800 16 84 16.200 64 2 50 16.200 36 16 16 36 16.200z';
const $ = (s) => document.querySelector(s),
  dizi = (n) => [...Array(n).keys()],
  C = { k: 'var(--k2)', t: 'var(--t2)', m: 'var(--dolu)', c: 'var(--ink)', z: 'var(--cizgi)' };
const SAYI = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on'],
  DE = { 2: 'ikide', 3: 'üçte', 4: 'dörtte', 5: 'beşte', 6: 'altıda', 7: 'yedide', 8: 'sekizde', 9: 'dokuzda', 10: 'onda', 100: 'yüzde' };
const oku = (a, b) => (DE[b] || b + ' bölü') + ' ' + (SAYI[a] || a);
const T = (s) =>
  s.replace(/\{(\d+)\/(\d+)\}/g, (_, a, b) => `<span class="kes" role="img" aria-label="${oku(a, b)}"><i>${a}</i><i>${b}</i></span>`);
const svg = (w, h, ic, px) => `<svg viewBox="0 0 ${w} ${h}" width="${px || w}" aria-hidden="true">${ic}</svg>`;
/* ---------- görseller ---------- */
const pasta = (n, dolu, act) => {
  const f = typeof dolu == 'function' ? dolu : (i) => i < dolu;
  return svg(
    200,
    200,
    dizi(n)
      .map((i) => {
        const p = (j) => {
          const t = (j / n) * 2 * Math.PI - Math.PI / 2;
          return `${100 + 92 * Math.cos(t)} ${100 + 92 * Math.sin(t)}`;
        };
        return `<path d="M100 100L${p(i)}A92 92 0 ${n < 2 ? 1 : 0} 1 ${p(i + 1)}Z" fill="${f(i) ? C.m : 'var(--kart)'}" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round" ${act ? `data-act="hucre" data-n="${i}" data-k="h${i}" role="button" tabindex="0" aria-label="${i + 1}. dilim" aria-pressed="${f(i)}" style="cursor:pointer"` : ''}/>`;
      })
      .join(''),
    210,
  );
};
const izgara = (r, c, dolu, px) => {
  const f = typeof dolu == 'function' ? dolu : (i) => i < dolu;
  return svg(
    c * 24 + 4,
    r * 24 + 4,
    dizi(r * c)
      .map((i) => {
        const v = f(i);
        return v === null
          ? ''
          : `<rect x="${2 + (i % c) * 24}" y="${2 + ((i / c) | 0) * 24}" width="24" height="24" fill="${v ? C.m : 'var(--kart)'}" stroke="var(--ink)" stroke-width="1.6"/>`;
      })
      .join(''),
    px || c * 36,
  );
};
const alanS = (r, c) =>
  svg(
    124,
    80,
    dizi(r * c)
      .map(
        (i) =>
          `<rect x="${62 - c * 12 + (i % c) * 24}" y="${40 - r * 12 + ((i / c) | 0) * 24}" width="24" height="24" fill="${C.m}" stroke="var(--ink)" stroke-width="1.6"/>`,
      )
      .join(''),
  );
const cubuk = (n, k) =>
  svg(
    320,
    70,
    dizi(n)
      .map(
        (i) =>
          `<rect x="${4 + (i * 312) / n}" y="6" width="${312 / n}" height="56" fill="${i < k ? C.m : 'var(--kart)'}" stroke="var(--ink)" stroke-width="3"/>`,
      )
      .join(''),
    340,
  );
const kume = (satir, sutun, k) =>
  svg(
    sutun * 30 + 8,
    satir * 30 + 8,
    dizi(satir * sutun)
      .map(
        (i) =>
          `<circle cx="${19 + (i % sutun) * 30}" cy="${19 + ((i / sutun) | 0) * 30}" r="11" fill="${((i / sutun) | 0) < k ? C.m : C.k}"/>`,
      )
      .join(''),
    sutun * 40,
  );
const saat = (h, m, px = 220) => {
  const el = (a, u, w, r) =>
      `<line data-tw="kol${w}" style="transform-origin:100px 100px;transform:rotate(${a}deg)" x1="100" y1="100" x2="100" y2="${100 - u}" stroke="${r}" stroke-width="${w}" stroke-linecap="round"/>`,
    R = Math.PI / 180;
  return svg(
    200,
    200,
    `<circle cx="100" cy="100" r="94" fill="var(--kart)" stroke="${C.t}" stroke-width="8"/>` +
      dizi(60)
        .map((i) => {
          const a = i * 6 * R,
            q = i % 5 ? 82 : 78;
          return `<line x1="${100 + 86 * Math.sin(a)}" y1="${100 - 86 * Math.cos(a)}" x2="${100 + q * Math.sin(a)}" y2="${100 - q * Math.cos(a)}" stroke="var(--ink)" stroke-width="${i % 5 ? 1 : 2.5}"/>`;
        })
        .join('') +
      dizi(12)
        .map((i) => {
          const a = (i + 1) * 30 * R;
          return `<text x="${100 + 66 * Math.sin(a)}" y="${106 - 66 * Math.cos(a)}" text-anchor="middle" font-size="17" font-weight="700" fill="var(--ink)">${i + 1}</text>`;
        })
        .join('') +
      el((h % 12) * 30 + m / 2, 38, 9, C.m) +
      el(m * 6, 58, 5.5, C.k) +
      `<circle cx="100" cy="100" r="7" fill="var(--ink)"/>`,
    px,
  );
};
const ok = (x, y, d) => `<path d="M${x} ${y}l${-9 * d} -6v12z" fill="${C.k}"/>`,
  nk = (x, y, a = '') =>
    `<circle cx="${x}" cy="${y}" r="5" fill="${C.m}"/>` +
    (a ? `<text x="${x}" y="${y - 11}" text-anchor="middle" font-size="16" font-weight="700" fill="var(--ink)">${a}</text>` : '');
const cz = (x1, y1, x2, y2) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.k}" stroke-width="4" stroke-linecap="round"/>`;
const CIZ = {
  dogru: cz(12, 34, 128, 34) + ok(134, 34, 1) + ok(6, 34, -1) + nk(45, 34, 'A') + nk(95, 34, 'B'),
  isin: cz(20, 34, 128, 34) + ok(134, 34, 1) + nk(20, 34, 'A') + nk(85, 34, 'B'),
  parca: cz(24, 34, 116, 34) + nk(24, 34, 'A') + nk(116, 34, 'B'),
  aci:
    cz(24, 54, 120, 54) +
    cz(24, 54, 98, 8) +
    `<path d="M52 54A28 28 0 0 0 48 39" fill="none" stroke="${C.m}" stroke-width="4"/>` +
    nk(24, 54),
  nokta: nk(70, 38, 'A'),
  yatay: cz(20, 34, 120, 34) + nk(20, 34) + nk(120, 34),
  dikey: cz(70, 6, 70, 62) + nk(70, 6) + nk(70, 62),
  egik: cz(30, 56, 110, 10) + nk(30, 56) + nk(110, 10),
};
const ciz = (k, px = 140) => svg(140, 68, CIZ[k], px);
const SEK = {
  u: (x) => `<path d="M${x + 18} 4 ${x + 34} 34H${x + 2}z" fill="${C.m}"/>`,
  a: (x) => `<path d="M${x + 18} 34 ${x + 34} 4H${x + 2}z" fill="${C.t}"/>`,
  k: (x) => `<rect x="${x + 4}" y="5" width="28" height="28" rx="2" fill="${C.k}"/>`,
  y: (x) => `<circle cx="${x + 18}" cy="19" r="15" fill="${C.t}"/>`,
  r: (x) => `<rect x="${x + 4}" y="5" width="28" height="28" rx="2" fill="${C.m}"/>`,
  b: (x) => `<rect x="${x + 4}" y="5" width="28" height="28" rx="2" fill="${C.k}"/>`,
  '?': (x) =>
    `<rect x="${x + 3}" y="4" width="30" height="30" rx="5" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 4"/><text x="${x + 18}" y="26" text-anchor="middle" font-size="20" font-weight="700" fill="var(--ink)">?</text>`,
};
const sira = (s) => svg(s.length * 38, 38, [...s].map((c, i) => SEK[c](i * 38)).join(''), s.length * 50);
const dose = (t) =>
  svg(
    100,
    76,
    t == 'kare'
      ? dizi(12)
          .map(
            (i) =>
              `<rect x="${2 + (i % 4) * 24}" y="${2 + ((i / 4) | 0) * 24}" width="24" height="24" fill="${(i + ((i / 4) | 0)) % 2 ? C.t : C.k}" stroke="var(--kart)" stroke-width="1.500"/>`,
          )
          .join('')
      : t == 'daire'
        ? dizi(12)
            .map((i) => `<circle cx="${14 + (i % 4) * 24}" cy="${14 + ((i / 4) | 0) * 24}" r="11.500" fill="${C.t}"/>`)
            .join('')
        : dizi(6)
            .map(
              (i) =>
                `<path transform="translate(${18 + (i % 3) * 32} ${20 + ((i / 3) | 0) * 36})" d="M0-15 4-5 15-5 6 2 10 13 0 6-10 13-6 2-15-5-4-5z" fill="${C.m}"/>`,
            )
            .join(''),
  );
const et = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="16" font-weight="700" fill="var(--ink)">${s}</text>`;
const kenar = (t, e) =>
  svg(
    240,
    150,
    t == 'u'
      ? `<path d="M120 22 190 122H50z" fill="none" stroke="${C.k}" stroke-width="5" stroke-linejoin="round"/>` +
          et(66, 70, e[0]) +
          et(176, 70, e[1]) +
          et(120, 144, e[2])
      : t == 'k'
        ? `<rect x="75" y="20" width="90" height="90" fill="none" stroke="${C.k}" stroke-width="5"/>` + et(120, 132, e[0])
        : `<rect x="50" y="26" width="140" height="76" fill="none" stroke="${C.k}" stroke-width="5"/>` +
          et(120, 18, e[0]) +
          et(120, 124, e[0]) +
          et(24, 69, e[1]) +
          et(216, 69, e[1]),
    290,
  );
const cetvel = (n, k, act) =>
  svg(
    n * 28 + 28,
    96,
    `<rect x="2" y="42" width="${n * 28 + 24}" height="50" rx="6" fill="#ffd27a"/>` +
      dizi(n * 2 + 1)
        .map((i) => `<line x1="${14 + i * 14}" x2="${14 + i * 14}" y1="42" y2="${i % 2 ? 50 : 56}" stroke="#3b2a08" stroke-width="2"/>`)
        .join('') +
      dizi(n + 1)
        .map((i) => `<text x="${14 + i * 28}" y="76" text-anchor="middle" font-size="15" font-weight="700" fill="#3b2a08">${i}</text>`)
        .join('') +
      (act
        ? (k ? `<line x1="14" x2="${14 + k * 28}" y1="24" y2="24" stroke="${C.m}" stroke-width="6"/>` + nk(14 + k * 28, 24) : '') +
          nk(14, 24) +
          dizi(n)
            .map(
              (i) =>
                `<rect x="${28 + i * 28}" y="0" width="28" height="96" fill="transparent" data-act="nok" data-n="${i + 1}" data-k="n${i + 1}" role="button" tabindex="0" aria-label="${i + 1} santimetre" style="cursor:pointer"/>`,
            )
            .join('')
        : `<path d="M14 14h${k * 28 - 24}l24 10-24 10H14z" fill="${C.m}"/><path d="M${14 + k * 28 - 24} 14l24 10-24 10z" fill="#f2c49b"/><rect x="14" y="14" width="16" height="20" fill="${C.t}"/>`),
    460,
  );
const dogruS = (n, k) =>
  svg(
    360,
    92,
    cz(16, 46, 344, 46) +
      dizi(n + 1)
        .map((i) => {
          const x = 20 + (i * 320) / n;
          return (
            `<line x1="${x}" x2="${x}" y1="${i % n ? 38 : 32}" y2="${i % n ? 54 : 60}" stroke="var(--ink)" stroke-width="3"/>` +
            (i % n ? '' : et(x, 84, i ? 1 : 0)) +
            (k === i ? nk(x, 46) : '') +
            `<rect x="${x - 16}" y="0" width="32" height="92" fill="transparent" data-act="nok" data-n="${i}" data-k="n${i}" role="button" tabindex="0" aria-label="${i}. çizgi" style="cursor:pointer"/>`
          );
        })
        .join(''),
    460,
  );
const terazi = (sol, top) => {
  const d = Math.max(-12, Math.min(12, ((top - sol) / sol) * 14)),
    s = Math.sin((d * Math.PI) / 180) * 95,
    kefe = (x, y, ic) =>
      `<g data-tw="kefe${x}" style="transform:translate(${x}px,${y}px)"><path d="M0 0-34 44M0 0 34 44" stroke="var(--ink)" stroke-width="2"/><path d="M-42 44h84q-8 20-42 20t-42-20z" fill="${C.t}"/>${ic}</g>`;
  return svg(
    280,
    190,
    `<path d="M134 40h12v130h-12z" fill="${C.k}"/><path d="M92 170h96v12H92z" fill="${C.k}"/><g data-tw="kiris" style="transform-origin:140px 40px;transform:rotate(${d}deg)"><rect x="42" y="35" width="196" height="10" rx="5" fill="${C.k}"/></g><circle cx="140" cy="40" r="10" fill="${C.m}"/>` +
      kefe(
        45,
        40 - s,
        `<rect x="-26" y="16" width="52" height="28" rx="4" fill="#ffb45e"/><text y="36" text-anchor="middle" font-size="15" font-weight="700" fill="#3b2a08">${sol} g</text>`,
      ) +
      kefe(
        235,
        40 + s,
        top
          ? `<path d="M-20 44l5-26h30l5 26z" fill="${C.m}"/><text y="37" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${top}</text>`
          : '',
      ),
    320,
  );
};
const surahi = (v) => {
  const h = v * 18;
  return svg(
    160,
    170,
    `<clipPath id="sc"><path d="M34 14h78l-6 24q22 24 22 60v44q0 14-14 14H36q-14 0-14-14V98q0-36 18-60z"/></clipPath><g clip-path="url(#sc)"><rect width="160" height="170" fill="var(--kart)"/><rect data-tw="su" style="transform:translate(0px,${-h}px)" y="156" width="160" height="170" fill="#4fc6d2"/></g><path d="M34 14h78l-6 24q22 24 22 60v44q0 14-14 14H36q-14 0-14-14V98q0-36 18-60z" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/><path d="M124 62q28 2 26 32t-22 30" fill="none" stroke="var(--ink)" stroke-width="7"/>` +
      dizi(3)
        .map(
          (i) =>
            `<line x1="26" x2="44" y1="${120 - i * 36}" y2="${120 - i * 36}" stroke="var(--ink)" stroke-width="2.500"/><text x="62" y="${125 - i * 36}" font-size="15" font-weight="700" fill="var(--ink)" text-anchor="middle">${i + 1} L</text>`,
        )
        .join(''),
    190,
  );
};
const siseler = (b, y) =>
  svg(
    (b + y) * 44 + 10,
    110,
    dizi(b + y)
      .map((i) => {
        const t = i < b ? 6 : 42,
          x = 8 + i * 44;
        return `<path d="M${x + 11} ${t}h12v14q10 6 10 18V104H${x + 1}V${t + 32}q0-12 10-18z" fill="${i < b ? '#4fc6d2' : '#a6e6ec'}" stroke="var(--ink)" stroke-width="2.500"/><text x="${x + 17}" y="90" text-anchor="middle" font-size="14" font-weight="700" fill="#131b4d">${i < b ? '1 L' : '½ L'}</text>`;
      })
      .join(''),
  );
const okSekil = (t) =>
  svg(
    100,
    100,
    `<path d="M50 12 84 48H64V88H36V48H16z" fill="${C.t}"/><line ${t == 'd' ? 'x1="50" y1="2" x2="50" y2="98"' : t == 'y' ? 'x1="4" y1="50" x2="96" y2="50"' : 'x1="12" y1="8" x2="88" y2="92"'} stroke="${C.m}" stroke-width="4" stroke-dasharray="8 6"/>`,
  );
const kareSim = () =>
  svg(
    150,
    150,
    `<rect x="25" y="25" width="100" height="100" fill="${C.t}"/>` +
      [
        [75, 8, 75, 142],
        [8, 75, 142, 75],
        [12, 12, 138, 138],
        [138, 12, 12, 138],
      ]
        .map((a) => `<line x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}" stroke="${C.m}" stroke-width="4" stroke-dasharray="8 6"/>`)
        .join(''),
    190,
  );
const kisa = (a) => `<div class="kisa">${a.map((x) => `<div><span>${x[0]}</span><span>${x[1]}</span></div>`).join('')}</div>`;
const buyuk = (s) => `<div class="b" style="font-size:clamp(28px,6vw,44px);font-weight:800;text-align:center">${T(s)}</div>`;
const onluk = (n) => {
  const y = (n / 100) | 0,
    o = ((n / 10) % 10) | 0,
    b = n % 10;
  let x = 6,
    ic = '';
  dizi(y).forEach(() => {
    ic +=
      `<rect x="${x}" y="6" width="80" height="80" fill="${C.k}" stroke="var(--kart)" stroke-width="1"/>` +
      dizi(9)
        .map((i) => `<path d="M${x + 8 + i * 8} 6v80M${x} ${14 + i * 8}h80" stroke="var(--kart)" stroke-width="1"/>`)
        .join('');
    x += 88;
  });
  dizi(o).forEach(() => {
    ic +=
      `<rect x="${x}" y="6" width="9" height="80" fill="${C.t}"/>` +
      dizi(9)
        .map((i) => `<path d="M${x} ${14 + i * 8}h9" stroke="var(--kart)" stroke-width="1"/>`)
        .join('');
    x += 14;
  });
  if (o) x += 6;
  dizi(b).forEach((i) => {
    ic += `<rect x="${x + ((i / 5) | 0) * 14}" y="${6 + (i % 5) * 16}" width="10" height="10" fill="${C.m}"/>`;
  });
  x += Math.ceil(b / 5) * 14;
  return svg(x + 4, 92, ic, Math.min(560, (x + 4) * 1.35));
};
const sayiD = (a, b, ad, x) => {
  const n = (b - a) / ad,
    X = (v) => 26 + ((v - a) / (b - a)) * 308;
  return svg(
    360,
    96,
    cz(14, 52, 346, 52) +
      dizi(n + 1)
        .map((i) => {
          const v = a + i * ad;
          return (
            `<path d="M${X(v)} ${i % n ? 46 : 38}V${i % n ? 58 : 66}" stroke="var(--ink)" stroke-width="3"/>` +
            (i % n ? '' : et(X(v), 88, v))
          );
        })
        .join('') +
      (x != null ? nk(X(x), 52) + et(X(x), 30, x) : ''),
    460,
  );
};
const cokgen = (n, cx, cy, r) =>
  `<path d="M${dizi(n)
    .map((i) => {
      const a = (i / n) * 2 * Math.PI - Math.PI / 2 + (n == 4 ? Math.PI / 4 : 0);
      return (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1);
    })
    .join('L')}z" fill="${[C.m, C.k, C.t, '#8366dd'][n % 4]}" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>`;
const cetele = (v) =>
  svg(
    300,
    v.length * 44 + 6,
    v
      .map(
        ([a, n], j) =>
          `<text x="6" y="${j * 44 + 30}" font-size="18" font-weight="700" fill="var(--ink)">${a}</text>` +
          dizi(n)
            .map((i) => {
              const g = (i / 5) | 0,
                k = i % 5,
                x = 130 + g * 56;
              return k == 4
                ? `<path d="M${x - 5} ${j * 44 + 36}L${x + 39} ${j * 44 + 10}" stroke="${C.m}" stroke-width="4" stroke-linecap="round"/>`
                : `<path d="M${x + k * 11} ${j * 44 + 9}v28" stroke="${C.k}" stroke-width="4" stroke-linecap="round"/>`;
            })
            .join(''),
      )
      .join(''),
    400,
  );
const noktaG = (v) => {
  const m = Math.max(...v.map((x) => x[1])),
    W = 110;
  return svg(
    v.length * W + 10,
    m * 22 + 44,
    v
      .map(
        ([a, n], j) =>
          dizi(n)
            .map((i) => `<circle cx="${j * W + 60}" cy="${m * 22 - i * 22 - 6}" r="9" fill="${[C.m, C.k, C.t][j % 3]}"/>`)
            .join('') +
          a
            .split(' ')
            .map(
              (p, i) =>
                `<text x="${j * W + 60}" y="${m * 22 + 24 + i * 15}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)">${p}</text>`,
            )
            .join(''),
      )
      .join('') + `<path d="M6 ${m * 22 + 7}H${v.length * W + 4}" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>`,
    v.length * W + 70,
  );
};
const yildiz = (d) =>
  `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${SEL}" fill="${d ? '#ffd27a' : 'none'}" stroke="${d ? '#ffd27a' : '#ffffff88'}" stroke-width="7"/></svg>`;
const kalp =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C2 14 2 9 3 7c2-5 8-4 9 0 1-4 7-5 9 0 1 2 1 7-9 14z" fill="currentColor"/></svg>';
const gece =
  () => `<svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--kobalt)"/><stop offset="1" stop-color="#19a7b5"/></linearGradient><linearGradient id="g2" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#5fdbe2"/><stop offset="1" stop-color="#0f8290"/></linearGradient></defs><rect width="1200" height="460" fill="url(#g1)"/>
<g class="ay"><circle cx="640" cy="96" r="58" fill="#fff4e4"/><circle cx="622" cy="84" r="11" fill="#f1dcc0"/><circle cx="660" cy="112" r="16" fill="#f1dcc0"/></g>
<g class="goky">${[
    [60, 28, 0.2],
    [240, 18, 0.12],
    [370, 34, 0.16],
    [500, 150, 0.13],
    [540, 40, 0.1],
    [760, 60, 0.18],
    [880, 140, 0.12],
    [960, 40, 0.2],
    [1090, 90, 0.15],
    [1160, 190, 0.1],
    [740, 200, 0.1],
  ]
    .map((a) => `<g><path d="${SEL}" transform="translate(${a[0]} ${a[1]}) scale(${a[2]})" fill="#fff"/></g>`)
    .join(
      '',
    )}</g><g class="kay"><path d="M900 40l70-32" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="900" cy="40" r="5" fill="#fff"/></g>
<path d="M0 330q160-70 330-20t330-30 540 20v160H0z" fill="#2a86b8"/>
<g class="rasat"><path d="M560 250h150v150H560z" fill="#f3dcc2"/><path d="M660 250h50v150h-50z" fill="#d7b592"/><path d="M552 240h166v16H552z" fill="#e2492f"/><path d="M566 240q0-86 69-92 69 6 69 92z" fill="url(#g2)"/><path d="M635 148v-22M600 240q0-60 35-92M670 240q0-60-35-92" stroke="#fff" stroke-width="4" fill="none" opacity=".75"/><circle cx="635" cy="122" r="7" fill="#ffd27a"/><path d="M612 400v-54q0-24 23-30 23 6 23 30v54z" fill="#1d3cae"/><path class="durbun" d="M636 178l66-54 14 16-62 56z" fill="#ffc34d" stroke="#c98612" stroke-width="3"/><path d="M578 284h18v26h-18zM676 284h18v26h-18z" fill="#1d3cae"/></g>
<g fill="#17508f"><path d="M500 400q-22-60 0-130 22 70 0 130zM470 410q-16-44 0-100 16 56 0 100zM770 400q-22-60 0-140 22 80 0 140z"/></g>
<path d="M0 390q220-46 520-14t680-20v104H0z" fill="var(--kobalt)"/></svg>`;
const KR = [
  ['#3f51a3', '#2c3a78'],
  ['#c2412a', '#7d2415'],
  ['#12808c', '#0a4f5b'],
  ['#7a55c7', '#4a2f8a'],
  ['#b87a10', '#7a4d00'],
  ['#2f8a5c', '#1b5a3a'],
];
const kusR = (r, ac) =>
  `<svg viewBox="${ac ? '-14 -4 76 70' : '-2 0 52 64'}" aria-hidden="true">${kusCiz(ac).replaceAll('#3f51a3', KR[r][0]).replaceAll('#2c3a78', KR[r][1])}</svg>`;
const kac = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
  geri =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const kosegen = () =>
  svg(
    200,
    120,
    `<rect x="14" y="14" width="172" height="92" fill="none" stroke="${C.k}" stroke-width="5"/><path d="M14 14 186 106" stroke="${C.m}" stroke-width="4" stroke-dasharray="8 6"/>`,
    240,
  );
const cizgiler = (t, ad) =>
  `<div class="kisa">${t.map((x, i) => `<div style="align-items:center">${ciz(x, 130)}<span>${ad[i]}</span></div>`).join('')}</div>`;

// Üç boyutlu cisimler: canvas üzerinde kendi küçük 3B motorumuz.
/* ---------- 3 boyutlu cisimler: dış kütüphane yok, hepsi dışbükey ---------- */
const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
const kur = (v, f, egri) => {
  const o = [0, 1, 2].map((k) => (Math.min(...v.map((p) => p[k])) + Math.max(...v.map((p) => p[k]))) / 2);
  v = v.map((p) => p.map((x, k) => x - o[k]));
  f = f.map(([i, g]) => {
    const [a, b, c] = i.map((j) => v[j]),
      u = b.map((x, k) => x - a[k]),
      w = c.map((x, k) => x - a[k]);
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const l = Math.hypot(...n);
    n = n.map((x) => x / l);
    const m = [0, 1, 2].map((k) => i.reduce((t, j) => t + v[j][k], 0) / i.length);
    if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) n = n.map((x) => -x);
    return { i, g, n, m };
  });
  const e = {};
  f.forEach((q, fi) =>
    q.i.forEach((a, j) => {
      const b = q.i[(j + 1) % q.i.length],
        k = Math.min(a, b) + '_' + Math.max(a, b);
      (e[k] ??= { a, b, f: [] }).f.push(fi);
    }),
  );
  return {
    v,
    f,
    e: Object.values(e).map((x) => ({ ...x, ay: f[x.f[0]].g != f[x.f[1]].g })),
    egri,
    yc: Math.max(...v.map((p) => Math.hypot(...p))),
  };
};
const prizma = (t, h, egri) => {
  const n = t.length;
  return kur(
    [...t.map((p) => [p[0], -h, p[1]]), ...t.map((p) => [p[0], h, p[1]])],
    [[dizi(n), 0], [dizi(n).map((i) => i + n), 1], ...dizi(n).map((i) => [[i, (i + 1) % n, ((i + 1) % n) + n, i + n], egri ? 2 : 2 + i])],
    egri,
  );
};
const kutu = (x, y, z) =>
    prizma(
      [
        [x, z],
        [-x, z],
        [-x, -z],
        [x, -z],
      ],
      y,
    ),
  cem = (n, r) => dizi(n).map((i) => [r * Math.cos((i / n) * 2 * Math.PI), r * Math.sin((i / n) * 2 * Math.PI)]);
const CM = {
  kup: { ad: 'Küp', nin: 'Küpün', ben: 'Oyun zarı bir küptür.', m: kutu(1, 1, 1), r: [62, 190, 201] },
  kprizma: {
    ad: 'Kare prizma',
    nin: 'Kare prizmanın',
    ben: 'Tabanı kare olan süt kutusuna benzer.',
    m: kutu(0.72, 1.35, 0.72),
    r: [255, 150, 74],
  },
  dprizma: {
    ad: 'Dikdörtgen prizma',
    nin: 'Dikdörtgen prizmanın',
    ben: 'Kibrit kutusuna, tuğlaya benzer.',
    m: kutu(1.4, 0.6, 0.9),
    r: [250, 205, 70],
  },
  uprizma: { ad: 'Üçgen prizma', nin: 'Üçgen prizmanın', ben: 'Kamp çadırına benzer.', m: prizma(cem(3, 1.1), 1.1), r: [150, 126, 240] },
  silindir: {
    ad: 'Silindir',
    nin: 'Silindirin',
    ben: 'Konserve kutusuna benzer.',
    m: prizma(cem(72, 0.85), 1.1, 1),
    r: [240, 98, 120],
    ac: '2 düz, 1 eğri yüzü var.',
  },
  koni: {
    ad: 'Koni',
    nin: 'Koninin',
    ben: 'Dondurma külahına, parti şapkasına benzer.',
    m: (() => {
      const c = cem(72, 1);
      return kur([...c.map((p) => [p[0], -1, p[1]]), [0, 1.2, 0]], [[dizi(72), 0], ...dizi(72).map((i) => [[i, (i + 1) % 72, 72], 1])], 1);
    })(),
    r: [98, 132, 245],
    ac: '1 düz, 1 eğri yüzü var.',
  },
  kure: {
    ad: 'Küre',
    nin: 'Kürenin',
    ben: 'Topa benzer, her yöne yuvarlanır.',
    m: { kure: 1, yc: 1.15, egri: 1 },
    r: [255, 170, 84],
    ac: 'Tek ve eğri bir yüzü var.',
  },
};
const toplam = (k, m) => {
  const c = CM[k].m;
  return m == 'yuz' ? (c.kure ? 1 : new Set(c.f.map((x) => x.g)).size) : c.egri ? 0 : m == 'kose' ? c.v.length : c.e.length;
};
const carp = (a, b) =>
    dizi(9).map((i) => {
      const q = (i / 3) | 0,
        c = i % 3;
      return a[q * 3] * b[c] + a[q * 3 + 1] * b[c + 3] + a[q * 3 + 2] * b[c + 6];
    }),
  RX = (t) => [1, 0, 0, 0, Math.cos(t), -Math.sin(t), 0, Math.sin(t), Math.cos(t)],
  RY = (t) => [Math.cos(t), 0, Math.sin(t), 0, 1, 0, -Math.sin(t), 0, Math.cos(t)],
  don = (R, p) => [
    R[0] * p[0] + R[1] * p[1] + R[2] * p[2],
    R[3] * p[0] + R[4] * p[1] + R[5] * p[2],
    R[6] * p[0] + R[7] * p[1] + R[8] * p[2],
  ];
const duzelt = (R) => {
  let a = R.slice(0, 3),
    b = R.slice(3, 6),
    l = Math.hypot(...a);
  a = a.map((x) => x / l);
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  b = b.map((x, i) => x - d * a[i]);
  l = Math.hypot(...b);
  b = b.map((x) => x / l);
  return [...a, ...b, a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
};
const ilkR = () => carp(RX(0.5), RY(-0.6)),
  UC = {},
  yeniUC = (k) => ({ k, R: ilkR(), z: 1, vx: 0, vy: 0, oto: true, mod: 'yuz', is: { yuz: [], kose: [], ayrit: [] }, cam: false });
const ucKoy = (k, key, w, h, tut) => {
  if (!UC[key] || UC[key].k != k) UC[key] = yeniUC(k);
  return `<canvas data-uc="${key}" ${tut ? `class="tut" tabindex="0" data-k="uc-${key}"` : ''} role="img" aria-label="${tut ? 'Döndürülebilen ' : ''}3 boyutlu ${CM[k].ad.toLocaleLowerCase('tr')}${tut ? ', ok tuşlarıyla çevir' : ''}" ${w ? `style="width:${w}px;height:${h}px;max-width:100%"` : ''}></canvas>`;
};
const uc3 = (k) => `<div class="ucb">${ucKoy(k, 'ders-' + k, 230, 185, 1)}Sürükle, cismi çevir</div>`;
const D3 = 6;
function cizUC(c) {
  const s = UC[c.dataset.uc];
  if (!s) return;
  const w = c.clientWidth,
    h = c.clientHeight,
    o = Math.min(devicePixelRatio || 1, 2);
  if (!w) return;
  if (c.width != Math.round(w * o) || c.height != Math.round(h * o)) {
    c.width = Math.round(w * o);
    c.height = Math.round(h * o);
  }
  const x = c.getContext('2d'),
    M = CM[s.k],
    m = M.m,
    lab = c.dataset.uc == 'atolye',
    ol = ((Math.min(w, h) * (lab ? 0.37 : 0.42)) / m.yc) * s.z,
    cx = w / 2,
    cy = h / 2 - (lab ? 8 : 0),
    P = (p) => {
      const q = (ol * D3) / (D3 - p[2]);
      return [cx + p[0] * q, cy - p[1] * q];
    },
    ince = Math.max(1.4, Math.min(w, h) / 130),
    ALT = [255, 196, 60];
  x.setTransform(o, 0, 0, o, 0, 0);
  x.clearRect(0, 0, w, h);
  x.lineJoin = x.lineCap = 'round';
  if (lab) {
    x.fillStyle = '#00000030';
    x.beginPath();
    x.ellipse(cx, Math.min(h - 14, cy + ol * m.yc * 1.16), ol * m.yc * 0.82, ol * m.yc * 0.13, 0, 0, 7);
    x.fill();
  }
  const renk = (b, n, a = 1) => {
    const l = Math.max(0, n[0] * -0.42 + n[1] * 0.68 + n[2] * 0.6),
      t = b == ALT ? 0.86 + 0.2 * l : 0.62 + 0.46 * l,
      ak = Math.max(0, l - 0.86) * 1.6;
    return `rgba(${b.map((v) => Math.min(255, v * t + 255 * ak) | 0).join()},${a})`;
  };
  const boy = (g) => (s.is.yuz.includes(g) ? ALT : M.r),
    cam = s.cam ? 0.5 : 1;
  s.iz = null;
  if (m.kure) {
    const r = (ol * D3) / Math.sqrt(D3 * D3 - 1),
      b = boy(0),
      g = x.createRadialGradient(cx - r * 0.38, cy - r * 0.45, r * 0.08, cx, cy, r);
    g.addColorStop(0, renk(b, [-0.42, 0.68, 0.6]));
    g.addColorStop(0.55, `rgba(${b},1)`);
    g.addColorStop(1, renk(b, [0.6, -0.7, 0]));
    x.globalAlpha = s.cam ? 0.6 : 1;
    x.fillStyle = g;
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.fill();
    x.globalAlpha = 1;
    const hat = (f) => {
      let on = 0;
      x.beginPath();
      dizi(61).forEach((i) => {
        const q = don(s.R, f((i / 60) * 2 * Math.PI)),
          v = q[2] > 1 / D3;
        if (v) {
          const z = P(q);
          on ? x.lineTo(...z) : x.moveTo(...z);
        }
        on = v;
      });
      x.stroke();
    };
    x.strokeStyle = '#ffffff8c';
    x.lineWidth = ince * 0.8;
    dizi(4).forEach((j) => {
      const a = (j * Math.PI) / 4;
      hat((t) => [Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)]);
    });
    [-0.6, 0, 0.6].forEach((y) => {
      const k = Math.sqrt(1 - y * y);
      hat((t) => [k * Math.cos(t), y, k * Math.sin(t)]);
    });
    x.strokeStyle = '#131b4d';
    x.lineWidth = ince;
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.stroke();
    s.iz = { r, cx, cy };
    return;
  }
  const v = m.v.map((p) => don(s.R, p)),
    e = v.map(P),
    F = m.f.map((q) => {
      const n = don(s.R, q.n),
        c = don(s.R, q.m);
      return { n, on: n[0] * -c[0] + n[1] * -c[1] + n[2] * (D3 - c[2]) > 0 };
    });
  const yol = (q) => {
      x.beginPath();
      q.i.forEach((i, j) => (j ? x.lineTo(...e[i]) : x.moveTo(...e[i])));
      x.closePath();
    },
    cizY = (q, i, a) => {
      x.fillStyle = x.strokeStyle = renk(boy(q.g), F[i].n, a);
      yol(q);
      x.fill();
      if (a == 1) {
        x.lineWidth = 0.8;
        x.stroke();
      }
    };
  if (s.cam) m.f.forEach((q, i) => F[i].on || cizY(q, i, 0.35));
  const cizgi = (k, kes, g, r) => {
    x.setLineDash(kes ? [ince * 3, ince * 3] : []);
    x.strokeStyle = r;
    x.lineWidth = g;
    x.beginPath();
    x.moveTo(...e[k.a]);
    x.lineTo(...e[k.b]);
    x.stroke();
    x.setLineDash([]);
  };
  const gor = (k) => F[k.f[0]].on || F[k.f[1]].on;
  if (s.cam)
    m.e.forEach((k, i) => {
      if (k.ay && !gor(k))
        cizgi(
          k,
          !s.is.ayrit.includes(i),
          s.is.ayrit.includes(i) ? ince * 2.4 : ince * 0.9,
          s.is.ayrit.includes(i) ? '#ffc43c' : '#131b4dbb',
        );
    });
  m.f.forEach((q, i) => F[i].on && cizY(q, i, cam));
  m.e.forEach((k, i) => {
    const A = F[k.f[0]].on,
      B = F[k.f[1]].on,
      is = s.is.ayrit.includes(i);
    if (k.ay ? A || B : A != B) {
      cizgi(k, 0, is ? ince * 4.6 : ince * 1.5, '#131b4d');
      if (is) cizgi(k, 0, ince * 2.8, '#ffc43c');
    }
  });
  const vg = v.map((_, i) => m.f.some((q, j) => F[j].on && q.i.includes(i)));
  if (lab && !m.egri)
    e.forEach((p, i) => {
      const is = s.is.kose.includes(i);
      if ((!is && s.mod != 'kose') || (!vg[i] && !(is && s.cam))) return;
      x.fillStyle = is ? '#ffc43c' : '#fff';
      x.strokeStyle = '#131b4d';
      x.lineWidth = ince;
      x.beginPath();
      x.arc(...p, is ? ince * 4.2 : ince * 2.4, 0, 7);
      x.fill();
      x.stroke();
    });
  s.iz = { e, vg, F, gor };
}
const vur = (s, X, Y) => {
  const m = CM[s.k].m,
    z = s.iz;
  if (!z) return null;
  if (m.kure) return s.mod == 'yuz' && Math.hypot(X - z.cx, Y - z.cy) < z.r ? 0 : null;
  if (s.mod == 'yuz') {
    const q = m.f.find((q, i) => {
      if (!z.F[i].on) return;
      let ic = false;
      q.i.forEach((a, j) => {
        const A = z.e[a],
          B = z.e[q.i[(j + 1) % q.i.length]];
        if (A[1] > Y != B[1] > Y && X < ((B[0] - A[0]) * (Y - A[1])) / (B[1] - A[1]) + A[0]) ic = !ic;
      });
      return ic;
    });
    return q ? q.g : null;
  }
  if (m.egri) return null;
  let en = s.mod == 'kose' ? 34 : 24,
    id = null;
  if (s.mod == 'kose')
    z.e.forEach((p, i) => {
      const d = Math.hypot(p[0] - X, p[1] - Y);
      if (z.vg[i] && d < en) {
        en = d;
        id = i;
      }
    });
  else
    m.e.forEach((k, i) => {
      if (!z.gor(k)) return;
      const A = z.e[k.a],
        B = z.e[k.b],
        u = [B[0] - A[0], B[1] - A[1]],
        t = Math.max(0, Math.min(1, ((X - A[0]) * u[0] + (Y - A[1]) * u[1]) / (u[0] * u[0] + u[1] * u[1]))),
        d = Math.hypot(A[0] + t * u[0] - X, A[1] + t * u[1] - Y);
      if (d < en) {
        en = d;
        id = i;
      }
    });
  return id;
};
let raf = 0,
  son_t = 0;
const cevir = (s, dx, dy) => {
  s.R = duzelt(carp(carp(RX(dy), RY(dx)), s.R));
};
const kare = (t) => {
  raf = 0;
  const dt = Math.min(50, t - son_t || 16);
  son_t = t;
  let sur = false;
  document.querySelectorAll('canvas[data-uc]').forEach((c) => {
    const s = UC[c.dataset.uc];
    if (!s) return;
    if (s.tut) sur = true;
    else if (Math.abs(s.vx) + Math.abs(s.vy) > 0.002) {
      cevir(s, s.vx, s.vy);
      s.vx *= 0.94;
      s.vy *= 0.94;
      sur = true;
    } else if (s.oto && !sakin && !c.closest('.cins')) {
      s.R = carp(s.R, RY(dt * 0.0007));
      sur = true;
    }
    const b = c.getBoundingClientRect();
    if (b.bottom > 0 && b.top < innerHeight) cizUC(c);
  });
  let bit = false;
  document.querySelectorAll('canvas[data-kt]').forEach((c) => {
    const s = KT[c.dataset.kt];
    if (!s) return;
    if (s.hed != null) {
      s.t = sakin ? s.hed : Math.max(0, Math.min(1, s.t + ((s.hed ? 1 : -1) * dt) / 1100));
      if (s.t == s.hed) {
        s.hed = null;
        if (c.dataset.kt == 'masa') {
          ktBitti(s);
          bit = true;
        }
      } else sur = true;
      const g = $('#katla-kay');
      if (g) g.value = s.t * 100;
    }
    cizKT(c);
  });
  if (bit) ekraniCiz();
  if (sur && !raf) raf = requestAnimationFrame(kare);
};
const don3 = () => {
  if (!raf) raf = requestAnimationFrame(kare);
};

// Kâğıt katlama masası: simetri doğrularını katlayarak bulma.
/* ---------- 3 boyutlu kâğıt katlama ---------- */
const kose = (a) => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)],
  KD = (Math.atan2(0.75, 1.25) * 180) / Math.PI;
const KS = {
  kare: {
    ad: 'Kare',
    nin: 'Karenin',
    n: 4,
    r: [62, 190, 201],
    oz: [0, 45, 90, 135],
    p: [
      [0.95, 0.95],
      [-0.95, 0.95],
      [-0.95, -0.95],
      [0.95, -0.95],
    ],
  },
  dikdortgen: {
    ad: 'Dikdörtgen',
    nin: 'Dikdörtgenin',
    n: 2,
    r: [111, 140, 255],
    oz: [0, KD, 90, 180 - KD],
    p: [
      [1.25, 0.75],
      [-1.25, 0.75],
      [-1.25, -0.75],
      [1.25, -0.75],
    ],
  },
  daire: {
    ad: 'Daire',
    nin: 'Dairenin',
    n: 1 / 0,
    r: [255, 170, 84],
    oz: dizi(12).map((i) => i * 15),
    p: dizi(72).map((i) => kose(i * 5).map((x) => x * 1.08)),
  },
  ucgen: {
    ad: 'Eşkenar üçgen',
    nin: 'Eşkenar üçgenin',
    n: 3,
    r: [150, 126, 240],
    oz: [0, 30, 60, 90, 120, 150],
    p: [90, 210, 330].map((a) => kose(a).map((x) => x * 1.22)),
  },
  ok: {
    ad: 'Ok',
    nin: 'Okun',
    n: 1,
    r: [90, 200, 150],
    oz: [0, 45, 90, 135],
    p: [
      [0, 1.1],
      [-0.95, 0.1],
      [-0.42, 0.1],
      [-0.42, -1],
      [0.42, -1],
      [0.42, 0.1],
      [0.95, 0.1],
    ],
  },
  kalp: {
    ad: 'Kalp',
    nin: 'Kalbin',
    n: 1,
    r: [240, 98, 120],
    oz: [0, 45, 90, 135],
    p: dizi(80).map((i) => {
      const t = (i / 80) * 2 * Math.PI;
      return [Math.sin(t) ** 3 * 1.05, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2) / 15.2];
    }),
  },
};
const KT = {},
  yeniKT = (k, a) => ({ k, a: a ?? 90, t: 0, hed: null, bul: [], eg: -0.6, yn: -0.18, sonuc: null });
const ktKoy = (k, key, a, w, h, sabit) => {
  if (!KT[key] || KT[key].k != k) KT[key] = yeniKT(k, a);
  KT[key].sabit = sabit;
  return `<canvas class="kt" data-kt="${key}" data-k="kt-${key}" tabindex="0" role="img" aria-label="Katlanabilir kâğıt: ${KS[k].ad.toLocaleLowerCase('tr')}. ${sabit ? '' : 'Sol ve sağ ok tuşları katlama çizgisini çevirir.'}" ${w ? `style="width:${w}px;height:${h}px"` : ''}></canvas>`;
};
const DON = (d) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" ${d < 0 ? 'style="transform:scaleX(-1)"' : ''}><path d="M19 12a7 7 0 1 1-2.500-5.400M17 2v5h-5" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const katYon = (s) => (s.hed ?? (s.t > 0.5 ? 1 : 0)) == 1;
const kt3 = (k, a, sabit) => {
  const key = 'd-' + k,
    ic = ktKoy(k, key, a, 270, 200, sabit);
  return `<div class="ucb">${ic}<div class="kdug">${sabit ? '' : `<button data-act="cizgi" data-n="+${key}" data-k="cz+" aria-label="Çizgiyi sola çevir">${DON(-1)}</button><button data-act="cizgi" data-n="-${key}" data-k="cz-" aria-label="Çizgiyi sağa çevir">${DON(1)}</button>`}<button data-act="kat" data-n="${key}" data-k="kat">${katYon(KT[key]) ? 'Aç' : 'Katla'}</button></div></div>`;
};
const yari = (P, n, y) => {
  const o = [];
  P.forEach((a, i) => {
    const b = P[(i + 1) % P.length],
      A = (a[0] * n[0] + a[1] * n[1]) * y,
      B = (b[0] * n[0] + b[1] * n[1]) * y;
    if (A >= -1e-9) o.push(a);
    if (A * B < -1e-12) {
      const t = A / (A - B);
      o.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
    }
  });
  return o;
};
const kenaraUzak = (P, q) =>
  Math.min(
    ...P.map((a, i) => {
      const b = P[(i + 1) % P.length],
        u = [b[0] - a[0], b[1] - a[1]],
        l = u[0] * u[0] + u[1] * u[1],
        t = l ? Math.max(0, Math.min(1, ((q[0] - a[0]) * u[0] + (q[1] - a[1]) * u[1]) / l)) : 0;
      return Math.hypot(a[0] + t * u[0] - q[0], a[1] + t * u[1] - q[1]);
    }),
  );
const esMi = (k, a) => {
  if (k == 'daire') return true;
  const P = KS[k].p,
    n = kose(a + 90);
  return P.every((q) => {
    const v = q[0] * n[0] + q[1] * n[1];
    return kenaraUzak(P, [q[0] - 2 * v * n[0], q[1] - 2 * v * n[1]]) < 0.03;
  });
};
const aciFark = (a, b) => {
  const d = Math.abs(a - b) % 180;
  return Math.min(d, 180 - d);
};
const ktOl = (c) => {
  const w = c.clientWidth,
    h = c.clientHeight;
  return { w, h, cx: w / 2, cy: h / 2 - h * 0.02, ol: Math.min(w / 3.7, h / 3.35) };
};
function cizKT(c) {
  const s = KT[c.dataset.kt],
    K = KS[s.k],
    { w, h, cx, cy, ol } = ktOl(c),
    o = Math.min(devicePixelRatio || 1, 2);
  if (!w) return;
  if (c.width != Math.round(w * o) || c.height != Math.round(h * o)) {
    c.width = Math.round(w * o);
    c.height = Math.round(h * o);
  }
  const x = c.getContext('2d'),
    masa = c.dataset.kt == 'masa',
    R = carp(RX(s.eg), RY(s.yn)),
    d = kose(s.a),
    n = kose(s.a + 90),
    t = (Math.PI * (1 - Math.cos(Math.PI * s.t))) / 2,
    ct = Math.cos(t),
    si = Math.sin(t);
  const P = (q) => {
      const v = don(R, q),
        k = (ol * D3) / (D3 - v[2]);
      return [cx + v[0] * k, cy - v[1] * k];
    },
    yol = (L) => {
      x.beginPath();
      L.forEach((q, i) => (i ? x.lineTo(...P(q)) : x.moveTo(...P(q))));
      x.closePath();
    },
    rg = (b, m) => `rgb(${b.map((v) => Math.min(255, v * m) | 0).join()})`,
    ince = Math.max(1.6, Math.min(w, h) / 150);
  x.setTransform(o, 0, 0, o, 0, 0);
  x.clearRect(0, 0, w, h);
  x.lineJoin = x.lineCap = 'round';
  const A = yari(K.p, n, -1).map((q) => [...q, 0]),
    B0 = yari(K.p, n, 1),
    B = B0.map((q) => {
      const u = q[0] * d[0] + q[1] * d[1],
        v = q[0] * n[0] + q[1] * n[1];
      return [u * d[0] + v * ct * n[0], u * d[1] + v * ct * n[1], v * si + 0.012 * s.t];
    });
  x.save();
  x.translate(0, ince * 5);
  x.fillStyle = '#0000002e';
  yol(A);
  x.fill();
  yol(B.map((q) => [q[0], q[1], 0]));
  x.fill();
  x.restore();
  const boya = (L, f) => {
    x.fillStyle = f;
    yol(L);
    x.fill();
    x.strokeStyle = '#131b4d';
    x.lineWidth = ince * 1.5;
    x.stroke();
  };
  boya(A, rg(K.r, 1));
  const nf = don(R, [-si * n[0], -si * n[1], ct]),
    mb = don(
      R,
      [0, 1, 2].map((i) => B.reduce((a, q) => a + q[i], 0) / B.length),
    ),
    on = -nf[0] * mb[0] - nf[1] * mb[1] + nf[2] * (D3 - mb[2]) > 0,
    arka = [255, 241, 218];
  if (s.t > 0.02 && s.t < 0.99) {
    yol(B.map((q) => [q[0], q[1], 0]));
    x.save();
    x.clip();
    x.fillStyle = '#131b4d22';
    yol(A);
    x.fill();
    x.restore();
  }
  if (s.t >= 0.99 && masa && s.sonuc === false) {
    boya(B, '#e2492f');
    x.save();
    yol(A);
    x.clip();
    boya(B, rg(arka, 1));
    x.restore();
    x.strokeStyle = '#131b4d';
    x.setLineDash([ince * 4, ince * 3]);
    yol(A);
    x.stroke();
    x.setLineDash([]);
  } else boya(B, on ? rg(K.r, 0.8 + 0.2 * ct) : rg(arka, 0.86 - 0.14 * ct));
  const cz = (a, u, r, g, ds) => {
    const q = kose(a);
    x.strokeStyle = r;
    x.lineWidth = g;
    x.setLineDash(ds);
    x.beginPath();
    x.moveTo(...P([q[0] * u, q[1] * u, 0.02]));
    x.lineTo(...P([-q[0] * u, -q[1] * u, 0.02]));
    x.stroke();
    x.setLineDash([]);
  };
  if (s.t < 0.02)
    s.bul.forEach((a) => {
      x.save();
      yol(K.p.map((q) => [...q, 0]));
      x.clip();
      cz(a, 1.7, '#fff', ince * 3.4, []);
      cz(a, 1.7, '#d08a00', ince * 1.8, []);
      x.restore();
    });
  const U = 1.52;
  cz(s.a, U, '#fff', ince * 4, []);
  cz(s.a, U, '#e2492f', ince * 2.2, [ince * 6, ince * 5]);
  s.tut = [1, -1].map((y) => P([d[0] * U * y, d[1] * U * y, 0]));
  if (!s.sabit && s.t < 0.02)
    s.tut.forEach((q) => {
      x.fillStyle = '#e2492f';
      x.strokeStyle = '#fff';
      x.lineWidth = ince * 2;
      x.beginPath();
      x.arc(...q, Math.max(11, ince * 5), 0, 7);
      x.fill();
      x.stroke();
    });
}
const ktAci = (c, X, Y) => {
  const s = KT[c.dataset.kt],
    { cx, cy, ol } = ktOl(c),
    R = carp(RX(s.eg), RY(s.yn)),
    T = [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]],
    a = don(T, [0, 0, D3]),
    r = don(T, [(X - cx) / ol, (cy - Y) / ol, -D3]),
    t = -a[2] / r[2];
  let q = (Math.atan2(a[1] + t * r[1], a[0] + t * r[0]) * 180) / Math.PI;
  q = ((q % 180) + 180) % 180;
  const y = KS[s.k].oz.find((o) => aciFark(o, q) < 6);
  return y ?? Math.round(q);
};
const ktBitti = (s) => {
  if (s.t < 1) {
    s.sonuc = null;
    return;
  }
  s.sonuc = esMi(s.k, s.a);
  s.eski = s.bul.some((a) => aciFark(a, s.a) < 3);
  if (s.sonuc && !s.eski) {
    s.bul.push(s.a);
    konfeti(s.bul.length >= Math.min(4, KS[s.k].n) ? 70 : 30);
    atolyeOdulu('katlama', s.bul.length >= Math.min(4, KS[s.k].n));
  }
};

// Ali Kuşçu, doğanı ve kutlama konfetisi.
/* ---------- yıldız konfetisi ---------- */
const konfeti = (n, yag) => {
  if (sakin) return;
  $('#konf')?.remove();
  const c = document.createElement('canvas');
  c.id = 'konf';
  document.body.append(c);
  const o = Math.min(devicePixelRatio || 1, 2),
    W = innerWidth,
    H = innerHeight;
  c.width = W * o;
  c.height = H * o;
  const x = c.getContext('2d'),
    yl = new Path2D(SEL),
    r = ['#e2492f', '#ffc43c', '#19a7b5', '#fff', '#6f8cff'];
  const p = dizi(n)
    .map((i) =>
      yag
        ? { x: Math.random() * W, y: -20 - Math.random() * H * 0.8, vx: (Math.random() - 0.5) * 60, vy: 120 + Math.random() * 120 }
        : { x: W / 2, y: H * 0.62, vx: (Math.random() - 0.5) * W * 1.1, vy: -300 - Math.random() * 520 },
    )
    .map((q, i) => ({ ...q, b: 0.14 + Math.random() * 0.2, a: Math.random() * 6, va: (Math.random() - 0.5) * 9, r: r[i % 5] }));
  let t0 = 0,
    bas = 0;
  const ad = (t) => {
    if (!c.isConnected) return;
    bas ||= t;
    const d = Math.min(0.05, (t - t0) / 1000 || 0.016);
    t0 = t;
    const s = (t - bas) / 1000,
      om = yag ? 4.6 : 2;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, c.width, c.height);
    p.forEach((q) => {
      q.vy += (yag ? 20 : 900) * d;
      q.x += q.vx * d;
      q.y += q.vy * d;
      q.a += q.va * d;
      x.setTransform(o, 0, 0, o, q.x * o, q.y * o);
      x.rotate(q.a);
      x.scale(q.b, q.b);
      x.translate(-50, -50);
      x.globalAlpha = Math.max(0, Math.min(1, (om - s) * 2));
      x.fillStyle = q.r;
      x.fill(yl);
      x.strokeStyle = '#131b4d';
      x.lineWidth = q.r == '#fff' ? 7 : 0.01;
      x.stroke(yl);
    });
    s < om ? requestAnimationFrame(ad) : c.remove();
  };
  requestAnimationFrame(ad);
};
/* ---------- Ali Kuşçu ve doğanı ---------- */
const kusCiz = (kanat) =>
  `<g class="${kanat ? 'ac' : ''}"><path d="M20 50q-6 14-2 20l8-6z" fill="#2c3a78"/><ellipse cx="24" cy="38" rx="15" ry="20" fill="#3f51a3"/><path d="M15 34q9-10 18 0 3 14-9 23-12-9-9-23z" fill="#fff4e4"/><path d="M20 38h2M27 38h2M23 44h2M20 49h2M27 49h2" stroke="#8a5a34" stroke-width="2.500" stroke-linecap="round"/><path class="kl" d="${kanat ? 'M10 34Q-14 22-10 2 4 10 14 28z' : 'M10 28q-8 14 0 28 6-10 6-24z'}" fill="#2c3a78"/><path class="kr" d="${kanat ? 'M38 34Q62 22 58 2 44 10 34 28z' : 'M38 28q8 14 0 28-6-10-6-24z'}" fill="#2c3a78"/><circle cx="24" cy="16" r="13" fill="#3f51a3"/><path d="M13 18q11 14 22 0 0 11-11 11T13 18z" fill="#fff4e4"/><circle cx="19" cy="14" r="3.600" fill="#fff"/><circle cx="29" cy="14" r="3.600" fill="#fff"/><circle cx="19.500" cy="14.500" r="2" fill="#131b4d"/><circle cx="28.500" cy="14.500" r="2" fill="#131b4d"/><path d="M20 18h8l-4 7z" fill="#ffb02e"/><path d="M18 57v5M29 57v5" stroke="#ffb02e" stroke-width="3" stroke-linecap="round"/></g>`;
const ali = (d = 'mutlu') => {
  const kutla = d == 'kutla',
    goz = kutla
      ? `<path d="M106 116q8-10 16 0M142 116q8-10 16 0" fill="none" stroke="#2b1a12" stroke-width="5" stroke-linecap="round"/>`
      : `<g class="goz"><ellipse cx="114" cy="114" rx="7" ry="9" fill="#2b1a12"/><ellipse cx="150" cy="114" rx="7" ry="9" fill="#2b1a12"/><circle cx="${d == 'dusun' ? 117 : 116}" cy="${d == 'dusun' ? 109 : 111}" r="3" fill="#fff"/><circle cx="${d == 'dusun' ? 153 : 152}" cy="${d == 'dusun' ? 109 : 111}" r="3" fill="#fff"/></g>`;
  const kas =
    d == 'uzgun'
      ? 'M102 102q10-9 20-8M162 102q-10-9-20-8'
      : d == 'dusun'
        ? 'M102 97q10-7 21-2M142 91q10-6 20 3'
        : 'M102 99q11-9 21-3M141 96q11-6 21 3';
  const agiz =
    kutla || d == 'mutlu'
      ? `<path d="M118 146q14 5 28 0-3 16-14 16t-14-16z" fill="#7d2415"/><path d="M123 156q9-6 18 0-3 6-9 6t-9-6z" fill="#ff8a70"/>`
      : d == 'dusun'
        ? `<ellipse cx="134" cy="151" rx="6" ry="4.500" fill="#7d2415"/>`
        : `<path d="M121 151q11 7 22 0" fill="none" stroke="#7d2415" stroke-width="4.500" stroke-linecap="round"/>`;
  const kol = kutla
    ? `<path d="M196 226Q232 214 236 166" fill="none" stroke="#c33b22" stroke-width="30" stroke-linecap="round"/><g transform="translate(236 134)"><g class="ust2">`
    : `<path d="M190 220Q218 246 226 214" fill="none" stroke="#c33b22" stroke-width="30" stroke-linecap="round"/><g transform="translate(228 184)"><g class="ust2">`;
  return `<svg class="ali can-a ${d}" style="overflow:visible" viewBox="0 0 270 290" role="img" aria-label="Ali Kuşçu çizgi karakteri ve doğanı">
 <g class="gov"><path d="M54 290q-6-92 40-108 38-10 78 0 46 16 40 108z" fill="#e2492f"/><path d="M150 180q56 6 62 60 2 28 0 50h-44q8-60-18-110z" fill="#c33b22"/>
 <path d="M104 180h58l-20 110h-18z" fill="#fff4e4"/><path d="M104 178 122 290M162 178 144 290" stroke="#19a7b5" stroke-width="9"/><g fill="#19a7b5"><circle cx="133" cy="212" r="4"/><circle cx="133" cy="236" r="4"/><circle cx="133" cy="260" r="4"/></g></g><g class="bas">
 <circle cx="86" cy="120" r="11" fill="#e3a878"/><circle cx="178" cy="120" r="11" fill="#e3a878"/>
 <path d="M86 92q46-26 92 0 6 78-46 82-52-4-46-82z" fill="#f4c69e"/>
 <path d="M84 116q8 14 20 20 14-10 28 0 14-10 28 0 12-6 20-20 8 82-48 88-56-6-48-88z" fill="#5c3a28"/><path d="M160 136q12-6 20-20 7 76-42 87 26-24 22-67z" fill="#452a1c"/>
 <path d="M106 141q12-14 26-4 14-10 26 4-12 6-26 2-14 4-26-2z" fill="#6f4833"/>${agiz}
 <path d="M126 118q-4 16 7 16" fill="none" stroke="#d99a6a" stroke-width="4" stroke-linecap="round"/><circle cx="101" cy="128" r="7" fill="#f09a7d" opacity=".7"/><circle cx="163" cy="128" r="7" fill="#f09a7d" opacity=".7"/>
 ${goz}<path d="${kas}" fill="none" stroke="#5c3a28" stroke-width="5.500" stroke-linecap="round"/>
 <path d="M108 32q24-26 48 0l6 22h-60z" fill="#c33b22"/><path d="M68 78q-8-40 36-46 28-6 58 0 42 6 34 46-10 22-64 22T68 78z" fill="#fff"/><path d="M162 32q42 6 34 46-10 22-64 22 44-14 30-68z" fill="#d9e2ff"/>
 <path d="M72 66q52-34 112-28M70 82q60-34 126-20M92 95q48-24 98-14" fill="none" stroke="#aebcf0" stroke-width="4" stroke-linecap="round"/><path d="M132 58l5 8 9-2-3 9 8 5-8 5 3 9-9-2-5 8-5-8-9 2 3-9-8-5 8-5-3-9 9 2z" fill="#19a7b5"/>
 </g><g class="kol">${kol}<circle r="15" cy="30" fill="#f4c69e"/><circle cy="-16" r="6" fill="none" stroke="#c98612" stroke-width="4"/><circle cy="12" r="25" fill="#ffc34d" stroke="#c98612" stroke-width="4"/><circle cy="12" r="15" fill="none" stroke="#c98612" stroke-width="2.500"/><path d="M-14 24 14 0M0-10V34" stroke="#c98612" stroke-width="3"/><circle cy="12" r="4" fill="#e2492f"/></g></g></g>
 <g transform="translate(24 122) scale(1.18)"><g class="dog">${kusCiz(kutla)}</g></g></svg>`;
};

// Ölçme, kesir ve şekil atölyelerindeki 17 etkinlik.
/* ---------- ölçme atölyesi ---------- */
const OU = 32,
  sk = 'stroke="#131b4d" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"';
const ESYA = {
  kalem: {
    ad: 'Kurşun kalem',
    L: 12,
    c: (w) =>
      `<path d="M0-30h${w - 34}v30H0z" fill="#ffc43c" ${sk}/><path d="M0-20h${w - 34}M0-10h${w - 34}" stroke="#c98612" stroke-width="2"/><path d="M${w - 34}-30 ${w}-15 ${w - 34} 0z" fill="#f4d3ac" ${sk}/><path d="M${w - 11}-20 ${w}-15 ${w - 11}-10z" fill="#131b4d"/><path d="M0-30h20v30H0z" fill="#e2492f" ${sk}/><path d="M20-30h10v30H20z" fill="#cfd6ee" ${sk}/>`,
  },
  silgi: {
    ad: 'Silgi',
    L: 4,
    c: (w) =>
      `<rect y="-44" width="${w}" height="44" rx="9" fill="#fff" ${sk}/><path d="M${w * 0.42}-44H${w - 9}q9 0 9 9V-9q0 9-9 9H${w * 0.42}z" fill="#19a7b5" ${sk}/>`,
  },
  anahtar: {
    ad: 'Anahtar',
    L: 7,
    c: (w) =>
      `<path d="M52-33H${w}V-3h-13v-10h-11v10h-13v-13H52z" fill="#ffc43c" ${sk}/><circle cx="31" cy="-31" r="31" fill="#ffc43c" ${sk}/><circle cx="24" cy="-31" r="10" fill="#fff4e4" ${sk}/>`,
  },
  atac: {
    ad: 'Ataş',
    L: 3,
    c: (w) =>
      `<path d="M24-8H${w - 20}a14 14 0 0 0 0-28H20A17 17 0 0 0 20-2H${w - 24}" transform="translate(0 0)" fill="none" stroke="#131b4d" stroke-width="7" stroke-linecap="round"/><path d="M24-8H${w - 20}a14 14 0 0 0 0-28H20A17 17 0 0 0 20-2H${w - 24}" fill="none" stroke="#6f8cff" stroke-width="3.500" stroke-linecap="round"/>`,
  },
  kasik: {
    ad: 'Kaşık',
    L: 13,
    c: (w) =>
      `<path d="M8-24H${w - 92}q12-4 20-10v32q-8-6-20-10H8q-8-6 0-12z" fill="#cfd6ee" ${sk}/><ellipse cx="${w - 46}" cy="-18" rx="46" ry="18" fill="#cfd6ee" ${sk}/><ellipse cx="${w - 44}" cy="-18" rx="32" ry="10" fill="#9aa6d2"/>`,
  },
  firca: {
    ad: 'Boya fırçası',
    L: 10,
    c: (w) =>
      `<path d="M4-20Q${w * 0.4}-32 ${w - 78}-24v16Q${w * 0.4} 0 4-12q-6-4 0-8z" fill="#e2492f" ${sk}/><path d="M${w - 78}-26h32v20h-32z" fill="#cfd6ee" ${sk}/><path d="M${w - 46}-28q28 0 46 12-18 14-46 14z" fill="#19a7b5" ${sk}/>`,
  },
  havuc: {
    ad: 'Havuç',
    L: 11,
    c: (w) =>
      `<path d="M${w - 60}-24q30-26 54-18-12 14-26 20 22-2 32 4-22 12-60 6z" fill="#2f9e6b" ${sk}/><path d="M${w - 50}-38Q${w - 30}-20 ${w - 50} 0 ${w * 0.4} 0 0-18 ${w * 0.4}-40 ${w - 50}-38z" fill="#f08a24" ${sk}/><path d="M${w * 0.35}-28v12M${w * 0.52}-33v12M${w * 0.68}-20v12" stroke="#b85c0c" stroke-width="3" stroke-linecap="round"/>`,
  },
  tirtil: {
    ad: 'Tırtıl',
    L: 6,
    c: (w) =>
      `${dizi(5)
        .map(
          (i) =>
            `<circle cx="${20 + (i * (w - 46)) / 4.6}" cy="${i % 2 ? -22 : -19}" r="20" fill="${i % 2 ? '#5cc78f' : '#2f9e6b'}" ${sk}/>`,
        )
        .join(
          '',
        )}<circle cx="${w - 26}" cy="-27" r="26" fill="#9be0b8" ${sk}/><circle cx="${w - 32}" cy="-31" r="4" fill="#131b4d"/><circle cx="${w - 14}" cy="-31" r="4" fill="#131b4d"/><path d="M${w - 32}-18q9 8 18 0M${w - 34}-51l-6-14M${w - 18}-51l6-14" fill="none" stroke="#131b4d" stroke-width="3" stroke-linecap="round"/>`,
  },
  muz: {
    ad: 'Muz',
    L: 9,
    c: (w) =>
      `<path d="M4-42Q${w * 0.2}-2 ${w * 0.55}-1 ${w * 0.85} 0 ${w}-30L${w - 10}-40Q${w * 0.8}-26 ${w * 0.55}-26 ${w * 0.28}-28 16-50 6-54 0-48z" fill="#ffd23c" ${sk}/><path d="M${w - 10}-40l10 10-4 8-14-12z" fill="#8a5a34" ${sk}/><path d="M22-34Q${w * 0.3}-12 ${w * 0.6}-13" fill="none" stroke="#c98612" stroke-width="3" stroke-linecap="round"/>`,
  },
  yaprak: {
    ad: 'Yaprak',
    L: 5,
    c: (w) =>
      `<path d="M0-24Q${w * 0.45}-62 ${w}-24 ${w * 0.45} 12 0-24z" fill="#2f9e6b" ${sk}/><path d="M8-24H${w - 14}M${w * 0.35}-24l18-14M${w * 0.35}-24l18 12M${w * 0.6}-24l14-9M${w * 0.6}-24l14 8" stroke="#bff0d2" stroke-width="3" stroke-linecap="round"/>`,
  },
};
const cetvelG = (X, Y) =>
  `<g data-tut="cetvel" transform="translate(${X} ${Y})"><rect width="${15 * OU + 28}" height="66" rx="8" fill="#ffd27a" ${sk}/>${dizi(31)
    .map((i) => `<path d="M${14 + (i * OU) / 2} 0v${i % 2 ? 10 : 19}" stroke="#3b2a08" stroke-width="${i % 2 ? 1.6 : 2.6}"/>`)
    .join('')}${dizi(16)
    .map((i) => `<text x="${14 + i * OU}" y="42" text-anchor="middle" font-size="19" fill="#3b2a08">${i}</text>`)
    .join('')}<text x="${15 * OU + 14}" y="60" text-anchor="end" font-size="14" fill="#8a5a12">santimetre</text></g>`;
const mcm = (v) => (v % 100 ? `${(v / 100) | 0} m ${v % 100} cm` : `${v / 100} m`);
const OL = {
  cetvel: { ad: 'Cetvelle ölç', g: ['silgi', 'muz', 'kalem', 'tirtil', 'anahtar', 'havuc', 'firca', 'yaprak', 'atac', 'kasik'] },
  ciz: { ad: 'Çizgi çiz', g: [5, 8, 11, 7, 3, 12, 9, 14] },
  boy: { ad: 'Ağaç büyüt', g: [120, 200, 160, 230, 110, 180, 250, 140] },
  yol: { ad: 'Doğanla uç', g: [300, 700, 500, 200, 900, 1000] },
  pide: {
    ad: 'Dilimle',
    g: [
      [2, 1, 'pide'],
      [4, 3, 'karpuz'],
      [3, 2, 'portakal'],
      [8, 5, 'pide'],
      [6, 1, 'kivi'],
      [5, 4, 'karpuz'],
      [10, 7, 'pide'],
      [9, 4, 'portakal'],
    ],
  },
  meyve: {
    ad: 'Meyve paylaştır',
    g: [
      ['cilek', 'çilek', 'çileğin', 12, 3],
      ['portakal', 'portakal', 'portakalın', 10, 2],
      ['kiraz', 'kiraz', 'kirazın', 16, 4],
      ['muz', 'muz', 'muzun', 15, 5],
      ['armut', 'armut', 'armudun', 18, 3],
      ['elma', 'elma', 'elmanın', 20, 4],
    ],
  },
  cevre: { ad: 'Bahçe çevir', g: [12, 16, 10, 20, 14, 24] },
  alan: {
    ad: 'Zemin döşe',
    g: [
      ['1111', '1111', '1111'],
      ['1100', '1100', '1111'],
      ['1111111', '1111111'],
      ['01110', '11111', '01110'],
      ['11011', '11011', '11111'],
      ['111000', '111111', '111111'],
    ],
  },
  oruntu: {
    ad: 'Örüntü kur',
    g: [
      ['ukk', 6, 3, 'uky'],
      ['ua', 5, 4, 'aku'],
      ['kyd', 6, 3, 'dky'],
      ['uuk', 5, 4, 'kua'],
      ['rkk', 5, 4, 'kry'],
      ['uyyk', 6, 3, 'yuk'],
      ['ukau', 6, 3, 'auk'],
    ],
  },
  kapla: {
    ad: 'Kaplama yap',
    g: [
      (y, x) => (y + x) % 2,
      (y, x) => (x % 2 ? 2 : 3),
      (y, x) => (y % 2 ? 0 : x % 2 ? 1 : 2),
      (y, x) => ((y + x) % 2 ? 2 : 3),
      (y, x) => (y % 2 ? x % 2 : x % 2 ? 3 : 2),
    ],
  },
  dogru: {
    ad: 'Doğru ve ışın',
    g: [
      ['parca', 'yatay'],
      ['isin', ''],
      ['dogru', 'dikey'],
      ['parca', 'egik'],
      ['isin', 'yatay'],
      ['dogru', 'egik'],
      ['parca', 'dikey'],
    ],
  },
  aci: {
    ad: 'Açı yap',
    g: [
      ['makas', 45],
      ['timsah', 70],
      ['yelpaze', 110],
      ['makas', 25],
      ['timsah', 40],
      ['yelpaze', 90],
    ],
  },
  tahta: { ad: 'Şekil tahtası', g: [['kare'], ['ucgen'], ['dikdortgen'], ['kare', 3], ['dikdortgen', 4, 2], ['ucgen'], ['kare', 5]] },
  sivi: {
    ad: 'Sürahi doldur',
    g: [
      [4, 0],
      [3, 0],
      [2, 1],
      [7, 0],
      [6, 1],
      [9, 0],
      [10, 0],
    ],
  },
  saat: {
    ad: 'Saat kur',
    g: [
      [180, 'Saat üç olsun'],
      [510, 'Saat sekiz buçuk olsun'],
      [375, 'Saat altıyı çeyrek geçsin'],
      [645, 'Saat on bire çeyrek kalsın'],
      [150, 'Saat iki buçuk olsun'],
      [320, 'Saat beşi yirmi geçsin'],
      [225, 'Saat dörde çeyrek kalsın'],
      [470, 'Saat sekize on kalsın'],
    ],
  },
  alis: {
    ad: 'Alışveriş yap',
    g: [
      ['simit', 'Simit', 1250],
      ['muz', 'Muz', 1175],
      ['ayran', 'Ayran', 875],
      ['cilek', 'Çilek', 2250],
      ['elma', 'Elma', 1625],
      ['uzum', 'Üzüm', 2775],
      ['portakal', 'Portakal', 1350],
      ['defter', 'Defter', 2150],
      ['ananas', 'Ananas', 3600],
      ['karpuz', 'Karpuz dilimi', 1925],
    ],
  },
  tart: {
    ad: 'Tart',
    g: [
      ['elma', 'Elma', 150],
      ['portakal', 'Portakal', 250],
      ['peynir', 'Peynir', 350],
      ['cilek', 'Bir avuç çilek', 100],
      ['uzum', 'Üzüm', 550],
      ['defter', 'Kitap', 650],
      ['armut', 'Armut', 200],
      ['karpuz', 'Karpuz dilimi', 750],
      ['ananas', 'Ananas', 950],
      ['kavun', 'Kavun', 900],
    ],
  },
};
const OG = {
  cetvel: 'uz',
  ciz: 'uz',
  boy: 'uz',
  yol: 'uz',
  pide: 'kes',
  saat: 'kes',
  alis: 'kes',
  tart: 'kes',
  meyve: 'kes',
  cevre: 'uz',
  alan: 'uz',
  sivi: 'uz',
  oruntu: 'geo',
  kapla: 'geo',
  dogru: 'geo',
  aci: 'geo',
  tahta: 'geo',
};
const DT = {
  pide: ['#d98a3a', '#ffd27a', '#e2492f', 0.085, 'Pideyi', 'pidenin'],
  karpuz: ['#2f9e6b', '#f4566a', '#3b1420', 0.045, 'Karpuzu', 'karpuzun'],
  portakal: ['#f08a24', '#ffc469', '#fff1d2', 0.05, 'Portakalı', 'portakalın'],
  kivi: ['#8a5a34', '#a4d24f', '#243a12', 0.035, 'Kiviyi', 'kivinin'],
};
const pideC = (x, y, R, n, f, tut, ds = 'pide') =>
  dizi(n)
    .map((i) => {
      if (!f(i)) return '';
      const q = (a, k) =>
          `${(x + R * k * Math.sin((a / n) * 2 * Math.PI)).toFixed(1)} ${(y - R * k * Math.cos((a / n) * 2 * Math.PI)).toFixed(1)}`,
        yol = (k) =>
          n == 1
            ? `M${x} ${y - R * k}a${R * k} ${R * k} 0 1 1-.1 0z`
            : `M${x} ${y}L${q(i, k)}A${R * k} ${R * k} 0 ${n < 2 ? 1 : 0} 1 ${q(i + 1, k)}z`,
        nk =
          n > 4
            ? [[0.5, 0.62]]
            : n > 2
              ? [
                  [0.3, 0.68],
                  [0.7, 0.68],
                  [0.5, 0.36],
                ]
              : dizi(n == 2 ? 4 : 8).map((j) => [(j + 0.5) / (n == 2 ? 4 : 8), j % 2 ? 0.66 : 0.45]);
      return `<g ${tut ? `data-tut="dilim" data-i="${i}" data-f="d${i}" tabindex="0" role="button" aria-label="${i + 1}. dilim"` : ''}><path d="${yol(1)}" fill="${DT[ds][0]}" stroke="#fff4e4" stroke-width="${n > 1 ? 5 : 0}" stroke-linejoin="round"/><path d="${yol(ds == 'pide' ? 0.86 : 0.9)}" fill="${DT[ds][1]}" stroke="${n > 1 ? '#fff4e4' : 'none'}" stroke-width="${n > 1 ? 4 : 0}"/>${nk
        .map(([a, k]) => {
          const [X, Y] = q(i + a, k).split(' ');
          return (
            `<circle cx="${X}" cy="${Y}" r="${R * Math.min(DT[ds][3], n > 8 ? 0.06 : 1)}" fill="${DT[ds][2]}"/>` +
            (ds == 'pide' ? `<circle cx="${X - R * 0.02}" cy="${Y - R * 0.02}" r="${R * 0.025}" fill="#ff9c86"/>` : '')
          );
        })
        .join('')}</g>`;
    })
    .join('');
const tabakC = (x, y, R) =>
  `<circle cx="${x}" cy="${y + 5}" r="${R}" fill="#00000030"/><circle cx="${x}" cy="${y}" r="${R}" fill="#fff" ${sk}/><circle cx="${x}" cy="${y}" r="${R * 0.93}" fill="none" stroke="#19a7b5" stroke-width="4" stroke-dasharray="9 7"/><circle cx="${x}" cy="${y}" r="${R * 0.8}" fill="#eaf4fb"/>`;
const URUN = {
  muz: `<path d="M-42-52Q-34-4 18-3 40-4 44-18 18-14 0-26-22-38-32-56z" fill="#ffd23c" ${sk}/><path d="M-42-52l10-4-2-9-8 2z" fill="#8a5a34" ${sk}/><path d="M-30-38Q-14-12 22-9" fill="none" stroke="#c98612" stroke-width="3" stroke-linecap="round"/>`,
  cilek: `<path d="M0 0Q-34-20-29-46-16-60 0-52 16-60 29-46 34-20 0 0z" fill="#e2492f" ${sk}/><path d="M-22-52 0-46 22-52 10-62 14-72 0-66-14-72-10-62z" fill="#2f9e6b" ${sk}/><g fill="#ffe7a8"><circle cx="-14" cy="-36" r="2.600"/><circle cx="2" cy="-36" r="2.600"/><circle cx="16" cy="-34" r="2.600"/><circle cx="-7" cy="-22" r="2.600"/><circle cx="9" cy="-21" r="2.600"/></g>`,
  portakal: `<circle cy="-30" r="30" fill="#f08a24" ${sk}/><circle cx="-10" cy="-40" r="7" fill="#ffc469"/><path d="M0-60q12-16 28-10-8 14-28 10z" fill="#2f9e6b" ${sk}/>`,
  armut: `<path d="M0-72q15 2 16 20 2 14 13 25 10 27-29 27-39 0-29-27 11-11 13-25 1-18 16-20z" fill="#b6d94c" ${sk}/><path d="M0-72q0-8 7-12" fill="none" stroke="#5c3a28" stroke-width="5" stroke-linecap="round"/><ellipse cx="-13" cy="-24" rx="5" ry="9" fill="#e2f3a4"/>`,
  uzum: `${[
    [-24, -46],
    [0, -48],
    [24, -46],
    [-13, -28],
    [13, -28],
    [0, -11],
  ]
    .map(
      (a) =>
        `<circle cx="${a[0]}" cy="${a[1]}" r="13" fill="#8366dd" ${sk}/><circle cx="${a[0] - 4}" cy="${a[1] - 4}" r="3" fill="#cabdf7"/>`,
    )
    .join(
      '',
    )}<path d="M0-60v-14" stroke="#5c3a28" stroke-width="5" stroke-linecap="round"/><path d="M2-66q18-14 30 0-14 12-30 0z" fill="#2f9e6b" ${sk}/>`,
  kiraz: `<path d="M-16-22Q-10-54 10-70 14-46 18-24" fill="none" stroke="#2f7a50" stroke-width="5" stroke-linecap="round"/><path d="M10-70q20-10 30 4-18 10-30-4z" fill="#2f9e6b" ${sk}/><circle cx="-18" cy="-16" r="17" fill="#c81e3c" ${sk}/><circle cx="20" cy="-16" r="17" fill="#e2492f" ${sk}/><circle cx="-23" cy="-22" r="4" fill="#ff9c9c"/><circle cx="15" cy="-22" r="4" fill="#ffc0a8"/>`,
  karpuz: `<path d="M-46-44H46A46 44 0 0 1-46-44z" fill="#2f9e6b" ${sk}/><path d="M-38-44H38A38 35 0 0 1-38-44z" fill="#fff4e4"/><path d="M-34-44H34A34 30 0 0 1-34-44z" fill="#f4566a"/><g fill="#3b1420"><circle cx="-16" cy="-35" r="2.800"/><circle cx="0" cy="-30" r="2.800"/><circle cx="16" cy="-35" r="2.800"/></g>`,
  ananas: `<path d="M0-52-16-84-4-70 0-92 6-70 18-84z" fill="#2f9e6b" ${sk}/><ellipse cy="-28" rx="25" ry="29" fill="#ffc43c" ${sk}/><path d="M-20-44 14-4M-6-55 24-20M20-44-14-4M6-55-24-20" stroke="#c98612" stroke-width="3" stroke-linecap="round"/>`,
  simit: `<circle cy="-34" r="24" fill="none" stroke="#131b4d" stroke-width="23"/><circle cy="-34" r="24" fill="none" stroke="#c9772b" stroke-width="18"/>${dizi(
    12,
  )
    .map(
      (i) =>
        `<ellipse cx="${24 * Math.cos(i * 0.524)}" cy="${-34 + 24 * Math.sin(i * 0.524)}" rx="2.200" ry="4" transform="rotate(${i * 47} ${24 * Math.cos(i * 0.524)} ${-34 + 24 * Math.sin(i * 0.524)})" fill="#ffe7bd"/>`,
    )
    .join('')}`,
  ayran: `<path d="M-23-62h46l-6 62h-34z" fill="#fff" ${sk}/><path d="M-21-40h42l-2.600 24h-36.800z" fill="#6f8cff"/><path d="M-27-70h54v10h-54z" fill="#cfd6ee" ${sk}/><path d="M6-70l6-22h12" fill="none" stroke="#e2492f" stroke-width="5" stroke-linecap="round"/>`,
  elma: `<path d="M0-50q-32-14-34 16 2 34 26 34 8-3 16 0 24 0 26-34-2-30-34-16z" fill="#e2492f" ${sk}/><path d="M0-50q0-12 6-18" fill="none" stroke="#5c3a28" stroke-width="5" stroke-linecap="round"/><path d="M6-60q18-12 24 2-16 8-24-2z" fill="#2f9e6b" ${sk}/><ellipse cx="-18" cy="-34" rx="5" ry="8" fill="#ff9c86"/>`,
  defter: `<path d="M-26-70h52V0h-52z" fill="#6f8cff" ${sk}/><path d="M-26-70h12V0h-12z" fill="#1d3cae" ${sk}/><path d="M-6-54h24v18H-6z" fill="#fff" ${sk}/>`,
  peynir: `<path d="M-44-20 30-52q14 10 14 32v20h-88z" fill="#ffd27a" ${sk}/><path d="M-44-20h88" ${sk}/><circle cx="-18" cy="-10" r="5" fill="#d9a63c"/><circle cx="14" cy="-9" r="6" fill="#d9a63c"/><circle cx="16" cy="-32" r="6" fill="#d9a63c"/>`,
  kavun: `<ellipse cy="-30" rx="46" ry="30" fill="#f5c542" ${sk}/><path d="M-44-30q44-22 88 0M-44-30q44 22 88 0M0-60v60" fill="none" stroke="#c98612" stroke-width="3"/><path d="M44-32l12-6" stroke="#2f9e6b" stroke-width="6" stroke-linecap="round"/>`,
};
const PARA = [1000, 500, 100, 50, 25],
  AGIR = [500, 200, 100, 50];
const paraC = (v) =>
  v >= 500
    ? `<rect x="-42" y="-24" width="84" height="48" rx="7" fill="${v == 1000 ? '#e2492f' : '#8366dd'}" ${sk}/><rect x="-36" y="-18" width="72" height="36" rx="4" fill="none" stroke="#ffffff99" stroke-width="2"/><text y="7" text-anchor="middle" font-size="19" fill="#fff">${v / 100} lira</text>`
    : `<circle r="${v == 100 ? 31 : v == 50 ? 29 : 27}" fill="${v == 100 ? '#ffc43c' : '#cfd6ee'}" ${sk}/><circle r="${v == 100 ? 25 : v == 50 ? 23 : 22}" fill="none" stroke="#131b4d44" stroke-width="2"/><text y="2" text-anchor="middle" font-size="21" fill="#131b4d">${v == 100 ? 1 : v}</text><text y="16" text-anchor="middle" font-size="13" fill="#131b4d">${v == 100 ? 'lira' : 'kuruş'}</text>`;
const agirC = (v) => {
  const w = { 500: 32, 200: 27, 100: 23, 50: 20 }[v];
  return `<path d="M${-w} 22 ${-w * 0.72}-14h${w * 1.44}L${w} 22z" fill="#1d3cae" ${sk}/><path d="M-7-14v-8h14v8z" fill="#6f8cff" ${sk}/><text y="13" text-anchor="middle" font-size="${v > 99 ? 17 : 15}" fill="#fff">${v}</text>`;
};
const cepT = () => OM.cep.reduce((a, b) => a + b, 0),
  saatY = (d) => `${String((d / 60) | 0 || 12).padStart(2, 0)}.${String(d % 60).padStart(2, 0)}`;
const tasC = (o, f) => (o.tas ? `<g transform="translate(${o.tas.x} ${o.tas.y}) scale(1.12)" opacity=".95">${f(o.tas.v)}</g>` : '');
const tutC = (t, v, i, x, y, k, ic, ad) =>
  `<g data-tut="${t}" data-i="${i}" data-v="${v}" data-f="${t}${i}" tabindex="0" role="button" aria-label="${ad}" transform="translate(${x} ${y}) scale(${k})">${ic}</g>`;
const siseC = (v) =>
  v == 2
    ? `<path d="M-7-38H7v10q12 6 12 18V34H-19V-10q0-12 12-18z" fill="#4fc6d2" ${sk}/><path d="M-9-44H9v8H-9z" fill="#e2492f" ${sk}/><rect x="-19" y="-4" width="38" height="24" fill="#fff" ${sk}/><text y="14" text-anchor="middle" font-size="17" fill="#131b4d">1 L</text>`
    : `<path d="M-6-20H6v7q10 5 10 14V34H-16V1q0-9 10-14z" fill="#a6e6ec" ${sk}/><path d="M-8-26H8v7H-8z" fill="#e2492f" ${sk}/><rect x="-16" y="6" width="32" height="20" fill="#fff" ${sk}/><text y="21" text-anchor="middle" font-size="15" fill="#131b4d">½ L</text>`;
const alanK = (h) => h.flatMap((q, y) => [...q].flatMap((c, x) => (c == '1' ? [[x, y]] : []))),
  alanO = (h) => {
    const c = Math.min(66, 260 / h.length, 500 / h[0].length);
    return { c, x: 280 - (h[0].length * c) / 2, y: 172 - (h.length * c) / 2 };
  };
const mYer = (o, i) => {
  const h = oHedef(),
    W = 560 / h[4],
    b = o.yer[i];
  if (b < 0) return [28 + (i % 10) * 56, i < 10 ? 64 : 124, 0.62];
  const j = o.yer.slice(0, i).filter((q) => q == b).length,
    k = Math.max(1, Math.floor((W - 16) / 38));
  return [b * W + W / 2 + ((j % k) - (Math.min(k, o.yer.filter((q) => q == b).length) - 1) / 2) * 36, 286 - ((j / k) | 0) * 36, 0.5];
};
const SEKO = {
    u: `<path d="M0-24 26 22H-26z" fill="#e2492f" ${sk}/>`,
    a: `<path d="M0 24-26-22H26z" fill="#19a7b5" ${sk}/>`,
    k: `<rect x="-23" y="-23" width="46" height="46" fill="#1d3cae" ${sk}/>`,
    r: `<rect x="-23" y="-23" width="46" height="46" fill="#e2492f" ${sk}/>`,
    y: `<circle r="24" fill="#ffc43c" ${sk}/>`,
    d: `<rect x="-26" y="-15" width="52" height="30" fill="#8366dd" ${sk}/>`,
  },
  SEKA = { u: 'üçgen', a: 'ters üçgen', k: 'kare', r: 'kırmızı kare', y: 'daire', d: 'dikdörtgen' };
const oruT = (h) => h[0].repeat(6).slice(h[1], h[1] + h[2]);
const FAY = [
  (c) => `<rect width="${c}" height="${c}" fill="#1d3cae"/>`,
  (c) => `<rect width="${c}" height="${c}" fill="#e2492f"/>`,
  (c) => `<path d="M0 0H${c}L0 ${c}z" fill="#19a7b5"/><path d="M${c} 0V${c}H0z" fill="#ffc43c"/>`,
  (c) => `<path d="M0 0H${c}V${c}z" fill="#19a7b5"/><path d="M0 0V${c}H${c}z" fill="#ffc43c"/>`,
];
const yonu = (A, B) => (A[1] == B[1] ? 'yatay' : A[0] == B[0] ? 'dikey' : 'egik'),
  YA = { yatay: 'Yatay', dikey: 'Dikey', egik: 'Eğik' },
  TA = { parca: 'doğru parçası', isin: 'ışın', dogru: 'doğru' };
const isa = (x, y, a, r, c) =>
    `<path d="M${x} ${y}L${x + r * Math.cos(a)} ${y - r * Math.sin(a)}" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`,
  yay = (x, y, a, r, c) =>
    `<path d="M${x + r} ${y}A${r} ${r} 0 0 0 ${x + r * Math.cos(a)} ${y - r * Math.sin(a)}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
const NES = {
  makas: (d) => {
    const kol = (q, c) =>
      `<g transform="rotate(${q})"><path d="M-10-9H150L190 0 150 5H-10z" fill="#cfd6ee" ${sk}/><path d="M-8 0H-58" stroke="#131b4d" stroke-width="17" stroke-linecap="round"/><path d="M-8 0H-58" stroke="${c}" stroke-width="12" stroke-linecap="round"/><ellipse cx="-78" cy="0" rx="26" ry="19" fill="none" stroke="#131b4d" stroke-width="15"/><ellipse cx="-78" cy="0" rx="26" ry="19" fill="none" stroke="${c}" stroke-width="10"/></g>`;
    return kol(0, '#e2492f') + kol(-d, '#c33b22') + `<circle r="8" fill="#ffc43c" ${sk}/>`;
  },
  timsah: (d) => {
    const dis = (y) =>
      dizi(7)
        .map((i) => `<path d="M${38 + i * 21} 0l9 ${y * 15} 9 ${-y * 15}z" fill="#fff" ${sk}/>`)
        .join('');
    return `<path d="M-90-34Q-60-60-6-34L0 44Q-60 56-90 40z" fill="#2f9e6b" ${sk}/><g>${dis(-1)}<path d="M-20 0H176q14 2 12 16-2 14-20 14H-20z" fill="#2f9e6b" ${sk}/></g><g transform="rotate(${-d})">${dis(1)}<path d="M-20 0H176q14-2 12-16-4-16-24-14L40-34Q36-58 14-58-8-58-12-34l-14 4z" fill="#3fb87e" ${sk}/><circle cx="14" cy="-38" r="13" fill="#fff" ${sk}/><circle cx="18" cy="-38" r="5.500" fill="#131b4d"/><circle cx="170" cy="-18" r="4" fill="#131b4d"/></g><circle r="9" fill="#2f9e6b"/>`;
  },
  yelpaze: (d) => {
    const n = 8,
      q = (i) =>
        `${(180 * Math.cos((((i * d) / n) * Math.PI) / 180)).toFixed(1)} ${(-180 * Math.sin((((i * d) / n) * Math.PI) / 180)).toFixed(1)}`;
    return (
      dizi(n)
        .map((i) => `<path d="M0 0L${q(i)}L${q(i + 1)}z" fill="${i % 2 ? '#e2492f' : '#ffc43c'}" ${sk}/>`)
        .join('') +
      `<path d="M-26 0H184" stroke="#131b4d" stroke-width="12" stroke-linecap="round"/><path d="M-26 0H184" stroke="#a9713f" stroke-width="7" stroke-linecap="round"/><g transform="rotate(${-d})"><path d="M-26 0H184" stroke="#131b4d" stroke-width="12" stroke-linecap="round"/><path d="M-26 0H184" stroke="#a9713f" stroke-width="7" stroke-linecap="round"/></g><circle r="8" fill="#ffc43c" ${sk}/>`
    );
  },
};
const NA = {
  makas: ['Makası', 'Makasın iki kolu'],
  timsah: ['Timsahın ağzını', 'Timsahın iki çenesi'],
  yelpaze: ['Yelpazeyi', 'Yelpazenin iki kenarı'],
};
const uz2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  yakin = (a, b) => Math.abs(a - b) < 0.01;
const sekN = (k) => {
  if (k.length == 3) {
    const al = (k[1][0] - k[0][0]) * (k[2][1] - k[0][1]) - (k[2][0] - k[0][0]) * (k[1][1] - k[0][1]);
    return al ? 'ucgen' : 'duz';
  }
  const e = dizi(4).map((i) => uz2(k[i], k[(i + 1) % 4])),
    c = [uz2(k[0], k[2]), uz2(k[1], k[3])];
  if (Math.min(...e) < 0.5 || Math.min(...c) < 0.5) return 'bozuk';
  const es = e.every((q) => yakin(q, e[0])),
    dk = yakin(c[0], c[1]) && yakin(e[0], e[2]) && yakin(e[1], e[3]);
  return dk ? (es ? 'kare' : 'dikdortgen') : es ? 'yatik' : 'bozuk';
};
const kenarO = (k, h) => {
  const e = [uz2(k[0], k[1]), uz2(k[1], k[2])].sort((a, b) => b - a);
  return h[1] == null || (yakin(e[0], h[1]) && yakin(e[1], h[2] ?? h[1]));
};
const SAH = {
  oruntu(o) {
    const h = oHedef(),
      t = h[1] + h[2],
      G = Math.min(60, 540 / t),
      x = (i) => 280 + (i - (t - 1) / 2) * G,
      k = (G / 60) * 0.98,
      b = h[0].repeat(6);
    return `<rect width="560" height="340" rx="20" fill="#fff4e4"/><path d="M0 232H560v88q0 20-20 20H20q-20 0-20-20z" fill="#0f3a70"/><path d="M14 158H546" stroke="#8a5a34" stroke-width="8" stroke-linecap="round"/>${dizi(
      t,
    )
      .map((i) => {
        const c = i - h[1],
          v = o.cep[c],
          ic = i < h[1] ? SEKO[b[i]] : v == null ? '' : SEKO[h[3][v]];
        return i < h[1]
          ? `<g transform="translate(${x(i)} 124) scale(${k})">${ic}</g>`
          : v == null
            ? `<rect x="${x(i) - G / 2 + 4}" y="${124 - G / 2 + 4}" width="${G - 8}" height="${G - 8}" rx="8" fill="${c == o.cep.length ? '#d9f2f4' : 'none'}" stroke="#19a7b5" stroke-width="3" stroke-dasharray="6 6"/>`
            : c == o.cep.length - 1
              ? tutC('geri', v, c, x(i), 124, k, ic, SEKA[h[3][v]] + ', geri al')
              : `<g transform="translate(${x(i)} 124) scale(${k})">${ic}</g>`;
      })
      .join('')}
  <text x="280" y="204" text-anchor="middle" font-size="18" fill="#4a5284">Sıradaki şekli seç ya da sürükle</text>${[...h[3]].map((q, i) => tutC('al', i, i, 130 + i * 150, 288, 1.25, SEKO[q], SEKA[q] + ' ekle')).join('')}${tasC(o, (v) => SEKO[h[3][v]])}`;
  },
  kapla(o) {
    const f = oHedef(),
      c = 62;
    return `<rect width="560" height="340" rx="20" fill="#fff4e4"/>${dizi(24)
      .map((i) => {
        const x = i % 8,
          y = (i / 8) | 0,
          X = 32 + x * c,
          Y = 22 + y * c,
          v = x < 4 ? f(y, x) : o.hu[i];
        return `<g ${x < 4 ? '' : `data-tut="kap" data-i="${i}" data-f="kp${i}" tabindex="0" role="button" aria-label="${y + 1}. satır ${x + 1}. kare"`} transform="translate(${X} ${Y})">${v == null ? `<rect width="${c}" height="${c}" fill="#fff"/>` : FAY[v](c)}<rect width="${c}" height="${c}" fill="none" stroke="${v == null ? '#19a7b5' : '#fff'}" stroke-width="2.500" ${v == null ? 'stroke-dasharray="6 6"' : ''}/></g>`;
      })
      .join(
        '',
      )}<path d="M${32 + 4 * c} 14V${30 + 3 * c}" stroke="#e2492f" stroke-width="4" stroke-linecap="round"/><path d="M0 232H560v88q0 20-20 20H20q-20 0-20-20z" fill="#0f3a70"/>${dizi(
      4,
    )
      .map(
        (i) =>
          `<g data-tut="frc" data-i="${i}" data-f="fr${i}" tabindex="0" role="button" aria-label="${i + 1}. fayans" aria-pressed="${o.fr == i}" transform="translate(${76 + i * 112} 252)"><rect x="-9" y="-9" width="86" height="86" rx="16" fill="${o.fr == i ? '#fff' : 'transparent'}"/><g transform="translate(4 4)">${FAY[i](60)}<rect width="60" height="60" fill="none" stroke="#131b4d" stroke-width="3"/></g></g>`,
      )
      .join('')}`;
  },
  dogru(o) {
    const N = (q) => [40 + q[0] * 40, 30 + q[1] * 40],
      A = N(o.A),
      B = N(o.B),
      u = [B[0] - A[0], B[1] - A[1]],
      l = Math.hypot(...u),
      n = [u[0] / l, u[1] / l],
      git = (P, y) => {
        const t = [];
        [
          [0, 14, 546],
          [1, 12, 304],
        ].forEach(([k, a, b]) => {
          const v = n[k] * y;
          if (Math.abs(v) > 1e-6) t.push(((v > 0 ? b : a) - P[k]) / v);
        });
        const m = Math.max(0, Math.min(...t));
        return [P[0] + n[0] * y * m, P[1] + n[1] * y * m];
      },
      ok2 = (P, y) => {
        const a = (Math.atan2(n[1] * y, n[0] * y) * 180) / Math.PI;
        return `<path transform="translate(${P[0]} ${P[1]}) rotate(${a})" d="M4 0-16-11v22z" fill="#1d3cae"/>`;
      },
      a = o.ua ? git(A, -1) : A,
      b = o.ub ? git(B, 1) : B,
      uc = (P, h, t) =>
        `<g data-tut="${t}" data-f="${t}" tabindex="0" role="button" aria-label="${h} noktası, ok tuşlarıyla taşı"><circle cx="${P[0]}" cy="${P[1]}" r="28" fill="transparent"/><circle cx="${P[0]}" cy="${P[1]}" r="12" fill="#e2492f" stroke="#fff" stroke-width="4"/><text x="${P[0] + (P[0] > 500 ? -22 : 20)}" y="${P[1] + (P[1] < 60 ? 30 : -14)}" text-anchor="middle" font-size="24" fill="#131b4d">${h}</text></g>`;
    return `<rect width="560" height="340" rx="20" fill="#fff4e4"/>${dizi(91)
      .map((i) => `<circle cx="${40 + (i % 13) * 40}" cy="${30 + ((i / 13) | 0) * 40}" r="3" fill="#8a94c8"/>`)
      .join(
        '',
      )}<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#1d3cae" stroke-width="6" stroke-linecap="round"/>${o.ua ? ok2(a, -1) : ''}${o.ub ? ok2(b, 1) : ''}${uc(A, 'A', 'pA')}${uc(B, 'B', 'pB')}<text x="280" y="326" text-anchor="middle" font-size="17" fill="#4a5284">Noktaları tutup sürükle</text>`;
  },
  aci(o) {
    const h = oHedef(),
      R = Math.PI / 180,
      t = h[1] * R,
      a = o.ac * R;
    return `<rect width="560" height="340" rx="20" fill="#fff4e4"/><rect x="12" y="12" width="196" height="316" rx="16" fill="#d9f2f4"/><text x="110" y="44" text-anchor="middle" font-size="19" fill="#0b5c66">Örnek açı</text>${isa(80, 236, 0, 112, '#1d3cae')}${isa(80, 236, t, 112, '#1d3cae')}${yay(80, 236, t, 42, '#e2492f')}<circle cx="80" cy="236" r="8" fill="#e2492f"/>
  <g transform="translate(340 240)">${NES[h[0]](o.ac)}</g>${yay(340, 240, a, 64, o.son ? '#e2492f' : '#131b4d88')}<g data-tut="ray" data-f="ray" tabindex="0" role="button" aria-label="Üst kolu ok tuşlarıyla aç"><path d="M${340 + 40 * Math.cos(a)} ${240 - 40 * Math.sin(a)}L${340 + 190 * Math.cos(a)} ${240 - 190 * Math.sin(a)}" stroke="transparent" stroke-width="66" stroke-linecap="round"/><circle cx="${340 + 196 * Math.cos(a)}" cy="${240 - 196 * Math.sin(a)}" r="15" fill="#e2492f" stroke="#fff" stroke-width="4"/></g>`;
  },
  tahta(o) {
    const h = oHedef(),
      N = (q) => [50 + q[0] * 46, 55 + q[1] * 46],
      K = o.kp.map(N),
      y = K.map((q) => q.join(' ')).join('L');
    return `<rect width="560" height="340" rx="20" fill="#a9713f"/><rect x="10" y="10" width="540" height="320" rx="14" fill="#c98a55"/><path d="M${y}z" fill="#ffc43c88"/>${dizi(
      66,
    )
      .map(
        (i) =>
          `<circle cx="${50 + (i % 11) * 46}" cy="${57 + ((i / 11) | 0) * 46}" r="6" fill="#5c3a28"/><circle cx="${50 + (i % 11) * 46}" cy="${55 + ((i / 11) | 0) * 46}" r="5" fill="#fff4e4"/>`,
      )
      .join(
        '',
      )}<path d="M${y}z" fill="none" stroke="#131b4d" stroke-width="11" stroke-linejoin="round"/><path d="M${y}z" fill="none" stroke="#e2492f" stroke-width="7" stroke-linejoin="round"/>${
      o.son && K.length == 4
        ? [
            [0, 2],
            [1, 3],
          ]
            .map(
              ([a, b]) =>
                `<path d="M${K[a].join(' ')}L${K[b].join(' ')}" stroke="#1d3cae" stroke-width="5" stroke-dasharray="10 7" stroke-linecap="round"/>`,
            )
            .join('')
        : ''
    }${K.map((q, i) => `<g data-tut="kk" data-i="${i}" data-f="kk${i}" tabindex="0" role="button" aria-label="${i + 1}. köşe, ok tuşlarıyla taşı"><circle cx="${q[0]}" cy="${q[1]}" r="26" fill="transparent"/><circle cx="${q[0]}" cy="${q[1]}" r="13" fill="#1d3cae" stroke="#fff" stroke-width="4"/></g>`).join('')}`;
  },
  meyve(o) {
    const h = oHedef(),
      W = 560 / h[4];
    return `<rect width="560" height="340" rx="20" fill="#19a7b5"/><path d="M0 142H560v178q0 20-20 20H20q-20 0-20-20z" fill="#fff4e4"/><path d="M0 142H560" stroke="#131b4d" stroke-width="3"/>${dizi(
      h[4],
    )
      .map((b) => {
        const x = b * W + W / 2,
          g = Math.min(W - 14, 150) / 2,
          n = o.yer.filter((q) => q == b).length;
        return `<path d="M${x - g} 270H${x + g}L${x + g * 0.8} 322H${x - g * 0.8}z" fill="#c98a55" ${sk}/><path d="M${x - g * 0.9} 288H${x + g * 0.9}M${x - g * 0.84} 305H${x + g * 0.84}" stroke="#8a5a34" stroke-width="3"/><circle cx="${x}" cy="306" r="17" fill="#fff" ${sk}/><text x="${x}" y="313" text-anchor="middle" font-size="20" fill="#131b4d">${n}</text>`;
      })
      .join('')}
  ${o.yer
    .map((_, i) => {
      if (o.tas?.v === i) return '';
      const [x, y, k] = mYer(o, i);
      return `<g data-tut="mey" data-i="${i}" data-f="m${i}" tabindex="0" role="button" aria-label="${h[1]} ${i + 1}" transform="translate(${x} ${y}) scale(${k})"><rect x="-36" y="-80" width="72" height="88" fill="transparent"/>${URUN[h[0]]}</g>`;
    })
    .join('')}${o.tas ? `<g transform="translate(${o.tas.x} ${o.tas.y + 24}) scale(.78)">${URUN[h[0]]}</g>` : ''}`;
  },
  cevre(o) {
    const c = 46,
      X = 52,
      Y = 44,
      w = o.gw * c,
      h = o.gh * c;
    return `<rect width="560" height="340" rx="20" fill="#2f9e6b"/>${dizi(77)
      .map((i) => `<circle cx="${X + (i % 11) * c}" cy="${Y + ((i / 11) | 0) * c}" r="3" fill="#bff0d2" opacity=".75"/>`)
      .join('')}<rect x="${X}" y="${Y}" width="${w}" height="${h}" fill="#a9713f"/>${dizi(o.gw * o.gh)
      .map((i) => {
        const x = X + ((i % o.gw) + 0.5) * c,
          y = Y + (((i / o.gw) | 0) + 0.5) * c;
        return `<path d="M${x} ${y + 12}v-10" stroke="#bff0d2" stroke-width="3"/><circle cx="${x}" cy="${y - 4}" r="8" fill="${['#ffc43c', '#ff8a9a', '#fff'][i % 3]}"/><circle cx="${x}" cy="${y - 4}" r="3.500" fill="#b8351f"/>`;
      })
      .join(
        '',
      )}<rect x="${X}" y="${Y}" width="${w}" height="${h}" fill="none" stroke="#131b4d" stroke-width="12"/><rect x="${X}" y="${Y}" width="${w}" height="${h}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="${c / 2 - 3} 3"/>
  <g><rect x="${X + w / 2 - 19}" y="6" width="38" height="27" rx="8" fill="#fff"/><text x="${X + w / 2}" y="26" text-anchor="middle" font-size="20" fill="#131b4d">${o.gw}</text><rect x="6" y="${Y + h / 2 - 14}" width="34" height="28" rx="8" fill="#fff"/><text x="23" y="${Y + h / 2 + 7}" text-anchor="middle" font-size="20" fill="#131b4d">${o.gh}</text></g><g data-tut="kose"><circle cx="${X + w}" cy="${Y + h}" r="34" fill="transparent"/><circle cx="${X + w}" cy="${Y + h}" r="16" fill="#e2492f" stroke="#fff" stroke-width="4"/><path d="M${X + w - 6} ${Y + h - 6}l12 12M${X + w + 6} ${Y + h - 1}v7h-7M${X + w - 6} ${Y + h + 1}v-7h7" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round"/></g>`;
  },
  alan(o) {
    const h = oHedef(),
      { c, x, y } = alanO(h);
    return `<rect width="560" height="340" rx="20" fill="#fff4e4"/>${alanK(h)
      .map(([a, b], i) => {
        const n = o.al.indexOf(i),
          X = x + a * c,
          Y = y + b * c;
        return `<g data-tut="kare" data-i="${i}" data-f="k${i}" tabindex="0" role="button" aria-label="${i + 1}. kare${n < 0 ? '' : ', döşendi'}"><rect x="${X}" y="${Y}" width="${c}" height="${c}" fill="${n < 0 ? '#e8d3b4' : i % 2 ? '#19a7b5' : '#1d3cae'}" stroke="${n < 0 ? '#8a5a34' : '#fff'}" stroke-width="2.500" ${n < 0 ? 'stroke-dasharray="6 5"' : ''}/>${n < 0 ? '' : `<path d="${SEL}" transform="translate(${X + c * 0.08} ${Y + c * 0.08}) scale(${c * 0.0084})" fill="#ffffff3d"/><text x="${X + c / 2}" y="${Y + c / 2 + 8}" text-anchor="middle" font-size="24" fill="#fff">${n + 1}</text>`}</g>`;
      })
      .join('')}`;
  },
  sivi(o) {
    const h = oHedef(),
      v = cepT(),
      yol = 'M196 20H352l-14 34q30 24 30 60v92q0 28-28 28H208q-28 0-28-28v-92q0-36 30-60z';
    return `<rect width="560" height="340" rx="20" fill="#fff4e4"/><path d="M0 238H560v82q0 20-20 20H20q-20 0-20-20z" fill="#c98a55"/><path d="M0 238H560" stroke="#131b4d" stroke-width="3"/><clipPath id="sk"><path d="${yol}"/></clipPath><path d="M362 84q56 4 52 60t-46 56" fill="none" stroke="#131b4d" stroke-width="19"/><path d="M362 84q56 4 52 60t-46 56" fill="none" stroke="#eaf4fb" stroke-width="11"/><g clip-path="url(#sk)"><rect x="170" width="210" height="240" fill="#eaf4fb"/><g data-tw="su2" style="transform:translate(0px,${-v * 18}px)"><path d="M150 236q28-9 56 0t56 0 56 0 56 0v240H150z" fill="#4fc6d2"/></g></g><path d="${yol}" fill="none" stroke="#131b4d" stroke-width="5" stroke-linejoin="round"/>${dizi(
      5,
    )
      .map(
        (i) =>
          `<path d="M182 ${234 - (i + 1) * 36}h26" stroke="#131b4d" stroke-width="3"/><text x="216" y="${240 - (i + 1) * 36}" font-size="17" fill="#131b4d">${i + 1} L</text>`,
      )
      .join('')}
  ${(h[1] ? [1] : [2, 1]).map((q, i) => tutC('al', q, i, h[1] ? 280 : 200 + i * 160, 298, 1.05, siseC(q), (q == 2 ? '1 litre' : 'yarım litre') + ' ekle')).join('')}${tasC(o, siseC)}`;
  },
  pide(o) {
    return `<rect width="560" height="340" rx="20" fill="#19a7b5"/>${dizi(8)
      .map((i) => `<path d="M${i * 80} 0h40v340h-40z" fill="#fff" opacity=".12"/>`)
      .join(
        '',
      )}<circle cx="138" cy="174" r="130" fill="#8a5a34" ${sk}/><circle cx="138" cy="174" r="122" fill="#a9713f"/>${tabakC(422, 174, 124)}${pideC(138, 174, 112, o.n, (i) => !o.al.includes(i), 1, oHedef()[2])}${pideC(422, 174, 98, o.n, (i) => o.al.includes(i), 1, oHedef()[2])}
  <rect x="249" y="112" width="62" height="124" rx="16" fill="#fff" ${sk}/><text x="280" y="160" text-anchor="middle" font-size="38" fill="#b8351f">${o.al.length}</text><path d="M260 174h40" stroke="#131b4d" stroke-width="5" stroke-linecap="round"/><text x="280" y="216" text-anchor="middle" font-size="38" fill="#1d3cae">${o.n}</text><text x="422" y="30" text-anchor="middle" font-size="19" fill="#fff">Tabak</text>`;
  },
  saat(o) {
    const R = Math.PI / 180,
      d = o.dk,
      a = d / 2,
      b = (d % 60) * 6,
      kol = (t, q, u, w, c) =>
        `<g data-tut="${t}"><path d="M190 170L${190 + u * Math.sin(q * R)} ${170 - u * Math.cos(q * R)}" stroke="transparent" stroke-width="44" stroke-linecap="round"/><path d="M190 170L${190 + u * Math.sin(q * R)} ${170 - u * Math.cos(q * R)}" stroke="#131b4d" stroke-width="${w + 5}" stroke-linecap="round"/><path d="M190 170L${190 + u * Math.sin(q * R)} ${170 - u * Math.cos(q * R)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><circle cx="${190 + u * Math.sin(q * R)}" cy="${170 - u * Math.cos(q * R)}" r="${w}" fill="${c}" stroke="#fff" stroke-width="3"/></g>`;
    return `<rect width="560" height="340" rx="20" fill="#19a7b5"/><path d="M0 262H560v58q0 20-20 20H20q-20 0-20-20z" fill="#a9713f"/><path d="M0 262H560" stroke="#131b4d" stroke-width="3"/><path d="M96 296l26-40M284 296l-26-40" stroke="#131b4d" stroke-width="16" stroke-linecap="round"/><circle cx="96" cy="50" r="30" fill="#ffc43c" ${sk}/><circle cx="284" cy="50" r="30" fill="#ffc43c" ${sk}/><circle cx="190" cy="170" r="146" fill="#e2492f" ${sk}/><circle cx="190" cy="170" r="128" fill="#fff" ${sk}/>${dizi(
      60,
    )
      .map(
        (i) =>
          `<path d="M190 48v${i % 5 ? 5 : 12}" transform="rotate(${i * 6} 190 170)" stroke="#131b4d" stroke-width="${i % 5 ? 1.5 : 4}"/>`,
      )
      .join('')}${dizi(12)
      .map(
        (i) =>
          `<text x="${190 + 94 * Math.sin((i + 1) * 30 * R)}" y="${179 - 94 * Math.cos((i + 1) * 30 * R)}" text-anchor="middle" font-size="25" fill="#131b4d">${i + 1}</text>`,
      )
      .join('')}${kol('akr', a, 56, 13, '#e2492f')}${kol('yel', b, 92, 9, '#1d3cae')}<circle cx="190" cy="170" r="11" fill="#131b4d"/>
  <rect x="372" y="86" width="164" height="76" rx="16" fill="#131b4d"/><text x="454" y="139" text-anchor="middle" font-size="42" fill="#ffd27a">${saatY(d)}</text><path d="M382 196h28" stroke="#e2492f" stroke-width="13" stroke-linecap="round"/><text x="424" y="203" font-size="19" fill="#fff">Akrep: saat</text><path d="M378 230h34" stroke="#1d3cae" stroke-width="9" stroke-linecap="round"/><text x="424" y="237" font-size="19" fill="#fff">Yelkovan: dk</text>`;
  },
  alis(o) {
    const h = oHedef();
    return `<rect width="560" height="340" rx="20" fill="#fff4e4"/><path d="M0 88H560V222H0z" fill="#c98a55"/><path d="M0 88H560M0 222H560" stroke="#131b4d" stroke-width="3"/><path d="M0 222H560V240H0z" fill="#8a5a34"/>${dizi(
      8,
    )
      .map(
        (i) =>
          `<path d="M${i * 70} ${i == 0 ? 20 : 0}${i == 0 ? 'q0-20 20-20h50' : 'h70'}v44a35 24 0 0 1-70 0z" fill="${i % 2 ? '#fff' : '#e2492f'}" stroke="#131b4d" stroke-width="2"/>`,
      )
      .join('')}
  <g transform="translate(78 186)">${URUN[h[0]]}</g><rect x="8" y="190" width="146" height="28" rx="8" fill="#fff" ${sk}/><text x="81" y="210" text-anchor="middle" font-size="15.500" fill="#b8351f">${paraY(h[2])}</text><rect x="170" y="96" width="380" height="118" rx="14" fill="#fff4e4" opacity=".55"/>${o.cep.length || o.tas ? '' : '<text x="360" y="161" text-anchor="middle" font-size="19" fill="#4a2c12">Parayı buraya koy</text>'}
  ${o.cep.map((v, i) => tutC('geri', v, i, 206 + (i % 6) * 62, 119 + ((i / 6) | 0) * 36, 0.66, paraC(v), paraY(v) + ', geri al')).join('')}${PARA.map((v, i) => tutC('al', v, i, 62 + i * 109, 290, 1.05, paraC(v), paraY(v) + ' ekle')).join('')}${tasC(o, paraC)}`;
  },
  tart(o) {
    const h = oHedef(),
      t = cepT(),
      d = Math.max(-11, Math.min(11, ((t - h[2]) / h[2]) * 14)),
      q = Math.sin((d * Math.PI) / 180) * 165,
      pan = (x, y, ic) =>
        `<g data-tw="pan${x}" style="transform:translate(${x}px,${y}px)"><path d="M0 0-66 104M0 0 66 104" stroke="#131b4d" stroke-width="3"/>${ic}<path d="M-78 104h156q-14 30-78 30t-78-30z" fill="#ffc43c" ${sk}/></g>`;
    return `<rect width="560" height="340" rx="20" fill="#19a7b5"/><path d="M0 256H560v64q0 20-20 20H20q-20 0-20-20z" fill="#0f3a70"/><path d="M272 56h16v196h-16z" fill="#fff" ${sk}/><path d="M222 240h116v16H222z" fill="#fff" ${sk}/><g data-tw="kol" style="transform-origin:280px 56px;transform:rotate(${d}deg)"><rect x="106" y="49" width="348" height="14" rx="7" fill="#e2492f" ${sk}/></g><circle cx="280" cy="56" r="14" fill="#ffc43c" ${sk}/>
  ${pan(115, 56 - q, `<g transform="translate(0 104)">${URUN[h[0]]}</g>`)}${pan(445, 56 + q, o.cep.map((v, i) => tutC('geri', v, i, -48 + (i % 4) * 32, 84 - ((i / 4) | 0) * 37, 0.72, agirC(v), v + ' gram, geri al')).join(''))}${o.son ? `<rect x="226" y="84" width="108" height="42" rx="12" fill="#fff" ${sk}/><text x="280" y="113" text-anchor="middle" font-size="24" fill="#131b4d">${h[2]} g</text>` : ''}
  ${AGIR.map((v, i) => tutC('al', v, i, 92 + i * 125, 302, 1.25, agirC(v), v + ' gram ekle')).join('')}${tasC(o, agirC)}`;
  },
};
const yeniO = (m, i = 0, d = 0) => ({
  m,
  i,
  d,
  son: null,
  sec: null,
  X: [96, -10, 110, 0, 90, -6][i] ?? 60,
  Y: 232,
  a: 2,
  b: 4,
  v: m == 'boy' ? 50 : 0,
  ox: 52 + ((i * 17) % 40),
  n: 1,
  al: [],
  gw: 2,
  gh: 1,
  hu: {},
  fr: 0,
  A: [4, 4],
  B: [8, m == 'dogru' && OL.dogru.g[i][1] == 'egik' ? 4 : 2],
  ua: false,
  ub: false,
  ac: 10,
  kp:
    m == 'tahta'
      ? OL.tahta.g[i][0] == 'ucgen'
        ? [
            [2, 4],
            [5, 4],
            [8, 4],
          ]
        : [
            [2, 1],
            [6, 0],
            [7, 4],
            [1, 3],
          ]
      : [],
  yer: m == 'meyve' ? Array(OL.meyve.g[i][3]).fill(-1) : [],
  dk: 610,
  cep: [],
  tas: null,
});
let OM = yeniO('cetvel');
const oHedef = () => OL[OM.m].g[OM.i];
function sahneO() {
  const o = OM,
    h = oHedef();
  if (SAH[o.m]) return SAH[o.m](o);
  const kagit = `<rect width="560" height="340" rx="20" fill="#fff4e4"/>${dizi(13)
    .map((i) => `<path d="M0 ${26 * i + 14}H560" stroke="#19a7b5" stroke-opacity=".2" stroke-width="2"/>`)
    .join('')}`;
  if (o.m == 'cetvel') {
    const E = ESYA[h],
      w = E.L * OU;
    return (
      kagit +
      `<g transform="translate(${o.ox} 130)">${E.c(w)}</g>` +
      cetvelG(o.X, o.Y) +
      (o.son
        ? `<path d="M${o.ox} 62v-12M${o.ox} 56h${w}M${o.ox + w} 62v-12" stroke="#e2492f" stroke-width="5" stroke-linecap="round" fill="none"/><text x="${o.ox + w / 2}" y="42" text-anchor="middle" font-size="26" fill="#b8351f">${E.L} cm</text>`
        : '')
    );
  }
  if (o.m == 'ciz') {
    const x = (v) => 40 + v * OU,
      uc = (v, a) =>
        `<g data-tut="${a}"><circle cx="${x(v)}" cy="112" r="30" fill="transparent"/><circle cx="${x(v)}" cy="112" r="14" fill="#e2492f" stroke="#fff" stroke-width="4"/><text x="${x(v)}" y="86" text-anchor="middle" font-size="24" fill="#131b4d">${a}</text><path d="M${x(v)} 128V160" stroke="#e2492f" stroke-width="2.500" stroke-dasharray="4 5"/></g>`;
    return (
      kagit +
      `<path d="M${x(o.a)} 112H${x(o.b)}" stroke="#1d3cae" stroke-width="7" stroke-linecap="round"/>` +
      uc(o.a, 'A') +
      uc(o.b, 'B') +
      cetvelG(26, 164).replace('data-tut="cetvel"', '') +
      `<text x="280" y="290" text-anchor="middle" font-size="19" fill="#4a5284">Noktaları tutup sürükle</text>`
    );
  }
  const gok = `<defs><linearGradient id="og" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1d3cae"/><stop offset="1" stop-color="#4fc6d2"/></linearGradient></defs><rect width="560" height="340" rx="20" fill="url(#og)"/><circle cx="500" cy="52" r="24" fill="#fff4e4"/>`;
  if (o.m == 'boy') {
    const y = (v) => 318 - v * 1.04,
      t = y(o.v),
      R = 16 + o.v * 0.2,
      g = 9 + o.v * 0.05;
    return (
      gok +
      `<path d="M0 290q140-40 280-12t280-14v56q0 20-20 20H20q-20 0-20-20z" fill="#17508f"/><path d="M0 318H560v2q0 20-20 20H20q-20 0-20-20z" fill="#0f3a70"/>
  <rect x="58" y="${y(250) - 8}" width="58" height="${250 * 1.04 + 8}" fill="#ffd27a" ${sk}/>${dizi(26)
    .map((i) => `<path d="M116 ${y(i * 10)}h${i % 5 ? -12 : -22}" stroke="#3b2a08" stroke-width="${i % 5 ? 2 : 3}"/>`)
    .join('')}${dizi(6)
    .map((i) => `<text x="50" y="${y(i * 50) + 6}" text-anchor="end" font-size="18" fill="#fff">${i * 50}</text>`)
    .join('')}
  <path d="M116 ${t}H330" stroke="#fff" stroke-width="3" stroke-dasharray="7 7"/>
  <path d="M${330 - g / 2} 320 ${330 - g / 3} ${t + R}h${(g * 2) / 3}L${330 + g / 2} 320z" fill="#8a5a34" ${sk}/><ellipse cx="330" cy="${t + R}" rx="${R * 1.15}" ry="${R}" fill="#2f9e6b" ${sk}/><ellipse cx="${330 - R * 0.35}" cy="${t + R * 0.75}" rx="${R * 0.5}" ry="${R * 0.4}" fill="#5cc78f"/>
  <g data-tut="kus" transform="translate(${330 - 19} ${t - 49}) scale(.8)"><circle cx="24" cy="32" r="46" fill="transparent"/>${kusCiz(false)}</g><g><rect x="418" y="${Math.max(96, t - 20)}" width="116" height="48" rx="14" fill="#fff"/><text x="476" y="${Math.max(96, t - 20) + 33}" text-anchor="middle" font-size="25" fill="#131b4d">${o.v} cm</text></g>`
    );
  }
  const x = (v) => 44 + v * 0.46,
    X = x(o.v);
  return (
    gok +
    `<path d="M0 230q90-70 180-24t160-20 220 20v114q0 20-20 20H20q-20 0-20-20z" fill="#2a86b8"/><path d="M0 268H560v52q0 20-20 20H20q-20 0-20-20z" fill="#0f3a70"/><path d="M20 268v-34l22-18 22 18v34z" fill="#f3dcc2" ${sk}/><path d="M14 236l28-24 28 24" fill="none" stroke="#e2492f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 268v-16h12v16z" fill="#1d3cae"/>
  <path d="M480 268v-36h50v36z" fill="#f3dcc2" ${sk}/><path d="M484 232q0-34 21-36 21 2 21 36z" fill="#19a7b5" ${sk}/><path d="M497 268v-14q0-8 8-10 8 2 8 10v14z" fill="#1d3cae"/>
  <path d="M${x(0)} 284H${x(1000)}" stroke="#ffffff66" stroke-width="7" stroke-linecap="round"/><path d="M${x(0)} 284H${X}" stroke="#ffc43c" stroke-width="7" stroke-linecap="round"/>${dizi(
    11,
  )
    .map(
      (i) =>
        `<path d="M${x(i * 100)} ${i % 5 ? 278 : 272}v${i % 5 ? 12 : 24}" stroke="#fff" stroke-width="3"/>` +
        (i % 5 ? '' : `<text x="${x(i * 100)}" y="322" text-anchor="middle" font-size="19" fill="#fff">${i * 100} m</text>`),
    )
    .join('')}
  <path d="M${X} 150V280" stroke="#fff" stroke-width="2.500" stroke-dasharray="5 7"/><g data-tut="kus" transform="translate(${X - 31} 72) scale(1.3)"><circle cx="24" cy="32" r="42" fill="transparent"/>${kusCiz(true)}</g><g><rect x="${Math.max(12, Math.min(428, X - 60))}" y="14" width="120" height="44" rx="14" fill="#fff"/><text x="${Math.max(12, Math.min(428, X - 60)) + 60}" y="45" text-anchor="middle" font-size="25" fill="#131b4d">${o.v} m</text></g>`
  );
}
const OIK = {
  oruntu: `<g transform="translate(12 24) scale(.36)">${SEKO.u}</g><g transform="translate(32 24) scale(.36)">${SEKO.k}</g><g transform="translate(52 24) scale(.36)">${SEKO.u}</g>`,
  kapla: dizi(6)
    .map((i) => `<g transform="translate(${11 + (i % 3) * 14} ${9 + ((i / 3) | 0) * 14})">${FAY[(i + ((i / 3) | 0)) % 2 ? 2 : 3](14)}</g>`)
    .join(''),
  dogru:
    '<path d="M10 36L54 10" stroke="#6f8cff" stroke-width="5" stroke-linecap="round"/><circle cx="18" cy="31" r="6" fill="#ffc43c" stroke="#131b4d" stroke-width="2"/><path d="M60 6l-6 13-8-12z" fill="#6f8cff"/>',
  aci: '<path d="M54 38H12L42 8" fill="none" stroke="#6f8cff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 38q0-9-6-14" fill="none" stroke="#e2492f" stroke-width="4"/>',
  tahta:
    '<rect x="10" y="3" width="44" height="40" rx="6" fill="#c98a55" stroke="#131b4d" stroke-width="2"/><path d="M19 12h26v22H19z" fill="#ffc43c88" stroke="#e2492f" stroke-width="4"/>',
  meyve: `<g transform="translate(18 40) scale(.5)">${URUN.cilek}</g><g transform="translate(45 40) scale(.5)">${URUN.portakal}</g>`,
  cevre:
    '<rect x="12" y="9" width="40" height="28" fill="#a9713f" stroke="#131b4d" stroke-width="7"/><rect x="12" y="9" width="40" height="28" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="6 2"/>',
  alan: dizi(6)
    .map(
      (i) =>
        `<rect x="${14 + (i % 3) * 12}" y="${10 + ((i / 3) | 0) * 12}" width="12" height="12" fill="${i % 2 ? '#19a7b5' : '#1d3cae'}" stroke="#fff" stroke-width="1.500"/>`,
    )
    .join(''),
  sivi: `<g transform="translate(22 25) scale(.5)">${siseC(2)}</g><g transform="translate(44 25) scale(.5)">${siseC(1)}</g>`,
  cetvel:
    '<rect x="4" y="14" width="56" height="18" rx="3" fill="#ffd27a" stroke="#131b4d" stroke-width="2"/><path d="M12 14v8M20 14v5M28 14v8M36 14v5M44 14v8M52 14v5" stroke="#3b2a08" stroke-width="2"/>',
  ciz: '<path d="M10 24H54" stroke="#6f8cff" stroke-width="5"/><circle cx="10" cy="24" r="6" fill="#ffc43c" stroke="#131b4d" stroke-width="2"/><circle cx="54" cy="24" r="6" fill="#ffc43c" stroke="#131b4d" stroke-width="2"/>',
  boy: '<path d="M29 42V24h6v18z" fill="#8a5a34"/><circle cx="32" cy="17" r="14" fill="#2f9e6b" stroke="#131b4d" stroke-width="2"/>',
  yol: '',
  pide: pideC(23, 24, 19, 6, (i) => i != 1) + pideC(47, 16, 19, 6, (i) => i == 1),
  saat: '<circle cx="32" cy="23" r="20" fill="#fff" stroke="#e2492f" stroke-width="5"/><path d="M32 23V11M32 23l8 5" stroke="#131b4d" stroke-width="4" stroke-linecap="round"/>',
  alis: `<g transform="translate(24 20) scale(.5)">${paraC(1000)}</g><g transform="translate(44 30) scale(.5)">${paraC(100)}</g>`,
  tart: '<path d="M32 6v36M20 42h24M10 12h44" stroke="#131b4d" stroke-width="4" stroke-linecap="round"/><path d="M0 26h22q-2 9-11 9T0 26zM42 26h22q-2 9-11 9t-11-9z" fill="#ffc43c" stroke="#131b4d" stroke-width="2"/><path d="M11 13L2 26M11 13l9 13M53 13l-9 13M53 13l9 13" stroke="#131b4d" stroke-width="2"/>',
};
const oTop = () => 'Toplam: ' + (OM.m == 'alis' ? paraY(cepT()) : OM.m == 'sivi' ? suY(cepT()) : cepT() + ' g');
const YK = { 0: '12’nin', 30: '6’nın', 15: '3’ün', 45: '9’un', 20: '4’ün', 50: '10’un' };
const OX = {
  pide: {
    g: (h) => `Tabağa ${DT[h[2]][5]} {${h[1]}/${h[0]}} kadarını koy`,
    bas: 'Önce kaç eş dilime böleceğini seç. Sonra dilimlere dokunup tabağa koy.',
    iyi: (h) => `Doğru! ${DT[h[2]][4]} ${h[0]} eş dilime böldük, ${h[1]} dilimini aldık: ${oku(h[1], h[0])}.`,
    kotu: (h, o) =>
      o.n != h[0]
        ? `Payda ${h[0]}. Demek ki ${h[0]} eş dilime bölmeliyiz.`
        : `Pay ${h[1]}. Tabakta ${h[1]} dilim olmalı, şimdi ${o.al.length} dilim var.`,
    ok: (h, o) => o.n == h[0] && o.al.length == h[1],
  },
  saat: {
    g: (h) => h[1],
    bas: 'Akrebi ve yelkovanı ucundan tutup çevir. “Buçuk” 30 dakika, “çeyrek” 15 dakikadır.',
    iyi: (h) =>
      `Doğru! Saat ${saatY(h[0])}. Yelkovan ${YK[h[0] % 60]} üstünde. ${{ 0: 'Tam saat.', 30: 'Yarım saat geçmiş.', 15: '15 dakika geçmiş.', 45: 'Yeni saate 15 dakika var.', 20: '20 dakika geçmiş.', 50: 'Yeni saate 10 dakika var.' }[h[0] % 60]}`,
    kotu: (h, o) =>
      h[0] % 60 != o.dk % 60
        ? `Önce yelkovana, yani uzun kola bak. ${YK[h[0] % 60]} üstüne gelmeli.`
        : 'Yelkovan doğru yerde. Şimdi akrebe, yani kısa kola bak.',
    ok: (h, o) => o.dk == h[0],
  },
  alis: {
    g: (h) => `${h[1]} ${paraY(h[2])}. Parasını tezgâha koy`,
    bas: 'Paralara dokun ya da tutup tezgâha sürükle. Koyduğuna dokunursan geri alınır.',
    iyi: (h) => `Tam para! ${paraY(h[2])} verdin. ${h[1]} artık senin.`,
    kotu: (h, o) => {
      const f = h[2] - cepT();
      return cepT()
        ? `${paraY(cepT())} koydun. ${paraY(Math.abs(f))} ${f > 0 ? 'daha gerekiyor' : 'fazla oldu'}.`
        : 'Tezgâh boş. Önce büyük parayla başla.';
    },
    ok: (h) => cepT() == h[2],
  },
  tart: {
    g: (h) => `${h[1]} kaç gram? Teraziyi dengele`,
    bas: 'Ağırlıklara dokun ya da tutup sağ kefeye sürükle. Kefeler aynı hizaya gelince kütleyi buluruz.',
    iyi: (h, o) =>
      `Denge kuruldu! ${o.cep.length > 1 ? [...o.cep].sort((a, b) => b - a).join(' + ') + ' = ' : ''}${h[2]} gram. ${h[1]} ${h[2]} gram geliyor.`,
    kotu: (h, o) =>
      cepT() < h[2]
        ? 'Sol kefe daha ağır, aşağıda kaldı. Sağ kefeye ağırlık ekle.'
        : 'Sağ kefe ağır geldi. Bir ağırlığı geri al ya da daha küçüğünü koy.',
    ok: (h) => cepT() == h[2],
  },
  meyve: {
    g: (h) => `${h[3]} ${h[2]} {1/${h[4]}} kadarı kaç tane?`,
    bas: 'Meyveleri sepetlere eşit paylaştır. Dokun ya da tutup istediğin sepete bırak.',
    iyi: (h) =>
      `Doğru! ${h[3]} ÷ ${h[4]} = ${h[3] / h[4]}. Her sepette ${h[3] / h[4]} ${h[1]} var. ${h[3]} ${h[2]} ${oku(1, h[4])} kadarı ${h[3] / h[4]} eder.`,
    kotu: (h, o) => {
      const k = o.yer.filter((q) => q < 0).length;
      return k
        ? `Dışarıda ${k} ${h[1]} kaldı. Hepsini sepetlere paylaştır.`
        : 'Sepetler eşit değil. Sayılara bak, çok olandan az olana meyve taşı.';
    },
    ok: (h, o) => dizi(h[4]).every((b) => o.yer.filter((q) => q == b).length == h[3] / h[4]),
  },
  cevre: {
    g: (h) => `Çevresi ${h} birim olan bir bahçe yap`,
    bas: 'Kırmızı köşeyi tutup sürükle. Çevre, dört kenarın toplamıdır.',
    iyi: (h, o) => `Doğru! ${o.gw} + ${o.gh} + ${o.gw} + ${o.gh} = ${h}. Aynı çevreye sahip başka bahçeler de yapabilirsin.`,
    kotu: (h, o) =>
      `${o.gw} + ${o.gh} + ${o.gw} + ${o.gh} = ${2 * (o.gw + o.gh)}. Çit ${2 * (o.gw + o.gh) < h ? 'kısa kaldı, bahçeyi büyüt' : 'uzun geldi, bahçeyi küçült'}.`,
    ok: (h, o) => 2 * (o.gw + o.gh) == h,
  },
  alan: {
    g: () => 'Bu zemine kaç kare fayans gerekir?',
    bas: 'Karelere dokunarak ya da parmağını sürükleyerek zemini kapla. Sonra kaç fayans olduğunu seç.',
    iyi: (h) => `Doğru! Zeminin alanı ${alanK(h).length} kare. Hiç boşluk kalmadı.`,
    kotu: (h, o) =>
      o.al.length < alanK(h).length
        ? 'Önce zeminin tamamını fayansla kapla, sonra say.'
        : 'Zemin kaplandı. Fayansların üstündeki en büyük sayıya bak.',
  },
  sivi: {
    g: (h) => (h[1] ? `Yalnızca yarım litrelik şişelerle ${suY(h[0])} su doldur` : `Sürahiye ${suY(h[0])} su doldur`),
    bas: 'Şişelere dokun ya da tutup sürahiye götür. İki yarım litre, 1 litre eder.',
    iyi: (h, o) => {
      const a = o.cep.filter((q) => q == 2).length,
        b = o.cep.length - a;
      return `Doğru! ${[a ? a + ' tane 1 litre' : '', b ? b + ' tane yarım litre' : ''].filter(Boolean).join(' ve ')}: toplam ${suY(h[0])}.`;
    },
    kotu: (h) =>
      cepT() < h[0]
        ? `Şimdi ${cepT() ? suY(cepT()) : 'hiç'} su var. Biraz daha doldur.`
        : `Şimdi ${suY(cepT())} su var, fazla oldu. Boşaltıp yeniden dene.`,
    ok: (h) => cepT() == h[0],
  },
  oruntu: {
    g: () => 'Örüntü nasıl devam eder?',
    bas: 'Şekilleri baştan sırayla söyle. Hangi kural tekrar ediyor? Boş yerleri ona göre doldur.',
    iyi: (h) => `Doğru! Kural: ${[...h[0]].map((q) => SEKA[q]).join(', ')}. Hep böyle tekrar ediyor.`,
    kotu: (h, o) =>
      o.cep.length < h[2]
        ? `Daha ${h[2] - o.cep.length} boş yer var.`
        : `${o.cep.findIndex((v, i) => h[3][v] != oruT(h)[i]) + 1}. boşluktaki şekil kurala uymuyor. Son koyduğuna dokunursan geri alınır.`,
    ok: (h, o) => o.cep.length == h[2] && o.cep.map((v) => h[3][v]).join('') == oruT(h),
  },
  kapla: {
    g: () => 'Kaplamayı kuralı bozmadan sağa doğru tamamla',
    bas: 'Aşağıdan bir fayans seç, sonra karelere dokun ya da parmağını sürükle. Sol taraftaki kurala dikkat et.',
    iyi: () => 'Doğru! Hiç boşluk kalmadı ve kural hiç bozulmadı. Buna kaplama örüntüsü denir.',
    kotu: (h, o) => {
      const e = dizi(24).filter((i) => i % 8 > 3),
        b = e.filter((i) => o.hu[i] == null).length,
        y = e.find((i) => o.hu[i] != h((i / 8) | 0, i % 8));
      return b
        ? `${b} kare boş kaldı. Kaplamada boşluk olmamalı.`
        : `${((y / 8) | 0) + 1}. satırda kural bozulmuş. Satırı baştan sona birlikte söyleyelim.`;
    },
    ok: (h, o) => dizi(24).every((i) => i % 8 < 4 || o.hu[i] == h((i / 8) | 0, i % 8)),
  },
  dogru: {
    g: (h) => (h[1] ? `${YA[h[1]]} bir ${TA[h[0]]} çiz` : `Bir ${TA[h[0]]} çiz`),
    bas: 'A ve B noktalarını sürükleyerek yönü ayarla. Bir ucun uzaması gerekiyorsa aşağıdaki düğmeye bas.',
    iyi: (h) =>
      ({
        parca: 'Doğru! Başı da sonu da belli, uçları uzamıyor: doğru parçası.',
        isin: 'Doğru! Bir başlangıç noktası var, öbür uçtan uzayıp gidiyor: ışın.',
        dogru: 'Doğru! İki ucundan da uzuyor, başı ve sonu yok: doğru.',
      })[h[0]] +
      (h[1] == 'dikey'
        ? ' Yukarıdan aşağıya duruyor, yani dikey.'
        : h[1] == 'yatay'
          ? ' Yere yatmış gibi duruyor, yani yatay.'
          : h[1]
            ? ' Yana yatık duruyor, yani eğik.'
            : ''),
    kotu: (h, o) => {
      const n = o.ua + o.ub,
        g = { parca: 0, isin: 1, dogru: 2 }[h[0]];
      return n != g
        ? {
            parca: 'Doğru parçasının uçları uzamaz. Uzayan ucu kapat.',
            isin: 'Işının yalnızca bir ucu uzar.',
            dogru: 'Doğrunun iki ucu da uzar.',
          }[h[0]]
        : {
            yatay: 'Yatay olması için A ve B aynı hizada, yan yana olmalı.',
            dikey: 'Dikey olması için A ve B alt alta olmalı.',
            egik: 'Eğik olması için noktalar ne yan yana ne alt alta olmalı.',
          }[h[1]];
    },
    ok: (h, o) => o.ua + o.ub == { parca: 0, isin: 1, dogru: 2 }[h[0]] && (!h[1] || yonu(o.A, o.B) == h[1]),
  },
  aci: {
    g: (h) => `${NA[h[0]][0]} örnek açı kadar aç`,
    bas: 'Kırmızı noktayı tutup yukarı çek. İki açıklık birbirine benzeyince kontrol et.',
    iyi: (h) => `Doğru! ${NA[h[0]][1]} aynı noktadan çıkıyor. Aralarındaki açıklığa açı denir.`,
    kotu: (h, o) => (o.ac < h[1] ? 'Açıklık küçük kaldı. Biraz daha aç.' : 'Fazla açıldı. Biraz kapat.'),
    ok: (h, o) => Math.abs(o.ac - h[1]) <= 7,
  },
  tahta: {
    g: (h) =>
      h[0] == 'ucgen'
        ? 'Lastikle bir üçgen yap'
        : h[0] == 'kare'
          ? h[1]
            ? `Bir kenarı ${h[1]} birim olan kare yap`
            : 'Lastikle bir kare yap'
          : h[1]
            ? `Uzun kenarı ${h[1]}, kısa kenarı ${h[2]} birim olan dikdörtgen yap`
            : 'Lastikle bir dikdörtgen yap',
    bas: 'Mavi köşeleri tutup çivilere tak. İki çivi arası 1 birim.',
    iyi: (h) =>
      h[0] == 'ucgen'
        ? 'Doğru! 3 kenarı, 3 köşesi var. Bütün köşeler komşu olduğu için üçgenin köşegeni yoktur.'
        : `Doğru! ${h[0] == 'kare' ? 'Dört kenarı da eşit: kare.' : 'Karşılıklı kenarları eşit: dikdörtgen.'} Mavi kesik çizgiler köşegenleri, tam 2 tane.`,
    kotu: (h, o) => {
      const n = sekN(o.kp);
      return h[0] == 'ucgen'
        ? 'Üç köşe aynı çizginin üstünde. Birini yukarı ya da aşağı çek.'
        : n == h[0]
          ? 'Şekil doğru, ama kenar uzunluğu değil. Çivilerin arasını say.'
          : h[0] == 'kare'
            ? n == 'dikdortgen'
              ? 'Bu bir dikdörtgen oldu. Karede dört kenar da eşittir.'
              : n == 'yatik'
                ? 'Kenarlar eşit ama şekil yana yatmış. Köşeleri dikleştir.'
                : 'Dört kenar da eşit ve köşeler dik olmalı. Çivileri sayarak dene.'
            : n == 'kare'
              ? 'Bu kare oldu. İki kenarını uzat ki uzun ve kısa kenarı olsun.'
              : 'Karşılıklı kenarlar eşit ve köşeler dik olmalı.';
    },
    ok: (h, o) => sekN(o.kp) == h[0] && (h[0] == 'ucgen' || kenarO(o.kp, h)),
  },
};
const oDeger = () => (OM.m == 'alan' ? alanK(oHedef()).length : ESYA[oHedef()].L);
function olcme() {
  const o = OM,
    M = OL[o.m],
    Q = OX[o.m],
    kes = OG[o.m] == 'kes',
    h = oHedef(),
    bit = o.d >= M.g.length,
    u = o.b - o.a,
    buc = (v) => (v % 1 ? (v | 0 ? (v | 0) + ' buçuk' : 'yarım') : v),
    hiz = Math.abs(o.X + 14 - o.ox) < 4;
  const g = Q
    ? T(Q.g(h))
    : {
        cetvel: () => `${ESYA[h].ad} kaç santimetre?`,
        ciz: () => `${h} cm uzunluğunda bir çizgi çiz`,
        boy: () => `Ağacın boyunu ${mcm(h)} yap`,
        yol: () => `Doğanı ${h == 1000 ? '1 kilometre' : h + ' metre'} uçur`,
      }[o.m]();
  const soz = Q
    ? o.son == null
      ? Q.bas
      : o.son
        ? Q.iyi(h, o)
        : Q.kotu(h, o)
    : o.son == null
      ? {
          cetvel: 'Cetveli tut ve sürükle. 0 çizgisini eşyanın başına getir, sonra bittiği yerdeki sayıyı oku.',
          ciz: 'A ve B noktalarını sürükle. İki noktanın arasında kaç santimetre var?',
          boy: 'Doğanı tutup yukarı çek, ağaç büyüsün. Unutma: 1 metrenin içinde 100 santimetre var.',
          yol: 'Doğanı tutup ileri uçur. Her çizgi 100 metre.',
        }[o.m]
      : o.son
        ? {
            cetvel: () => `Doğru! ${ESYA[h].ad} ${ESYA[h].L} cm uzunluğunda.`,
            ciz: () =>
              o.a
                ? `Doğru! Başlangıç ${buc(o.a)}, bitiş ${buc(o.b)}. Arada tam ${h} santimetre var. 0’dan başlamasan da oluyor!`
                : `Doğru! 0 ile ${h} arasında tam ${h} santimetre var.`,
            boy: () =>
              h % 100
                ? `Doğru! ${h} cm, ${mcm(h)} eder. İçinde ${(h / 100) | 0} tane 100 cm var, ${h % 100} cm de artıyor.`
                : `Doğru! ${h} cm, tam ${h / 100} metre eder.`,
            yol: () =>
              h == 1000
                ? '1000 metre oldu, yani tam 1 kilometre! Şehirler arası uzun yolları kilometreyle ölçeriz.'
                : `Doğru! ${h} metre uçtuk. 1 kilometre için 1000 metre gerekiyor.`,
          }[o.m]()
        : {
            cetvel: () =>
              hiz
                ? 'Cetvel doğru yerde. Eşyanın bittiği yerdeki sayıya bir daha bak.'
                : 'Önce cetvelin 0 çizgisini eşyanın tam başına getir. Sonra öbür ucundaki sayıyı oku.',
            ciz: () => `Çizgin şimdi ${buc(u)} cm. Biraz ${u < h ? 'uzat' : 'kısalt'}.`,
            boy: () => `Ağaç şimdi ${o.v} cm. ${mcm(h)} için kaç santimetre gerekir, bir düşün.`,
            yol: () =>
              `Şimdi ${o.v} metredeyiz. Biraz daha ${o.v < h ? 'ileri' : 'geri'} uç.` + (h == 1000 ? ' 1 kilometre, 1000 metredir.' : ''),
          }[o.m]();
  const sec = o.m == 'cetvel' || o.m == 'alan',
    L = sec ? oDeger() : 0,
    ilk = L - [1, 2, 0][o.i % 3];
  return `<div class="at ol" style="background:var(--${{ kes: 'turkuaz', geo: 'mor', uz: 'mor' }[OG[o.m]]})"><header><button data-act="ev" data-k="ev" aria-label="Yıldız haritasına dön"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><h2>${{ kes: 'Kesir ve ölçü atölyesi', geo: 'Şekil atölyesi', uz: 'Ölçme atölyesi' }[OG[o.m]]}</h2></header>
 <div class="cins" role="group" aria-label="Etkinlik seç">${kes ? konuSeridi(o.m) : (OG[o.m] == 'geo' ? ['oruntu', 'kapla', 'dogru', 'aci', 'tahta'] : ['cetvel', 'ciz', 'boy', 'yol', 'cevre', 'alan', 'sivi']).map((q) => `<button aria-pressed="${q == o.m}" data-act="omod" data-n="${q}" data-k="om-${q}"><svg viewBox="0 0 64 46" aria-hidden="true">${q == 'yol' ? `<g transform="translate(14 0) scale(.72)">${kusCiz(true)}</g>` : OIK[q]}</svg>${OL[q].ad}</button>`).join('')}</div>
 <div class="at-ic"><div class="sahne"><p class="gorev">${g}</p><svg id="olc" viewBox="0 0 560 340" tabindex="0" data-k="olc" role="img" aria-label="${g.replace(/<[^>]*>/g, ' ')}${Q ? '' : ' Ok tuşlarıyla da oynatabilirsin.'}">${sahneO()}</svg>
 <div class="ar">${
   o.son
     ? `<button class="kat" data-act="osira" data-k="osira">${o.i < M.g.length - 1 ? 'Sıradaki görev' : 'Baştan oyna'}</button>`
     : sec
       ? dizi(4)
           .map(
             (i) =>
               `<button class="sk" ${o.sec == ilk + i && o.son === false ? 'disabled' : ''} data-act="osec" data-n="${ilk + i}" data-k="os${i}">${ilk + i}${o.m == 'alan' ? '' : ' cm'}</button>`,
           )
           .join('')
       : (o.m == 'pide'
           ? `<button data-act="opay" data-n="-1" data-k="op-" aria-label="Dilim sayısını azalt">−</button><span class="yz2">${o.n == 1 ? 'Bütün' : o.n + ' dilim'}</span><button data-act="opay" data-n="1" data-k="op+" aria-label="Dilim sayısını artır">+</button>`
           : o.m == 'dogru'
             ? ['a', 'b']
                 .map(
                   (q) =>
                     `<button class="m uzs" aria-pressed="${o['u' + q]}" data-act="ouz" data-n="${q}" data-k="uz${q}">${q.toUpperCase()} ucu ${o['u' + q] ? 'uzuyor' : 'uzasın'}</button>`,
                 )
                 .join('')
             : o.m == 'alis' || o.m == 'tart' || o.m == 'sivi'
               ? `<span class="yz2" id="otop">${oTop()}</span>`
               : '') +
         (o.m == 'sivi' ? '<button class="m" data-act="obos" data-k="obos">Boşalt</button>' : '') +
         '<button class="kat" data-act="okon" data-k="okon">Kontrol et</button>'
 }</div></div>
 <div class="at-pan"><h3>${M.ad}</h3><div class="sayac"><b>${o.d}</b><span>görev tamam, toplam ${M.g.length}</span></div><div class="at-ali">${ali(o.son ? 'kutla' : o.son === false ? 'uzgun' : 'mutlu')}<div class="balon" aria-live="polite">${soz}${bit && o.son ? ' Bütün görevleri bitirdin!' : ''}</div></div>${
   OG[o.m] == 'geo'
     ? {
         dogru: kisa([
           ['Doğru', 'iki uçtan uzar'],
           ['Işın', 'tek uçtan uzar'],
           ['Doğru parçası', 'uzamaz'],
         ]),
         tahta: kisa([
           ['Kare', '2 köşegen'],
           ['Dikdörtgen', '2 köşegen'],
           ['Üçgen', 'köşegeni yok'],
         ]),
       }[o.m] || ''
     : kisa(
         kes
           ? [
               ['1 saat', '60 dakika'],
               ['1 lira', '100 kuruş'],
               ['1 kilogram', '1000 gram'],
             ]
           : [
               ['1 metre', '100 santimetre'],
               ['1 kilometre', '1000 metre'],
               ['1 litre', '2 yarım litre'],
             ],
       )
 }</div></div></div>`;
}

// Uygulamanın bellekteki durumu. Kalıcı olan her şey sunucudadır.
let S = { v: 'yukleniyor' }; // hangi ekrandayız ve o ekranın geçici durumu
let A = null; // ekrandaki sorunun henüz gönderilmemiş cevabı
let BEN = null; // öğrenci: XP, seviye, kalp, seri, hedef, rozetler
let HARITA = null; // 36 haftalık yol
let yeni = true; // yeni bir ekrana mı geçtik (en üste kaydır, giriş animasyonu oynat)
let turkceSes = false;
let ingilizceSes = false;

const DERS_SIMGE = {
  m: '<path d="M4 7h7M7.500 3.500v7M14 7h7M5 14.500l5 5M10 14.500l-5 5M14 15h7M14 19h7"/>',
  t: '<path d="M12 6q-4-3-9-2v14q5-1 9 2 4-3 9-2V4q-5-1-9 2zM12 6v14"/>',
  h: '<path d="M3 12l9-8 9 8M6 10v10h12V10M10 20v-6h4v6"/>',
  f: '<path d="M9 3h6M10 3v6L4 19q0 2 2 2h12q2 0 2-2L14 9V3M7 15h10"/>',
  i: '<path d="M3 4h18v13H11l-5 4v-4H3zM8 14l4-7 4 7M9.500 11.500h5"/>',
};
/* 3. sınıf matematik haftalarının simgeleri */
const HAFTA_SIMGE = {
  1: '<path d="M4 5h4v14H4zM10 5h4v14h-4zM17 5h3v3h-3zM17 11h3v3h-3z"/>',
  2: '<path d="M4 4h16v16H4zM9.300 4v16M14.700 4v16M4 9h16"/>',
  3: '<path d="M3 18h4v-4H3zM10 18h4V9h-4zM17 18h4V4h-4z"/>',
  4: '<path d="M3 16q3-9 6 0 3-9 6 0 3-9 6 0"/>',
  5: '<circle cx="7" cy="8" r="3"/><circle cx="17" cy="8" r="3"/><circle cx="12" cy="17" r="3"/>',
  10: '<path d="M6 3h12M6 21h12M7 3q0 6 5 9-5 3-5 9M17 3q0 6-5 9 5 3 5 9"/>',
  14: '<path d="M3 7h18v10H3z"/><circle cx="12" cy="12" r="2.500"/>',
  15: '<path d="M12 4v16M4 12h16"/>',
  16: '<path d="M4 12h16"/>',
  17: '<path d="M3 9q4-5 9 0t9 0M3 16q4-5 9 0t9 0"/>',
  18: '<path d="M5 5l14 14M19 5L5 19"/>',
  19: '<path d="M4 4l7 7M11 4l-7 7M14 8h7M14 16h7M4 16h7"/>',
  20: '<path d="M4 6v12M10 6h3v12h-3zM17 6h3v12h-3z"/>',
  21: '<path d="M4 12h16"/><circle cx="12" cy="6" r="1.600"/><circle cx="12" cy="18" r="1.600"/>',
  22: '<circle cx="6" cy="8" r="2.500"/><circle cx="13" cy="8" r="2.500"/><circle cx="6" cy="16" r="2.500"/><circle cx="13" cy="16" r="2.500"/><circle cx="20" cy="12" r="1.500"/>',
  23: '<path d="M4 6h9l-3-3M13 6l-3 3M20 12h-9l3-3M11 12l3 3M4 18h9l-3-3M13 18l-3 3"/>',
  24: '<path d="M9 9q0-5 4-5t4 4q0 3-4 5v2M13 19v1"/>',
  25: '<path d="M5 9h14M5 15h14"/>',
  27: '<path d="M7 3l5 8H2zM14 4h7v7h-7zM8 14l5 3v4H4v-4z"/>',
  32: '<path d="M12 3v18" stroke-dasharray="3 2"/><path d="M9 7H4v10h5M15 7h5v10h-5"/>',
  33: '<path d="M5 5v14M9 5v14M13 5v14M17 5v14M3 17L20 7"/>',
  34: '<path d="M3 20h18"/><circle cx="7" cy="16" r="1.500"/><circle cx="12" cy="16" r="1.500"/><circle cx="12" cy="11" r="1.500"/><circle cx="17" cy="16" r="1.500"/><circle cx="17" cy="11" r="1.500"/><circle cx="17" cy="6" r="1.500"/>',
  35: '<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>',
  36: '<path d="M12 3l2.500 6H21l-5 4 2 7-6-4-6 4 2-7-5-4h6.500z"/>',
  6: '<path d="M3 12h9V3M12 12h9M12 12v9M3 3h18v18H3z"/>',
  7: '<circle cx="12" cy="12" r="9"/><path d="M12 3v9h9"/>',
  8: '<path d="M3 8h18v8H3zM7 8v8M11 8v8M15 8v8M19 8v8"/>',
  9: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
  11: '<path d="M2 9h20v7H2zM6 9v3M10 9v4M14 9v3M18 9v4"/>',
  12: '<path d="M12 4v16M7 20h10M4 7h16M4 7l-2 7h5zM20 7l-3 7h5z"/>',
  13: '<circle cx="12" cy="12" r="9"/><path d="M10 6v12M7 11l7-3M7 14l7-3M10 18q7 0 7-6"/>',
  26: '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>',
  28: '<path d="M4 19h16M4 19L16 5"/><path d="M11 19q0-4-3-6"/>',
  29: '<rect x="4" y="6" width="16" height="12"/><path d="M4 6l3-3M20 18l-3 3"/>',
  30: '<path d="M9 3h6v4q3 2 3 6v8H6v-8q0-4 3-6zM6 14h12"/>',
  31: '<path d="M12 3v18" stroke-dasharray="3 2"/><path d="M9 6L3 18h6zM15 6l6 12h-6z"/>',
};
const dersAdi = (kod) => HARITA?.dersler.find((d) => d.kod === kod)?.ad ?? '';
const konuBul = (id) => HARITA?.konular.find((k) => k.id === id);
const guvenli = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const simgeSvg = (ic, boy = 24) =>
  `<svg viewBox="0 0 24 24" width="${boy}" height="${boy}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ic}</svg>`;

const yenile = async () => {
  [BEN, HARITA] = await Promise.all([api('/ben'), api('/harita')]);
};
/* Etkinlik başına küçük XP; bütün görevler bitince atölye haritada işaretlenir. Oyunu bekletmez. */
const atolyeOdulu = async (kod, bitti = false) => {
  try {
    const { xp } = await gonder('/atolye', { kod, bitti });
    if (xp) bildir(`+${xp} XP`);
  } catch {
    /* atölye çevrimdışıyken de oynanabilir */
  }
};
let bildirimSayaci;
const bildir = (metin) => {
  const b = $('#bildirim');
  b.textContent = metin;
  b.className = 'acik';
  clearTimeout(bildirimSayaci);
  bildirimSayaci = setTimeout(() => (b.className = ''), 3500);
};

// Cisim atölyesi ve katlama masasının ekranları.
const MOD = { yuz: ['Yüz', 'yüzü', 'yüz'], kose: ['Köşe', 'köşesi', 'köşe'], ayrit: ['Ayrıt', 'ayrıtı', 'ayrıt'] };
function atolye() {
  const k = S.c,
    c = CM[k];
  const sahne = ucKoy(k, 'atolye', 0, 0, 1),
    s = UC.atolye,
    n = s.is[s.mod].length,
    t = toplam(k, s.mod),
    M = MOD[s.mod],
    tam = t && n == t;
  const soz = !t
    ? `${c.nin} ${M[1]} yoktur. ${k == 'kure' ? 'Her yanı eğridir, bu yüzden kolayca yuvarlanır.' : k == 'koni' && s.mod == 'kose' ? 'Sivri ucuna tepe noktası denir.' : 'Daire biçimindeki yüzün kenarı yuvarlaktır.'}`
    : tam
      ? `Hepsini buldun! ${c.nin} ${t} ${M[1]} var.${s.mod == 'yuz' && c.ac ? ' ' + c.ac : ''}`
      : n
        ? `Güzel! Cismi çevir. Arkada saklanan ${M[2]} var mı?`
        : `Cismi sürükleyip çevir. Gördüğün her ${s.mod == 'yuz' ? 'yüze' : s.mod == 'kose' ? 'köşeye' : 'ayrıta'} dokun, birlikte sayalım.`;
  return `<div class="at"><header><button data-act="ev" data-k="ev" aria-label="Yıldız haritasına dön"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><h2>Cisim atölyesi</h2><button class="gec" data-act="katlama" data-n="kare" data-k="gec">Kâğıt katla</button></header>
 <div class="cins" role="group" aria-label="Cisim seç">${Object.keys(CM)
   .map(
     (q) =>
       `<button aria-pressed="${q == k}" data-act="cins" data-n="${q}" data-k="ci-${q}">${ucKoy(q, 'raf-' + q, 74, 60)}${CM[q].ad}</button>`,
   )
   .join('')}</div>
 <div class="at-ic"><div class="sahne"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${SEL}" fill="#fff"/></svg>${sahne}<div class="ar"><button data-act="zum" data-n="-" data-k="z-" aria-label="Küçült">−</button><button data-act="zum" data-n="+" data-k="z+" aria-label="Büyüt">+</button><button class="m" data-act="zum" data-n="0" data-k="z0">Başa al</button></div></div>
 <div class="at-pan"><h3>${c.ad}</h3><p class="ben">${c.ben}</p><b>Ne sayalım?</b><div class="mod">${Object.keys(MOD)
   .map((q) => `<button aria-pressed="${q == s.mod}" data-act="mod" data-n="${q}" data-k="m-${q}">${MOD[q][0]}</button>`)
   .join('')}</div>
 <div class="sayac"><b>${n}</b><span>${M[2]} buldun</span></div><div class="at-ali">${ali(tam ? 'kutla' : 'mutlu')}<div class="balon" aria-live="polite">${soz}</div></div>
 <div class="iki2"><button data-act="cam" data-k="cam" aria-pressed="${s.cam}">Cam gibi yap</button>${t && !tam ? '<button data-act="hep" data-k="hep">Hepsini göster</button>' : ''}${n ? '<button data-act="tem" data-k="tem">Baştan say</button>' : ''}</div></div></div></div>`;
}
function katla() {
  const k = S.c,
    K = KS[k],
    tuv = ktKoy(k, 'masa', 90, 0, 0),
    s = KT.masa,
    n = s.bul.length,
    tam = n >= Math.min(4, K.n),
    kos = k == 'dikdortgen' && [1, 3].some((i) => aciFark(K.oz[i], s.a) < 1);
  const hepsi =
    K.n == 1 / 0
      ? 'Nereden katlarsan katla oluyor! Dairenin simetri doğruları sayılamayacak kadar çoktur.'
      : K.n == 1
        ? `${K.nin} yalnızca 1 simetri doğrusu var. Onu buldun!`
        : `Harika! ${K.nin} ${K.n} simetri doğrusunun hepsini buldun.`;
  const soz =
    s.sonuc === false
      ? kos
        ? 'Köşegenden katladık ama kırmızı yerler taştı. Dikdörtgenin köşegeni simetri doğrusu değildir.'
        : 'Üst üste gelmedi, kırmızı yerler taştı. Bu çizgi simetri doğrusu değil.'
      : s.sonuc && tam
        ? hepsi
        : s.sonuc && s.eski
          ? 'Bunu daha önce bulmuştun. Kâğıdı aç, başka bir çizgi dene.'
          : s.sonuc
            ? 'Tam üst üste geldi! Bu bir simetri doğrusu. Kâğıdı aç, başka var mı bakalım.'
            : tam
              ? hepsi
              : n
                ? 'Kırmızı çizgiyi başka yöne çevir ve yeniden katla.'
                : 'Kırmızı çizgiyi ucundan tutup çevir, sonra kâğıdı katla. İki parça tam üst üste gelirse simetri doğrusunu buldun!';
  return `<div class="at"><header><button data-act="ev" data-k="ev" aria-label="Yıldız haritasına dön"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><h2>Katlama masası</h2><button class="gec" data-act="atolye" data-n="kup" data-k="gec">Cisimler</button></header>
 <div class="cins" role="group" aria-label="Kâğıt seç">${Object.keys(KS)
   .map(
     (q) =>
       `<button aria-pressed="${q == k}" data-act="kagit" data-n="${q}" data-k="ka-${q}"><svg viewBox="-1.4 -1.3 2.8 2.6" width="64" aria-hidden="true"><path d="M${KS[q].p.map((a) => a[0].toFixed(3) + ' ' + (-a[1]).toFixed(3)).join('L')}Z" fill="rgb(${KS[q].r})" stroke="#131b4d" stroke-width=".09" stroke-linejoin="round"/></svg>${KS[q].ad}</button>`,
   )
   .join('')}</div>
 <div class="at-ic"><div class="sahne ks"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${SEL}" fill="#fff"/></svg>${tuv}<div class="ar"><button data-act="cizgi" data-n="+masa" data-k="cz+" aria-label="Çizgiyi sola çevir">${DON(-1)}</button><button data-act="cizgi" data-n="-masa" data-k="cz-" aria-label="Çizgiyi sağa çevir">${DON(1)}</button><button class="kat" data-act="kat" data-n="masa" data-k="kat">${katYon(s) ? 'Aç' : 'Katla'}</button></div></div>
 <div class="at-pan"><h3>${K.ad}</h3><div class="sayac"><b>${n}</b><span>simetri doğrusu buldun</span></div><div class="at-ali">${ali(s.sonuc ? 'kutla' : s.sonuc === false ? 'uzgun' : 'mutlu')}<div class="balon" aria-live="polite">${soz}</div></div>
 <label class="surgu" for="katla-kay">Kâğıdı yavaş yavaş katla<input type="range" id="katla-kay" min="0" max="100" value="${s.t * 100}" data-k="kay"></label>
 <div class="iki2">${n ? '<button data-act="ktem" data-k="ktem">Baştan başla</button>' : ''}</div></div></div></div>`;
}

// Soru tiplerinin ekrana çizilmesi ve öğrencinin cevabının sunucuya gidecek hâle getirilmesi.
const paraY = (v) => (v >= 100 ? `${Math.floor(v / 100)} lira${v % 100 ? ` ${v % 100} kuruş` : ''}` : `${v} kuruş`);
const suY = (v) => (v === 0 ? '0 L' : v === 1 ? 'yarım litre' : `${Math.floor(v / 2)}${v % 2 ? ' buçuk' : ''} litre`);
const tutarYaz = { para: paraY, su: suY, tart: (v) => `${v} g` };
const toplamA = () => A.reduce((a, b) => a + b, 0);

/* İçerik dosyalarındaki ["cizim", ...ayarlar] listeleri bu tablodan çizilir. */
const GORSEL = {
  pasta,
  cubuk,
  kume,
  saat,
  kisa,
  buyuk,
  terazi,
  sira,
  uc3,
  kt3,
  kareSim,
  cetvel,
  kenar,
  alanS,
  siseler,
  okSekil,
  kosegen,
  cizgiler,
  onluk,
  cetele,
  noktaGrafigi: noktaG,
  sayiDogrusu: sayiD,
  izgara: (r, c, dolu, px) => izgara(r, c, Array.isArray(dolu) ? (i) => dolu[i] : dolu, px ?? undefined),
  dose: (t) => dose(t).replace('width="100"', 'width="230"'),
  ciz: (t, px) => ciz(t, px ?? undefined),
  cisim: (k) => ucKoy(k, `mini-${k}`, 96, 78),
  cokgenler: (kenarlar) => svg(kenarlar.length * 110, 110, kenarlar.map((n, i) => cokgen(n, 55 + i * 110, 57, 44)).join('')),
};
const gorselCiz = (liste) => (liste ?? []).map(([ad, ...ayar]) => GORSEL[ad]?.(...ayar) ?? '').join('');
const secenekCiz = (x) => (typeof x === 'string' ? T(x) : gorselCiz(x.gorsel));

const soru = () => S.sorular[S.q[0]];
const bosCevap = (s) =>
  ({
    coktan_secmeli: null,
    dogru_yanlis: null,
    isaretleme: null,
    sayi: '',
    bosluk_doldurma: '',
    boyama: [],
    simetri: [],
    toplama: [],
    siralama: [],
    saat_kurma: { h: 12, m: 0 },
    eslestirme: { secili: null, es: {} },
    gruplama: s.veri.ogeler?.map(() => null),
  })[s.tip];

const hazir = () => {
  const s = soru();
  switch (s.tip) {
    case 'coktan_secmeli':
    case 'dogru_yanlis':
    case 'isaretleme':
      return A !== null;
    case 'saat_kurma':
      return true;
    case 'bosluk_doldurma':
      return A.trim() !== '';
    case 'eslestirme':
      return Object.keys(A.es).length === s.veri.sol.length;
    case 'siralama':
      return A.length === s.veri.ogeler.length;
    case 'gruplama':
      return A.every((x) => x !== null);
    default:
      return A.length > 0;
  }
};

const gidecekCevap = () => {
  const s = soru();
  const v = s.veri;
  switch (s.tip) {
    case 'coktan_secmeli':
      return v.secenekler[A].ad ?? v.secenekler[A];
    case 'sayi':
      return Number(A);
    case 'boyama':
      return A.length;
    case 'toplama':
      return toplamA();
    case 'saat_kurma':
      return { saat: A.h, dakika: A.m };
    case 'siralama':
      return A.map((i) => v.ogeler[i]);
    case 'gruplama':
      return Object.fromEntries(v.ogeler.map((o, i) => [o, v.gruplar[A[i]]]));
    case 'eslestirme':
      return v.sol.map((_, i) => v.sag[A.es[i]]);
    default:
      return A;
  }
};

const kareTablo = (sutun, kareler) => `<div class="hc" style="grid-template-columns:repeat(${sutun},minmax(0,48px))">${kareler}</div>`;

/** Sorunun cevap alanı. `kapali`: cevap gönderildi, düğmeler kilitli. */
function cevapAlani(s, kapali) {
  const dis = kapali ? 'disabled' : '';
  const v = s.veri;
  const dogru = kapali && S.sonuc?.dogru;
  switch (s.tip) {
    case 'coktan_secmeli': {
      const resimli = typeof v.secenekler[0] !== 'string';
      return `<div class="sec ${resimli ? 'g' : ''}">${v.secenekler
        .map((o, i) => {
          const elendi = S.elenen.includes(o.ad ?? o);
          const renk = kapali && A === i ? (dogru ? 'dgr' : 'yns') : elendi ? 'elendi' : '';
          return `<button ${elendi ? 'disabled' : dis} aria-pressed="${A === i}" class="${renk}" data-act="sec" data-n="${i}" data-k="s${i}" ${resimli ? `aria-label="${o.ad}"` : ''}>${secenekCiz(o)}</button>`;
        })
        .join('')}</div>`;
    }
    case 'dogru_yanlis':
      return `<div class="dy">${[
        [true, 'Doğru', 'M5 12l5 5L20 6'],
        [false, 'Yanlış', 'M6 6l12 12M18 6L6 18'],
      ]
        .map(
          ([d, ad, yol]) =>
            `<button ${dis} class="${ad === 'Doğru' ? 'd' : 'y'}" aria-pressed="${A === d}" data-act="dy" data-n="${d}" data-k="dy${d}">${simgeSvg(`<path d="${yol}" stroke-width="3"/>`, 30)}${ad}</button>`,
        )
        .join('')}</div>`;
    case 'bosluk_doldurma':
      return `<label class="bosluk"><span class="gizli">Boşluğa gelecek sözcük</span><input id="bosluk" ${dis} value="${guvenli(A)}" placeholder="Boşluğa ne gelmeli?" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" data-k="bosluk"></label>`;
    case 'boyama':
      return v.bicim === 'pasta'
        ? `<div class="gor">${pasta(v.parca, (i) => A.includes(i), !kapali)}</div>`
        : kareTablo(
            v.parca / v.satir,
            dizi(v.parca)
              .map(
                (i) =>
                  `<button ${dis} class="${A.includes(i) ? 'd' : ''}" aria-pressed="${A.includes(i)}" aria-label="${i + 1}. kare" data-act="hucre" data-n="${i}" data-k="h${i}"></button>`,
              )
              .join(''),
          );
    case 'simetri':
      return kareTablo(
        v.sutun,
        dizi(v.sutun * v.satir)
          .map((i) => {
            const r = Math.floor(i / v.sutun);
            const c = i % v.sutun;
            const dolu = v.dolu.includes(i);
            const verilenYan = v.eksen === 'dikey' ? c < v.sutun / 2 : v.eksen === 'yatay' ? r < v.satir / 2 : c < 3;
            const cizgi =
              v.eksen === 'dikey' && c === v.sutun / 2 - 1 ? 'eksen-d' : v.eksen === 'yatay' && r === v.satir / 2 - 1 ? 'eksen-y' : '';
            return `<button ${dolu || verilenYan ? 'disabled' : dis} class="${dolu ? 'v' : A.includes(i) ? 'd' : ''} ${cizgi}" aria-label="${r + 1}. satır ${c + 1}. sütun${dolu ? ', dolu' : ''}" aria-pressed="${dolu || A.includes(i)}" data-act="hucre" data-n="${i}" data-k="h${i}"></button>`;
          })
          .join(''),
      );
    case 'isaretleme':
      return `<div class="gor" ${kapali ? 'style="pointer-events:none"' : ''}>${v.cetvel ? cetvel(v.parca, A, 1) : dogruS(v.parca, A)}</div>`;
    case 'saat_kurma':
      return `<div class="gor">${saat(A.h, A.m, 230)}</div><p class="top">${String(A.h).padStart(2, 0)}.${String(A.m).padStart(2, 0)}</p>
        <div class="saat">${[
          ['Akrep', 'h', '--dolu'],
          ['Yelkovan', 'm', '--kobalt'],
        ]
          .map(([ad, k, renk]) => {
            const dugme = (yon) =>
              `<button ${dis} style="background:var(${renk})" data-act="kol" data-n="${yon}${k}" data-k="${yon}${k}" aria-label="${ad} ${yon === '+' ? 'ileri' : 'geri'}">${yon === '+' ? '+' : '−'}</button>`;
            return `<div>${dugme('-')}${ad}${dugme('+')}</div>`;
          })
          .join('')}</div>`;
    case 'eslestirme': {
      const cift = (j) => Object.keys(A.es).find((i) => A.es[i] === j);
      const dugme = (yan, i, ic, no, ad) =>
        `<button ${dis} class="${no !== undefined ? `cift c${no % 4}` : ''}" aria-pressed="${A.secili === yan + i}" ${ad ? `aria-label="${ad}"` : ''} data-act="es" data-n="${yan}${i}" data-k="${yan}${i}">${no !== undefined ? `<b class="no">${Number(no) + 1}</b>` : ''}${ic}</button>`;
      return `<div class="es">${v.sol.map((sol, i) => dugme('l', i, secenekCiz(sol), A.es[i] !== undefined ? i : undefined, sol.ad) + dugme('r', i, T(v.sag[i]), cift(i))).join('')}</div>`;
    }
    case 'toplama': {
      const yaz = tutarYaz[v.birim];
      const t = toplamA();
      const cizim = v.birim === 'tart' ? terazi(v.hedef, t) : v.birim === 'su' ? surahi(Math.min(t, 7)) : '';
      return `${cizim && `<div class="gor">${cizim}</div>`}<div class="tepsi">${A.length ? A.map((x, i) => `<button ${dis} data-act="cikar" data-n="${i}" data-k="c${i}" aria-label="${yaz(x)}, geri al">${yaz(x)}</button>`).join('') : 'Aşağıdakilere dokunarak ekle. Eklediğine dokunursan geri alınır.'}</div>
        <p class="top">Toplam: ${yaz(t)}</p><div class="pal">${v.parcalar.map((x) => `<button ${dis} data-act="ekle" data-n="${x}" data-k="e${x}">${v.birim === 'su' && x === 2 ? '1 litre' : yaz(x)}</button>`).join('')}</div>`;
    }
    case 'siralama':
      return `<div class="tepsi dz">${A.length ? A.map((x, i) => `<button ${dis} data-act="cikar" data-n="${i}" data-k="c${i}" aria-label="${v.ogeler[x]}, geri al">${v.ogeler[x]}</button>`).join('') : 'Sırayla dokun. Yanlış koyduğuna dokunursan geri alınır.'}</div>
        <div class="pal dz">${v.ogeler.map((o, i) => (A.includes(i) ? '' : `<button ${dis} data-act="ekle" data-n="${i}" data-k="e${i}">${o}</button>`)).join('')}</div>`;
    case 'gruplama':
      return `<div class="gr">${v.ogeler.map((o, i) => `<div><span>${o}</span><span class="s" role="group" aria-label="${o}">${v.gruplar.map((g, j) => `<button ${dis} aria-pressed="${A[i] === j}" data-act="grp" data-n="${i}-${j}" data-k="g${i}-${j}">${g}</button>`).join('')}</span></div>`).join('')}</div>`;
    case 'sayi':
      return `<div class="sayi"><output aria-label="Cevabın">${A || '&nbsp;'}</output>${v.birim ?? ''}</div><div class="tus">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button ${dis} data-act="tus" data-n="${n}" data-k="t${n}">${n}</button>`).join('')}<button ${dis} style="grid-column:span 2;font-size:18px" data-act="tus" data-n="sil" data-k="tsil">Sil</button></div>`;
    default:
      return '';
  }
}

// Platformun ekranları. Her fonksiyon bir HTML metni döndürür; olaylar eylemler.js içindedir.
const KUS_RENK = [
  ['#3f51a3', '#2c3a78'],
  ['#c2412a', '#7d2415'],
  ['#12808c', '#0a4f5b'],
  ['#7a55c7', '#4a2f8a'],
  ['#b87a10', '#7a4d00'],
  ['#2f8a5c', '#1b5a3a'],
];
const kusAvatar = (r) =>
  `<svg viewBox="-2 0 52 64" aria-hidden="true">${kusCiz(false).replaceAll('#3f51a3', KUS_RENK[r][0]).replaceAll('#2c3a78', KUS_RENK[r][1])}</svg>`;
const cubukY = (yuzde, ad = '') =>
  `<span class="cub" ${ad ? `role="progressbar" aria-label="${ad}" aria-valuenow="${Math.round(yuzde)}" aria-valuemin="0" aria-valuemax="100"` : ''}><i style="width:${Math.min(100, yuzde)}%"></i></span>`;
const GUNES =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="#ffd27a"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4 4l3 3M17 17l3 3M20 4l-3 3M4 20l3-3" stroke="#ffd27a" stroke-width="2.500" stroke-linecap="round"/></svg>';
const SEKME = [
  ['harita', 'Harita', '<path d="M12 3l2.500 5 5.500.8-4 3.900 1 5.500-5-2.700-5 2.700 1-5.500-4-3.900 5.500-.8z"/>'],
  ['hatalar', 'Hatalarım', '<path d="M4 12a8 8 0 1 1 2.500 5.800M4 19v-5h5"/>'],
  ['lig', 'Lig', '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4q0 4 3 5M17 6h3q0 4-3 5M12 14v4M8 21h8"/>'],
  ['rapor', 'Rapor', '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>'],
  ['profil', 'Profil', '<circle cx="12" cy="8" r="4"/><path d="M4 21q0-7 8-7t8 7"/>'],
];
const tarihYaz = (g) => new Date(`${g}T12:00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });

const kalpler = () =>
  BEN.can.acik
    ? `<span class="can" aria-label="${BEN.can.sayi} kalp" title="${BEN.can.sonrakiDakika ? `Yeni kalp ${BEN.can.sonrakiDakika} dakika sonra` : 'Kalplerin dolu'}">${kalp}${BEN.can.sayi}</span>`
    : '';
const cerceve = (icerik) => `<header class="ust"><a href="index.html">Dersler</a><strong>Yıldız Yolu</strong>
  <span aria-label="Günlük seri: ${BEN.seri.gun} gün">${GUNES}${BEN.seri.gun}</span>
  <span aria-label="${BEN.xp} XP">${yildiz(1)}${BEN.xp} XP</span>${kalpler()}</header>
  <nav class="sekme" aria-label="Bölümler">${SEKME.map(([v, ad, ic]) => `<button data-act="git" data-n="${v}" data-k="sk-${v}" ${S.v === v ? 'aria-current="page"' : ''}>${simgeSvg(ic, 22)}<span>${ad}</span>${v === 'hatalar' && BEN.hatalar.bugun ? `<b aria-label="${BEN.hatalar.bugun} soru bugün tekrar bekliyor">${BEN.hatalar.bugun}</b>` : ''}</button>`).join('')}</nav>${icerik}`;

/* ---------- ana harita ---------- */
const kucukYildiz = (n) =>
  `<span class="p">${[1, 2, 3].map((i) => `<svg viewBox="0 0 100 100" class="${i <= n ? '' : 'bos'}" aria-hidden="true"><path d="${SEL}" stroke-width="8"/></svg>`).join('')}</span>`;
const rozetSimge = (v) =>
  `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${SEL}" fill="${v ? '#ffc43c' : 'none'}" stroke="${v ? '#b87a10' : 'var(--cizgi)'}" stroke-width="6"/>${v ? '<path d="M34 51l11 11 21-24" fill="none" stroke="#131b4d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</svg>`;
const DURUM_YAZI = { kilitli: 'kilitli', aktif: 'açık', tamam: 'tamamlandı' };
const KOYU = { kobalt: '#1d3cae', turkuaz: '#0b7783', mercan: '#b8351f', mor: '#5a3d9e' };
const KILIT = '<path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z"/>';
const HAFTA_BOY = 186;

function uniteBolumu(u) {
  const haftalar = dizi(u.sonHafta - u.ilkHafta + 1).map((i) => u.ilkHafta + i);
  const konu = (hafta, ders) => HARITA.konular.find((k) => k.hafta === hafta && k.ders === ders && !k.ek);
  const biten = haftalar.filter((h) => konu(h, 'm').yildiz).length;
  const boy = haftalar.length * HAFTA_BOY;
  const x = haftalar.map((_, j) => (j % 2 ? 72 : 28));
  const cizgi = haftalar
    .slice(1)
    .map((h, j) => {
      const t = konu(h - 1, 'm').yildiz;
      return `<line x1="${x[j]}" y1="${j * HAFTA_BOY + 46}" x2="${x[j + 1]}" y2="${(j + 1) * HAFTA_BOY + 46}" stroke="#fff" stroke-width="${t ? 5 : 3}" ${t ? '' : 'stroke-dasharray="3 10" class="akis" opacity=".7"'} stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
    })
    .join('');
  const dugumler = haftalar
    .map((h, j) => {
      const m = konu(h, 'm');
      const kapali = m.durum === 'kilitli';
      const simdi = m.id === HARITA.siradaki;
      const ana = `<button class="dug ${m.durum} ${simdi ? 'simdi' : ''}" style="left:${x[j]}%;top:${j * HAFTA_BOY}px" ${kapali ? 'disabled' : ''} data-act="ders" data-n="${m.id}" data-k="d${m.id}" aria-label="${h}. hafta, ${m.baslik}, ${DURUM_YAZI[m.durum]}${m.yildiz ? `, ${m.yildiz} yıldız` : ''}">
      <span class="yz"><svg viewBox="0 0 100 100"><path d="${SEL}" fill="${kapali ? `var(--${u.renk})` : m.yildiz ? '#fff' : '#ffd27a'}" stroke="#fff" stroke-width="3" stroke-opacity="${kapali ? 0.6 : 1}"/><g transform="translate(26 26) scale(2)" fill="none" stroke="${kapali ? '#ffffffb0' : KOYU[u.renk]}" stroke-width="1.900" stroke-linejoin="round" stroke-linecap="round">${kapali ? KILIT : (HAFTA_SIMGE[h] ?? DERS_SIMGE.m)}</g></svg>${simdi ? `<svg class="kus" viewBox="-2 0 52 64">${kusCiz(false)}</svg>` : ''}</span>
      <span class="ad" style="background:var(--${u.renk})"><span class="hf">${h}. hafta</span><br>${m.baslik}</span><span class="puanlar">${m.yildiz ? [1, 2, 3].map((n) => yildiz(n <= m.yildiz)).join('') : ''}</span></button>`;
      const yan = HARITA.dersler
        .filter((d) => d.kod !== 'm')
        .map((d) => {
          const k = konu(h, d.kod);
          return `<button class="${k.durum}" ${k.durum === 'kilitli' ? 'disabled' : ''} data-act="ders" data-n="${k.id}" data-k="d${k.id}" aria-label="${h}. hafta ${d.ad}: ${k.baslik}, ${DURUM_YAZI[k.durum]}">${simgeSvg(DERS_SIMGE[d.kod])}${d.ad}${k.yildiz ? kucukYildiz(k.yildiz) : ''}</button>`;
        })
        .join('');
      return !yan ? ana : `${ana}<div class="yan4" style="${x[j] < 50 ? 'right' : 'left'}:0;top:${j * HAFTA_BOY + 2}px">${yan}</div>`;
    })
    .join('');
  const ek = HARITA.konular
    .filter((k) => k.ek && k.uniteId === u.id)
    .map(
      (k) =>
        `<button class="ekd" data-act="ders" data-n="${k.id}" data-k="d${k.id}" ${k.durum === 'kilitli' ? 'disabled' : ''}>Meraklısına ek ders: ${k.baslik}${k.yildiz ? ', tamam' : ''}</button>`,
    )
    .join('');
  return `<section class="band" id="unite${u.no}" style="background:var(--${u.renk})"><div><div class="bas"><div><h2>${u.ad}</h2><p>${u.no}. ünite, ${haftalar.length} haftanın ${biten} tanesi tamam</p></div>
    <div class="hik"><h3>${u.bitti ? 'Ali Kuşçu’nun hikâyesi' : 'Kilitli hikâye'}</h3><p>${u.bitti ? u.hikaye : 'Bu ünitedeki bütün büyük yıldızları yak, Ali Kuşçu’nun hikâyesinden bir parça açılsın.'}</p></div>${BEN.sinif.no === 3 ? atolyeKarti(u.no) : ''}</div>
    <div><div class="yol" style="height:${boy}px"><svg viewBox="0 0 100 ${boy}" preserveAspectRatio="none" aria-hidden="true">${cizgi}</svg>${dugumler}</div>${ek}</div></div></section>`;
}

function haritaEkrani() {
  const s = konuBul(HARITA.siradaki);
  const { bugun: b, seri, seviye: sv, hatalar: h } = BEN;
  return cerceve(`<section class="gok">${gece()}<svg class="ucan" viewBox="-14 -4 76 70" aria-hidden="true">${kusCiz(true)}</svg><div><div class="yazi"><h1>Merhaba ${guvenli(BEN.ad)}!</h1>
    <p>${s ? `Ben Ali Kuşçu. Şimdi ${s.hafta}. haftadayız: ${s.baslik}.` : 'Ben Ali Kuşçu. 36 haftanın bütün yıldızlarını yaktın!'}</p>
    <div class="yuzde"><b>%${HARITA.yuzde}</b><span>Yolun ${HARITA.toplam} durağından ${HARITA.biten} tanesi tamam${cubukY(HARITA.yuzde, 'Toplam ilerleme')}</span></div>
    ${s ? `<button class="btn" data-act="ders" data-n="${s.id}" data-k="devamEt">${HARITA.biten ? 'Devam et' : 'İlk derse başla'}</button>` : ''}<button class="btn2" data-act="atolye" data-n="kup" data-k="at0">3D atölye</button></div>${ali('mutlu')}</div></section>
  <section class="pnl"><div><h2>Bugünün hedefi</h2><p class="hedef"><b>${b.xp}</b> / ${b.hedef} XP</p>${cubukY((b.xp / b.hedef) * 100, 'Günlük hedef')}
      <p>${b.xp >= b.hedef ? 'Hedefe ulaştın! Bugün daha ne kadar gidebilirsin?' : `${b.dogru} doğru cevap, ${b.ders} ders. Hedefe ${b.hedef - b.xp} XP kaldı.`}</p>
      <p class="seri">${GUNES}<span>${seri.gun ? `<b>${seri.gun} gündür aralıksız çalışıyorsun!</b> ` : '<b>Bugün yeni bir seri başlat!</b> '}${seri.gun && !seri.bugunTamam ? 'Seriyi sürdürmek için bugün bir soru çöz.' : ''} Seri dondurma: ${seri.dondurma}</span></p></div>
    <div><h2>Güçlen</h2><p>${h.toplam ? `Hata kutunda ${h.toplam} soru var${h.bugun ? `, ${h.bugun} tanesinin tekrar günü geldi` : ''}. Her doğru bir kalp kazandırır.` : 'Hata kutun boş. Yanlış yaptığın sorular burada birikir.'}</p>
      <button class="btnk" data-act="tekrar" data-k="tk" ${h.toplam ? '' : 'disabled'}>Hatalarımı Tekrar Çöz</button><button class="btnk iki" data-act="jimnastik" data-k="jm">Zihin jimnastiği</button></div>
    <div><h2>${sv.no}. seviye</h2><p><b>${sv.unvan}</b><br>Sonraki seviyeye ${sv.tavan - BEN.xp} XP</p>${cubukY(((BEN.xp - sv.taban) / (sv.tavan - sv.taban)) * 100, 'Seviye ilerlemesi')}
      <div class="rozet">${[...BEN.rozetler]
        .sort((a, c) => c.var - a.var)
        .slice(0, 8)
        .map((r) => `<span class="${r.var ? 'var' : ''}" title="${r.aciklama}">${rozetSimge(r.var)}${r.ad}</span>`)
        .join('')}</div></div></section>
  <nav class="temanav" aria-label="Üniteler">${HARITA.uniteler.map((u) => `<button style="background:var(--${u.renk})" data-act="unite" data-n="${u.no}" data-k="tm${u.no}">${u.kisaAd}, ${u.ilkHafta === u.sonHafta ? u.ilkHafta : `${u.ilkHafta}-${u.sonHafta}`}. hafta</button>`).join('')}</nav>
  ${HARITA.uniteler.map(uniteBolumu).join('')}
  <footer class="alt"><p>Haftalar, Türkiye Yüzyılı Maarif Modeli programındaki temalara göre sıralandı; sorular bu proje için yazıldı, MEB onayı yoktur. Ali Kuşçu burada bir çizgi karakterdir.</p></footer>`);
}

/* ---------- ders ---------- */
function dersEkrani() {
  const anlatim = S.an < S.notlar.length;
  const s = anlatim ? null : soru();
  const r = S.sonuc;
  const kapali = !!r?.kapandi;
  const yuzde = anlatim ? 0 : ((S.sorular.length - S.q.length + (kapali ? 1 : 0)) / S.sorular.length) * 100;
  const duygu = anlatim ? 'mutlu' : kapali ? (r.dogru ? 'kutla' : 'dusun') : S.ip.length ? 'mutlu' : 'dusun';
  const ustYazi = S.konu
    ? `${dersAdi(S.konu.ders)}, ${S.konu.hafta}. hafta`
    : S.tur === 'tekrar'
      ? 'Hatalarımı Tekrar Çöz'
      : 'Zihin jimnastiği';
  const ingilizce = (S.konu?.ders ?? s?.dersKod) === 'i';
  const balon = anlatim
    ? T(S.notlar[S.an].metin)
    : kapali
      ? r.dogru
        ? 'Böyle devam et!'
        : 'Bu soru hata kutuna girdi. Yarın yeniden deneyeceğiz.'
      : `${S.ip.map((x) => `<span class="ipucu">${T(x)}</span>`).join('')}${S.ipVar ? `<button data-act="ipucu" data-k="ip">${S.ip.length ? 'Bir ipucu daha' : 'İpucu ver, Ali Kuşçu'}</button>` : ''}`;
  const ayak = anlatim
    ? `<button class="btn" data-act="anladim" data-k="ana">${S.an < S.notlar.length - 1 ? 'Anladım' : 'Sorulara geç'}</button>`
    : kapali
      ? `<div class="m"><b>${r.baslik}${r.xp ? ` <small>+${r.xp} XP</small>` : ''}</b><p>${r.dogru ? '' : r.dogruCevap ? `Doğrusu: <strong>${T(r.dogruCevap)}</strong>. ` : ''}${T(r.aciklama)}</p></div><button class="btn" data-act="devam" data-k="ana">Devam et</button>`
      : `${r ? `<div class="m deneme"><b>${r.baslik}</b></div>` : ''}<button class="btn" data-act="kontrol" data-k="ana" ${hazir() ? '' : 'disabled'}>${r ? 'Yeniden dene' : 'Kontrol et'}</button>`;
  return `<div class="ders"><div class="dust"><button data-act="cik" data-k="cik" aria-label="Çalışmadan çık">${simgeSvg('<path d="M5 5l14 14M19 5L5 19" stroke-width="3"/>', 26)}</button><div class="cub" role="progressbar" aria-label="İlerleme" aria-valuenow="${Math.round(yuzde)}" aria-valuemin="0" aria-valuemax="100"><i data-tw="cub" style="width:${yuzde}%"></i></div>${S.kom > 1 ? `<span class="can kom" aria-label="Üst üste ${S.kom} doğru">${yildiz(1)}${S.kom}</span>` : ''}${S.tur === 'jimnastik' ? '' : kalpler()}</div>
    <div class="orta ${anlatim ? 'anlat' : ''}"><aside class="yan">${ali(duygu)}<div class="balon" aria-live="polite">${balon}</div></aside>
    <section class="soru ${yeni ? 'gir' : ''}"><p class="etk">${ustYazi}</p><h2>${anlatim ? S.konu.baslik : T(guvenli(s.soru)).replace('___', '<span class="bos-yer">&nbsp;</span>')}${!anlatim && turkceSes && !ingilizce ? ` <button class="dinle" data-act="dinle" data-k="dn" aria-label="Soruyu dinle">${simgeSvg('<path d="M3 9v6h4l6 5V4L7 9zM16 8q3 4 0 8M19 5q5 7 0 14"/>', 28)}</button>` : ''}</h2>
    ${anlatim ? `<div class="gor not">${gorselCiz(S.notlar[S.an].gorsel)}</div>` : `${s.gorsel ? `<div class="gor">${gorselCiz(s.gorsel)}</div>` : ''}${cevapAlani(s, kapali)}`}</section></div>
    <div class="ayak ${kapali ? (r.dogru ? 'iyi' : 'ogren') : ''}"><div>${ingilizce && ingilizceSes && !kapali ? '<button class="duz" data-act="ingilizceDinle" data-k="ig">İngilizce dinle</button>' : ''}${ayak}</div></div></div>
    ${S.sor ? '<div class="perde" role="dialog" aria-modal="true" aria-label="Çalışmadan çık"><div><h2>Biraz ara mı verelim?</h2><p>Bu çalışmayı bitirmeden çıkarsan ders tamamlanmış sayılmaz. Topladığın XP sende kalır.</p><button class="btn" data-act="kal" data-k="kal">Çalışmaya dön</button><button data-act="git" data-n="harita" data-k="cikEv">Yine de çık</button></div></div>' : ''}`;
}

function sonEkrani() {
  const r = S.r;
  const dersMi = r.tur === 'ders';
  const ayniHafta = dersMi && !r.konu.ek && HARITA.konular.find((k) => k.hafta === r.konu.hafta && !k.ek && k.durum === 'aktif');
  const sirada = dersMi && (ayniHafta || konuBul(HARITA.siradaki));
  /* Atölye önerisi yalnızca konunun son haftası bitince çıkar */
  const konuSonu = dersMi && BEN.sinif.no === 3 && !r.konu.ek && HARITA.uniteler.find((u) => u.sonHafta === r.konu.hafta);
  const oneri = konuSonu && KONU_ATOLYE[konuSonu.no].dugme[0];
  const baslik = dersMi ? ['', 'Dersi bitirdin!', 'Çok iyi gidiyorsun!', 'Kusursuz bir ders!'][r.yildiz] : 'Harika çalıştın!';
  return `<div class="son">${ali('kutla')}<h2>${baslik}</h2>${dersMi ? `<div class="y" aria-label="${r.yildiz} yıldız">${[1, 2, 3].map((n) => yildiz(n <= r.yildiz)).join('')}</div>` : ''}
    <p><b>${dersMi ? r.konu.baslik : S.ad}</b> tamam. ${r.toplam} sorunun ${r.dogru} tanesini buldun, ${r.xp} XP kazandın.</p>
    ${r.yanlis && dersMi ? '<p>Zorlandığın sorular hata kutunda. Yarın kısa bir tekrar yapınca aklında kalacak!</p>' : ''}
    ${r.haberler.map((h) => `<p class="haber">${h.metin}</p>`).join('')}
    <div class="iki">${dersMi ? (sirada ? `<button class="btn" data-act="ders" data-n="${sirada.id}" data-k="ana">${ayniHafta ? `Sıradaki durak: ${dersAdi(sirada.ders)}` : 'Yeni haftaya geç'}</button>` : '') : r.tur === 'jimnastik' ? '<button class="btn" data-act="jimnastik" data-k="ana">Bir tur daha</button>' : BEN.hatalar.toplam ? '<button class="btn" data-act="tekrar" data-k="ana">Bir tur daha</button>' : ''}
    ${oneri ? `<button class="btn bos" data-act="${oneri[0]}" data-n="${oneri[1]}" data-k="at2">Atölyede dene</button>` : ''}<button class="btn bos" data-act="git" data-n="harita" data-k="ev">Yıldız haritası</button></div></div>`;
}

function kalpsizEkrani() {
  return `<div class="son">${ali('mutlu')}<h2>Kalplerin dinleniyor</h2><p>${BEN.can.sonrakiDakika ? `Yeni bir kalp ${BEN.can.sonrakiDakika} dakika sonra gelecek. ` : ''}İstersen şimdi kazan: hata kutundan bir soruyu doğru çöz ya da kısa bir zihin jimnastiği yap.</p>
    <div class="iki">${BEN.hatalar.toplam ? '<button class="btn" data-act="tekrar" data-k="ana">Hatalarımı çöz, kalp kazan</button>' : ''}<button class="btn ${BEN.hatalar.toplam ? 'bos' : ''}" data-act="jimnastik" data-k="jm">Zihin jimnastiği</button><button class="btn bos" data-act="git" data-n="harita" data-k="ev">Yıldız haritası</button></div></div>`;
}

/* ---------- hata kutusu ---------- */
function hatalarEkrani() {
  const { hatalar, bugun, ogrenilen } = S.veri;
  const kalan = (g) => {
    const n = Math.round((Date.parse(g) - Date.parse(bugun)) / 86400000);
    return n <= 0 ? '<b>Tekrar zamanı</b>' : n === 1 ? 'Yarın' : `${n} gün sonra`;
  };
  return cerceve(`<div class="syf"><h2>Hatalarımı Tekrar Çöz</h2>
    <p>Yanlış yaptığın sorular kaybolmaz, burada bekler. Doğru bildikçe 1 gün, 3 gün ve 1 hafta sonra yeniden sorarız. Üçünü de geçen soru <b>öğrenildi</b> sayılır.${ogrenilen ? ` Şimdiye kadar ${ogrenilen} soruyu öğrendin!` : ''}</p>
    ${
      hatalar.length
        ? `<button class="btn" data-act="tekrar" data-k="tk">${BEN.hatalar.bugun ? `Günü gelen ${BEN.hatalar.bugun} soruyu çöz` : 'Şimdiden alıştırma yap'}</button>
    <ul class="liste">${hatalar
      .map(
        (h) =>
          `<li>${simgeSvg(DERS_SIMGE[h.ders], 28)}<div><b>${T(guvenli(h.soru))}</b><small>${dersAdi(h.ders)}, ${h.hafta}. hafta: ${h.baslik}</small></div><span class="kutular" aria-label="3 tekrarın ${h.kutu} tanesi tamam">${dizi(
            3,
          )
            .map((i) => `<i class="${i < h.kutu ? 'd' : ''}"></i>`)
            .join('')}</span><span class="ne">${kalan(h.sonrakiTekrar)}</span></li>`,
      )
      .join('')}</ul>`
        : `<div class="bosluk-ekran">${ali('kutla')}<p>Hata kutun bomboş. Yeni bir derse ne dersin?</p><button class="btn" data-act="git" data-n="harita" data-k="ev">Haritaya dön</button></div>`
    }</div>`);
}

/* ---------- lig ---------- */
function ligEkrani() {
  const l = S.veri;
  const gun = Math.max(1, Math.ceil((Date.parse(`${l.bitis}T00:00:00+03:00`) - Date.now()) / 86400000));
  return cerceve(`<div class="syf"><h2>${l.lig.ad} Lig</h2><div class="ligler">${l.lig.hepsi.map((ad, i) => `<span class="${i === l.lig.no ? 'ben' : i < l.lig.no ? 'gecti' : ''}">${yildiz(1)}${ad}</span>`).join('')}</div>
    <p>Bu hafta <b>${l.siram}. sıradasın</b>. Haftanın bitmesine ${gun} gün var. İlk 3 bir üst lige çıkar.${l.gecenHafta ? ` Geçen hafta ${l.gecenHafta.lig} Lig’i ${l.gecenHafta.sira}. bitirmiştin.` : ''}</p>
    <ol class="ligt">${l.satirlar.map((s) => `<li class="${s.ben ? 'ben' : ''} ${s.sira <= 3 ? 'yuksel' : ''}"><b>${s.sira}</b>${kusAvatar(s.avatar)}<span>${guvenli(s.ad)}${s.ornek ? ' <small>örnek öğrenci</small>' : s.ben ? ' <small>sen</small>' : ''}</span><strong>${s.xp} XP</strong></li>`).join('')}</ol></div>`);
}

/* ---------- gelişim raporu ---------- */
function raporEkrani() {
  const r = S.veri;
  const enCok = Math.max(20, ...r.gunler.map((g) => g.xp));
  const konuListe = (liste, bos, dugme) =>
    liste.length
      ? `<ul class="liste">${liste.map((k) => `<li>${simgeSvg(DERS_SIMGE[k.ders], 28)}<div><b>${k.baslik}</b><small>${dersAdi(k.ders)}, ${k.hafta}. hafta, ilk denemede %${k.yuzde}</small></div>${dugme ? `<button class="btnk" data-act="ders" data-n="${k.id}" data-k="z${k.id}">Çalış</button>` : ''}</li>`).join('')}</ul>`
      : `<p>${bos}</p>`;
  return cerceve(`<div class="syf"><h2>${guvenli(BEN.ad)} için gelişim raporu</h2>
    <div class="ozet"><div><b>%${HARITA.yuzde}</b><span>yolun tamamı</span></div><div><b>${HARITA.biten}</b><span>ders tamam, toplam ${HARITA.toplam}</span></div><div><b>${r.ozet.yuzde == null ? '–' : `%${r.ozet.yuzde}`}</b><span>ilk denemede doğru</span></div><div><b>${BEN.seri.enUzun}</b><span>gün, en uzun seri</span></div></div>
    <div class="ikikolon"><div><h3>Bu hafta güçlü olduğun konular</h3>${konuListe(r.guclu, 'Bu hafta birkaç ders bitirince burada göreceksin.')}</div>
    <div><h3>Biraz daha çalışınca parlayacak konular</h3>${konuListe(r.gelisecek, 'Bu hafta zorlandığın bir konu yok.', true)}</div></div>
    ${r.gelisen.length ? `<h3>Çok geliştiğin konular</h3><p>Önce zorlandın, sonra doğru çözdün: ${r.gelisen.map((g) => `<b>${g.baslik}</b>`).join(', ')}.</p>` : ''}
    ${r.dersler.length > 1 ? '<h3>Dersler</h3>' : ''}${(r.dersler.length > 1 ? r.dersler : []).map((d) => `<div class="dsat"><span>${d.ad}</span>${cubukY((d.hafta / 36) * 100)}<small>${d.hafta}/36 hafta${d.yuzde == null ? '' : `, %${d.yuzde} doğru`}</small></div>`).join('')}
    <h3>Son 7 günde kazanılan XP</h3><div class="gunler">${r.gunler.map((g) => `<div>${g.xp}<i style="height:${(g.xp / enCok) * 70}%"></i>${new Date(`${g.gun}T12:00:00`).toLocaleDateString('tr-TR', { weekday: 'short' })}</div>`).join('')}</div>
    <h3>Ünite özetleri</h3>${r.uniteler.map((u) => `<div class="dsat"><span>${u.ad}</span>${cubukY((u.biten / u.toplam) * 100)}<small>${u.biten}/${u.toplam} ders${u.yuzde == null ? '' : `, %${u.yuzde} doğru`}</small></div>`).join('')}
    <h3>36 hafta</h3><p>Her kutu bir hafta. Biten haftalar dolu görünür.</p><div class="h36">${r.haftalar.map((h) => `<span class="${h.biten === h.toplam ? 'n5' : h.biten ? '' : 'n0'}">${h.hafta}${h.toplam > 1 ? `<br><small>${h.biten}/${h.toplam}</small>` : ''}</span>`).join('')}</div></div>`);
}

/* ---------- profil ---------- */
function profilEkrani() {
  const anahtar = (ad, acik, baslik, aciklama) =>
    `<div class="ayar"><span><b>${baslik}</b><small>${aciklama}</small></span><button role="switch" aria-checked="${acik}" aria-label="${baslik}" class="anahtar" data-act="ayar" data-n="${ad}" data-k="ay-${ad}"><i></i></button></div>`;
  return cerceve(`<div class="syf"><div class="kimlik">${kusAvatar(BEN.avatar)}<div><h2>${guvenli(BEN.ad)}</h2><p>${BEN.sinif.ad}, ${BEN.seviye.no}. seviye ${BEN.seviye.unvan}, ${BEN.xp} XP</p></div></div>
    <h3>Doğanını seç</h3><div class="renk">${KUS_RENK.map((_, i) => `<button data-act="avatar" data-n="${i}" data-k="av${i}" aria-pressed="${BEN.avatar === i}" aria-label="${i + 1}. doğan">${kusAvatar(i)}</button>`).join('')}</div>
    <h3>Günlük XP hedefin</h3><div class="hedefler">${[
      [30, 'Rahat'],
      [60, 'Düzenli'],
      [100, 'Hızlı'],
    ]
      .map(
        ([n, ad]) =>
          `<button data-act="hedef" data-n="${n}" data-k="hd${n}" aria-pressed="${BEN.bugun.hedef === n}"><b>${n} XP</b>${ad}</button>`,
      )
      .join('')}</div>
    <h3>Ayarlar</h3>${anahtar('kalpAcik', BEN.can.acik, 'Kalp sistemi', 'Kapatırsan yanlışlarda kalp eksilmez, istediğin kadar çalışırsın.')}${anahtar('kilitsiz', BEN.kilitsiz, 'Bütün haftaları aç', 'Veli ve öğretmenler için: haftalar sırayla kilitlenmez.')}
    <h3>Rozetlerim</h3><div class="rozetler">${BEN.rozetler.map((r) => `<div class="${r.var ? 'var' : ''}">${rozetSimge(r.var)}<span><b>${r.ad}</b><small>${r.aciklama}</small></span></div>`).join('')}</div></div>`);
}
const yukleniyorEkrani = () =>
  `<div class="son">${typeof ali === 'function' ? ali('dusun') : ''}<p>${S.hata ? guvenli(S.hata) : 'Yıldızlar hazırlanıyor…'}</p>${S.hata ? '<button class="btn" data-act="baslangic" data-k="yn">Yeniden dene</button>' : ''}</div>`;

// Ekranı durumdan (S) yeniden çizer; odağı, kaydırmayı ve geçiş animasyonlarını korur.
const EKRAN = {
  yukleniyor: () => yukleniyorEkrani(),
  harita: () => haritaEkrani(),
  ders: () => dersEkrani(),
  son: () => sonEkrani(),
  kalpsiz: () => kalpsizEkrani(),
  hatalar: () => hatalarEkrani(),
  lig: () => ligEkrani(),
  rapor: () => raporEkrani(),
  profil: () => profilEkrani(),
  atolye: () => atolye(),
  katla: () => katla(),
  olcme: () => olcme(),
};
const atolyede = () => ['atolye', 'katla', 'olcme', 'etkinlik'].includes(S.v);
const donusAcisi = (t) => Number((t.match(/rotate\((-?[\d.]+)/) || [])[1]);

/* data-tw taşıyan parçalar (terazi kolu, saat, ilerleme çubuğu) eski yerinden yenisine akar */
const gecis = (eski) => {
  if (sakin) return;
  document.querySelectorAll('[data-tw]').forEach((e) => {
    const o = eski[e.dataset.tw];
    if (!o || (yeni && e.dataset.tw !== 'cub')) return;
    if (o[1] !== e.style.width) e.animate([{ width: o[1] }, { width: e.style.width }], { duration: 500, easing: 'ease-out' });
    if (o[0] === e.style.transform) return;
    let once = o[0];
    const x = donusAcisi(once);
    const y = donusAcisi(e.style.transform);
    if (x - y > 180) once = `rotate(${x - 360}deg)`;
    if (y - x > 180) once = `rotate(${x + 360}deg)`;
    e.animate([{ transform: once }, { transform: e.style.transform }], { duration: 380, easing: 'cubic-bezier(.3,1.5,.6,1)' });
  });
};

function ekraniCiz() {
  const eski = {};
  const odak = document.activeElement?.dataset?.k;
  document.querySelectorAll('[data-tw]').forEach((e) => (eski[e.dataset.tw] = [e.style.transform, e.style.width]));
  const rafKayma = $('.cins')?.scrollLeft || 0;
  const kok = $('#app');
  kok.style.setProperty('--t', `-${(performance.now() / 1000).toFixed(2)}s`); // karakter animasyonu kaldığı yerden sürsün
  document.body.dataset.kademe = BEN?.sinif.kademe ?? 'ilkokul';
  kok.innerHTML = EKRAN[S.v]();
  if (rafKayma && !yeni && $('.cins')) $('.cins').scrollLeft = rafKayma;
  gecis(eski);
  document.querySelectorAll('canvas[data-uc]').forEach(cizUC);
  document.querySelectorAll('canvas[data-kt]').forEach(cizKT);
  don3();
  if (yeni) scrollTo(0, 0);
  if (yeni && atolyede()) $('.cins [aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'center' });
  const hedef = odak && $(`[data-k="${odak}"]:not(:disabled)`);
  if (hedef) hedef.focus({ preventScroll: true });
  if (S.sor) $('[data-k=kal]').focus();
  if (yeni && S.v === 'ders') $('#bosluk')?.focus({ preventScroll: true });
  yeni = false;
}

// data-act="..." taşıyan her düğmenin karşılığı. Eylem durumu değiştirir, ardından ekran yeniden çizilir.
const ac = (durum) => {
  S = durum;
  yeni = true;
};
const secimDegistir = (n) => (A = A.includes(n) ? A.filter((x) => x !== n) : [...A, n]);
const cisimBuldu = () => {
  const s = UC.atolye;
  if (s.is[s.mod].length !== toplam(s.k, s.mod)) return;
  konfeti(46);
  atolyeOdulu('cisim', true);
};
const buldu = cisimBuldu;
const oSonuc = (dogru) => {
  OM.son = dogru;
  if (!dogru) return;
  OM.d++;
  konfeti(OM.d === OL[OM.m].g.length ? 80 : 36);
  atolyeOdulu(OM.m, OM.d >= OL[OM.m].g.length);
};

const yeniSoru = () => {
  S.sonuc = null;
  S.ip = [];
  S.ipVar = true;
  S.elenen = [];
  A = S.q.length ? bosCevap(soru()) : null;
};
const calismaAc = async (istek, ad) => {
  try {
    const c = await gonder('/calisma', istek);
    ac({ v: 'ders', ...c, ad, an: 0, kom: 0, q: dizi(c.sorular.length) });
    yeniSoru();
  } catch (hata) {
    if (hata.kod !== 'KALP_YOK') throw hata;
    BEN = await api('/ben');
    ac({ v: 'kalpsiz' });
  }
};
const seslendir = (metin, dil) => {
  const u = new SpeechSynthesisUtterance(metin);
  u.lang = dil;
  u.voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith(dil.slice(0, 2))) || null;
  u.rate = 0.85;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
};

const E = {
  /* açılış */
  async baslangic() {
    await yenile();
    ac({ v: 'harita' });
  },

  /* bölümler */
  async git(n) {
    const veri = ['hatalar', 'lig', 'rapor'].includes(n) ? api(`/${n}`) : null;
    await yenile();
    ac({ v: n, veri: await veri });
    if (n === 'harita' && HARITA.biten) setTimeout(() => $('.dug.simdi')?.scrollIntoView({ block: 'center' }));
  },
  ev: () => E.git('harita'),
  unite(n) {
    setTimeout(() => $(`#unite${n}`).scrollIntoView({ behavior: sakin ? 'auto' : 'smooth' }));
  },
  async avatar(n) {
    BEN = await api('/ben', { yontem: 'PATCH', govde: { avatar: Number(n) } });
  },
  async hedef(n) {
    BEN = await api('/ben', { yontem: 'PATCH', govde: { gunlukHedef: Number(n) } });
  },
  async ayar(n) {
    BEN = await api('/ben', { yontem: 'PATCH', govde: { [n]: n === 'kalpAcik' ? !BEN.can.acik : !BEN.kilitsiz } });
  },

  /* çalışma */
  ders: (n) => calismaAc({ tur: 'ders', konuId: Number(n) }),
  tekrar: () => calismaAc({ tur: 'tekrar' }, 'Hata tekrarı'),
  jimnastik: () => calismaAc({ tur: 'jimnastik' }, 'Zihin jimnastiği'),
  anladim() {
    S.an++;
    yeni = true;
  },
  async ipucu() {
    const ip = await gonder(`/calisma/${S.id}/ipucu`, { soruId: soru().id });
    if (!S.ip.includes(ip.metin)) S.ip.push(ip.metin);
    S.ipVar = ip.devamiVar;
    if (ip.ele) {
      S.elenen.push(ip.ele);
      A = null;
    }
    $('#duyuru').textContent = ip.metin;
  },
  async kontrol() {
    if (S.sonuc?.kapandi || !hazir()) return;
    const r = await gonder(`/calisma/${S.id}/cevap`, { soruId: soru().id, cevap: gidecekCevap() });
    S.sonuc = r;
    if (r.can !== null) BEN.can.sayi = r.can;
    if (r.dogru) {
      S.kom++;
      konfeti(34);
      if (r.seri)
        bildir(r.seri.korundu ? `Seri dondurma serini korudu! ${r.seri.seri}. gün.` : `Bugünkü çalışman sayıldı: ${r.seri.seri}. gün!`);
    } else {
      S.kom = 0;
      if (!r.kapandi) {
        if (!S.ip.includes(r.ipucu)) S.ip.push(r.ipucu);
        S.ipVar = r.ipucuDevami && S.ip.length < 2;
        A = bosCevap(soru());
      }
    }
    $('#duyuru').textContent = `${r.baslik} ${r.kapandi ? r.aciklama : r.ipucu}`;
  },
  async devam() {
    if (S.q.length > 1) {
      S.q.shift();
      yeniSoru();
      yeni = true;
      return;
    }
    const r = await gonder(`/calisma/${S.id}/bitir`);
    BEN = r.ben;
    HARITA = await api('/harita');
    ac({ v: 'son', r, ad: S.ad });
    konfeti(90, 1);
  },
  cik() {
    S.sor = true;
  },
  kal() {
    S.sor = false;
  },
  dinle() {
    seslendir(
      soru()
        .soru.replace(/\{(\d+)\/(\d+)\}/g, (_, a, b) => oku(a, b))
        .replace('___', 'boşluk'),
      'tr-TR',
    );
  },
  ingilizceDinle() {
    const s = soru();
    const tablo = S.an < S.notlar.length && S.notlar[S.an].gorsel?.find(([ad]) => ad === 'kisa')?.[1];
    const metin = tablo
      ? tablo.map((x) => x[0]).join('. ')
      : s.tip === 'eslestirme'
        ? s.veri.sol.join('. ')
        : s.tip === 'bosluk_doldurma'
          ? s.soru.replace(/\(.*?\)/, '').replace('___', ', ,')
          : (s.soru.match(/“(.*?)”/)?.[1] ?? (s.veri.secenekler ?? s.veri.ogeler ?? [s.soru]).join('. '));
    seslendir(metin, 'en-GB');
  },

  /* cevap verme */
  sec(n) {
    A = Number(n);
  },
  dy(n) {
    A = n === 'true';
  },
  hucre: (n) => void secimDegistir(Number(n)),
  nok(n) {
    A = Number(n);
  },
  kol(n) {
    if (n[1] === 'h') A.h = ((A.h - 1 + (n[0] === '+' ? 1 : 11)) % 12) + 1;
    else A.m = (A.m + (n[0] === '+' ? 5 : 55)) % 60;
  },
  ekle(n) {
    if (A.length < 14) A.push(Number(n));
  },
  cikar(n) {
    A.splice(Number(n), 1);
  },
  tus(n) {
    A = n === 'sil' ? A.slice(0, -1) : A.length < 4 ? (A === '0' ? '' : A) + n : A;
  },
  es(n) {
    // Önce bir taraftan, sonra öbür taraftan dokununca eşleşir; eşli olana dokununca çözülür.
    const yan = n[0];
    const no = Number(n.slice(1));
    const esli = yan === 'l' ? (no in A.es ? no : null) : (Object.keys(A.es).find((i) => A.es[i] === no) ?? null);
    if (esli !== null) {
      delete A.es[esli];
      A.secili = null;
    } else if (A.secili && A.secili[0] !== yan) {
      const oteki = Number(A.secili.slice(1));
      A.es[yan === 'l' ? no : oteki] = yan === 'l' ? oteki : no;
      A.secili = null;
    } else A.secili = A.secili === n ? null : n;
  },
  grp(n) {
    const [i, j] = n.split('-').map(Number);
    A[i] = j;
  },

  /* atölyeler */
  olcme(n) {
    ac({ v: 'olcme' });
    OM = yeniO(n);
  },
  omod(n) {
    OM = yeniO(n);
  },
  osec(n) {
    OM.sec = Number(n);
    oSonuc(Number(n) === oDeger());
  },
  ouz(n) {
    OM[`u${n}`] = !OM[`u${n}`];
    OM.son = null;
  },
  obos() {
    OM.cep = [];
    OM.son = null;
  },
  opay(n) {
    OM.n = Math.max(1, Math.min(10, OM.n + Number(n)));
    OM.al = [];
    OM.son = null;
  },
  okon() {
    const ozel = OX[OM.m];
    oSonuc(ozel ? !!ozel.ok(oHedef(), OM) : (OM.m === 'ciz' ? OM.b - OM.a : OM.v) === oHedef());
  },
  osira() {
    const son = OM.i >= OL[OM.m].g.length - 1;
    OM = yeniO(OM.m, son ? 0 : OM.i + 1, son ? 0 : OM.d);
  },
  katlama(n) {
    ac({ v: 'katla', c: n });
  },
  kagit(n) {
    S.c = n;
    KT.masa = yeniKT(n);
  },
  ktem() {
    KT.masa = yeniKT(S.c);
  },
  kat(n) {
    const s = KT[n];
    s.hed = katYon(s) ? 0 : 1;
    s.sonuc = null;
  },
  cizgi(n) {
    const s = KT[n.slice(1)];
    const o = [...KS[s.k].oz].sort((a, b) => a - b);
    s.a = n[0] === '+' ? (o.find((a) => a > s.a + 1) ?? o[0]) : ([...o].reverse().find((a) => a < s.a - 1) ?? o[o.length - 1]);
    s.sonuc = null;
    s.hed = null;
    s.t = 0;
  },
  atolye(n) {
    ac({ v: 'atolye', c: n });
  },
  cins(n) {
    const mod = UC.atolye?.mod || 'yuz';
    S.c = n;
    UC.atolye = yeniUC(n);
    UC.atolye.mod = mod;
    UC.atolye.vx = 0.09;
  },
  mod(n) {
    UC.atolye.mod = n;
  },
  cam() {
    UC.atolye.cam = !UC.atolye.cam;
  },
  tem() {
    UC.atolye.is[UC.atolye.mod] = [];
  },
  hep() {
    const s = UC.atolye;
    s.is[s.mod] = dizi(toplam(s.k, s.mod));
    if (!s.oto) s.vx = 0.12;
  },
  zum(n) {
    const s = UC.atolye;
    if (n === '0') {
      s.R = ilkR();
      s.z = 1;
      s.vx = s.vy = 0;
      s.oto = false;
    } else s.z = Math.max(0.6, Math.min(1.7, s.z * (n === '+' ? 1.18 : 1 / 1.18)));
  },
};

/* Bir eylem sunucuyu beklerken ikinci dokunuş yok sayılır. */
let mesgul = false;
const calistir = async (ad, n) => {
  if (mesgul) return;
  mesgul = true;
  const bekle = setTimeout(() => document.body.classList.add('bekliyor'), 250);
  try {
    if (['devam', 'git', 'ev', 'ders', 'osira', 'omod', 'cins', 'kagit'].includes(ad)) $('#konf')?.remove();
    await E[ad](n);
  } catch (hata) {
    if (!(hata instanceof ApiHatasi)) throw hata;
    if (hata.kod === 'SURESI_DOLDU') await E.git('harita');
    bildir(hata.message);
  } finally {
    clearTimeout(bekle);
    document.body.classList.remove('bekliyor');
    mesgul = false;
    ekraniCiz();
  }
};
const yap = (el) => calistir(el.dataset.act, el.dataset.n);

// Konu atölyelerinin etkinlikleri. Bir etkinlik eklemek için ETKINLIK tablosuna yeni bir kayıt yazmak yeterli:
//   gorevler  görev verileri            kur(h)      görevin başlangıç durumu
//   soru(h)   ekrandaki görev cümlesi   ciz(st, h)  560x340'lık sahnenin SVG içeriği
//   dokun(st, id, h) / surukle(st, id, x, y, h, faz)   data-e="id" taşıyan parçalara dokunma ve sürükleme
//   dugmeler(st, h)  [[id, yazı, kapalı]]               ok(st, h), iyi(h, st), kotu(h, st)
const INK = '#131b4d';
const ZEMIN = '<rect width="560" height="340" rx="20" fill="#fff4e4"/>';
const GECE = '<rect width="560" height="340" rx="20" fill="#16297c"/>';
const yazi = (x, y, s, boy = 20, renk = INK, hiza = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${hiza}" font-size="${boy}" fill="${renk}">${s}</text>`;
const etiket = (x, y, s, w = 120, renk = '#fff', yr = INK) =>
  `<rect x="${x - w / 2}" y="${y - 24}" width="${w}" height="36" rx="12" fill="${renk}" ${sk}/>${yazi(x, y + 2, s, 21, yr)}`;
const tutma = (id, ad, ic, ek = '') => `<g data-e="${id}" data-f="${id}" tabindex="0" role="button" aria-label="${ad}" ${ek}>${ic}</g>`;
const arasi = (v, a, b) => Math.max(a, Math.min(b, v));
const kuslu = (x, y, k = 1, ac = false) => `<g transform="translate(${x - 24 * k} ${y - 62 * k}) scale(${k})">${kusCiz(ac)}</g>`;

/* ---- küçük 3B sahne: kutular derinliğe göre sıralanıp çizilir, sahne sürüklenerek döner ---- */
const RENK3 = {
  y: ['#8ea6ff', '#4a68e0', '#2d47b8'],
  o: ['#6fdbe2', '#19a7b5', '#0b7783'],
  b: ['#ff9c86', '#e2492f', '#b8351f'],
  s: ['#ffe0a0', '#ffc43c', '#c98612'],
  m: ['#c3b1f7', '#8366dd', '#5a3d9e'],
  z: ['#e6d3b6', '#c9ad84', '#a98a5f'],
};
function sahne3B(kutular, { aci = 0.6, olcek = 8, cx = 280, cy = 200, egim = 0.55 }) {
  const c = Math.cos(aci),
    s = Math.sin(aci),
    se = Math.sin(egim),
    ce = Math.cos(egim);
  const P = (x, y, z) => [(cx + olcek * (x * c - z * s)).toFixed(1), (cy + olcek * ((x * s + z * c) * se - y * ce)).toFixed(1)].join(' ');
  const yuz = (n, renk) =>
    `<path d="M${n.map((p) => P(...p)).join('L')}z" fill="${renk}" stroke="#131b4d" stroke-width="1.4" stroke-linejoin="round"/>`;
  const derin = (k) => (k.x + k.w / 2) * s + (k.z + k.d / 2) * c + k.y * 0.02;
  return [...kutular]
    .sort((a, b) => (Math.abs(derin(a) - derin(b)) < 0.01 ? a.y - b.y : derin(a) - derin(b)))
    .map((k) => {
      const { x, y, z, w, h, d, renk } = k,
        X = x + w,
        Y = y + h,
        Z = z + d,
        r = RENK3[renk];
      let ic = '';
      if (s > 0)
        ic += yuz(
          [
            [X, y, z],
            [X, Y, z],
            [X, Y, Z],
            [X, y, Z],
          ],
          r[2],
        );
      else
        ic += yuz(
          [
            [x, y, z],
            [x, Y, z],
            [x, Y, Z],
            [x, y, Z],
          ],
          r[2],
        );
      if (c > 0)
        ic += yuz(
          [
            [x, y, Z],
            [X, y, Z],
            [X, Y, Z],
            [x, Y, Z],
          ],
          r[1],
        );
      else
        ic += yuz(
          [
            [x, y, z],
            [X, y, z],
            [X, Y, z],
            [x, Y, z],
          ],
          r[1],
        );
      ic += yuz(
        [
          [x, Y, z],
          [X, Y, z],
          [X, Y, Z],
          [x, Y, Z],
        ],
        r[0],
      );
      let cizgi = '';
      if (k.bol) {
        for (let i = 1; i < w; i++) cizgi += `M${P(x + i, Y, z)}L${P(x + i, Y, Z)}`;
        for (let i = 1; i < d; i++) cizgi += `M${P(x, Y, z + i)}L${P(X, Y, z + i)}`;
        if (cizgi) ic += `<path d="${cizgi}" stroke="#131b4d" stroke-width=".7" opacity=".55" fill="none"/>`;
      }
      return k.id ? tutma(k.id, k.ad, ic) : ic;
    })
    .join('');
}
const blokDiz = (y, o, b, dokunulur) => {
  const k = [];
  const id = (t, ad) => (dokunulur ? { id: t, ad } : {});
  dizi(y).forEach((i) =>
    k.push({
      x: -25 + Math.floor(i / 5) * 11,
      y: (i % 5) * 1.15,
      z: -5,
      w: 10,
      h: 1,
      d: 10,
      renk: 'y',
      bol: 1,
      ...id('y', 'yüzlük, geri al'),
    }),
  );
  dizi(o).forEach((i) =>
    k.push({
      x: 0 + (i % 10) * 1.5,
      y: Math.floor(i / 10) * 1.15,
      z: -5,
      w: 1,
      h: 1,
      d: 10,
      renk: 'o',
      bol: 1,
      ...id('o', 'onluk, geri al'),
    }),
  );
  dizi(b).forEach((i) =>
    k.push({ x: 18 + Math.floor(i / 5) * 1.7, y: 0, z: -4 + (i % 5) * 1.7, w: 1, h: 1, d: 1, renk: 'b', ...id('b', 'birlik, geri al') }),
  );
  return k;
};
const blokSahnesi = (st, ust) =>
  `${ZEMIN}<rect data-e="don" width="560" height="340" fill="transparent" style="cursor:grab"/><path d="M0 285H560v35q0 20-20 20H20q-20 0-20-20z" fill="#e8d3b4"/>${sahne3B(blokDiz(st.y, st.o, st.b, st.al), { aci: st.aci, cx: 285, cy: 198, olcek: 10.4 })}${ust}${yazi(280, 326, 'Boş yerden tutup sürükle, masayı döndür', 15, '#6b5230')}`;
const dondur = (st, id, x, faz) => {
  if (id !== 'don') return false;
  if (faz === 'bas') st.x0 = x;
  st.aci = arasi(st.aci + (x - st.x0) * 0.008, 0.12, 1.45);
  st.x0 = x;
  return true;
};
const blokDeger = (st) => st.y * 100 + st.o * 10 + st.b;

/* ---- küçük sahne parçaları ---- */
const saatYuzu = (x, y, r, dk, tut) => {
  const R = Math.PI / 180,
    kol = (a, u, w, c) =>
      `<path d="M${x} ${y}L${x + u * Math.sin(a * R)} ${y - u * Math.cos(a * R)}" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="M${x} ${y}L${x + u * Math.sin(a * R)} ${y - u * Math.cos(a * R)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const yel = kol((dk % 60) * 6, r * 0.72, 7, '#1d3cae');
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${sk}/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e2492f" stroke-width="6"/>${dizi(
    12,
  )
    .map((i) => yazi(x + r * 0.78 * Math.sin((i + 1) * 30 * R), y + 6 - r * 0.78 * Math.cos((i + 1) * 30 * R), i + 1, r * 0.18))
    .join(
      '',
    )}${kol(dk / 2, r * 0.45, 9, '#e2492f')}${tut ? tutma('yel', 'Yelkovan, ok tuşlarıyla çevir', `${yel}<circle cx="${x + r * 0.72 * Math.sin((dk % 60) * 6 * R)}" cy="${y - r * 0.72 * Math.cos((dk % 60) * 6 * R)}" r="17" fill="#1d3cae" stroke="#fff" stroke-width="4"/>`, 'style="cursor:grab"') : yel}<circle cx="${x}" cy="${y}" r="7" fill="${INK}"/>`;
};
const saatOku = (dk) => `${String(Math.floor(dk / 60) % 24).padStart(2, '0')}.${String(dk % 60).padStart(2, '0')}`;
const dogruCiz = (a, b, adim, y, etiketAdim) => {
  const X = (v) => 40 + ((v - a) / (b - a)) * 480;
  return `<path d="M28 ${y}H532" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${dizi(Math.round((b - a) / adim) + 1)
    .map((i) => {
      const v = a + i * adim,
        buyuk = v % etiketAdim === 0;
      return `<path d="M${X(v)} ${y - (buyuk ? 14 : 8)}v${buyuk ? 28 : 16}" stroke="${INK}" stroke-width="${buyuk ? 4 : 2}"/>${buyuk ? yazi(X(v), y + 38, v, 18) : ''}`;
    })
    .join('')}`;
};
const parmakla = (x, a, b, adim) => arasi(Math.round((a + ((x - 40) / 480) * (b - a)) / adim) * adim, a, b);
const PARA_NOT = { 100: '#8366dd', 50: '#f08a24', 20: '#2f9e6b', 10: '#e2492f', 5: '#a9713f', 1: '#cfa53a' };
const paraKagit = (v) =>
  v === 1
    ? `<circle r="24" fill="#ffc43c" ${sk}/>${yazi(0, 7, '1', 20)}`
    : `<rect x="-40" y="-23" width="80" height="46" rx="7" fill="${PARA_NOT[v]}" ${sk}/><rect x="-34" y="-17" width="68" height="34" rx="4" fill="none" stroke="#ffffff90" stroke-width="2"/>${yazi(0, 7, v, 21, '#fff')}`;
const YILDIZ_YERI = {
  kepce: [
    'Büyük Kepçe',
    [
      [70, 110],
      [150, 88],
      [222, 112],
      [290, 142],
      [318, 222],
      [440, 236],
      [462, 148],
    ],
    [[3, 6]],
  ],
  kralice: [
    'Kraliçe takımyıldızı',
    [
      [80, 110],
      [180, 214],
      [270, 122],
      [372, 220],
      [470, 96],
    ],
    [],
  ],
  ucurtma: [
    'Uçurtma',
    [
      [280, 52],
      [392, 130],
      [280, 236],
      [168, 130],
      [280, 52],
    ],
    [],
  ],
  balik: [
    'Balık',
    [
      [90, 90],
      [180, 160],
      [290, 88],
      [420, 122],
      [478, 172],
      [420, 220],
      [290, 252],
      [180, 180],
      [90, 248],
    ],
    [[0, 8]],
  ],
};
const YON = { s: [1, 0, '→', 'sağa git'], l: [-1, 0, '←', 'sola git'], y: [0, -1, '↑', 'yukarı git'], a: [0, 1, '↓', 'aşağı git'] };
const kodYolu = (st, h) => {
  let [x, y] = h.b;
  const yol = [[x, y]];
  for (const k of st.cep) {
    x += YON[k][0];
    y += YON[k][1];
    yol.push([x, y]);
    if (x < 0 || y < 0 || x > 6 || y > 3) return { yol, sorun: 'Doğan gökyüzünün dışına çıktı.' };
    if (h.e.some(([a, b]) => a === x && b === y)) return { yol, sorun: 'Doğan buluta çarptı.' };
  }
  return { yol, vardi: x === h.y[0] && y === h.y[1] };
};
const siraylaHesapla = (t) => {
  if (t.length < 3 || t.length % 2 === 0) return NaN;
  let v = Number(t[0]);
  for (let i = 1; i < t.length; i += 2) {
    const b = Number(t[i + 1]);
    if (Number.isNaN(b)) return NaN;
    v = { '+': v + b, '−': v - b, '×': v * b, '÷': v / b }[t[i]];
  }
  return v;
};
const ANKET_AD = ['Ece', 'Can', 'Ada', 'Efe', 'Nil', 'Ali', 'Ela', 'Mert', 'Su', 'Kaan', 'Lina', 'Ömer'];

const ETKINLIK = {
  blok: {
    ad: '3B sayı blokları',
    gorevler: [243, 407, 560, 318, 625, 1000],
    bas: 'Düğmelerle blok ekle. Fazla koyduğun bloğa dokunursan geri alınır. Masayı sürükleyip döndürebilirsin!',
    soru: (h) => (h === 1000 ? '10 yüzlükle 1000 sayısını kur' : `Bloklarla ${h} sayısını kur`),
    kur: () => ({ y: 0, o: 0, b: 0, aci: 0.6, al: true }),
    ciz: (st) => blokSahnesi(st, etiket(280, 40, blokDeger(st), 130, '#ffc43c')),
    dokun(st, id) {
      if (id === '+y' && st.y < 10) st.y++;
      if (id === '+o' && st.o < 9) st.o++;
      if (id === '+b' && st.b < 9) st.b++;
      if ('yob'.includes(id)) st[id]--;
    },
    surukle: (st, id, x, y, h, faz) => dondur(st, id, x, faz),
    dugmeler: () => [
      ['+y', '+ Yüzlük'],
      ['+o', '+ Onluk'],
      ['+b', '+ Birlik'],
    ],
    ok: (st, h) => blokDeger(st) === h,
    iyi: (h) =>
      h === 1000
        ? 'Doğru! 10 tane yüzlük üst üste gelince 1000 oldu.'
        : `Doğru! ${Math.floor(h / 100)} yüzlük, ${Math.floor(h / 10) % 10} onluk, ${h % 10} birlik: ${h}.`,
    kotu: (h, st) =>
      Math.floor(h / 100) !== st.y
        ? 'Önce yüzlüklere bak. Mavi plakalar kaç tane olmalı?'
        : Math.floor(h / 10) % 10 !== st.o
          ? 'Yüzlükler tamam. Turkuaz çubukları, yani onlukları say.'
          : 'Az kaldı! Kırmızı küçük küpleri, yani birlikleri say.',
  },
  sayac: {
    ad: 'Basamak makinesi',
    gorevler: [
      [437, '400 + 30 + 7'],
      [582, '8 onluk, 5 yüzlük, 2 birlik'],
      [906, '900 + 6'],
      [250, '5 onluk ve 2 yüzlük'],
      [719, '9 birlik, 1 onluk, 7 yüzlük'],
      [840, '800 + 40'],
    ],
    bas: 'Okları kullanarak her basamağın tekerleğini çevir. Tekerleği yukarı aşağı da sürükleyebilirsin.',
    soru: (h) => `Makineyi ayarla: ${h[1]}`,
    kur: () => ({ r: [0, 0, 0] }),
    ciz: (st) =>
      `${ZEMIN}<rect x="60" y="34" width="440" height="272" rx="26" fill="#1d3cae" ${sk}/>${['Yüzler', 'Onlar', 'Birler']
        .map((ad, i) => {
          const x = 140 + i * 140,
            d = st.r[i],
            c = ['#4a68e0', '#0b7783', '#b8351f'][i];
          const ok = (y, yon) =>
            tutma(
              `${yon}${i}`,
              `${ad} basamağını ${yon === '+' ? 'artır' : 'azalt'}`,
              `<rect x="${x - 40}" y="${y}" width="80" height="44" rx="14" fill="#fff"/><path d="M${x - 14} ${y + (yon === '+' ? 29 : 15)}l14 ${yon === '+' ? -14 : 14} 14 ${yon === '+' ? 14 : -14}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
            );
          return `${yazi(x, 66, ad, 19, '#fff')}${ok(78, '+')}<g data-e="t${i}" style="cursor:ns-resize"><rect x="${x - 48}" y="130" width="96" height="100" rx="14" fill="${c}" ${sk}/><path d="M${x - 48} 150h96M${x - 48} 210h96" stroke="#ffffff50" stroke-width="3"/>${yazi(x, 202, d, 66, '#fff')}</g>${ok(238, '-')}`;
        })
        .join('')}${yazi(280, 328, `${st.r[0] * 100} + ${st.r[1] * 10} + ${st.r[2]} = ${st.r[0] * 100 + st.r[1] * 10 + st.r[2]}`, 20)}`,
    dokun(st, id) {
      const i = Number(id[1]);
      if (id[0] === '+') st.r[i] = (st.r[i] + 1) % 10;
      if (id[0] === '-') st.r[i] = (st.r[i] + 9) % 10;
    },
    surukle(st, id, x, y, h, faz) {
      if (id[0] !== 't') return false;
      if (faz === 'bas') st.y0 = y;
      const n = Math.trunc((st.y0 - y) / 26);
      if (n) {
        const i = Number(id[1]);
        st.r[i] = (st.r[i] + n + 20) % 10;
        st.y0 = y;
      }
      return true;
    },
    ok: (st, h) => st.r[0] * 100 + st.r[1] * 10 + st.r[2] === h[0],
    iyi: (h) => `Doğru! Sayı ${h[0]}. Her rakam kendi basamağına oturdu.`,
    kotu: (h, st) => {
      const i = [100, 10, 1].findIndex((b, j) => Math.floor(h[0] / b) % 10 !== st.r[j]);
      return `${['Yüzler', 'Onlar', 'Birler'][i]} basamağına bir daha bak.${Math.floor(h[0] / [100, 10, 1][i]) % 10 === 0 ? ' Söylenmeyen basamağa ne yazarız?' : ''}`;
    },
  },
  yuvarla: {
    ad: 'Doğanı kondur',
    gorevler: [
      [347, 340, 350, 1, 10, 350],
      [462, 460, 470, 1, 10, 460],
      [128, 120, 130, 1, 10, 130],
      [680, 600, 700, 10, 100, 700],
      [230, 200, 300, 10, 100, 200],
      [570, 500, 600, 10, 100, 600],
    ],
    bas: 'Bayrak sayının yerini gösteriyor. Doğanı tutup en yakın onluğa ya da yüzlüğe götür.',
    soru: (h) => `${h[0]} sayısına en yakın ${h[4] === 10 ? 'onluk' : 'yüzlük'} hangisi?`,
    kur: (h) => ({ v: h[1] + (h[2] - h[1]) / 2 }),
    ciz(st, h) {
      const X = (v) => 40 + ((v - h[1]) / (h[2] - h[1])) * 480;
      return `<rect width="560" height="340" rx="20" fill="#4fc6d2"/><path d="M0 230q140-46 280-12t280-10v112q0 20-20 20H20q-20 0-20-20z" fill="#fff4e4"/>${dogruCiz(h[1], h[2], h[3], 262, h[4])}<path d="M${X(h[0])} 262V170" stroke="${INK}" stroke-width="4"/><path d="M${X(h[0])} 170h${X(h[0]) > 480 ? -52 : 52}v28h${X(h[0]) > 480 ? 52 : -52}z" fill="#e2492f" ${sk}/>${yazi(X(h[0]) + (X(h[0]) > 480 ? -26 : 26), 191, h[0], 18, '#fff')}${tutma('kus', 'Doğan, ok tuşlarıyla götür', `<circle cx="${X(st.v)}" cy="120" r="52" fill="transparent"/>${kuslu(X(st.v), 158, 1.25, true)}`, 'style="cursor:grab"')}`;
    },
    surukle(st, id, x, y, h) {
      if (id !== 'kus') return false;
      st.v = parmakla(x, h[1], h[2], h[3]);
      return true;
    },
    tus: (st, id, dx, dy, h) => {
      st.v = arasi(st.v + dx * h[3], h[1], h[2]);
    },
    ok: (st, h) => st.v === h[5],
    iyi: (h) => `Doğru! ${h[0]} ile ${h[5]} arasında yalnızca ${Math.abs(h[0] - h[5])} adım var.`,
    kotu: (h, st) =>
      st.v === h[1] || st.v === h[2]
        ? 'Öbür uca daha yakın. Bayraktan iki yana adımları say.'
        : `Doğan bir ${h[4] === 10 ? 'onluğa' : 'yüzlüğe'} konmalı, yani uçlardan birine.`,
  },
  zipla: {
    ad: 'Ritmik zıplama',
    gorevler: [
      [6, 60],
      [7, 70],
      [8, 80],
      [9, 90],
      [10, 100],
      [5, 50],
    ],
    bas: 'Doğan hep aynı sayı kadar zıplıyor. Konacağı taşlara sırayla dokun.',
    soru: (h) =>
      `${h[0]}’${{ 5: 'er', 6: 'şar', 7: 'şer', 8: 'er', 9: 'ar', 10: 'ar' }[h[0]]} zıpla, ${h[1]}’${{ 60: 'a', 70: 'e', 80: 'e', 90: 'a', 100: 'e', 50: 'ye' }[h[1]]} ulaş`,
    kur: () => ({ son: 0, yan: null }),
    ciz(st, h) {
      const R = h[1] / 10,
        by = Math.min(42, 300 / R),
        y0 = 170 - (R * by) / 2,
        yer = (n) => [55 + ((n - 1) % 10) * 50, y0 + (Math.floor((n - 1) / 10) + 0.5) * by];
      return `<rect width="560" height="340" rx="20" fill="#19a7b5"/>${dizi(h[1])
        .map((i) => {
          const n = i + 1,
            [x, y] = yer(n),
            v = n <= st.son && n % h[0] === 0;
          return tutma(
            `n${n}`,
            String(n),
            `<rect x="${x - 23}" y="${y - by / 2 + 2}" width="46" height="${by - 4}" rx="10" fill="${v ? '#ffc43c' : st.yan === n ? '#ff9c86' : '#fff'}" stroke="${v ? INK : '#0b7783'}" stroke-width="2"/>${yazi(x, y + 6, n, 17)}`,
          );
        })
        .join('')}${st.son ? kuslu(yer(st.son)[0] + 16, yer(st.son)[1] + 4, 0.55, true) : ''}`;
    },
    dokun(st, id, h) {
      const n = Number(id.slice(1));
      if (n === st.son + h[0]) {
        st.son = n;
        st.yan = null;
      } else if (n > st.son) st.yan = n;
    },
    kendi: true,
    ok: (st, h) => st.son === h[1],
    iyi: (h) =>
      `Harika! ${dizi(5)
        .map((i) => h[0] * (i + 1))
        .join(', ')} diye giderek ${h[1]}’a kadar ${h[1] / h[0]} kez zıpladın.`
        .replace(/70’a/, '70’e')
        .replace(/80’a/, '80’e')
        .replace(/100’a/, '100’e')
        .replace(/50’a/, '50’ye'),
    kotu: (h, st) =>
      st.yan
        ? `${st.son} sayısına ${h[0]} ekle. ${st.yan} olur mu?`
        : `${st.son ? `${st.son} sayısındasın.` : 'Sıfırdan başlıyorsun.'} ${h[0]} adım ileri say.`,
  },
  sepet: {
    ad: 'Tek çift sepetleri',
    gorevler: [
      [3, 8, 12, 17, 20, 25],
      [34, 41, 56, 63, 70, 99],
      [128, 347, 605, 570, 233, 462],
      [7 + 5, 9 + 4, 6 + 8, 11 + 11, 15 + 2, 13 + 6],
    ],
    bas: 'Balonları tutup doğru sepete bırak. Dokunursan sepet değiştirir.',
    soru: (h, i) => (i === 3 ? 'Toplamları tek ve çift diye ayır' : 'Sayıları tek ve çift sepetlerine ayır'),
    kur: (h) => ({ yer: h.map(() => null), tas: null }),
    yazi: [null, null, null, ['7 + 5', '9 + 4', '6 + 8', '11 + 11', '15 + 2', '13 + 6']],
    ciz(st, h, i) {
      const yz = this.yazi[i] ?? h,
        say = [0, 0],
        yer = h.map((_, j) => {
          if (st.tas?.j === j) return [st.tas.x, st.tas.y];
          const s = st.yer[j];
          if (s === null) return [55 + j * 90, 74];
          const n = say[s]++;
          return [68 + s * 280 + (n % 3) * 74, 236 - Math.floor(n / 3) * 62];
        });
      return `<rect width="560" height="340" rx="20" fill="#4fc6d2"/><path d="M0 270H560v50q0 20-20 20H20q-20 0-20-20z" fill="#2f9e6b"/>${['Tek', 'Çift'].map((ad, s) => `<path d="M${24 + s * 280} 226h232l-20 92H${44 + s * 280}z" fill="${s ? '#1d3cae' : '#b8351f'}" ${sk}/>${yazi(140 + s * 280, 304, ad, 28, '#fff')}`).join('')}${h
        .map((_, j) => {
          const [x, y] = yer[j];
          return tutma(
            `b${j}`,
            `${yz[j]} balonu`,
            `<path d="M${x} ${y + 30}q-6 14 2 28" fill="none" stroke="${INK}" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="${String(yz[j]).length > 3 ? 42 : 32}" ry="32" fill="${['#ff9c86', '#ffc43c', '#c3b1f7', '#9be0b8', '#fff', '#ffb45e'][j]}" ${sk}/>${yazi(x, y + 7, yz[j], 20)}`,
            'style="cursor:grab"',
          );
        })
        .join('')}`;
    },
    surukle(st, id, x, y, h, faz) {
      const j = Number(id.slice(1));
      if (faz === 'bas') {
        st.tas = { j, x, y, x0: x, y0: y };
        return true;
      }
      if (faz === 'git') {
        st.tas.x = x;
        st.tas.y = y;
        return true;
      }
      const t = st.tas;
      st.tas = null;
      if (Math.hypot(x - t.x0, y - t.y0) < 10) st.yer[j] = st.yer[j] === 0 ? 1 : 0;
      else st.yer[j] = y > 130 ? (x < 280 ? 0 : 1) : null;
      return true;
    },
    dokun(st, id) {
      const j = Number(id.slice(1));
      st.yer[j] = st.yer[j] === 0 ? 1 : 0;
    },
    ok: (st, h) => h.every((n, j) => st.yer[j] === (n % 2 ? 0 : 1)),
    iyi: (h, st, i) =>
      i === 3 ? 'Doğru! Tek + tek ve çift + çift hep çift, tek + çift hep tek oldu.' : 'Doğru! Birler basamağı 0, 2, 4, 6, 8 olanlar çift.',
    kotu: (h, st) =>
      st.yer.includes(null) ? 'Dışarıda balon kaldı, hepsini sepete koy.' : 'Bir balon yanlış sepette. Yalnızca birler basamağına bak.',
  },
  yuzluk: {
    ad: 'Yüzlük kare boya',
    gorevler: [
      [24, '{24/100} kadarını boya'],
      [50, 'yarısını boya'],
      [7, '{7/100} kadarını boya'],
      [30, '{3/10} kadarını boya'],
      [25, 'çeyreğini boya'],
      [61, '{61/100} kadarını boya'],
    ],
    bas: 'Parmağını karelerin üstünde sürükle. Boyalı kareden başlarsan silersin. Bir satırda 10 kare var.',
    soru: (h) => `Yüzlük karenin ${h[1]}`,
    kur: () => ({ d: [] }),
    ciz: (st) =>
      `${ZEMIN}${dizi(100)
        .map(
          (i) =>
            `<rect data-e="k${i}" x="${40 + (i % 10) * 28}" y="${30 + Math.floor(i / 10) * 28}" width="28" height="28" fill="${st.d.includes(i) ? '#e2492f' : '#fff'}" stroke="${INK}" stroke-width="1.5"/>`,
        )
        .join(
          '',
        )}<rect x="40" y="30" width="280" height="280" fill="none" stroke="${INK}" stroke-width="4"/>${yazi(440, 110, 'Boyalı', 20, '#4a5284')}${yazi(440, 178, st.d.length, 64, '#b8351f')}<path d="M396 194h88" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${yazi(440, 250, 100, 56, '#1d3cae')}`,
    surukle(st, id, x, y, h, faz) {
      const c = Math.floor((x - 40) / 28),
        r = Math.floor((y - 30) / 28),
        i = r * 10 + c;
      if (c < 0 || c > 9 || r < 0 || r > 9) return true;
      if (faz === 'bas') st.sil = st.d.includes(i);
      if (faz !== 'birak') st.d = st.sil ? st.d.filter((k) => k !== i) : st.d.includes(i) ? st.d : [...st.d, i];
      return true;
    },
    dokun(st, id) {
      const i = Number(id.slice(1));
      st.d = st.d.includes(i) ? st.d.filter((k) => k !== i) : [...st.d, i];
    },
    dugmeler: () => [['sil', 'Temizle']],
    dugme(st) {
      st.d = [];
    },
    ok: (st, h) => st.d.length === h[0],
    iyi: (h) =>
      `Doğru! 100 karenin ${h[0]} tanesi boyalı.${h[0] === 30 ? ' Onda üç ile yüzde otuz aynı yeri kaplar!' : h[0] === 25 ? ' 100’ün çeyreği 25’tir.' : h[0] === 50 ? ' 100’ün yarısı 50’dir.' : ''}`,
    kotu: (h, st) =>
      st.d.length < h[0]
        ? `Şimdi ${st.d.length} kare boyalı. Biraz daha boya.`
        : `Şimdi ${st.d.length} kare boyalı, fazla oldu. Birkaçını sil.`,
  },
  sure: {
    ad: 'Süre tüneli',
    gorevler: [
      [600, 30, 'Çizgi film 10.00’da başladı, 30 dakika sürdü'],
      [910, 35, 'Kek 15.10’da fırına girdi, 35 dakika pişti'],
      [545, 40, 'Ders 09.05’te başladı, 40 dakika sürdü'],
      [1050, 45, 'Maç 17.30’da başladı, 45 dakika sürdü'],
      [840, 90, 'Film 14.00’te başladı, 90 dakika sürdü'],
    ],
    bas: 'Soldaki saat başlangıcı gösteriyor. Sağdaki saatin yelkovanını çevirip bitişi bul.',
    soru: (h) => `${h[2]}. Ne zaman bitti?`,
    kur: (h) => ({ dk: h[0] }),
    ciz: (st, h) =>
      `<rect width="560" height="340" rx="20" fill="#19a7b5"/>${saatYuzu(136, 142, 104, h[0])}${saatYuzu(424, 142, 104, st.dk, true)}${etiket(136, 294, saatOku(h[0]), 110)}${etiket(424, 294, saatOku(st.dk), 110, '#ffc43c')}<path d="M252 142h48l-14-12M300 142l-14 12" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${yazi(276, 186, `${st.dk - h[0]} dk`, 24, '#fff')}`,
    surukle(st, id, x, y, h, faz) {
      if (id !== 'yel') return false;
      if (faz === 'birak') return true;
      const m = (Math.round((((Math.atan2(x - 424, 142 - y) * 180) / Math.PI + 360) % 360) / 30) * 5) % 60;
      let f = m - (st.dk % 60);
      if (f > 30) f -= 60;
      if (f < -30) f += 60;
      st.dk = arasi(st.dk + f, h[0], h[0] + 175);
      return true;
    },
    tus: (st, id, dx, dy, h) => {
      st.dk = arasi(st.dk + (dx || -dy) * 5, h[0], h[0] + 175);
    },
    ok: (st, h) => st.dk === h[0] + h[1],
    iyi: (h) =>
      `Doğru! ${saatOku(h[0])} ile ${saatOku(h[0] + h[1])} arasında tam ${h[1]} dakika var.${h[1] === 90 ? ' 90 dakika, 1 saat 30 dakikadır.' : ''}`,
    kotu: (h, st) =>
      `Şimdi ${st.dk - h[0]} dakika geçti. ${st.dk - h[0] < h[1] ? 'Biraz daha ileri çevir.' : 'Biraz geri çevir.'} Yelkovan her sayıda 5 dakika ilerler.`,
  },
  kasa: {
    ad: 'Kasiyer ol',
    gorevler: [
      ['Kitap', 85, 100, 'defter'],
      ['Meyve sepeti', 64, 100, 'elma'],
      ['Ananas', 38, 50, 'ananas'],
      ['Peynir', 143, 200, 'peynir'],
      ['Karpuz', 72, 100, 'karpuz'],
      ['Kavun', 119, 200, 'kavun'],
    ],
    bas: 'Müşteri fazla para verdi. Paralara dokunarak para üstünü tepsiye koy. Tepsidekine dokunursan geri alınır.',
    soru: (h) => `${h[0]} ${h[1]} lira. Müşteri ${h[2]} lira verdi. Para üstü ne kadar?`,
    kur: () => ({ cep: [] }),
    ciz: (st, h) =>
      `<rect width="560" height="340" rx="20" fill="#fff4e4"/><path d="M0 0H560v110H0z" fill="#b8351f"/><g transform="translate(90 98) scale(1.05)">${URUN[h[3]]}</g>${etiket(214, 66, `${h[1]} lira`, 124)}${yazi(388, 40, 'Verilen', 17, '#fff')}<g transform="translate(388 74)">${h[2] === 200 ? `<rect x="-40" y="-23" width="80" height="46" rx="7" fill="#c04a86" ${sk}/>${yazi(0, 7, 200, 21, '#fff')}` : paraKagit(h[2])}</g><rect x="24" y="124" width="512" height="112" rx="16" fill="#e8d3b4" ${sk}/>${st.cep.length ? st.cep.map((v, i) => `<g transform="translate(${74 + (i % 6) * 82} ${153 + Math.floor(i / 6) * 50}) scale(.88)">${tutma(`c${i}`, `${v} lira, geri al`, paraKagit(v))}</g>`).join('') : yazi(280, 188, 'Para üstü tepsisi', 19, '#8a5a34')}${[100, 50, 20, 10, 5, 1].map((v, i) => `<g transform="translate(${58 + i * 89} 288)">${tutma(`p${v}`, `${v} lira ekle`, paraKagit(v))}</g>`).join('')}`,
    dokun(st, id) {
      if (id[0] === 'p' && st.cep.length < 12) st.cep.push(Number(id.slice(1)));
      if (id[0] === 'c') st.cep.splice(Number(id.slice(1)), 1);
      st.cep.sort((a, b) => b - a);
    },
    bilgi: (st) => `Tepside ${st.cep.reduce((a, b) => a + b, 0)} lira`,
    ok: (st, h) => st.cep.reduce((a, b) => a + b, 0) === h[2] - h[1],
    iyi: (h) => `Doğru! ${h[2]} − ${h[1]} = ${h[2] - h[1]} lira para üstü verdin.`,
    kotu: (h, st) => {
      const f = h[2] - h[1] - st.cep.reduce((a, b) => a + b, 0);
      return f > 0
        ? `Müşteri eksik aldı. ${h[1]} liradan ${h[2]} liraya sayarak çık.`
        : 'Fazla verdin, kasada eksik kalır! Birini geri al.';
    },
  },
  topla: {
    ad: 'Blokları birleştir',
    gorevler: [
      [248, 135],
      [167, 125],
      [286, 143],
      [178, 154],
      [265, 189],
    ],
    bas: 'İki sayının blokları masada. 10 birlik olunca onluğa, 10 onluk olunca yüzlüğe çevir.',
    soru: (h) => `${h[0]} + ${h[1]}: blokları grupla ve sonucu bul`,
    kur: ([a, b]) => ({
      y: Math.floor(a / 100) + Math.floor(b / 100),
      o: (Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10),
      b: (a % 10) + (b % 10),
      aci: 0.6,
    }),
    ciz: (st) =>
      blokSahnesi(
        st,
        `${etiket(110, 40, `${st.y} yüzlük`, 130, '#8ea6ff')}${etiket(280, 40, `${st.o} onluk`, 130, '#6fdbe2')}${etiket(450, 40, `${st.b} birlik`, 130, '#ff9c86')}`,
      ),
    surukle: (st, id, x, y, h, faz) => dondur(st, id, x, faz),
    dugmeler: (st) => [
      ['bo', '10 birlik → 1 onluk', st.b < 10],
      ['oy', '10 onluk → 1 yüzlük', st.o < 10],
    ],
    dugme(st, id) {
      if (id === 'bo') {
        st.b -= 10;
        st.o++;
      } else {
        st.o -= 10;
        st.y++;
      }
    },
    ok: (st) => st.b < 10 && st.o < 10,
    iyi: (h) => `Doğru! ${h[0]} + ${h[1]} = ${h[0] + h[1]}.`,
    kotu: (h, st) => (st.b > 9 ? `${st.b} birlik var. 10 tanesi 1 onluk eder.` : `${st.o} onluk var. 10 tanesi 1 yüzlük eder.`),
  },
  cikar: {
    ad: 'Onluk boz',
    gorevler: [
      [352, 128],
      [264, 137],
      [345, 163],
      [421, 156],
      [300, 125],
    ],
    bas: 'Bloklara dokunarak masadan al. Birlik yetmezse bir onluğu boz: 10 birlik olur!',
    soru: (h) => `${h[0]} − ${h[1]}: masadan ${h[1]} al`,
    kur: ([a]) => ({ y: Math.floor(a / 100), o: Math.floor(a / 10) % 10, b: a % 10, aci: 0.6, al: true, a }),
    ciz: (st, h) =>
      blokSahnesi(
        st,
        `${etiket(150, 40, `Alınan: ${h[0] - blokDeger(st)}`, 190, '#ffc43c')}${etiket(410, 40, `Kalan: ${blokDeger(st)}`, 190)}`,
      ),
    dokun(st, id) {
      if ('yob'.includes(id) && st[id]) st[id]--;
    },
    surukle: (st, id, x, y, h, faz) => dondur(st, id, x, faz),
    dugmeler: (st) => [
      ['ob', '1 onluğu boz', !st.o || st.b > 9],
      ['yo', '1 yüzlüğü boz', !st.y || st.o > 9],
      ['bas', 'Baştan'],
    ],
    dugme(st, id, h) {
      if (id === 'ob') {
        st.o--;
        st.b += 10;
      } else if (id === 'yo') {
        st.y--;
        st.o += 10;
      } else Object.assign(st, ETKINLIK.cikar.kur(h));
    },
    ok: (st, h) => blokDeger(st) === h[0] - h[1],
    iyi: (h) => `Doğru! ${h[0]} − ${h[1]} = ${h[0] - h[1]}.`,
    kotu: (h, st) => {
      const f = h[1] - (h[0] - blokDeger(st));
      return f > 0
        ? `Daha ${f} almalısın.${f % 10 > st.b ? ' Birlikler yetmiyor, bir onluk boz.' : ''}`
        : `${-f} fazla aldın. “Baştan” düğmesiyle yeniden dene.`;
    },
  },
  tahmin: {
    ad: 'Tahmin uçuşu',
    gorevler: [
      ['297 + 204', 501, '300 + 200 = 500'],
      ['512 − 198', 314, '500 − 200 = 300'],
      ['403 + 389', 792, '400 + 400 = 800'],
      ['905 − 296', 609, '900 − 300 = 600'],
      ['148 + 153', 301, '150 + 150 = 300'],
    ],
    bas: 'Hesap yapma, sayıları yuvarla! Doğanı sonucun yaklaşık yerine götür.',
    soru: (h) => `${h[0]} yaklaşık kaç eder?`,
    kur: () => ({ v: 0 }),
    ciz: (st) =>
      `<rect width="560" height="340" rx="20" fill="#1d3cae"/><circle cx="480" cy="60" r="28" fill="#fff4e4"/><path d="M0 218q160-50 300-14t260-14v130q0 20-20 20H20q-20 0-20-20z" fill="#fff4e4"/>${dogruCiz(0, 1000, 50, 256, 100)}${tutma('kus', 'Doğan, ok tuşlarıyla götür', `<path d="M${40 + st.v * 0.48} 160V250" stroke="${INK}" stroke-width="3" stroke-dasharray="6 6"/><circle cx="${40 + st.v * 0.48}" cy="118" r="50" fill="transparent"/>${kuslu(40 + st.v * 0.48, 158, 1.2, true)}`, 'style="cursor:grab"')}${etiket(280, 36, `yaklaşık ${st.v}`, 190, '#ffc43c')}`,
    surukle(st, id, x) {
      if (id !== 'kus') return false;
      st.v = parmakla(x, 0, 1000, 50);
      return true;
    },
    tus: (st, id, dx) => {
      st.v = arasi(st.v + dx * 50, 0, 1000);
    },
    ok: (st, h) => Math.abs(st.v - h[1]) <= 50,
    iyi: (h) => `Çok iyi tahmin! ${h[2]}. Gerçek sonuç ${h[1]}.`,
    kotu: (h) => `Önce sayıları en yakın yüzlüğe ya da kolay bir sayıya yuvarla: ${h[2].split('=')[0]}`,
  },
  bahce: {
    ad: 'Çarpım bahçesi',
    gorevler: [
      [4, 6],
      [7, 6],
      [8, 9],
      [5, 8],
      [9, 7],
      [10, 6],
    ],
    bas: 'Kırmızı köşeyi sürükleyerek bahçeyi büyüt. İlk sayı sıra sayısı, ikincisi bir sıradaki fidan.',
    soru: (h) => `${h[0]} sıra, her sırada ${h[1]} fidan: ${h[0]} × ${h[1]}`,
    kur: () => ({ r: 1, c: 1 }),
    ciz: (st) =>
      `<rect width="560" height="340" rx="20" fill="#2f9e6b"/>${dizi(100)
        .map((i) => {
          const x = 40 + (i % 10) * 34,
            y = 24 + Math.floor(i / 10) * 30,
            v = i % 10 < st.c && Math.floor(i / 10) < st.r;
          return v
            ? `<rect x="${x - 15}" y="${y - 13}" width="30" height="26" rx="5" fill="#a9713f"/><circle cx="${x}" cy="${y - 3}" r="9" fill="#9be0b8" stroke="${INK}" stroke-width="1.6"/><path d="M${x} ${y + 5}v6" stroke="${INK}" stroke-width="3"/>`
            : `<circle cx="${x}" cy="${y}" r="3" fill="#bff0d2"/>`;
        })
        .join(
          '',
        )}${tutma('kose', 'Bahçenin köşesi, ok tuşlarıyla büyüt', `<circle cx="${40 + st.c * 34 - 17}" cy="${24 + st.r * 30 - 15}" r="30" fill="transparent"/><circle cx="${40 + st.c * 34 - 17}" cy="${24 + st.r * 30 - 15}" r="14" fill="#e2492f" stroke="#fff" stroke-width="4"/>`, 'style="cursor:grab"')}<rect x="396" y="60" width="148" height="200" rx="20" fill="#fff"/>${yazi(470, 104, `${st.r} × ${st.c}`, 32)}${yazi(470, 176, st.r * st.c, 58, '#b8351f')}${yazi(470, 224, `${st.r} tane ${st.c}`, 18, '#4a5284')}`,
    surukle(st, id, x, y) {
      if (id !== 'kose') return false;
      st.c = arasi(Math.round((x - 23) / 34), 1, 10);
      st.r = arasi(Math.round((y - 9) / 30), 1, 10);
      return true;
    },
    tus: (st, id, dx, dy) => {
      st.c = arasi(st.c + dx, 1, 10);
      st.r = arasi(st.r + dy, 1, 10);
    },
    ok: (st, h) => st.r === h[0] && st.c === h[1],
    iyi: (h) => `Doğru! ${h[0]} × ${h[1]} = ${h[0] * h[1]}. ${h[0]} sıra ile ${h[1]} sütunun yerini değiştirsen de ${h[0] * h[1]} eder.`,
    kotu: (h, st) =>
      st.r === h[1] && st.c === h[0]
        ? 'Fidan sayısı aynı oldu ama sıralarla sütunlar yer değiştirmiş. Bir daha dene.'
        : `Şimdi ${st.r} sıra var, her sırada ${st.c} fidan.`,
  },
  alanmodel: {
    ad: 'Çarpmayı parçala',
    gorevler: [
      [14, 12],
      [23, 13],
      [16, 14],
      [12, 11],
      [24, 12],
    ],
    bas: 'Beyaz çizgileri sürükle. Sayıları onluklarından bölersen parçaları kolayca çarparsın.',
    soru: (h) => `${h[0]} × ${h[1]}: onluklardan böl`,
    kur: () => ({ x: 4, y: 4 }),
    ciz(st, h) {
      const g = 400 / h[0],
        u = 230 / h[1],
        X = 90 + st.x * g,
        Y = 56 + st.y * u,
        p = [
          [90, 56, st.x, st.y, '#8ea6ff'],
          [X, 56, h[0] - st.x, st.y, '#6fdbe2'],
          [90, Y, st.x, h[1] - st.y, '#ffd27a'],
          [X, Y, h[0] - st.x, h[1] - st.y, '#ff9c86'],
        ];
      return `${ZEMIN}${p.map(([x, y, a, b, r]) => `<rect x="${x}" y="${y}" width="${a * g}" height="${b * u}" fill="${r}" ${sk}/>${a * g > 40 ? yazi(x + (a * g) / 2, y + (b * u) / 2 + 7, a * g > 95 ? `${a} × ${b} = ${a * b}` : a * b, a * g > 95 ? 19 : 17) : ''}`).join('')}${yazi(90 + (st.x * g) / 2, 42, st.x, 22, '#1d3cae')}${yazi(X + ((h[0] - st.x) * g) / 2, 42, h[0] - st.x, 22, '#0b7783')}${yazi(62, 62 + (st.y * u) / 2, st.y, 22, '#1d3cae')}${yazi(62, Y + ((h[1] - st.y) * u) / 2 + 6, h[1] - st.y, 22, '#b8351f')}${tutma('dx', 'Dikey bölme çizgisi', `<path d="M${X} 50V292" stroke="transparent" stroke-width="36"/><path d="M${X} 50V292" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${X} 50V292" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="${X}" cy="300" r="13" fill="#e2492f" stroke="#fff" stroke-width="3"/>`, 'style="cursor:ew-resize"')}${tutma('dy', 'Yatay bölme çizgisi', `<path d="M84 ${Y}H496" stroke="transparent" stroke-width="30"/><path d="M84 ${Y}H496" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M84 ${Y}H496" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="506" cy="${Y}" r="13" fill="#e2492f" stroke="#fff" stroke-width="3"/>`, 'style="cursor:ns-resize"')}`;
    },
    surukle(st, id, x, y, h) {
      if (id === 'dx') st.x = arasi(Math.round((x - 90) / (400 / h[0])), 1, h[0] - 1);
      else if (id === 'dy') st.y = arasi(Math.round((y - 56) / (230 / h[1])), 1, h[1] - 1);
      else return false;
      return true;
    },
    tus: (st, id, dx, dy, h) => {
      if (id === 'dx') st.x = arasi(st.x + dx, 1, h[0] - 1);
      else st.y = arasi(st.y + dy, 1, h[1] - 1);
    },
    ok: (st, h) => st.x === Math.floor(h[0] / 10) * 10 && st.y === Math.floor(h[1] / 10) * 10,
    iyi: (h) => {
      const a = Math.floor(h[0] / 10) * 10,
        b = Math.floor(h[1] / 10) * 10,
        p = [a * b, (h[0] - a) * b, a * (h[1] - b), (h[0] - a) * (h[1] - b)];
      return `Doğru! ${p.join(' + ')} = ${h[0] * h[1]}. Yani ${h[0]} × ${h[1]} = ${h[0] * h[1]}.`;
    },
    kotu: (h) =>
      `${h[0]} sayısını ${Math.floor(h[0] / 10) * 10} ve ${h[0] % 10}, ${h[1]} sayısını ${Math.floor(h[1] / 10) * 10} ve ${h[1] % 10} diye böl.`,
  },
  roket: {
    ad: 'Sıfır roketi',
    gorevler: [
      [7, 700],
      [24, 240],
      [9, 90],
      [36, 3600],
      [5, 5000],
      [48, 480],
    ],
    bas: 'Düğmelere bas, rakamların basamak değiştirmesini izle. 10 ile çarpınca hepsi bir basamak sola kayar.',
    soru: (h) => `Roketi ${h[0]} sayısından ${h[1]} sayısına uçur`,
    kur: (h) => ({ v: h[0], n: [] }),
    ciz(st, h) {
      const r = String(st.v).padStart(4, ' '),
        kat = Math.log10(st.v / h[0]);
      return `${GECE}${[
        [60, 50],
        [300, 30],
        [420, 80],
        [200, 90],
        [380, 40],
      ]
        .map(([x, y]) => `<path d="${SEL}" transform="translate(${x} ${y}) scale(.12)" fill="#ffd27a"/>`)
        .join(
          '',
        )}<path d="M0 312H560v8q0 20-20 20H20q-20 0-20-20z" fill="#0f3a70"/>${['Binler', 'Yüzler', 'Onlar', 'Birler'].map((ad, i) => `<rect x="${36 + i * 88}" y="150" width="80" height="96" rx="14" fill="#fff" ${sk}/>${yazi(76 + i * 88, 142, ad, 17, '#fff')}${yazi(76 + i * 88, 218, r[i], 56, r[i] === '0' ? '#e2492f' : INK)}`).join('')}<g data-tw="roket" style="transform:translate(0px,${-kat * 66}px)"><path d="M470 296l-12 34 24-12 24 12-12-34z" fill="#ffc43c"/><path d="M482 200q26 28 22 98h-44q-4-70 22-98z" fill="#fff" ${sk}/><path d="M460 262l-16 34h18zM504 262l16 34h-18z" fill="#e2492f" ${sk}/><circle cx="482" cy="252" r="10" fill="#4fc6d2" ${sk}/></g>${yazi(208, 290, st.n.length ? `${h[0]} ${st.n.join(' ')} = ${st.v}` : `Başlangıç: ${h[0]}`, 24, '#ffd27a')}`;
    },
    dugmeler: (st) => [
      ['x10', '× 10', st.v * 10 > 9999],
      ['x100', '× 100', st.v * 100 > 9999],
      ['b', 'Baştan'],
    ],
    dugme(st, id, h) {
      if (id === 'b') {
        st.v = h[0];
        st.n = [];
        return;
      }
      const k = Number(id.slice(1));
      st.v *= k;
      st.n.push(`× ${k}`);
    },
    ok: (st, h) => st.v === h[1],
    iyi: (h) => `Doğru! ${h[0]} × ${h[1] / h[0]} = ${h[1]}.`,
    kotu: (h, st) => (st.v < h[1] ? `${st.v} sayısındasın. Kaç sıfır daha gerekiyor?` : 'Çok yükseldin! “Baştan” düğmesine bas.'),
  },
  vagon: {
    ad: 'Bölme treni',
    gorevler: [
      [23, 4],
      [17, 5],
      [29, 6],
      [20, 5],
      [38, 7],
      [26, 8],
    ],
    bas: 'Yalnızca tam dolan vagonlar yola çıkar. Vagon ekle, yolcular binsin.',
    soru: (h) => `${h[0]} yolcu, her vagona ${h[1]} kişi. Kaç vagon dolar, kaç kişi kalır?`,
    kur: () => ({ n: 0 }),
    ciz(st, h) {
      const kalan = h[0] - st.n * h[1],
        w = 122,
        kisi = (x, y, i) =>
          `<circle cx="${x}" cy="${y - 11}" r="6.500" fill="#f4c69e" stroke="${INK}" stroke-width="1.500"/><path d="M${x - 8} ${y + 8}q0-13 8-13t8 13z" fill="${['#e2492f', '#8366dd', '#ffc43c', '#1d3cae'][i % 4]}" stroke="${INK}" stroke-width="1.500"/>`;
      return `<rect width="560" height="340" rx="20" fill="#4fc6d2"/><path d="M0 226H560v94q0 20-20 20H20q-20 0-20-20z" fill="#e8d3b4"/>${yazi(24, 254, `Peronda ${kalan} yolcu`, 18, INK, 'start')}${dizi(
        kalan,
      )
        .map((i) => kisi(30 + (i % 20) * 26, 284 + Math.floor(i / 20) * 32, i))
        .join('')}${dizi(2)
        .map((r) => `<path d="M0 ${108 + r * 104}H560" stroke="${INK}" stroke-width="4"/>`)
        .join(
          '',
        )}<path d="M16 98V52h34V30h40v68z" fill="#e2492f" ${sk}/><path d="M24 52V36h12v16" fill="${INK}"/><rect x="58" y="42" width="24" height="20" rx="4" fill="#fff" ${sk}/><circle cx="34" cy="100" r="11" fill="${INK}"/><circle cx="74" cy="100" r="11" fill="${INK}"/>${dizi(
        st.n,
      )
        .map((v) => {
          const s = v < 3 ? 0 : 1,
            x = s ? 14 + (v - 3) * w * 1.1 : 106 + v * w * 1.2,
            y = s ? 134 : 30;
          return `<rect x="${x}" y="${y}" width="${w}" height="66" rx="10" fill="${v % 2 ? '#1d3cae' : '#0b7783'}" ${sk}/><rect x="${x + 7}" y="${y + 8}" width="${w - 14}" height="46" rx="6" fill="#fff"/><circle cx="${x + 26}" cy="${y + 70}" r="9" fill="${INK}"/><circle cx="${x + w - 26}" cy="${y + 70}" r="9" fill="${INK}"/>${dizi(
            h[1],
          )
            .map((i) => kisi(x + 22 + (i % 4) * 26, y + 27 + Math.floor(i / 4) * 21, i))
            .join('')}`;
        })
        .join('')}`;
    },
    dugmeler: (st, h) => [
      ['-', '− Vagon', !st.n],
      ['+', '+ Vagon', h[0] - st.n * h[1] < h[1]],
    ],
    dugme(st, id) {
      st.n += id === '+' ? 1 : -1;
    },
    ok: (st, h) => st.n === Math.floor(h[0] / h[1]),
    iyi: (h) =>
      `Doğru! ${h[0]} ÷ ${h[1]}: bölüm ${Math.floor(h[0] / h[1])}, kalan ${h[0] % h[1]}. ${h[0] % h[1] ? `Kontrol: ${Math.floor(h[0] / h[1])} × ${h[1]} + ${h[0] % h[1]} = ${h[0]}` : 'Peronda kimse kalmadı, kalansız bölme!'}`,
    kotu: (h, st) => `Peronda ${h[0] - st.n * h[1]} yolcu var. Bir vagon daha dolar mı?`,
  },
  kod: {
    ad: 'Doğanı kodla',
    gorevler: [
      { b: [0, 3], y: [3, 1], e: [] },
      { b: [0, 0], y: [4, 0], e: [[2, 0]] },
      {
        b: [1, 3],
        y: [5, 0],
        e: [
          [3, 3],
          [3, 2],
        ],
      },
      {
        b: [6, 3],
        y: [0, 2],
        e: [
          [4, 3],
          [4, 2],
          [2, 2],
        ],
      },
      {
        b: [0, 1],
        y: [6, 1],
        e: [
          [1, 1],
          [3, 0],
          [3, 1],
          [5, 2],
        ],
      },
    ],
    bas: 'Oklarla yönerge yaz, sonra “Uçur” de. Doğan bulutlara çarpmadan yıldıza ulaşsın.',
    soru: () => 'Doğanı yıldıza götüren yönergeyi yaz',
    kur: () => ({ cep: [], yol: null }),
    kontrol: 'Uçur!',
    ciz(st, h) {
      const N = (x, y) => [52 + x * 76, 34 + y * 58],
        son = st.yol ? st.yol[st.yol.length - 1] : h.b;
      return `<rect width="560" height="340" rx="20" fill="#1d3cae"/>${dizi(28)
        .map((i) => {
          const [x, y] = N(i % 7, Math.floor(i / 7));
          return `<rect x="${x - 35}" y="${y - 26}" width="70" height="52" rx="10" fill="#ffffff1f"/>`;
        })
        .join('')}${h.e
        .map(([a, b]) => {
          const [x, y] = N(a, b);
          return `<path d="M${x - 24} ${y + 14}q-12-2-8-14 4-10 14-8 4-14 18-12 12 2 14 12 14-2 16 10 0 12-12 12z" fill="#dfe7ff" ${sk}/>`;
        })
        .join(
          '',
        )}<path d="${SEL}" transform="translate(${N(...h.y)[0] - 24} ${N(...h.y)[1] - 24}) scale(.48)" fill="#ffc43c" stroke="${INK}" stroke-width="4"/>${st.yol ? `<path d="M${st.yol.map((p) => N(...p).join(' ')).join('L')}" fill="none" stroke="#ffd27a" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round"/>` : ''}<g data-tw="kod" style="transform:translate(${N(...son)[0] - 17}px,${N(...son)[1] - 24}px)"><g transform="scale(.74)">${kusCiz(true)}</g></g><rect x="14" y="256" width="532" height="70" rx="16" fill="#fff"/>${st.cep.length ? st.cep.map((k, i) => tutma(`c${i}`, `${YON[k][3]}, sil`, `<rect x="${24 + i * 43}" y="268" width="38" height="46" rx="10" fill="#e2492f"/>${yazi(43 + i * 43, 300, YON[k][2], 26, '#fff')}`)).join('') : yazi(280, 298, 'Yönergen burada görünecek', 19, '#4a5284')}`;
    },
    dugmeler: (st) => ['l', 'y', 'a', 's'].map((k) => [k, YON[k][2], st.cep.length >= 12]),
    dugme(st, id) {
      st.cep.push(id);
      st.yol = null;
    },
    dokun(st, id) {
      if (id[0] === 'c') {
        st.cep.splice(Number(id.slice(1)), 1);
        st.yol = null;
      }
    },
    ok(st, h) {
      const r = kodYolu(st, h);
      st.yol = r.yol;
      st.r = r;
      return !!r.vardi;
    },
    iyi: (h, st) => `Harika kodladın! Doğan ${st.cep.length} adımda yıldıza ulaştı.`,
    kotu: (h, st) => `${st.r.sorun ?? 'Doğan yıldıza ulaşamadı.'} Yanlış adıma dokunup silebilir, yenisini ekleyebilirsin.`,
  },
  ifade: {
    ad: 'İşlem kartları',
    gorevler: [
      ['4 pakette 12’şer çıkartma var. 8 tanesini verdim. Kaç kaldı?', ['4', '12', '8', '×', '−'], 40],
      ['48 lira ile 27 lirayı 3 kişi paylaştı. Kişi başı kaç lira?', ['48', '27', '3', '+', '÷'], 25],
      ['150 sayfanın 60’ı okundu. Kalan 9 günde bitecek. Günde kaç sayfa?', ['150', '60', '9', '−', '÷'], 10],
      ['6 kutuda 8’er kalem var. 5 kalem daha aldım. Kaç kalem oldu?', ['6', '8', '5', '×', '+'], 53],
      ['100 lirayla 3 tane 25 liralık defter aldım. Kaç lira kaldı?', ['100', '25', '25', '25', '−', '−', '−'], 25],
    ],
    bas: 'Kartlara dokunarak problemi işleme çevir. İşlemler soldan sağa sırayla yapılır.',
    soru: (h) => h[0],
    kur: () => ({ s: [] }),
    ciz(st, h) {
      const kart = (id, t, x, y, ad) =>
        tutma(
          id,
          ad,
          `<rect x="${x - 34}" y="${y - 32}" width="68" height="64" rx="14" fill="${/\d/.test(t) ? '#fff' : '#ffc43c'}" ${sk}/>${yazi(x, y + 10, t, 28)}`,
        );
      const n = h[1].length,
        v = siraylaHesapla(st.s.map((i) => h[1][i]));
      return `<rect width="560" height="340" rx="20" fill="#0b7783"/><rect x="16" y="24" width="528" height="112" rx="18" fill="#ffffff26" stroke="#fff" stroke-width="3" stroke-dasharray="9 8"/>${st.s.length ? st.s.map((i, j) => kart(`g${j}`, h[1][i], 280 + (j - (st.s.length - 1) / 2) * 74, 80, `${h[1][i]}, geri al`)).join('') : yazi(280, 88, 'İşlemi buraya kur', 21, '#fff')}${Number.isNaN(v) ? '' : yazi(280, 180, `= ${Number.isInteger(v) ? v : v.toFixed(1).replace('.', ',')}`, 34, '#ffd27a')}${h[1].map((t, i) => (st.s.includes(i) ? '' : kart(`k${i}`, t, 280 + (i - (n - 1) / 2) * 76, 262, t))).join('')}`;
    },
    dokun(st, id) {
      const i = Number(id.slice(1));
      if (id[0] === 'k') st.s.push(i);
      else st.s.splice(i, 1);
    },
    ok: (st, h) => st.s.length >= 5 && siraylaHesapla(st.s.map((i) => h[1][i])) === h[2],
    iyi: (h, st) => `Doğru! ${st.s.map((i) => h[1][i]).join(' ')} = ${h[2]}. (Soldan sağa sırayla)`,
    kotu: (h, st) =>
      st.s.length < 5 ? 'Bu problem iki adımlı. Bütün gerekli kartları kullan.' : 'Önce ne oluyor, sonra ne oluyor? Problemi bir daha oku.',
  },
  denge: {
    ad: 'Eşitlik terazisi',
    gorevler: [
      ['8 + 7', 15],
      ['3 × 4', 12],
      ['30 − 6', 24],
      ['36 ÷ 4', 9],
      ['9 × 3', 27],
      ['100 ÷ 5', 20],
    ],
    bas: 'Sol kefedeki işlemin değeri kadar ağırlığı sağ kefeye koy. Eşittir, iki taraf aynı demektir.',
    soru: (h) => `${h[0]} = ? Teraziyi dengele`,
    kur: () => ({ cep: [] }),
    ciz(st, h) {
      const t = st.cep.reduce((a, b) => a + b, 0),
        d = arasi(((t - h[1]) / h[1]) * 14, -11, 11),
        q = Math.sin((d * Math.PI) / 180) * 165,
        pan = (x, y, ic) =>
          `<g data-tw="dk${x}" style="transform:translate(${x}px,${y}px)"><path d="M0 0-66 96M0 0 66 96" stroke="${INK}" stroke-width="3"/>${ic}<path d="M-80 96H80q-14 30-80 30t-80-30z" fill="#ffc43c" ${sk}/></g>`,
        agir = (v) =>
          `<path d="M-24 22-17-12h34l7 34z" fill="${{ 10: '#1d3cae', 5: '#5a3d9e', 2: '#0b7783', 1: '#b8351f' }[v]}" ${sk}/><circle cy="-17" r="6" fill="none" stroke="${INK}" stroke-width="4"/>${yazi(0, 13, v, 19, '#fff')}`;
      return `<rect width="560" height="340" rx="20" fill="#2a86b8"/><path d="M0 250H560v70q0 20-20 20H20q-20 0-20-20z" fill="#0f3a70"/><path d="M272 56h16v190h-16zM222 238h116v14H222z" fill="#fff" ${sk}/><g data-tw="dkol" style="transform-origin:280px 56px;transform:rotate(${d}deg)"><rect x="106" y="49" width="348" height="14" rx="7" fill="#e2492f" ${sk}/></g>${yazi(280, 104, t === h[1] ? '=' : '≠', 46, t === h[1] ? '#ffd27a' : '#fff')}${pan(115, 56 - q, `<rect x="-58" y="46" width="116" height="48" rx="10" fill="#fff" ${sk}/>${yazi(0, 79, h[0], 25)}`)}${pan(445, 56 + q, st.cep.map((v, i) => `<g transform="translate(${-50 + (i % 4) * 34} ${78 - Math.floor(i / 4) * 34}) scale(.72)">${tutma(`c${i}`, `${v}, geri al`, agir(v))}</g>`).join(''))}${[10, 5, 2, 1].map((v, i) => `<g transform="translate(${95 + i * 123} 300) scale(1.2)">${tutma(`p${v}`, `${v} ekle`, agir(v))}</g>`).join('')}`;
    },
    dokun(st, id) {
      if (id[0] === 'p' && st.cep.length < 12) st.cep.push(Number(id.slice(1)));
      if (id[0] === 'c') st.cep.splice(Number(id.slice(1)), 1);
    },
    bilgi: (st) => `Sağ kefe: ${st.cep.reduce((a, b) => a + b, 0)}`,
    ok: (st, h) => st.cep.reduce((a, b) => a + b, 0) === h[1],
    iyi: (h, st) => `Dengede! ${h[0]} = ${st.cep.join(' + ')}. İki tarafın değeri de ${h[1]}.`,
    kotu: (h, st) =>
      st.cep.reduce((a, b) => a + b, 0) < h[1] ? 'Sol taraf daha ağır. Sağa ağırlık ekle.' : 'Sağ taraf ağır geldi. Bir ağırlığı geri al.',
  },
  ayna: {
    ad: 'Sihirli ayna',
    gorevler: [
      ['dikey', '0011 0111 1111 1011 0011 0100'],
      ['dikey', '0001 0111 0011 1111 0010 0110'],
      ['yatay', '00111100 01000010 11111111'],
      ['yatay', '10000001 01011010 00111100'],
      ['dikey', '0110 1011 1101 0111 0011 0001'],
    ],
    bas: 'Kırmızı çizgi bir ayna. Aynanın öbür yanına görüntüyü boya. Çizgiye uzaklıkları say!',
    soru: (h) => (h[0] === 'dikey' ? 'Resmin aynadaki eşini sağa boya' : 'Resmin sudaki yansımasını aşağıya boya'),
    kur: () => ({ d: [] }),
    ver: (h) => h[1].split(' ').flatMap((s, r) => [...s].flatMap((c, i) => (c === '1' ? [r * 8 + i] : []))),
    es: (h, i) => {
      const r = Math.floor(i / 8),
        c = i % 8;
      return h[0] === 'dikey' ? r * 8 + 7 - c : (5 - r) * 8 + c;
    },
    bos: (h, i) => (h[0] === 'dikey' ? i % 8 > 3 : i > 23),
    ciz(st, h) {
      const v = this.ver(h);
      return `${ZEMIN}${dizi(48)
        .map((i) => {
          const x = 80 + (i % 8) * 50,
            y = 20 + Math.floor(i / 8) * 50,
            b = this.bos(h, i),
            dolu = v.includes(i),
            boyali = st.d.includes(i);
          const kare = `<rect x="${x + 1}" y="${y + 1}" width="48" height="48" rx="6" fill="${dolu ? '#1d3cae' : boyali ? '#19a7b5' : b ? '#e6f7f8' : '#fff'}" stroke="#8a94c8" stroke-width="1.5"/>`;
          return b ? `<g data-e="k${i}">${kare}</g>` : kare;
        })
        .join(
          '',
        )}<path d="${h[0] === 'dikey' ? 'M280 10V330' : 'M70 170H490'}" stroke="#e2492f" stroke-width="7" stroke-linecap="round" stroke-dasharray="16 12"/>`;
    },
    surukle(st, id, x, y, h, faz) {
      const c = Math.floor((x - 80) / 50),
        r = Math.floor((y - 20) / 50),
        i = r * 8 + c;
      if (c < 0 || c > 7 || r < 0 || r > 5 || !this.bos(h, i)) return true;
      if (faz === 'bas') st.sil = st.d.includes(i);
      if (faz !== 'birak') st.d = st.sil ? st.d.filter((k) => k !== i) : st.d.includes(i) ? st.d : [...st.d, i];
      return true;
    },
    dokun(st, id) {
      const i = Number(id.slice(1));
      st.d = st.d.includes(i) ? st.d.filter((k) => k !== i) : [...st.d, i];
    },
    ok(st, h) {
      const e = this.ver(h).map((i) => this.es(h, i));
      return e.length === st.d.length && e.every((i) => st.d.includes(i));
    },
    iyi: () => 'Harika! İki yan birbirinin aynadaki görüntüsü oldu.',
    kotu(h, st) {
      const e = this.ver(h).map((i) => this.es(h, i)),
        f = st.d.filter((i) => !e.includes(i)).length;
      return f
        ? `${f} kare yanlış yerde. Çizgiye uzaklığını say.`
        : `${e.length - st.d.length} kare eksik. Çizgiye en yakın kareden başla.`;
    },
  },
  cetele: {
    ad: 'Pazar sayımı',
    gorevler: [
      { elma: 7, muz: 5, cilek: 3 },
      { portakal: 6, armut: 8, kiraz: 4 },
      { cilek: 9, elma: 6, uzum: 5 },
      { muz: 10, portakal: 4, armut: 7 },
    ],
    bas: 'Tezgâhtaki her meyveye bir kez dokun. Çetelesi kendiliğinden tutulur, beşinci çizgi demeti kapatır.',
    soru: () => 'Meyveleri say, çetelesini tamamla',
    kur: () => ({ s: [] }),
    yer: (h) =>
      Object.entries(h)
        .flatMap(([a, n]) => dizi(n).map(() => a))
        .map((a, i) => [(i * 37) % 101, a])
        .sort((a, b) => a[0] - b[0])
        .map(([, a]) => a),
    ciz(st, h) {
      const l = this.yer(h),
        say = Object.keys(h).map((a) => [a, st.s.filter((i) => l[i] === a).length]);
      return `<rect width="560" height="340" rx="20" fill="#c98a55"/><path d="M0 0H330v340H20q-20 0-20-20V20Q0 0 20 0z" fill="#e8d3b4"/>${l
        .map((a, i) => {
          const x = 40 + (i % 5) * 62,
            y = 66 + Math.floor(i / 5) * 66,
            v = st.s.includes(i);
          return v
            ? `<path d="M${x - 8} ${y - 16}l7 8 13-16" fill="none" stroke="#2f9e6b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`
            : tutma(
                `m${i}`,
                `${a}`.replace('cilek', 'çilek').replace('uzum', 'üzüm'),
                `<rect x="${x - 30}" y="${y - 50}" width="60" height="62" fill="transparent"/><g transform="translate(${x} ${y}) scale(.62)">${URUN[a]}</g>`,
              );
        })
        .join('')}${say
        .map(
          ([a, n], j) =>
            `<g transform="translate(364 ${98 + j * 96}) scale(.6)">${URUN[a]}</g>${dizi(n)
              .map((i) => {
                const g = Math.floor(i / 5),
                  k = i % 5,
                  x = 398 + g * 54,
                  y = 58 + j * 96;
                return k === 4
                  ? `<path d="M${x - 5} ${y + 34}L${x + 38} ${y + 4}" stroke="#ffd27a" stroke-width="5" stroke-linecap="round"/>`
                  : `<path d="M${x + k * 11} ${y}v36" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
              })
              .join('')}${yazi(532, 88 + j * 96, n, 28, '#fff')}`,
        )
        .join('')}`;
    },
    dokun(st, id) {
      const i = Number(id.slice(1));
      if (!st.s.includes(i)) st.s.push(i);
    },
    kendi: true,
    ok(st, h) {
      return st.s.length === this.yer(h).length;
    },
    iyi: (h) =>
      `Hepsini saydın! En çok olan ${Math.max(...Object.values(h))} tane, toplam ${Object.values(h).reduce((a, b) => a + b, 0)} meyve var.`,
    kotu(h, st) {
      return `Tezgâhta ${this.yer(h).length - st.s.length} meyve daha var.`;
    },
  },
  grafik: {
    ad: 'Grafik kur',
    gorevler: [
      { Pazartesi: 3, Salı: 5, Çarşamba: 2 },
      { Kedi: 6, Köpek: 4, Kuş: 3, Balık: 1 },
      { Yaz: 7, Kış: 4, Bahar: 5 },
      { Elma: 2, Muz: 6, Kiraz: 6, Üzüm: 3 },
    ],
    bas: 'Tablodaki sayı kadar nokta koy. Sütuna dokununca nokta eklenir, en üstteki noktaya dokununca silinir.',
    soru: () => 'Tabloya bak, nokta grafiğini kur',
    kur: (h) => ({ n: Object.keys(h).map(() => 0) }),
    ciz(st, h) {
      const k = Object.entries(h),
        W = 370 / k.length;
      return `${ZEMIN}<rect x="14" y="30" width="150" height="${k.length * 48 + 12}" rx="14" fill="#1d3cae"/>${k.map(([a, n], i) => `${yazi(28, 68 + i * 48, a, 18, '#fff', 'start')}${yazi(148, 68 + i * 48, n, 24, '#ffd27a', 'end')}`).join('')}${k
        .map(([a], i) => {
          const x = 180 + i * W,
            c = ['#e2492f', '#1d3cae', '#19a7b5', '#8366dd'][i];
          return `${tutma(`s${i}`, `${a} sütununa nokta ekle`, `<rect x="${x + 5}" y="14" width="${W - 10}" height="274" rx="12" fill="#ffffff" stroke="#c3cbf0" stroke-width="2"/>`)}${dizi(
            st.n[i],
          )
            .map((j) => {
              const ust = j === st.n[i] - 1,
                d = `<circle cx="${x + W / 2}" cy="${268 - j * 32}" r="14" fill="${c}" ${sk}/>`;
              return ust ? tutma(`x${i}`, `${a} sütunundan nokta sil`, d) : d;
            })
            .join('')}${yazi(x + W / 2, 316, a, a.length > 8 ? 15 : 17)}`;
        })
        .join('')}<path d="M176 290H556" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
    },
    dokun(st, id) {
      const i = Number(id.slice(1));
      if (id[0] === 's' && st.n[i] < 8) st.n[i]++;
      if (id[0] === 'x') st.n[i]--;
    },
    ok: (st, h) => Object.values(h).every((n, i) => st.n[i] === n),
    iyi: (h) => {
      const m = Math.max(...Object.values(h)),
        e = Object.keys(h).filter((k) => h[k] === m);
      return `Doğru! Grafiğe bakınca hemen görülüyor: en çok ${e.join(' ve ')}.`;
    },
    kotu: (h, st) => {
      const i = Object.values(h).findIndex((n, j) => st.n[j] !== n);
      return `${Object.keys(h)[i]} sütununa bir daha bak. Tabloda ${Object.values(h)[i]} yazıyor.`;
    },
  },
  anket: {
    ad: '3B anket',
    gorevler: [
      ['En sevdiğin mevsim hangisi?', ['Yaz', 'Kış', 'Bahar'], '001201020100'],
      ['Okula nasıl geliyorsun?', ['Yürüyerek', 'Servisle', 'Bisikletle'], '110211021101'],
      ['Hangi sporu seversin?', ['Futbol', 'Yüzme', 'Basketbol'], '122120212201'],
    ],
    bas: 'Arkadaşlarına dokunup sor. Cevaplar geldikçe 3B grafik yükselir. Sürükleyip döndür! Sonra en çok seçileni işaretle.',
    soru: (h) => `Araştırma sorusu: ${h[0]}`,
    kur: () => ({ s: [], sec: null, aci: 0.6 }),
    ciz(st, h) {
      const n = h[1].map((_, k) => st.s.filter((i) => h[2][i] === String(k)).length),
        renk = ['b', 'y', 'o'],
        kod = ['#e2492f', '#4a68e0', '#19a7b5'];
      return `<rect width="560" height="340" rx="20" fill="#16297c"/>${ANKET_AD.map((ad, i) => {
        const x = 44 + (i % 4) * 58,
          y = 44 + Math.floor(i / 4) * 94,
          v = st.s.includes(i),
          c = Number(h[2][i]);
        return tutma(
          `o${i}`,
          `${ad}${v ? `: ${h[1][c]}` : ', sor'}`,
          `<circle cx="${x}" cy="${y}" r="17" fill="#f4c69e" ${sk}/><path d="M${x - 17} ${y - 4}q0-17 17-17t17 17q-17-9-34 0z" fill="${['#5c3a28', '#2b1a12', '#8a5a34'][i % 3]}"/><circle cx="${x - 6}" cy="${y + 2}" r="2.300" fill="${INK}"/><circle cx="${x + 6}" cy="${y + 2}" r="2.300" fill="${INK}"/><path d="M${x - 20} ${y + 42}q0-24 20-24t20 24z" fill="${v ? kod[c] : '#9aa6d2'}" ${sk}/>${yazi(x, y + 60, ad, 14, '#fff')}`,
        );
      }).join(
        '',
      )}<rect data-e="don" x="250" width="310" height="340" fill="transparent" style="cursor:grab"/><g style="pointer-events:none">${sahne3B([{ x: -10, y: -0.6, z: -3.5, w: 20, h: 0.6, d: 7, renk: 'z' }, ...n.map((m, k) => ({ x: -8.5 + k * 6.5, y: 0, z: -2, w: 4, h: Math.max(0.15, m * 1.9), d: 4, renk: renk[k] }))], { aci: st.aci, olcek: 11, cx: 405, cy: 226, egim: 0.42 })}</g>${h[1].map((a, k) => `<circle cx="${286 + k * 96}" cy="309" r="8" fill="${kod[k]}" stroke="#fff" stroke-width="2"/>${yazi(300 + k * 96, 314, `${a.length > 7 ? `${a.slice(0, 6)}.` : a} ${n[k]}`, 14, '#fff', 'start')}`).join('')}`;
    },
    dokun(st, id) {
      if (id[0] === 'o') {
        const i = Number(id.slice(1));
        if (!st.s.includes(i)) st.s.push(i);
      }
    },
    surukle: (st, id, x, y, h, faz) => dondur(st, id, x, faz),
    dugmeler: (st, h) => (st.s.length < 12 ? [['hep', 'Hepsine sor']] : h[1].map((a, i) => [`c${i}`, a])),
    dugme(st, id) {
      if (id === 'hep') st.s = dizi(12);
      else {
        st.sec = Number(id[1]);
        return 'kontrol';
      }
    },
    kontrolYok: true,
    ok: (st, h) => {
      const n = h[1].map((_, k) => [...h[2]].filter((c) => c === String(k)).length);
      return n[st.sec] === Math.max(...n);
    },
    iyi: (h, st) =>
      `Doğru! Araştırmanın sonucu: en çok “${h[1][st.sec]}” seçildi (${[...h[2]].filter((c) => c === String(st.sec)).length} kişi).`,
    kotu: () => 'En yüksek sütuna bak. Grafiği döndürüp yandan da inceleyebilirsin.',
  },
  takim: {
    ad: 'Takımyıldız bağla',
    gorevler: [
      ['kepce', [6, 12, 18, 24, 30, 36, 42], 'Altışar sayarak yıldızları bağla'],
      ['kralice', [105, 150, 501, 510, 1000], 'Küçükten büyüğe bağla'],
      ['balik', [7, 14, 21, 28, 35, 42, 49, 56, 63], 'Yedişer sayarak yıldızları bağla'],
      ['ucurtma', [900, 700, 500, 300, 100], 'Büyükten küçüğe bağla'],
      ['kepce', [9, 18, 27, 36, 45, 54, 63], 'Dokuzar sayarak yıldızları bağla'],
    ],
    bas: 'Yıldızlara doğru sırayla dokun. Bakalım gökyüzünde hangi şekil çıkacak?',
    soru: (h) => h[2],
    kur: () => ({ n: 0, yan: null }),
    ciz(st, h) {
      const [ad, p, ekC] = YILDIZ_YERI[h[0]],
        son = st.n >= h[1].length,
        kapali = h[0] === 'ucurtma';
      const yol = p
        .slice(0, st.n)
        .map((q) => q.join(' '))
        .join('L');
      return `<rect width="560" height="340" rx="20" fill="#0b1238"/>${dizi(40)
        .map((i) => `<circle cx="${(i * 97) % 560}" cy="${(i * 53) % 330}" r="${1 + (i % 3) * 0.6}" fill="#fff" opacity=".5"/>`)
        .join(
          '',
        )}${st.n > 1 ? `<path d="M${yol}" fill="${kapali && son ? '#ffc43c40' : 'none'}" stroke="#ffd27a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>` : ''}${son ? ekC.map(([a, b]) => `<path d="M${p[a].join(' ')}L${p[b].join(' ')}" stroke="#ffd27a" stroke-width="5" stroke-linecap="round"/>`).join('') : ''}${p
        .map(([x, y], i) => {
          const v = i < st.n,
            dy = kapali && i === 4 ? 0 : 0,
            X = x + (kapali && i === 4 && !v ? 44 : 0);
          return tutma(
            `y${i}`,
            `${h[1][i]}`,
            `<circle cx="${X}" cy="${y + dy}" r="30" fill="transparent"/><path d="${SEL}" transform="translate(${X - 17} ${y - 17}) scale(.34)" fill="${v ? '#ffc43c' : st.yan === i ? '#ff9c86' : '#fff'}"/>${kapali && i === 4 && v ? '' : yazi(X, y + 42, h[1][i], 19, '#fff" stroke="#0b1238" stroke-width="6" paint-order="stroke')}`,
          );
        })
        .join('')}${son ? yazi(280, 322, ad, 26, '#ffd27a') : ''}`;
    },
    dokun(st, id) {
      const i = Number(id.slice(1));
      if (i === st.n) {
        st.n++;
        st.yan = null;
      } else if (i > st.n) st.yan = i;
    },
    kendi: true,
    ok: (st, h) => st.n >= h[1].length,
    iyi: (h) => `Şölenin yıldızı sensin! ${YILDIZ_YERI[h[0]][0]} ortaya çıktı.`,
    kotu: (h, st) => (st.n ? `${h[1][st.n - 1]} sayısından sonra hangisi gelmeli?` : 'Önce ilk sayıyı bul.'),
  },
};

/* Her konunun (ünitenin) tek atölyesi var. kart: haritadaki büyük kart, serit: atölyenin içindeki etkinlikler. */
const ISARET = {
  blok: 1,
  sayac: 2,
  yuvarla: 3,
  zipla: 4,
  sepet: 5,
  yuzluk: 8,
  sure: 10,
  kasa: 14,
  topla: 15,
  cikar: 16,
  tahmin: 17,
  bahce: 18,
  alanmodel: 19,
  roket: 20,
  vagon: 22,
  kod: 23,
  ifade: 24,
  denge: 25,
  ayna: 32,
  cetele: 33,
  grafik: 34,
  anket: 35,
  takim: 36,
};
const kartSvg = (ic, kutu = '0 0 240 150') => `<svg class="ciz3" viewBox="${kutu}" aria-hidden="true">${ic}</svg>`;
const kupler = (w, d, h, renk) =>
  dizi(w * d * h).map((i) => ({
    x: (i % w) - w / 2,
    y: Math.floor(i / (w * d)),
    z: (Math.floor(i / w) % d) - d / 2,
    w: 1,
    h: 1,
    d: 1,
    renk: renk(i % w, Math.floor(i / w) % d, Math.floor(i / (w * d))),
  }));
const KONU_ATOLYE = {
  1: {
    ad: 'Sayı atölyesi',
    serit: ['blok', 'sayac', 'yuvarla', 'zipla', 'sepet'],
    metin: '3B bloklarla sayı kur, basamakları çevir, sayıların üstünde zıpla.',
    resim: () => kartSvg(sahne3B(blokDiz(3, 4, 6), { aci: 0.6, olcek: 4.7, cx: 122, cy: 82 }), '18 22 196 116'),
    dugme: [
      ['etkinlik', 'blok', '3B sayı blokları'],
      ['etkinlik', 'sayac', 'Basamaklar'],
      ['etkinlik', 'zipla', 'Ritmik sayma'],
    ],
  },
  2: {
    ad: 'Kesir ve ölçü atölyesi',
    serit: ['pide', 'meyve', 'yuzluk', 'saat', 'sure', 'tart', 'alis', 'kasa'],
    metin: 'Pideyi dilimle, saati kur, alışveriş yap, teraziyi dengele.',
    resim: () => kartSvg(`${pideC(75, 75, 66, 8, (i) => i > 2)}${tabakC(178, 85, 52)}${pideC(178, 85, 42, 8, (i) => i < 3)}`),
    dugme: [
      ['olcme', 'pide', 'Kesirler'],
      ['olcme', 'saat', 'Zaman'],
      ['olcme', 'alis', 'Para ve tartma'],
    ],
  },
  3: {
    ad: 'İşlem atölyesi',
    serit: ['topla', 'cikar', 'tahmin', 'bahce', 'alanmodel', 'roket', 'vagon', 'kod', 'ifade', 'denge'],
    metin: 'Blokları birleştir, bahçeni büyüt, yolcuları vagonlara böl.',
    resim: () =>
      kartSvg(
        sahne3B(
          kupler(5, 3, 2, (x) => (x < 3 ? 's' : 'o')),
          { aci: 0.6, olcek: 25, cx: 120, cy: 92 },
        ),
      ),
    dugme: [
      ['etkinlik', 'topla', 'Toplama ve çıkarma'],
      ['etkinlik', 'bahce', 'Çarpma'],
      ['etkinlik', 'vagon', 'Bölme'],
      ['etkinlik', 'kod', 'Kodlama'],
    ],
  },
  4: {
    ad: 'Geometri atölyesi',
    serit: [],
    metin: 'Cisimleri çevir, yüzlerini say. Cetvelle ölç, bahçeyi çevir, sürahiyi doldur.',
    resim: () => ucKoy('uprizma', 'vitrin', 200, 150),
    dugme: [
      ['atolye', 'kup', '3B cisimler'],
      ['olcme', 'dogru', 'Şekiller ve açılar'],
      ['olcme', 'cetvel', 'Ölçme'],
    ],
  },
  5: {
    ad: 'Simetri atölyesi',
    serit: ['ayna'],
    metin: 'Kâğıdı katla ve kes, aynanın öbür yanını boya.',
    resim: () =>
      kartSvg(
        ETKINLIK.ayna.ciz(
          { d: ETKINLIK.ayna.ver(ETKINLIK.ayna.gorevler[0]).map((i) => ETKINLIK.ayna.es(ETKINLIK.ayna.gorevler[0], i)) },
          ETKINLIK.ayna.gorevler[0],
        ),
        '70 8 420 324',
      ),
    dugme: [
      ['katlama', 'kare', 'Kâğıt katlama'],
      ['etkinlik', 'ayna', 'Sihirli ayna'],
      ['olcme', 'oruntu', 'Örüntü'],
    ],
  },
  6: {
    ad: 'Veri atölyesi',
    serit: ['anket', 'cetele', 'grafik'],
    metin: 'Arkadaşlarına sor, cevapları say, 3B grafiğini döndür.',
    resim: () =>
      kartSvg(
        sahne3B(
          [
            [5, 'b'],
            [2.4, 'y'],
            [3.6, 'o'],
          ].map(([h, renk], k) => ({ x: -5.5 + k * 4, y: 0, z: -1.5, w: 3, h, d: 3, renk })),
          { aci: 0.6, olcek: 15, cx: 120, cy: 100, egim: 0.42 },
        ),
      ),
    dugme: [
      ['etkinlik', 'anket', '3B anket'],
      ['etkinlik', 'cetele', 'Çetele'],
      ['etkinlik', 'grafik', 'Grafik'],
    ],
  },
  7: {
    ad: 'Yıldız atölyesi',
    serit: ['takim'],
    metin: 'Yıldızları sayılarla bağla, gökyüzündeki şekilleri bul.',
    resim: () => kartSvg(ETKINLIK.takim.ciz({ n: 7, yan: null }, ETKINLIK.takim.gorevler[0]), '0 0 560 340'),
    dugme: [['etkinlik', 'takim', 'Takımyıldızlar']],
  },
};
const konuNo = (kod) => Number(Object.keys(KONU_ATOLYE).find((n) => KONU_ATOLYE[n].serit.includes(kod)) ?? 0);
const etkinlikDugmesi = (q, secili) =>
  OL[q]
    ? `<button aria-pressed="${q === secili}" data-act="olcme" data-n="${q}" data-k="om-${q}"><svg viewBox="0 0 64 46" aria-hidden="true">${OIK[q]}</svg>${OL[q].ad}</button>`
    : `<button aria-pressed="${q === secili}" data-act="etkinlik" data-n="${q}" data-k="om-${q}"><svg viewBox="-10 0 44 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${HAFTA_SIMGE[ISARET[q]]}</g></svg>${ETKINLIK[q].ad}</button>`;
/* Bir konunun şeridi: hangi etkinlikteyse o konunun bütün etkinlikleri görünür. */
const konuSeridi = (secili) => KONU_ATOLYE[konuNo(secili)].serit.map((q) => etkinlikDugmesi(q, secili)).join('');
const atolyeKarti = (no) => {
  const k = KONU_ATOLYE[no];
  return `<div class="at-kart"><h3>${k.ad}</h3>${k.resim()}<p>${k.metin}</p>${k.dugme.map(([act, n, ad]) => `<button class="btn" data-act="${act}" data-n="${n}" data-k="ak-${n}">${ad}</button>`).join('')}</div>`;
};

/* ---- ekran ---- */
let EK = null; // { kod, i, d, st, son }
const etkinlikKur = (kod, i = 0, d = 0) => ({ kod, i, d, st: ETKINLIK[kod].kur(ETKINLIK[kod].gorevler[i], i), son: null });
const etkinlikH = () => ETKINLIK[EK.kod].gorevler[EK.i];
const etkinlikSahnesi = () => ETKINLIK[EK.kod].ciz(EK.st, etkinlikH(), EK.i);
function etkinlikDugmeleri() {
  const T1 = ETKINLIK[EK.kod],
    h = etkinlikH();
  if (EK.son)
    return `<button class="kat" data-act="ekSira" data-k="ekSira">${EK.i < T1.gorevler.length - 1 ? 'Sıradaki görev' : 'Baştan oyna'}</button>`;
  const d = (T1.dugmeler?.(EK.st, h) ?? [])
    .map(
      ([id, ad, kapali]) =>
        `<button class="m" data-act="ekDugme" data-n="${id}" data-k="ek-${id}" ${kapali ? 'disabled' : ''}>${ad}</button>`,
    )
    .join('');
  return `${T1.bilgi ? `<span class="yz2">${T1.bilgi(EK.st)}</span>` : ''}${d}${T1.kendi || T1.kontrolYok ? '' : `<button class="kat" data-act="ekKontrol" data-k="ekKontrol">${T1.kontrol ?? 'Kontrol et'}</button>`}`;
}
const etkinlikSozu = () => {
  const T1 = ETKINLIK[EK.kod],
    h = etkinlikH();
  return EK.son === null ? T1.bas : EK.son ? T1.iyi(h, EK.st, EK.i) : T1.kotu(h, EK.st, EK.i);
};
function etkinlikEkrani() {
  const T1 = ETKINLIK[EK.kod],
    no = konuNo(EK.kod),
    renk = HARITA?.uniteler.find((u) => u.no === no)?.renk ?? 'turkuaz';
  return `<div class="at ol" style="background:var(--${renk})"><header><button data-act="ev" data-k="ev" aria-label="Yıldız haritasına dön">${simgeSvg('<path d="M15 4l-8 8 8 8" stroke-width="3"/>', 26)}</button><h2>${KONU_ATOLYE[no].ad}</h2></header>
    <div class="cins ${KONU_ATOLYE[no].serit.length < 2 ? 'tekli' : ''}" role="group" aria-label="Etkinlik seç">${konuSeridi(EK.kod)}</div>
    <div class="at-ic"><div class="sahne"><p class="gorev">${T(T1.soru(etkinlikH(), EK.i))}</p><svg id="etk" class="etk" viewBox="0 0 560 340" role="group" aria-label="${T1.ad}">${etkinlikSahnesi()}</svg><div class="ar" id="etkDugme">${etkinlikDugmeleri()}</div></div>
    <div class="at-pan"><h3>${T1.ad}</h3><div class="sayac"><b>${EK.d}</b><span>görev tamam, toplam ${T1.gorevler.length}</span></div><div class="at-ali">${ali(EK.son ? 'kutla' : EK.son === false ? 'dusun' : 'mutlu')}<div class="balon" aria-live="polite">${T(etkinlikSozu())}${EK.son && EK.d >= T1.gorevler.length ? ' Bütün görevleri bitirdin!' : ''}</div></div></div></div></div>`;
}
/* Sürüklerken yalnızca sahne yenilenir; ekranın kalanı yerinde durur. */
function etkinlikTazele() {
  const svgE = $('#etk');
  if (!svgE) return;
  const eski = {},
    odak = document.activeElement?.dataset?.f;
  svgE.querySelectorAll('[data-tw]').forEach((e) => (eski[e.dataset.tw] = [e.style.transform, e.style.width]));
  svgE.innerHTML = etkinlikSahnesi();
  $('#etkDugme').innerHTML = etkinlikDugmeleri();
  gecis(eski);
  if (odak) svgE.querySelector(`[data-f="${odak}"]`)?.focus({ preventScroll: true });
}
const etkinlikSonuc = () => {
  const T1 = ETKINLIK[EK.kod];
  EK.son = !!T1.ok(EK.st, etkinlikH(), EK.i);
  if (!EK.son) return;
  EK.d++;
  konfeti(EK.d >= T1.gorevler.length ? 80 : 36);
  atolyeOdulu(EK.kod, EK.d >= T1.gorevler.length);
};
/* Kontrol düğmesi olmayan etkinliklerde her dokunuş değerlendirilir. */
const etkinlikDokunuldu = () => {
  const T1 = ETKINLIK[EK.kod],
    h = etkinlikH();
  if (T1.kendi && T1.ok(EK.st, h, EK.i)) {
    etkinlikSonuc();
    ekraniCiz();
    return;
  }
  const yanlis = T1.kendi && EK.st.yan !== null && EK.st.yan !== undefined;
  if (yanlis || EK.son === false) {
    EK.son = yanlis ? false : null;
    ekraniCiz();
    return;
  }
  etkinlikTazele();
};

EKRAN.etkinlik = () => etkinlikEkrani();
Object.assign(E, {
  etkinlik(n) {
    EK = etkinlikKur(n);
    ac({ v: 'etkinlik' });
  },
  ekKontrol() {
    etkinlikSonuc();
  },
  ekSira() {
    const son = EK.i >= ETKINLIK[EK.kod].gorevler.length - 1;
    EK = etkinlikKur(EK.kod, son ? 0 : EK.i + 1, son ? 0 : EK.d);
  },
  ekDugme(n) {
    const T1 = ETKINLIK[EK.kod];
    EK.son = null;
    if (T1.dugme) {
      if (T1.dugme(EK.st, n, etkinlikH()) === 'kontrol') etkinlikSonuc();
    } else T1.dokun(EK.st, n, etkinlikH());
  },
});

/* ---- dokunma, sürükleme, klavye ---- */
let ekS = null;
const ekNokta = (e) => {
  const b = $('#etk').getBoundingClientRect(),
    k = 560 / b.width;
  return [(e.clientX - b.left) * k, (e.clientY - b.top) * k];
};
$('#app').addEventListener('pointerdown', (e) => {
  const el = e.target.closest?.('#etk [data-e]');
  if (!el || ekS || EK.son) return;
  const T1 = ETKINLIK[EK.kod],
    id = el.dataset.e,
    [x, y] = ekNokta(e);
  if (T1.surukle?.(EK.st, id, x, y, etkinlikH(), 'bas')) {
    ekS = { id, no: e.pointerId };
    $('#etk').setPointerCapture(e.pointerId);
    etkinlikTazele();
  } else if (T1.dokun) {
    T1.dokun(EK.st, id, etkinlikH());
    etkinlikDokunuldu();
  }
});
$('#app').addEventListener('pointermove', (e) => {
  if (!ekS || ekS.no !== e.pointerId) return;
  const [x, y] = ekNokta(e);
  ETKINLIK[EK.kod].surukle(EK.st, ekS.id, x, y, etkinlikH(), 'git');
  etkinlikTazele();
});
const ekBirak = (e) => {
  if (!ekS || ekS.no !== e.pointerId) return;
  const [x, y] = ekNokta(e),
    { id } = ekS;
  ekS = null;
  if (id !== 'don') ETKINLIK[EK.kod].surukle(EK.st, id, x, y, etkinlikH(), 'birak');
  etkinlikDokunuldu();
};
$('#app').addEventListener('pointerup', ekBirak);
$('#app').addEventListener('pointercancel', ekBirak);
addEventListener('keydown', (e) => {
  const id = e.target.dataset?.e;
  if (S.v !== 'etkinlik' || !id || EK.son) return;
  const T1 = ETKINLIK[EK.kod],
    yon = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (yon && T1.tus) {
    e.preventDefault();
    T1.tus(EK.st, id, ...yon, etkinlikH());
    etkinlikDokunuldu();
  } else if ((e.key === 'Enter' || e.key === ' ') && T1.dokun) {
    e.preventDefault();
    T1.dokun(EK.st, id, etkinlikH());
    etkinlikDokunuldu();
  }
});

// Atölyelerde sürükleme, dokunma ve klavye olayları.
/* 3B sürükleme, iki parmakla büyütme, dokunarak sayma */
const par = new Map();
let kay = 0,
  ara = 0;
$('#app').addEventListener('pointerdown', (e) => {
  const c = e.target.closest('canvas.tut');
  if (!c) return;
  const s = UC[c.dataset.uc];
  c.setPointerCapture(e.pointerId);
  par.set(e.pointerId, [e.clientX, e.clientY]);
  s.tut = true;
  s.oto = false;
  s.vx = s.vy = 0;
  if (par.size == 1) kay = 0;
  else {
    const [a, b] = [...par.values()];
    ara = Math.hypot(a[0] - b[0], a[1] - b[1]);
    kay = 99;
  }
  don3();
});
$('#app').addEventListener('pointermove', (e) => {
  const o = par.get(e.pointerId),
    c = e.target.closest?.('canvas.tut');
  if (!o || !c) return;
  const s = UC[c.dataset.uc],
    dx = e.clientX - o[0],
    dy = e.clientY - o[1];
  par.set(e.pointerId, [e.clientX, e.clientY]);
  kay += Math.hypot(dx, dy);
  if (par.size == 1) {
    if (kay > 5) {
      cevir(s, dx * 0.011, dy * 0.011);
      s.vx = dx * 0.011;
      s.vy = dy * 0.011;
      s.son = e.timeStamp;
    }
  } else if (c.dataset.uc == 'atolye') {
    const [a, b] = [...par.values()],
      y = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (ara) s.z = Math.max(0.6, Math.min(1.7, (s.z * y) / ara));
    ara = y;
  }
});
const birak = (e) => {
  if (!par.delete(e.pointerId)) return;
  const c = e.target.closest?.('canvas.tut');
  if (!c) return;
  const s = UC[c.dataset.uc];
  if (par.size) return;
  s.tut = false;
  if (e.timeStamp - (s.son || 0) > 70) s.vx = s.vy = 0;
  if (e.type == 'pointerup' && kay <= 5 && c.dataset.uc == 'atolye') {
    const b = c.getBoundingClientRect(),
      i = vur(s, e.clientX - b.left, e.clientY - b.top);
    if (i != null) {
      const l = s.is[s.mod],
        v = l.includes(i);
      s.is[s.mod] = v ? l.filter((q) => q != i) : [...l, i];
      ekraniCiz();
      if (!v) buldu();
    }
  }
};
$('#app').addEventListener('pointerup', birak);
$('#app').addEventListener('pointercancel', birak);
/* ölçme atölyesi: cetvel, uç noktalar ve doğan sürüklenir */
let oS = null;
const oTaze = () => {
    const e = $('#olc'),
      k = {},
      f = document.activeElement?.dataset?.f;
    if (!e) return;
    e.querySelectorAll('[data-tw]').forEach((q) => (k[q.dataset.tw] = [q.style.transform, q.style.width]));
    e.innerHTML = sahneO();
    gecis(k);
    if ($('#otop')) $('#otop').textContent = oTop();
    if (f) e.querySelector(`[data-f="${f}"]`)?.focus({ preventScroll: true });
  },
  sinir = (v, a, b) => Math.max(a, Math.min(b, v));
const oDokun = (t) => {
  const o = OM,
    i = +t.dataset.i,
    v = +t.dataset.v,
    n = t.dataset.tut;
  if (n == 'dilim') o.al = o.al.includes(i) ? o.al.filter((q) => q != i) : [...o.al, i];
  else if (n == 'mey') {
    const h = oHedef(),
      k = dizi(h[4]).map((b) => o.yer.filter((q) => q == b).length);
    o.yer[i] = o.yer[i] < 0 ? k.indexOf(Math.min(...k)) : -1;
  } else if (n == 'frc') o.fr = i;
  else if (n == 'kap') {
    if (o.hu[i] === o.fr) delete o.hu[i];
    else o.hu[i] = o.fr;
  } else if (n == 'kare') o.al = o.al.includes(i) ? o.al.filter((q) => q != i) : [...o.al, i];
  else if (n == 'geri') o.cep.splice(i, 1);
  else if (
    n == 'al' &&
    (o.m == 'oruntu' ? o.cep.length < oHedef()[2] : o.m == 'sivi' ? cepT() + v <= 11 : o.cep.length < (o.m == 'alis' ? 18 : 8))
  )
    o.cep.push(v);
};
const oOyna = (t, x, y) => {
  const o = OM;
  if (t == 'tas' || t == 'mey') {
    o.tas.x = x;
    o.tas.y = y;
  } else if (t == 'pA' || t == 'pB') {
    const q = [sinir(Math.round((x - 40) / 40), 0, 12), sinir(Math.round((y - 30) / 40), 0, 6)],
      d = t == 'pA' ? o.B : o.A;
    if (q[0] != d[0] || q[1] != d[1]) o[t[1]] = q;
  } else if (t == 'ray') o.ac = sinir(Math.round((Math.atan2(240 - y, x - 340) * 36) / Math.PI) * 5, 5, 130);
  else if (t == 'kk') o.kp[oS.i] = [sinir(Math.round((x - 50) / 46), 0, 10), sinir(Math.round((y - 55) / 46), 0, 5)];
  else if (t == 'firca') {
    const a = Math.floor((x - 32) / 62),
      b = Math.floor((y - 22) / 62);
    if (a > 3 && a < 8 && b >= 0 && b < 3) oS.sil ? delete o.hu[b * 8 + a] : (o.hu[b * 8 + a] = o.fr);
  } else if (t == 'kose') {
    o.gw = sinir(Math.round((x - 52) / 46), 1, 10);
    o.gh = sinir(Math.round((y - 44) / 46), 1, 6);
  } else if (t == 'boya') {
    const h = oHedef(),
      q = alanO(h),
      a = Math.floor((x - q.x) / q.c),
      b = Math.floor((y - q.y) / q.c),
      i = alanK(h).findIndex((k) => k[0] == a && k[1] == b);
    if (i >= 0 && o.al.includes(i) == oS.sil) oDokun({ dataset: { tut: 'kare', i } });
  } else if (t == 'yel' || t == 'akr') {
    const a = ((Math.atan2(x - 190, 170 - y) * 180) / Math.PI + 360) % 360;
    if (t == 'yel') {
      const m = (Math.round(a / 30) * 5) % 60,
        e = o.dk % 60;
      let h = (o.dk / 60) | 0;
      if (m - e > 30) h--;
      if (e - m > 30) h++;
      o.dk = ((h + 12) % 12) * 60 + m;
    } else o.dk = ((Math.round((a - (o.dk % 60) / 2) / 30) + 12) % 12) * 60 + (o.dk % 60);
  } else if (t == 'cetvel') {
    o.X = sinir(x, -70, 130);
    o.Y = sinir(y, 128, 268);
    if (Math.abs(o.X + 14 - o.ox) < 9) o.X = o.ox - 14;
    if (o.Y < 150) o.Y = 134;
  } else if (t == 'A') o.a = sinir(Math.round(((x - 40) / OU) * 2) / 2, 0, o.b - 0.5);
  else if (t == 'B') o.b = sinir(Math.round(((x - 40) / OU) * 2) / 2, o.a + 0.5, 15);
  else if (o.m == 'boy') o.v = sinir(Math.round((318 - y) / 1.04 / 10) * 10, 20, 250);
  else o.v = sinir(Math.round((x - 44) / 0.46 / 50) * 50, 0, 1000);
};
$('#app').addEventListener('pointerdown', (e) => {
  const c = e.target.closest?.('#olc'),
    t = e.target.closest?.('[data-tut]');
  if (!c || !t || oS || OM.son) return;
  const b = c.getBoundingClientRect(),
    k = 560 / b.width,
    x = (e.clientX - b.left) * k,
    y = (e.clientY - b.top) * k,
    n = t.dataset.tut,
    o = OM;
  if (n == 'dilim' || n == 'geri') {
    oDokun(t);
    oTaze();
    if (o.son === false) {
      o.son = null;
      ekraniCiz();
    }
    return;
  }
  if (n == 'frc') {
    oDokun(t);
    oTaze();
    return;
  }
  if (['pA', 'pB', 'ray', 'kk', 'kap'].includes(n)) {
    c.setPointerCapture(e.pointerId);
    oS = { id: e.pointerId, c, n: n == 'kap' ? 'firca' : n, dx: 0, dy: 0, i: +t.dataset.i, sil: n == 'kap' && o.hu[t.dataset.i] === o.fr };
    if (n == 'kap') oOyna('firca', x, y);
    oTaze();
    return;
  }
  if (n == 'mey' || n == 'kare' || n == 'kose') {
    c.setPointerCapture(e.pointerId);
    oS = {
      id: e.pointerId,
      c,
      n: n == 'kare' ? 'boya' : n,
      dx: 0,
      dy: 0,
      x,
      y,
      t: { dataset: { ...t.dataset } },
      sil: o.al.includes(+t.dataset.i),
    };
    if (n == 'mey') o.tas = { v: +t.dataset.i, x, y };
    if (n == 'kare') oOyna('boya', x, y);
    oTaze();
    return;
  }
  if (n == 'al') {
    o.tas = { v: +t.dataset.v, x, y };
    c.setPointerCapture(e.pointerId);
    oS = { id: e.pointerId, c, n: 'tas', dx: 0, dy: 0, t: { dataset: { ...t.dataset } }, x, y };
    oTaze();
    return;
  }
  if (n == 'yel' || n == 'akr') {
    /* kollar üst üsteyse: içten tutan akrebi, uçtan tutan yelkovanı alır */ const a =
        ((Math.atan2(x - 190, 170 - y) * 180) / Math.PI + 360) % 360,
      f = (q) => {
        const d = Math.abs(a - q) % 360;
        return Math.min(d, 360 - d);
      },
      A = f(o.dk / 2),
      B = f((o.dk % 60) * 6),
      u = Math.hypot(x - 190, y - 170);
    c.setPointerCapture(e.pointerId);
    oS = { id: e.pointerId, c, n: u < 78 ? (A < 24 || A < B ? 'akr' : 'yel') : B < 24 ? 'yel' : n, dx: 0, dy: 0 };
    return;
  }
  const m =
    n == 'cetvel'
      ? [o.X, o.Y]
      : n == 'A'
        ? [40 + o.a * OU, 0]
        : n == 'B'
          ? [40 + o.b * OU, 0]
          : o.m == 'boy'
            ? [0, 318 - o.v * 1.04]
            : [44 + o.v * 0.46, 0];
  c.setPointerCapture(e.pointerId);
  oS = { id: e.pointerId, c, n, dx: m[0] - x, dy: m[1] - y };
});
$('#app').addEventListener('pointermove', (e) => {
  if (!oS || oS.id != e.pointerId) return;
  const b = oS.c.getBoundingClientRect(),
    k = 560 / b.width;
  oOyna(oS.n, (e.clientX - b.left) * k + oS.dx, (e.clientY - b.top) * k + oS.dy);
  oTaze();
});
const oBirak = (e) => {
  if (oS?.id != e.pointerId) return;
  const q = oS;
  oS = null;
  if (q.n == 'mey') {
    const g = OM.tas,
      i = g.v;
    OM.tas = null;
    if (e.type == 'pointerup') {
      if (Math.hypot(g.x - q.x, g.y - q.y) < 10) oDokun(q.t);
      else OM.yer[i] = g.y > 142 ? sinir(Math.floor((g.x / 560) * oHedef()[4]), 0, oHedef()[4] - 1) : -1;
    }
    oTaze();
  }
  if (q.n == 'tas') {
    const g = OM.tas;
    OM.tas = null;
    if (g && e.type == 'pointerup' && (Math.hypot(g.x - q.x, g.y - q.y) < 10 || g.y < (OM.m == 'tart' ? 250 : 240))) oDokun(q.t);
    oTaze();
  }
  if (OM.son === false) {
    OM.son = null;
    ekraniCiz();
  }
};
$('#app').addEventListener('pointerup', oBirak);
$('#app').addEventListener('pointercancel', oBirak);
/* katlama masası: uçtan tutunca çizgi, başka yerden tutunca bakış açısı döner */
let ktS = null;
const ktC = (e) => e.target.closest?.('canvas.kt');
$('#app').addEventListener('pointerdown', (e) => {
  const c = ktC(e);
  if (!c || ktS) return;
  const s = KT[c.dataset.kt],
    b = c.getBoundingClientRect(),
    X = e.clientX - b.left,
    Y = e.clientY - b.top;
  c.setPointerCapture(e.pointerId);
  ktS = {
    id: e.pointerId,
    c,
    s,
    x: e.clientX,
    y: e.clientY,
    m: !s.sabit && s.t < 0.02 && s.tut.some((q) => Math.hypot(q[0] - X, q[1] - Y) < 44) ? 'cizgi' : 'bak',
  };
});
$('#app').addEventListener('pointermove', (e) => {
  if (!ktS || ktS.id != e.pointerId) return;
  const { c, s } = ktS;
  if (ktS.m == 'cizgi') {
    const b = c.getBoundingClientRect();
    s.a = ktAci(c, e.clientX - b.left, e.clientY - b.top);
  } else {
    s.yn = Math.max(-0.9, Math.min(0.9, s.yn + (e.clientX - ktS.x) * 0.008));
    s.eg = Math.max(-1.15, Math.min(0, s.eg + (e.clientY - ktS.y) * 0.008));
  }
  ktS.x = e.clientX;
  ktS.y = e.clientY;
  don3();
});
const ktBirak = (e) => {
  if (!ktS || ktS.id != e.pointerId) return;
  const m = ktS.c.dataset.kt == 'masa' && ktS.m == 'cizgi';
  ktS = null;
  if (m) ekraniCiz();
};
$('#app').addEventListener('pointerup', ktBirak);
$('#app').addEventListener('pointercancel', ktBirak);
$('#app').addEventListener('input', (e) => {
  if (e.target.id != 'katla-kay') return;
  const s = KT.masa;
  s.hed = null;
  s.t = e.target.value / 100;
  if (s.t < 1) s.sonuc = null;
  don3();
});
$('#app').addEventListener('change', (e) => {
  if (e.target.id != 'katla-kay') return;
  const s = KT.masa;
  s.t = s.t > 0.96 ? 1 : s.t < 0.04 ? 0 : s.t;
  ktBitti(s);
  ekraniCiz();
});
addEventListener('resize', don3);
addEventListener('keydown', (e) => {
  const t = e.target;
  if (t.dataset?.f && !OM.son && /^Arrow/.test(e.key) && ['pA', 'pB', 'kk', 'ray'].includes(t.dataset.tut)) {
    e.preventDefault();
    const o = OM,
      n = t.dataset.tut,
      y = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    oS = { i: +t.dataset.i };
    if (n == 'ray') o.ac = sinir(o.ac - (y[1] || -y[0]) * 5, 5, 130);
    else if (n == 'kk') {
      const k = o.kp[oS.i];
      oOyna('kk', 50 + (k[0] + y[0]) * 46, 55 + (k[1] + y[1]) * 46);
    } else {
      const k = o[n[1]];
      oOyna(n, 40 + (k[0] + y[0]) * 40, 30 + (k[1] + y[1]) * 40);
    }
    oS = null;
    oTaze();
    return;
  }
  if (t.dataset?.f && !OM.son && (e.key == 'Enter' || e.key == ' ')) {
    e.preventDefault();
    oDokun(t);
    oTaze();
    return;
  }
  if (t.id == 'olc' && OX[OM.m]) {
    if (OM.m == 'cevre' && !OM.son && /^Arrow/.test(e.key)) {
      e.preventDefault();
      const y = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      OM.gw = sinir(OM.gw + y[0], 1, 10);
      OM.gh = sinir(OM.gh + y[1], 1, 6);
      oTaze();
    }
    if (OM.m == 'saat' && !OM.son && /^Arrow/.test(e.key)) {
      e.preventDefault();
      OM.dk = (OM.dk + (/Right|Up/.test(e.key) ? 5 : 715)) % 720;
      oTaze();
    }
    return;
  }
  if (t.id == 'olc' && !OM.son && /^Arrow/.test(e.key)) {
    e.preventDefault();
    const o = OM,
      y = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key],
      ileri = y[0] - y[1];
    if (o.m == 'cetvel') {
      o.X = sinir(o.X + y[0] * 4, -70, 130);
      o.Y = sinir(o.Y + y[1] * 14, 134, 268);
    } else if (o.m == 'ciz') o.b = sinir(o.b + ileri * 0.5, o.a + 0.5, 15);
    else if (o.m == 'boy') o.v = sinir(o.v + ileri * 10, 20, 250);
    else o.v = sinir(o.v + ileri * 50, 0, 1000);
    if (o.son === false) {
      o.son = null;
      ekraniCiz();
    } else oTaze();
    return;
  }
  if (t.matches?.('canvas.kt') && /^Arrow(Left|Right)$/.test(e.key) && !KT[t.dataset.kt].sabit) {
    e.preventDefault();
    E.cizgi((e.key == 'ArrowLeft' ? '+' : '-') + t.dataset.kt);
    ekraniCiz();
    return;
  }
  const ok3 =
    t.matches?.('canvas.tut') && { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, -0.16], ArrowDown: [0, 0.16] }[e.key];
  if (ok3) {
    e.preventDefault();
    const s = UC[t.dataset.uc];
    s.oto = false;
    s.vx = s.vy = 0;
    cevir(s, ...ok3);
    don3();
    return;
  }
  if (t.tagName != 'BUTTON' && t.dataset?.act && (e.key == 'Enter' || e.key == ' ')) {
    e.preventDefault();
    yap(t);
    return;
  }
});

// Genel olaylar ve ilk açılış.
$('#app').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled) yap(b);
});
$('#app').addEventListener('input', (e) => {
  const { id, value } = e.target;
  if (id === 'bosluk') {
    A = value;
    $('[data-act=kontrol]').disabled = !hazir();
  }
});
addEventListener('keydown', (e) => {
  if (S.v !== 'ders' || S.an < S.notlar.length) return;
  if (e.key === 'Escape') return calistir(S.sor ? 'kal' : 'cik');
  if (S.sor) return;
  const t = e.target;
  if (soru().tip === 'sayi' && !S.sonuc?.kapandi && (/^\d$/.test(e.key) || e.key === 'Backspace')) {
    e.preventDefault();
    calistir('tus', e.key === 'Backspace' ? 'sil' : e.key);
  } else if (e.key === 'Enter' && (t.tagName !== 'BUTTON' || t.dataset.act === 'tus')) {
    e.preventDefault();
    calistir(S.sonuc?.kapandi ? 'devam' : 'kontrol');
  }
});
if ('speechSynthesis' in window) {
  const sesleriBul = () => {
    const sesler = speechSynthesis.getVoices();
    turkceSes = sesler.some((v) => v.lang.startsWith('tr'));
    ingilizceSes = sesler.some((v) => v.lang.startsWith('en'));
  };
  sesleriBul();
  speechSynthesis.addEventListener?.('voiceschanged', sesleriBul);
}
ekraniCiz();
calistir('baslangic');

