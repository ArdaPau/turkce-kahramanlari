// Ana sayfadaki dersler. Her ekip arkadaşı kendi dersini burada doldurur:
//   kahraman   : karakterin adı
//   tanitim    : karakter seçilince altta görünen kısa yazı
//   resim      : normal duruş, arka planı saydam ("img/ornek.webp")
//   sahneResmi : ders seçilince geçilen poz. resim ile aynı boyutta olmalı
//   sayfa      : dersin sayfası ("matematik.html")
//   bilgi      : ders seçilince altta açılan bölüm. index.html'deki <template>'in id'si
//   odev       : true ise ödev verilmiştir, tabelada "Ödevin var" yazar
//   ilerleme   : kayıtlı ilerlemeyi veren işlev: { biten, toplam }. Yazılmazsa yalnızca "Başla" görünür
//   bayrak     : true ise karakterin arkasına üç fırça darbesiyle Türk bayrağı çizilir
//   tahta      : true ise bayrak yerine aynı darbelerle yeşil matematik tahtası çizilir, üstüne tebeşirle yazılır
//   esyalar    : karakterin yanında beliren en çok 6 şey (bayraklı veya tahtalı derste 3). "kalem", "kagit", "hokka", "tebesir", "cetvel", "gonye" veya herhangi bir harf
// Resim yoksa ders renginde bir gölge karakter gösterilir.
const DERSLER = [
  {
    ad: "Matematik", renk: "#e8743b", simge: "+",
    kahraman: "Ali Kuşçu",
    tanitim: "Semerkant'taki gözlemevinde yıldızları inceledi, İstanbul'da ders verdi ve matematik kitabı yazdı.",
    resim: "img/kuscu.webp", sahneResmi: "img/kuscu-sahne.webp",
    sayfa: "matematik.html", bilgi: "bilgi-matematik", tahta: true,
    ilerleme() {
      const { yildiz } = JSON.parse(localStorage.getItem("matematik-kahramanlari")).kisiler[0];
      return { biten: Object.keys(yildiz).filter(no => no <= 36).length, toplam: 36 }; // 36'dan sonrakiler ek ders
    },
    esyalar: ["tebesir", "cetvel", "gonye"]
  },
  {
    ad: "Türkçe", renk: "#c62f3b", simge: "Ş",
    kahraman: "Cemal Safi",
    tanitim: "Türk Dil Kurumu 2003'te onu “Türkçeyi en etkin ve güzel kullanan şair” ödülüne değer gördü.",
    resim: "img/safi.webp", sahneResmi: "img/safi-sahne.webp",
    sayfa: "turkce.html", bilgi: "bilgi-turkce", bayrak: true,
    odev: true, // örnek: ödev yoksa bu satırı sil
    ilerleme() {
      const { yildiz } = JSON.parse(localStorage.getItem("turkce-kahramanlari"));
      return { biten: Object.values(yildiz).filter(y => y > 0).length, toplam: TEMALAR.flatMap(t => t.duraklar).length };
    },
    esyalar: ["kalem", "kagit", "hokka"]
  },
  { ad: "Fen Bilimleri", renk: "#2f9e6e", simge: "H₂O", esyalar: ["O", "H", "C", "N", "°", "%"] },
  { ad: "Hayat Bilgisi", renk: "#d99a1c", simge: "♥", esyalar: ["♥", "☀", "♣", "♥", "☂", "★"] },
  { ad: "İngilizce", renk: "#4b5fc1", simge: "ABC", esyalar: ["A", "B", "C", "X", "Y", "Z"] }
];

if (typeof module !== "undefined") module.exports = DERSLER;
