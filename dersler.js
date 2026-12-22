// Ana sayfadaki dersler. Her ekip arkadaşı kendi dersini burada doldurur:
//   kahraman   : karakterin adı
//   tanitim    : ışık yanınca görünen kısa yazı
//   resim      : normal duruş, arka planı saydam ("img/ornek.webp")
//   sahneResmi : fare üzerine gelince geçilen poz. resim ile aynı boyutta olmalı
//   sayfa      : dersin sayfası ("matematik.html")
//   ilerleme   : kayıtlı ilerlemeyi veren işlev: { ad, biten, toplam }. Yazılmazsa yalnızca "Başla" görünür
//   bayrak     : true ise arkada Türk bayrağı belirir
//   esyalar    : etrafta uçuşanlar. "kalem", "kagit", "hokka" veya herhangi bir harf
// Resim yoksa ders renginde bir gölge karakter gösterilir.
const DERSLER = [
  { ad: "Matematik", renk: "#e8743b", simge: "+", esyalar: ["1", "2", "3", "+", "×", "="] },
  {
    ad: "Türkçe", renk: "#c62f3b", simge: "Ş",
    kahraman: "Cemal Safi",
    tanitim: "Türk Dil Kurumu 2003'te onu “Türkçeyi en etkin ve güzel kullanan şair” ödülüne değer gördü.",
    resim: "img/safi.webp", sahneResmi: "img/safi-sahne.webp",
    sayfa: "turkce.html", bayrak: true,
    ilerleme() {
      const { ad, yildiz } = JSON.parse(localStorage.getItem("turkce-kahramanlari"));
      return { ad, biten: Object.values(yildiz).filter(y => y > 0).length, toplam: TEMALAR.flatMap(t => t.duraklar).length };
    },
    esyalar: ["kalem", "kagit", "Ş", "hokka", "kagit", "Ğ"]
  },
  { ad: "Fen Bilimleri", renk: "#2f9e6e", simge: "H₂O", esyalar: ["O", "H", "C", "N", "°", "%"] },
  { ad: "Hayat Bilgisi", renk: "#d99a1c", simge: "♥", esyalar: ["♥", "☀", "♣", "♥", "☂", "★"] },
  { ad: "İngilizce", renk: "#4b5fc1", simge: "ABC", esyalar: ["A", "B", "C", "X", "Y", "Z"] }
];

if (typeof module !== "undefined") module.exports = DERSLER;
