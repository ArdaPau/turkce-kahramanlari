// Oyunun bütün ders içeriği burada. Soru eklemek için yalnızca bu dosyayı değiştirin.
//
// Soru türleri:
//   sec      : çoktan seçmeli  (s: soru, m: okunacak metin, d: doğru, y: yanlışlar)
//   dinle    : metin sesli okunur (alanlar sec ile aynı)
//   sirala   : kelimeleri veya olayları sıraya koy (d: doğru sıra)
//   eslestir : çiftleri eşleştir (c: [sol, sağ] çiftleri)
// Her temada iki bölüm vardır: ilkinde Sözyutan'ın gölgesiyle (golge), ikincisinde Sözyutan'ın kendisiyle düello yapılır.
// b: beceri anahtarı (BECERILER), a: yanlış yapınca gösterilen açıklama

// Kodlar MEB İlkokul Türkçe Dersi Öğretim Programı, 3. sınıf öğrenme çıktılarıdır.
const BECERILER = {
  nokta:     { ad: "Noktalama işaretleri", kod: "T.Y.3.3 g" },
  baglam:    { ad: "Sözcüğün anlamını bağlamdan tahmin etme", kod: "T.Y.3.2 b" },
  sozcuk:    { ad: "Sözcükleri yerinde ve anlamına uygun kullanma", kod: "T.Y.3.3 b" },
  cumle:     { ad: "Anlamlı ve kurallı cümle", kod: "T.K.3.3 g" },
  metin:     { ad: "Okuduğu olayı ve bilgiyi açıklama", kod: "T.O.3.3 a" },
  anafikir:  { ad: "Okuduğunun ana fikrini bulma", kod: "T.O.3.3 c" },
  dinle:     { ad: "Dinlediği olayları belirleme", kod: "T.D.3.3 a" },
  dinleAna:  { ad: "Dinlediğinin ana fikrini bulma", kod: "T.D.3.3 b" },
  dinleKonu: { ad: "Dinlediğinin konusunu bulma", kod: "T.D.3.3 c" },
  esZit:     { ad: "Eş ve zıt anlamlı sözcükleri bulma", kod: "T.O.3.2 h" },
  es:        { ad: "Eş anlamlı sözcük kullanma (yazma)", kod: "T.Y.3.2 f" },
  esKonusma: { ad: "Eş anlamlı sözcük kullanma (konuşma)", kod: "T.K.3.2 f" },
  zit:       { ad: "Zıt anlamlı sözcük kullanma", kod: "T.K.3.2 e" },
  mars:      { ad: "İstiklâl Marşı'nı okuma", kod: "Uygulama 12" },
  kisaltma:  { ad: "Kısaltmalara gelen ekler", kod: "T.Y.3.3 d" },
  neden:     { ad: "Neden-sonuç ilişkisi", kod: "T.Y.3.2 o" },
  ornek:     { ad: "Örneklendirme", kod: "T.K.3.2 i" },
  benzetme:  { ad: "Benzetme ve örneklendirme", kod: "T.Y.3.2 n" },
  atasozu:   { ad: "Atasözlerinin anlamı", kod: "T.K.3.2 m" },
  mecaz:     { ad: "Gerçek ve mecaz anlam", kod: "T.O.3.3 d" },
  pekistir:  { ad: "Pekiştirmeli sözcükler", kod: "T.Y.3.3 e" }
};

const TEMALAR = [
  {
    ad: "Değerlerimizle Yaşıyoruz", harf: "A", renk: "#2f9e6e", golge: "Virgül Kapan",
    kahraman: {
      ad: "Yunus Emre", resim: "yunus", unvan: "Sevginin şairi",
      tanitim: "Yaklaşık 700 yıl önce Anadolu'da yaşadı. Herkesin anlayacağı sade bir Türkçeyle sevgi ve hoşgörü şiirleri yazdı.",
      eser: "Divan, Risâletü'n-Nushiyye",
      soz: "Gelin tanış olalım, işi kolay kılalım."
    },
    duraklar: [
      [
        { t: "sec", b: "metin", m: "Gelin tanış olalım\nİşi kolay kılalım\nSevelim sevilelim\nDünya kimseye kalmaz", s: "Yunus Emre bu dizelerde bize ne öneriyor?", d: "Birbirimizi sevmeyi", y: ["Çok para biriktirmeyi", "Tek başına yaşamayı"], a: "“Sevelim sevilelim” dizesi birbirimizi sevmemizi öneriyor." },
        { t: "sec", b: "nokta", s: "Boşluğa hangi noktalama işareti gelmeli?\n\nBugün arkadaşına yardım ettin mi __", d: "?", y: [".", "!"], a: "Soru bildiren cümlelerin sonuna soru işareti konur." },
        { t: "sirala", b: "cumle", s: "Kelimeleri sıraya koy, anlamlı bir cümle kur.", d: ["Paylaşmak", "bizi", "mutlu", "eder."], a: "Doğrusu: Paylaşmak bizi mutlu eder." },
        { t: "sec", b: "baglam", s: "“Dedem çok **cömert** biridir. Elindekini herkesle paylaşır.”\n\n“Cömert” ne demektir?", d: "Eli açık, paylaşan", y: ["Çok uyuyan", "Hızlı koşan"], a: "İkinci cümle ipucu veriyor: Elindekini herkesle paylaşan kişi cömerttir." },
        { t: "sec", b: "nokta", s: "Boşluğa hangi noktalama işareti gelmeli?\n\nPazardan elma __ armut ve üzüm aldık.", d: ",", y: [".", "?"], a: "Arka arkaya sıralanan sözcüklerin arasına virgül konur." }
      ],
      [
        { t: "dinle", b: "dinleKonu", m: "Elif, parkta ağlayan bir çocuk gördü. Yanına gitti ve ona kendi balonunu verdi. Çocuk gülümsedi.", s: "Dinlediğin metnin konusu nedir?", d: "Paylaşmak", y: ["Balon yapmak", "Parkta kaybolmak"], a: "Elif balonunu üzgün bir çocukla paylaştı." },
        { t: "sec", b: "anafikir", m: "Karınca, ağır bir buğday tanesini taşıyamıyordu. Arkadaşları geldi. Hep birlikte ittiler ve tane yuvaya ulaştı.", s: "Bu metnin ana fikri nedir?", d: "Birlikte çalışınca zor işler kolaylaşır.", y: ["Karıncalar buğdayı çok sever.", "Buğday ağır bir yiyecektir."], a: "Tek karıncanın yapamadığını hep birlikte başardılar. Metnin asıl iletmek istediği budur." },
        { t: "sirala", b: "cumle", s: "Kelimeleri sıraya koy, anlamlı bir cümle kur.", d: ["Dün", "yaşlı", "komşumuzun", "çantasını", "taşıdım."], a: "Doğrusu: Dün yaşlı komşumuzun çantasını taşıdım." },
        { t: "sec", b: "nokta", s: "Hangisinde kesme işareti doğru kullanılmıştır?", d: "Ayşe'nin kalemi", y: ["Ayşenin' kalemi", "Ayşe'nin kalem'i"], a: "Özel adlara gelen ekler kesme işaretiyle ayrılır: Ayşe'nin." },
        { t: "eslestir", b: "sozcuk", s: "Değerleri anlamlarıyla eşleştir.", c: [["Dürüstlük", "Doğruyu söylemek"], ["Sabır", "Beklemeyi bilmek"], ["Saygı", "Başkasına değer vermek"]], a: "Dürüst insan doğruyu söyler, sabırlı insan beklemeyi bilir." }
      ]
    ]
  },
  {
    ad: "Atatürk ve Kahramanlarımız", harf: "N", renk: "#c8453b", golge: "Hece Hırsızı",
    not: "Atatürk, 1928'de Harf Devrimi ile bugünkü Türk alfabesini bize kazandırdı. 1932'de de Türk Dil Kurumunun temelini attı.",
    kahraman: {
      ad: "Mehmed Âkif Ersoy", resim: "akif", unvan: "İstiklâl Marşı şairi",
      tanitim: "1873-1936 yıllarında yaşadı. Yazdığı İstiklâl Marşı 12 Mart 1921'de kabul edildi. Kazandığı ödülü kendisi için kullanmadı, bağışladı.",
      eser: "İstiklâl Marşı, Safahat",
      soz: "Korkma, sönmez bu şafaklarda yüzen al sancak."
    },
    duraklar: [
      [
        { t: "sec", b: "mars", s: "İstiklâl Marşı'nın ilk dizesini tamamla.\n\n“Korkma, sönmez bu şafaklarda yüzen __”", d: "al sancak", y: ["ak bulut", "mavi deniz"], a: "Dize şöyledir: Korkma, sönmez bu şafaklarda yüzen al sancak." },
        { t: "sec", b: "esZit", s: "“Al sancak” sözündeki **al** sözcüğünün eş anlamlısı hangisidir?", d: "Kırmızı", y: ["Beyaz", "Büyük"], a: "Al, kırmızı demektir. Al sancak, kırmızı bayrağımızdır." },
        { t: "eslestir", b: "esZit", s: "Zıt anlamlı sözcükleri eşleştir.", c: [["Cesur", "Korkak"], ["Savaş", "Barış"], ["Eski", "Yeni"]], a: "Zıt anlamlı sözcükler birbirinin karşıtıdır." },
        { t: "sec", b: "kisaltma", s: "Hangisi doğru yazılmıştır?", d: "TBMM'nin", y: ["TBMMnin", "TBMM'in"], a: "Kısaltma harf harf okunur: te-be-me-me. Ek son okunuşa uyar: TBMM'nin." },
        { t: "sirala", b: "sozcuk", s: "Kelimeleri sıraya koy, anlamlı bir cümle kur.", d: ["Atatürk", "çocuklara", "bir", "bayram", "armağan", "etti."], a: "Doğrusu: Atatürk çocuklara bir bayram armağan etti." }
      ],
      [
        { t: "dinle", b: "dinle", m: "Seyit Onbaşı, Çanakkale'de görev yapıyordu. Topun vinci bozuldu. Seyit Onbaşı ağır mermiyi sırtında taşıdı.", s: "Seyit Onbaşı mermiyi neden sırtında taşıdı?", d: "Vinç bozulduğu için", y: ["Mermi hafif olduğu için", "Yarış yaptığı için"], a: "Topun vinci bozulmuştu, bu yüzden mermiyi sırtında taşıdı." },
        { t: "eslestir", b: "esZit", s: "Eş anlamlı sözcükleri eşleştir.", c: [["Vatan", "Yurt"], ["Hür", "Özgür"], ["Zafer", "Utku"]], a: "Eş anlamlı sözcüklerin yazılışı farklı, anlamı aynıdır." },
        { t: "sec", b: "anafikir", m: "Nene Hatun, Erzurum'u savunmak için evinden çıktı. Halkla birlikte mücadele etti. Vatanı için hiçbir zorluktan kaçmadı.", s: "Bu metnin ana fikri nedir?", d: "Vatan sevgisi insana cesaret verir.", y: ["Erzurum kışın çok soğuktur.", "Evden erken çıkmak gerekir."], a: "Metin, vatanı için zorluktan kaçmayan bir kahramanı anlatıyor." },
        { t: "sec", b: "nokta", s: "Boşluğa hangi noktalama işareti gelmeli?\n\nYaşasın Cumhuriyet __", d: "!", y: ["?", ","], a: "Sevinç ve coşku bildiren cümlelerin sonuna ünlem işareti konur." },
        { t: "sec", b: "kisaltma", s: "Hangisi doğru yazılmıştır?", d: "TDK'nin sözlüğü", y: ["TDKnin sözlüğü", "TDK'in sözlüğü"], a: "Kısaltmalara gelen ek kesmeyle ayrılır ve son harfin okunuşuna uyar: te-de-ke'nin." }
      ]
    ]
  },
  {
    ad: "Doğayı Tanıyoruz", harf: "A", renk: "#5f8f2f", golge: "Kelime Saklayan",
    kahraman: {
      ad: "Âşık Veysel", resim: "veysel", unvan: "Bağlamasıyla gören ozan",
      tanitim: "1894-1973 yıllarında yaşadı, Sivaslı bir halk ozanıdır. Çocukken görme yetisini kaybetti. Bağlaması ve şiirleriyle toprağı, doğayı ve dostluğu anlattı.",
      eser: "Kara Toprak, Uzun İnce Bir Yoldayım"
    },
    duraklar: [
      [
        { t: "eslestir", b: "es", s: "Eş anlamlı sözcükleri eşleştir.", c: [["Doğa", "Tabiat"], ["Ak", "Beyaz"], ["Rüzgâr", "Yel"]], a: "Doğa ile tabiat, rüzgâr ile yel aynı anlama gelir." },
        { t: "sec", b: "metin", m: "Leylekler sonbaharda sıcak ülkelere göç eder. İlkbaharda geri dönerler. Yuvalarını çoğu zaman bacaların üstüne kurarlar.", s: "Leylekler ne zaman geri döner?", d: "İlkbaharda", y: ["Sonbaharda", "Kışın"], a: "Metinde “İlkbaharda geri dönerler” yazıyor." },
        { t: "sec", b: "zit", s: "“Dağın yolu çok **dik** ve **uzun**du.”\n\n“Uzun” sözcüğünün zıt anlamlısı hangisidir?", d: "Kısa", y: ["Geniş", "Yüksek"], a: "Uzun sözcüğünün karşıtı kısadır." },
        { t: "sirala", b: "sozcuk", s: "Kelimeleri sıraya koy, anlamlı bir cümle kur.", d: ["Arılar", "çiçeklerden", "bal özü", "toplar."], a: "Doğrusu: Arılar çiçeklerden bal özü toplar." },
        { t: "sec", b: "sozcuk", s: "Boşluğa en uygun sözcük hangisidir?\n\nAylarca yağmur yağmadı, toprak __ kaldı.", d: "kurak", y: ["ıslak", "çamurlu"], a: "Yağmur yağmazsa toprak susuz, yani kurak kalır." }
      ],
      [
        { t: "dinle", b: "dinleKonu", m: "Kirpi kış gelmeden yaprak topladı. Yapraklardan sıcak bir yuva yaptı. Sonra uzun kış uykusuna yattı.", s: "Dinlediğin metnin konusu nedir?", d: "Kirpinin kışa hazırlanması", y: ["Kirpinin arkadaş araması", "Yaprakların renkleri"], a: "Kirpi kış gelmeden yuva yaptı, yani kışa hazırlandı." },
        { t: "sirala", b: "metin", m: "Bir tohum toprağa düştü. Yağmurla birlikte filiz çıktı. Filiz büyüyüp fidan oldu. Yıllar sonra o fidan koca bir ağaçtı.", s: "Bir ağacın büyümesini oluş sırasına koy.", d: ["Tohum toprağa düştü.", "Filiz çıktı.", "Fidan oldu.", "Koca bir ağaç oldu."], a: "Sıra: tohum, filiz, fidan, ağaç." },
        { t: "sec", b: "anafikir", m: "Bir damla su küçücüktür. Ama musluk bütün gün damlarsa kovalar dolar. Musluğu kapatmak birkaç saniye sürer.", s: "Bu metnin ana fikri nedir?", d: "Suyu boşa harcamamalıyız.", y: ["Kovalar çok büyüktür.", "Musluklar metalden yapılır."], a: "Metin, küçük damlaların bile israf olduğunu anlatıyor." },
        { t: "eslestir", b: "zit", s: "Zıt anlamlı sözcükleri eşleştir.", c: [["Islak", "Kuru"], ["Sıcak", "Soğuk"], ["Derin", "Sığ"]], a: "Derin suyun karşıtı sığ sudur." },
        { t: "sec", b: "nokta", s: "Boşluğa hangi noktalama işareti gelmeli?\n\nBahçede şu ağaçlar var __ elma, kiraz, ceviz.", d: ":", y: ["?", "!"], a: "Kendisinden sonra örnek sıralanacak cümlenin sonuna iki nokta konur." }
      ]
    ]
  },
  {
    ad: "Bilgi Hazinemiz", harf: "D", renk: "#b7791f", golge: "Sözlük Kemiren",
    kahraman: {
      ad: "Kâşgarlı Mahmud", resim: "kasgarli", unvan: "İlk Türkçe sözlüğün yazarı",
      tanitim: "11. yüzyılda yaşadı. Türklerin yaşadığı yerleri gezdi; sözcükleri, atasözlerini ve şiirleri topladı. Kitabına bir de harita çizdi.",
      eser: "Dîvânu Lugâti't-Türk"
    },
    duraklar: [
      [
        { t: "sirala", b: "metin", m: "Defne kütüphaneye gitti ve bir kitap seçti. Kitabı bir haftada okudu. Bitirince kütüphaneye geri verdi.", s: "Olayları oluş sırasına koy.", d: ["Kütüphaneye gitti.", "Kitap seçti.", "Kitabı okudu.", "Kitabı geri verdi."], a: "Önce gider ve seçer, sonra okur, en son geri verir." },
        { t: "sec", b: "neden", s: "“Çok kitap okuduğu için sözcük bilgisi gelişti.”\n\nBu cümlede **neden** hangisidir?", d: "Çok kitap okuması", y: ["Sözcük bilgisinin gelişmesi", "Sözlük satın alması"], a: "“Neden gelişti?” diye sor. Cevap: Çok kitap okuduğu için." },
        { t: "sec", b: "ornek", s: "Cümleyi en uygun örneklerle tamamla.\n\n“Kitap türlerini severim, örneğin __”", d: "masal ve şiir kitapları", y: ["kalem ve silgi", "masa ve sandalye"], a: "Masal ve şiir kitapları birer kitap türüdür." },
        { t: "eslestir", b: "esKonusma", s: "Eş anlamlı sözcükleri eşleştir.", c: [["Sözcük", "Kelime"], ["Öykü", "Hikâye"], ["Yanıt", "Cevap"]], a: "Sözcük ile kelime, öykü ile hikâye aynı anlama gelir." },
        { t: "sec", b: "nokta", s: "Hangi cümlede noktalama doğrudur?", d: "Dedem, “Oku!” dedi.", y: ["Dedem “Oku dedi.", "Dedem? Oku! dedi"], a: "Başkasının sözü tırnak işareti içine alınır." }
      ],
      [
        { t: "dinle", b: "dinleKonu", m: "Defne kütüphaneye gitti. Önce uzay hakkında bir kitap seçti. Sonra pencere kenarına oturup okudu.", s: "Dinlediğin metnin konusu nedir?", d: "Kütüphanede kitap okumak", y: ["Uzaya yolculuk yapmak", "Pencere temizlemek"], a: "Defne kütüphaneye gitti, kitap seçti ve okudu." },
        { t: "eslestir", b: "neden", s: "Nedenleri sonuçlarıyla eşleştir.", c: [["Alarm çalmadı,", "geç uyandı."], ["Yağmur yağdı,", "yerler ıslandı."], ["Çok çalıştı,", "sınavı geçti."]], a: "Önce neden olur, sonra sonuç gelir." },
        { t: "sec", b: "neden", s: "Cümleyi uygun bir sonuçla tamamla.\n\n“Kitabı yırtıldığı için __”", d: "onu bantla onardı.", y: ["hava çok güzeldi.", "kedi mavidir."], a: "Kitabın yırtılması, onarılmasının nedenidir." },
        { t: "sirala", b: "sozcuk", s: "Kelimeleri sıraya koy, anlamlı bir cümle kur.", d: ["Kitaplar", "bize", "yeni", "dünyalar", "açar."], a: "Doğrusu: Kitaplar bize yeni dünyalar açar." },
        { t: "sec", b: "anafikir", m: "Kâşgarlı Mahmud şehir şehir gezdi. Duyduğu her sözcüğü yazdı. Bu sayede yüzlerce yıl önceki Türkçeyi bugün biliyoruz.", s: "Bu metnin ana fikri nedir?", d: "Yazılan bilgi gelecek kuşaklara ulaşır.", y: ["Şehirler çok kalabalıktır.", "Gezmek yorucudur."], a: "Yazdığı için o bilgiler bugüne ulaştı." }
      ]
    ]
  },
  {
    ad: "Yeteneklerimizi Kullanıyoruz", harf: "İ", renk: "#2b7fb8", golge: "Benzetme Bozan",
    kahraman: {
      ad: "Evliya Çelebi", resim: "evliya", unvan: "Büyük gezgin",
      tanitim: "1611'de İstanbul'da doğdu. Uzun yıllar boyunca gezdi. Gördüğü şehirleri, insanları ve yemekleri merakla ve neşeyle yazdı.",
      eser: "Seyahatnâme (10 cilt)"
    },
    duraklar: [
      [
        { t: "sec", b: "benzetme", s: "Hangi cümlede benzetme vardır?", d: "Kardeşim arı gibi çalışkandır.", y: ["Kardeşim erken kalktı.", "Kardeşim okula gitti."], a: "“Gibi” sözcüğüyle kardeş arıya benzetilmiş." },
        { t: "eslestir", b: "benzetme", s: "Benzetmeleri tamamla.", c: [["Pamuk gibi", "yumuşak"], ["Buz gibi", "soğuk"], ["Tilki gibi", "kurnaz"]], a: "Pamuk yumuşaklığıyla, buz soğukluğuyla bilinir." },
        { t: "sec", b: "baglam", s: "“Evliya Çelebi bir **seyyah**tı. Ömrü yollarda, yeni şehirler görmekle geçti.”\n\n“Seyyah” ne demektir?", d: "Gezgin", y: ["Aşçı", "Doktor"], a: "Yollarda olması ve şehirler görmesi onun gezgin olduğunu anlatıyor." },
        { t: "sirala", b: "sozcuk", s: "Kelimeleri sıraya koy, anlamlı bir cümle kur.", d: ["Her", "çocuğun", "farklı", "bir", "yeteneği", "vardır."], a: "Doğrusu: Her çocuğun farklı bir yeteneği vardır." },
        { t: "sec", b: "benzetme", s: "Cümleyi en uygun örneklerle tamamla.\n\n“Müzik aletlerini severim, örneğin __”", d: "bağlama ve ney", y: ["elma ve armut", "masa ve sandalye"], a: "Bağlama ve ney birer müzik aletidir." }
      ],
      [
        { t: "dinle", b: "dinleAna", m: "Kerem resim yapmayı çok seviyordu. Her gün çizdi. Yıl sonunda okulun duvarını onun resmi süsledi.", s: "Dinlediğin metnin ana fikri nedir?", d: "Düzenli çalışmak başarı getirir.", y: ["Okul duvarları boyanmalıdır.", "Resim yapmak çok kolaydır."], a: "Kerem her gün çizdiği için resmi okul duvarını süsledi." },
        { t: "sec", b: "anafikir", m: "Zeynep ilk denemede blok flütü çalamadı. Vazgeçmedi, her akşam çalıştı. Bir ay sonra şarkıyı hatasız çaldı.", s: "Bu metnin ana fikri nedir?", d: "Çalışan insan yeteneğini geliştirir.", y: ["Flüt tahtadan yapılır.", "Akşamları erken uyumalıyız."], a: "Zeynep vazgeçmeyip çalıştığı için başardı." },
        { t: "sec", b: "benzetme", s: "“Gözleri __ gibi parlıyordu.”\n\nEn uygun benzetme hangisidir?", d: "yıldız", y: ["taş", "toprak"], a: "Yıldız parlaktır, bu yüzden parlayan göz yıldıza benzetilir." },
        { t: "sirala", b: "metin", m: "Evliya bir sabah yola çıktı. Günler sonra yeni bir şehre vardı. Sokak sokak gezdi. Akşam olunca gördüklerini defterine yazdı.", s: "Olayları oluş sırasına koy.", d: ["Evliya yola çıktı.", "Yeni bir şehre vardı.", "Şehri gezdi.", "Gördüklerini yazdı."], a: "Önce yola çıkar, sonra varır, gezer ve yazar." },
        { t: "sec", b: "nokta", s: "Hangisinde kesme işareti doğru kullanılmıştır?", d: "İstanbul'dan yola çıktı.", y: ["İstanbuldan' yola çıktı.", "İstanbul'dan yol'a çıktı."], a: "İstanbul özel addır, ek kesmeyle ayrılır. Yol özel ad değildir." }
      ]
    ]
  },
  {
    ad: "Bilim Yolculuğu", harf: "L", renk: "#4b5fc1", golge: "Atasözü Unutan",
    kahraman: {
      ad: "Oktay Sinanoğlu", resim: "oktay", unvan: "Türkçe düşünen bilim insanı",
      tanitim: "1935-2015 yıllarında yaşadı. Genç yaşta Yale Üniversitesinde kimya profesörü oldu. Bilimin Türkçe öğretilmesi gerektiğini savundu.",
      eser: "Bye-Bye Türkçe ve kuramsal kimya çalışmaları"
    },
    duraklar: [
      [
        { t: "sec", b: "atasozu", s: "“Damlaya damlaya göl olur.”\n\nBu atasözü ne anlatır?", d: "Küçük birikimler zamanla büyür.", y: ["Göller çok derindir.", "Yağmurda dışarı çıkılmaz."], a: "Küçük şeyler birike birike büyük olur." },
        { t: "sec", b: "mecaz", s: "Hangi cümlede **sıcak** sözcüğü mecaz anlamlıdır?", d: "Bizi sıcak bir gülümsemeyle karşıladı.", y: ["Çorba çok sıcak.", "Sıcak suyla yıkandı."], a: "Gülümsemenin ısısı ölçülmez. Burada sıcak, içten demektir." },
        { t: "eslestir", b: "atasozu", s: "Atasözlerini tamamla.", c: [["Ağaç yaşken", "eğilir."], ["Sakla samanı,", "gelir zamanı."], ["Bir elin nesi var,", "iki elin sesi var."]], a: "Atasözleri kalıplaşmıştır, sözcükleri değiştirilmez." },
        { t: "sec", b: "baglam", s: "“Bilim insanı aylarca uğraştı ve yeni bir ilaç **icat etti**.”\n\n“İcat etmek” ne demektir?", d: "İlk kez ortaya çıkarmak", y: ["Satın almak", "Kaybetmek"], a: "Daha önce olmayan bir şeyi ortaya çıkarmaya icat etmek denir." },
        { t: "sirala", b: "sozcuk", s: "Kelimeleri sıraya koy, anlamlı bir cümle kur.", d: ["Merak", "eden", "çocuk", "çok", "soru", "sorar."], a: "Doğrusu: Merak eden çocuk çok soru sorar." }
      ],
      [
        { t: "dinle", b: "dinleKonu", m: "Hezarfan Ahmed Çelebi kuşları uzun uzun izledi. Kendine kanatlar yaptı. Anlatılanlara göre Galata Kulesi'nden havalandı.", s: "Dinlediğin metnin konusu nedir?", d: "Hezarfan'ın uçma çabası", y: ["Kuşların beslenmesi", "Galata Kulesi'nin yapılışı"], a: "Kuşları izledi, kanat yaptı ve havalandı. Hepsi uçmak içindi." },
        { t: "sec", b: "atasozu", s: "Birlikte çalışmanın önemini hangi atasözü anlatır?", d: "Bir elin nesi var, iki elin sesi var.", y: ["Sakla samanı, gelir zamanı.", "Erken kalkan yol alır."], a: "Tek el ses çıkarmaz, iki el birlikte çıkarır." },
        { t: "sec", b: "mecaz", s: "Hangi cümlede **ağır** sözcüğü gerçek anlamlıdır?", d: "Taş çok ağırdı, kaldıramadık.", y: ["Bana ağır sözler söyledi.", "Ağır bir sorumluluk aldı."], a: "Taşın ağırlığı tartılabilir, bu yüzden gerçek anlamlıdır." },
        { t: "sirala", b: "metin", m: "Ali, “Buz neden erir?” diye sordu. “Sıcaktan erir.” diye tahmin etti. Bir buzu güneşe koyup deney yaptı. Sonucu defterine yazdı.", s: "Bir deneyin adımlarını sıraya koy.", d: ["Soru sordu.", "Tahmin etti.", "Deney yaptı.", "Sonucu yazdı."], a: "Bilim merakla, yani soruyla başlar." },
        { t: "sec", b: "atasozu", s: "Arkadaşın her sabah erkenden çalışmaya başlıyor ve işlerini bitiriyor. Ona hangi atasözü uyar?", d: "Erken kalkan yol alır.", y: ["Ağaç yaşken eğilir.", "Damlaya damlaya göl olur."], a: "İşe erken başlayan daha çok yol alır." }
      ]
    ]
  },
  {
    ad: "Millî Kültürümüz", harf: "İ", renk: "#a8552a", golge: "Masal Yutan",
    kahraman: {
      ad: "Dede Korkut", resim: "korkut", unvan: "Hikâyelerin bilge dedesi",
      tanitim: "Oğuz Türklerinin destansı hikâyelerini anlatan bilge ozandır. Kopuz çalar, öğüt verir, çocuklara ad koyar.",
      eser: "Dede Korkut Hikâyeleri"
    },
    duraklar: [
      [
        { t: "sec", b: "metin", m: "Eski bir Oğuz geleneğinde çocuklar, bir yiğitlik gösterince ad alırdı. Dirse Han'ın oğlu güçlü bir boğayı durdurdu. Dede Korkut ona Boğaç adını verdi.", s: "Çocuk neden Boğaç adını aldı?", d: "Boğayı durdurduğu için", y: ["Boğa beslediği için", "Dedesinin adı olduğu için"], a: "Boğayı durdurarak yiğitlik gösterdi ve bu adı aldı." },
        { t: "eslestir", b: "metin", m: "Ozan, şiirler söyleyen halk şairidir. Kopuz, ozanın çaldığı eski bir sazdır. Otağ ise beyin oturduğu büyük çadırdır.", s: "Metindeki bilgileri eşleştir.", c: [["Kopuz", "Eski bir saz"], ["Ozan", "Halk şairi"], ["Otağ", "Büyük çadır"]], a: "Cevaplar metinde: ozan halk şairi, kopuz saz, otağ büyük çadırdır." },
        { t: "sirala", b: "metin", m: "Boğa meydana çıkınca herkes kaçtı. Dirse Han'ın oğlu yerinden kıpırdamadı. Güçlü boğayı durdurdu. Dede Korkut da ona Boğaç adını verdi.", s: "Boğaç'ın hikâyesini oluş sırasına koy.", d: ["Boğa meydana çıktı.", "Çocuk kaçmadı.", "Boğayı durdurdu.", "Boğaç adını aldı."], a: "Çocuk önce boğayı durdurdu, sonra adını aldı." },
        { t: "sec", b: "sozcuk", s: "Boşluğa en uygun sözcük hangisidir?\n\nBayramda büyükleri ziyaret etmek güzel bir __.", d: "gelenektir", y: ["oyuncaktır", "mevsimdir"], a: "Kuşaktan kuşağa aktarılan alışkanlıklara gelenek denir." },
        { t: "sec", b: "nokta", s: "Boşluğa hangi noktalama işareti gelmeli?\n\nMeydanda Karagöz __ Hacivat ve Kavuklu vardı.", d: ",", y: [":", "!"], a: "Sıralanan adların arasına virgül konur." }
      ],
      [
        { t: "dinle", b: "dinleKonu", m: "Nasreddin Hoca göle maya çalıyordu. Görenler, göl maya tutar mı, dediler. Hoca güldü: Ya tutarsa!", s: "Dinlediğin metnin konusu nedir?", d: "Hoca'nın göle maya çalması", y: ["Hoca'nın gölde yüzmesi", "Hoca'nın yoğurt satması"], a: "Fıkra, Hoca'nın göle yoğurt mayası çalmasını anlatıyor." },
        { t: "sec", b: "nokta", s: "Karşılıklı konuşmalarda satır başına hangi işaret konur?", d: "Konuşma çizgisi (—)", y: ["Soru işareti (?)", "Virgül (,)"], a: "Konuşmaların başına konuşma çizgisi konur." },
        { t: "sirala", b: "sozcuk", s: "Kelimeleri sıraya koy, anlamlı bir cümle kur.", d: ["Bayram", "sabahı", "büyüklerimizin", "elini", "öptük."], a: "Doğrusu: Bayram sabahı büyüklerimizin elini öptük." },
        { t: "eslestir", b: "metin", m: "Nasreddin Hoca fıkralarıyla bizi güldürür. Karagöz, gölge oyununda perdeye çıkar. Mimar Sinan ise camiler ve köprüler yapmıştır.", s: "Kim, neyiyle tanınır?", c: [["Nasreddin Hoca", "Fıkralar"], ["Karagöz", "Gölge oyunu"], ["Mimar Sinan", "Camiler ve köprüler"]], a: "Karagöz gölge oyunudur, Mimar Sinan büyük bir mimardır." },
        { t: "sec", b: "anafikir", m: "Ninem bana kilim dokumayı öğretti. Ona da annesi öğretmiş. Ben de bir gün çocuklarıma öğreteceğim.", s: "Bu metnin ana fikri nedir?", d: "Kültürümüz kuşaktan kuşağa aktarılır.", y: ["Kilimler çok pahalıdır.", "Dokuma yapmak zordur."], a: "Kilim dokuma; anneden kıza, nineden toruna geçiyor." }
      ]
    ]
  },
  {
    ad: "Hak ve Sorumluluklarımız", harf: "M", renk: "#1f8a8a", golge: "Harf Karıştıran",
    kahraman: {
      ad: "Karamanoğlu Mehmet Bey", resim: "karaman", unvan: "Türkçenin koruyucusu",
      tanitim: "13. yüzyılda yaşamış bir beydir. 13 Mayıs 1277'de Türkçe konuşulmasını isteyen fermanıyla tanınır.",
      eser: "Türkçe fermanı (1277)"
    },
    duraklar: [
      [
        { t: "eslestir", b: "pekistir", s: "Sözcükleri pekiştirmeli hâlleriyle eşleştir.", c: [["Mavi", "Masmavi"], ["Temiz", "Tertemiz"], ["Yeşil", "Yemyeşil"]], a: "Pekiştirmeli sözcükler anlamı güçlendirir: çok temiz, tertemiz." },
        { t: "sec", b: "pekistir", s: "Hangisi doğru yazılmıştır?", d: "Bembeyaz", y: ["Bem beyaz", "Bem-beyaz"], a: "Pekiştirmeli sözcükler bitişik yazılır." },
        { t: "sec", b: "metin", m: "Okul bahçesi hepimizindir. Orada oynamak hakkımızdır. Onu temiz tutmak ise sorumluluğumuzdur.", s: "Metne göre hangisi sorumluluğumuzdur?", d: "Bahçeyi temiz tutmak", y: ["Bahçede oynamak", "Bahçeyi satmak"], a: "Oynamak hakkımız, temiz tutmak sorumluluğumuzdur." },
        { t: "sirala", b: "sozcuk", s: "Kelimeleri sıraya koy, anlamlı bir cümle kur.", d: ["Her", "çocuğun", "eğitim", "görme", "hakkı", "vardır."], a: "Doğrusu: Her çocuğun eğitim görme hakkı vardır." },
        { t: "sec", b: "nokta", s: "“Eyvah! Musluğu açık unuttum.”\n\nBu cümledeki ünlem işareti hangi duyguyu gösterir?", d: "Telaş", y: ["Merak", "Uyku"], a: "Eyvah sözü telaş ve korku anlatır." }
      ],
      [
        { t: "dinle", b: "dinleKonu", m: "Sınıfta seçim yapıldı. Her öğrenci bir oy kullandı. En çok oyu alan Mert başkan oldu.", s: "Dinlediğin metnin konusu nedir?", d: "Sınıf başkanı seçimi", y: ["Okul gezisi", "Spor yarışması"], a: "Öğrenciler oy kullandı ve bir başkan seçti." },
        { t: "sec", b: "pekistir", s: "“Yeni yıkanan gömlek __ oldu.”\n\nBoşluğa hangisi gelmeli?", d: "tertemiz", y: ["tentemiz", "ter temiz"], a: "Doğru yazılışı tertemizdir ve bitişik yazılır." },
        { t: "eslestir", b: "metin", m: "Oyun oynamak hakkımızdır, oyunda sıramızı beklemek sorumluluğumuzdur. Eğitim almak hakkımızdır, ödevimizi yapmak sorumluluğumuzdur. Sağlıklı yaşamak hakkımızdır, ellerimizi yıkamak sorumluluğumuzdur.", s: "Hakları sorumluluklarla eşleştir.", c: [["Oyun hakkı", "Sırasını beklemek"], ["Eğitim hakkı", "Ödevini yapmak"], ["Sağlık hakkı", "Ellerini yıkamak"]], a: "Her hak bir sorumluluk getirir." },
        { t: "sec", b: "anafikir", m: "Mehmet Bey herkesin anladığı dilin kullanılmasını istedi. Çünkü insanlar kendi dilinde hakkını daha iyi arar.", s: "Bu metnin ana fikri nedir?", d: "Ana dilimizi kullanmak önemlidir.", y: ["Beyler sarayda yaşar.", "Diller çok zordur."], a: "Metin, insanın kendi dilini kullanmasının önemini anlatıyor." },
        { t: "sirala", b: "sozcuk", s: "Son cümleyi kur ve Sözyutan'ı yen!", d: ["Ana dilim", "benim", "en", "değerli", "hazinemdir."], a: "Doğrusu: Ana dilim benim en değerli hazinemdir." }
      ]
    ]
  }
];

const HOCA_SOZLERI = [
  "Göle maya çaldım, tutmadı. Ama yine denedim! Sen de dene.",
  "Eşeğe ters bindim diye yolumdan dönmedim. Devam!",
  "Yanlış, doğrunun komşusudur. Kapıyı bir daha çal.",
  "Kazan doğurduysa sen de bu soruyu çözersin!"
];

if (typeof module !== "undefined") module.exports = { BECERILER, TEMALAR, HOCA_SOZLERI };
