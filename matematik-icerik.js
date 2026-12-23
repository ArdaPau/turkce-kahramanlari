// Matematik: 7 ünite, 36 hafta ve ek dersler. Yeni soru buraya eklenir, ardından "node test.js" çalıştırılır.
const ICERIK = {
  "sinif": { "no": 3, "ad": "3. sınıf", "kademe": "ilkokul", "uniteler": [
    {"no": 1, "ad": "Sayılar ve nicelikler (1)", "kisaAd": "Sayılar", "ilkHafta": 1, "sonHafta": 6, "renk": "kobalt", "hikaye": "Babası, Uluğ Bey’in doğancısıydı. “Kuşçu” adı da buradan gelir. Yanındaki minik doğan işte bu yüzden var!"},
    {"no": 2, "ad": "Sayılar ve nicelikler (2)", "kisaAd": "Kesir ve ölçü", "ilkHafta": 7, "sonHafta": 14, "renk": "turkuaz", "hikaye": "Semerkant’taki gözlemevinin başına geçti. Orada gökyüzünü ve yıldızları inceledi."},
    {"no": 3, "ad": "İşlemlerden cebirsel düşünmeye", "kisaAd": "Dört işlem", "ilkHafta": 15, "sonHafta": 25, "renk": "mercan", "hikaye": "Anlatılır ki gençken kimseye haber vermeden Kirman’a okumaya gitti. Döndüğünde Uluğ Bey’e Ay’ın evrelerini anlatan bir kitap armağan etti."},
    {"no": 4, "ad": "Nesnelerin geometrisi (1)", "kisaAd": "Geometri", "ilkHafta": 26, "sonHafta": 30, "renk": "mor", "hikaye": "İstanbul’a elçi olarak geldi. Fatih Sultan Mehmet onun bilgisine hayran kaldı ve İstanbul’da çalışmaya davet etti."},
    {"no": 5, "ad": "Nesnelerin geometrisi (2)", "kisaAd": "Simetri", "ilkHafta": 31, "sonHafta": 32, "renk": "kobalt", "hikaye": "İstanbul’a yerleşince Ayasofya Medresesi’nde ders verdi. Fatih Sultan Mehmet’in adını taşıyan Muhammediye adlı bir matematik kitabı yazdı."},
    {"no": 6, "ad": "Veriye dayalı araştırma", "kisaAd": "Veri", "ilkHafta": 33, "sonHafta": 35, "renk": "turkuaz", "hikaye": "Gökyüzü bilgisini anlattığı Fethiye adlı kitabını da Fatih Sultan Mehmet’e sundu."},
    {"no": 7, "ad": "Yıldız Şöleni", "kisaAd": "Şölen", "ilkHafta": 36, "sonHafta": 36, "renk": "mercan", "hikaye": "Ali Kuşçu 1474’te İstanbul’da öldü. Ama kitapları yüzyıllar boyunca okundu. Merak eden herkes biraz onun öğrencisidir!"}
  ] },
  "dersler": [{ "kod": "m", "ad": "Matematik", "sira": 1, "haftalar": [
    { "hafta": 1, "baslik": "1000’e kadar sayılar",
      "notlar": [
        {"metin": "Büyük kare 100, çubuk 10, küçük kare 1 eder. Burada 2 yüzlük, 4 onluk, 3 birlik var: 243.", "gorsel": [["onluk", 243]]},
        {"metin": "Sayıyı okurken önce yüzlüğü, sonra onluğu ve birliği söyleriz.", "gorsel": [["kisa", [["105", "yüz beş"], ["243", "iki yüz kırk üç"], ["680", "altı yüz seksen"], ["1000", "bin"]]]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "Modelde hangi sayı var?", "gorsel": [["onluk", 324]], "veri": {"birim": ""}, "cevap": 324, "ipucu": "Önce büyük kareleri say, onlar yüzlük.", "aciklama": "3 yüzlük, 2 onluk, 4 birlik: 324."},
        {"tip": "coktan_secmeli", "soru": "“Beş yüz yedi” nasıl yazılır?", "veri": {"secenekler": ["507", "570", "57"]}, "cevap": "507", "ipucu": "Okurken onluk söylenmedi. Onlar basamağına ne yazarız?", "aciklama": "Onluk olmadığı için ortaya 0 yazarız: 507."},
        {"tip": "dogru_yanlis", "soru": "680 sayısında 6 tane yüzlük vardır.", "cevap": true, "ipucu": "En soldaki rakama bak.", "aciklama": "6 yüzler basamağındadır: 600."},
        {"tip": "eslestirme", "soru": "Sayıları okunuşlarıyla eşleştir.", "cevap": [["418", "dört yüz on sekiz"], ["481", "dört yüz seksen bir"], ["814", "sekiz yüz on dört"], ["841", "sekiz yüz kırk bir"]], "ipucu": "Önce ilk rakama, yani yüzlüğe bak.", "aciklama": "Rakamların yeri değişince sayı da değişir."},
        {"tip": "sayi", "soru": "10 tane 100 bir araya gelirse hangi sayı olur?", "veri": {"birim": ""}, "cevap": 1000, "ipucu": "Yüzer yüzer say: 100, 200, 300…", "aciklama": "10 tane yüzlük bin eder."},
        {"tip": "coktan_secmeli", "soru": "999’dan hemen sonra hangi sayı gelir?", "veri": {"secenekler": ["1000", "990", "998"]}, "cevap": "1000", "ipucu": "1 fazlasını düşün.", "aciklama": "999’un 1 fazlası 1000’dir."},
        {"tip": "sayi", "soru": "Modelde hangi sayı var?", "gorsel": [["onluk", 206]], "veri": {"birim": ""}, "cevap": 206, "ipucu": "Çubuk yok. Demek ki onluk yok.", "aciklama": "2 yüzlük, 0 onluk, 6 birlik: 206."}
      ] },
    { "hafta": 2, "baslik": "Basamaklar",
      "notlar": [
        {"metin": "Bir rakamın değeri durduğu basamağa göre değişir. 555 sayısında üç tane 5 var ama değerleri farklı.", "gorsel": [["kisa", [["Yüzler basamağı", "500"], ["Onlar basamağı", "50"], ["Birler basamağı", "5"]]]]},
        {"metin": "Sayıyı basamak değerlerine ayırmaya çözümleme denir.", "gorsel": [["buyuk", "372 = 300 + 70 + 2"]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "384 sayısında 8’in basamak değeri kaçtır?", "veri": {"birim": ""}, "cevap": 80, "ipucu": "8 onlar basamağında duruyor.", "aciklama": "8 onluk, 80 eder."},
        {"tip": "coktan_secmeli", "soru": "600 + 40 + 9 hangi sayıdır?", "veri": {"secenekler": ["649", "694", "6049"]}, "cevap": "649", "ipucu": "Yüzlük 6, onluk 4, birlik 9.", "aciklama": "600 + 40 + 9 = 649"},
        {"tip": "dogru_yanlis", "soru": "405 sayısının onlar basamağındaki rakam 4’tür.", "cevap": false, "ipucu": "Basamakları sağdan say: birler, onlar, yüzler.", "aciklama": "Onlar basamağında 0 var. 4 yüzler basamağındadır."},
        {"tip": "eslestirme", "soru": "Sayıları çözümlenmiş hâliyle eşleştir.", "cevap": [["253", "200 + 50 + 3"], ["235", "200 + 30 + 5"], ["523", "500 + 20 + 3"], ["532", "500 + 30 + 2"]], "ipucu": "Önce yüzlüklere bak.", "aciklama": "Aynı rakamlarla dört farklı sayı yazdık."},
        {"tip": "coktan_secmeli", "soru": "718 sayısının yüzler basamağında hangi rakam var?", "veri": {"secenekler": ["7", "1", "8"]}, "cevap": "7", "ipucu": "En soldaki rakama bak.", "aciklama": "7 yüzler basamağındadır, değeri 700’dür."},
        {"tip": "sayi", "soru": "9 yüzlük ve 5 birlikten oluşan sayı kaçtır?", "veri": {"birim": ""}, "cevap": 905, "ipucu": "Onluk yok, yerini boş bırakma.", "aciklama": "900 + 5 = 905"},
        {"tip": "coktan_secmeli", "soru": "Hangi sayıda 4’ün değeri en büyüktür?", "veri": {"secenekler": ["461", "146", "614"]}, "cevap": "461", "ipucu": "4 hangi sayıda en solda?", "aciklama": "461’de 4 yüzler basamağındadır, değeri 400’dür."}
      ] },
    { "hafta": 3, "baslik": "Sıralama ve yuvarlama",
      "notlar": [
        {"metin": "Sayıları karşılaştırırken önce yüzlüklere bakarız. Eşitse onluklara, o da eşitse birliklere geçeriz.", "gorsel": [["buyuk", "425 < 452"]]},
        {"metin": "347 sayısı 340 ile 350 arasındadır. 350’ye daha yakın olduğu için en yakın onluk 350’dir.", "gorsel": [["sayiDogrusu", 340, 350, 1, 347]]}
      ],
      "sorular": [
        {"tip": "coktan_secmeli", "soru": "Hangi sayı en büyüktür?", "veri": {"secenekler": ["631", "613", "361"]}, "cevap": "631", "ipucu": "Yüzlükler eşitse onluklara bak.", "aciklama": "631 ve 613’te 6 yüzlük var. 631’in onluğu daha büyük."},
        {"tip": "siralama", "soru": "Sayıları küçükten büyüğe sırala.", "cevap": ["198", "289", "298", "829"], "ipucu": "Yüzlüğü en küçük olandan başla.", "aciklama": "198 < 289 < 298 < 829"},
        {"tip": "dogru_yanlis", "soru": "738 sayısına en yakın onluk 740’tır.", "cevap": true, "ipucu": "738, 730 ile 740 arasında.", "aciklama": "740’a yalnızca 2 adım var."},
        {"tip": "sayi", "soru": "462 sayısına en yakın onluk hangisidir?", "gorsel": [["sayiDogrusu", 460, 470, 1, 462]], "veri": {"birim": ""}, "cevap": 460, "ipucu": "462, 460 ile 470 arasında.", "aciklama": "460’a 2, 470’e 8 adım var. 460 daha yakın."},
        {"tip": "sayi", "soru": "680 sayısına en yakın yüzlük hangisidir?", "gorsel": [["sayiDogrusu", 600, 700, 10, 680]], "veri": {"birim": ""}, "cevap": 700, "ipucu": "600 ile 700 arasında düşün.", "aciklama": "700’e 20 adım, 600’e 80 adım var."},
        {"tip": "coktan_secmeli", "soru": "Hangi karşılaştırma doğrudur?", "veri": {"secenekler": ["507 > 499", "507 < 499", "499 > 507"]}, "cevap": "507 > 499", "ipucu": "Önce yüzlüklere bak: 5 ve 4.", "aciklama": "5 yüzlük, 4 yüzlükten büyüktür."},
        {"tip": "coktan_secmeli", "soru": "300 ile 400’ün tam ortasındaki sayı hangisidir?", "gorsel": [["sayiDogrusu", 300, 400, 10, 350]], "veri": {"secenekler": ["350", "340", "305"]}, "cevap": "350", "ipucu": "İki yana da eşit uzaklıkta olmalı.", "aciklama": "350, iki sayıya da 50 adım uzaktadır."}
      ] },
    { "hafta": 4, "baslik": "Ritmik sayma",
      "notlar": [
        {"metin": "Hep aynı sayıyı ekleyerek saymaya ritmik sayma denir. 6’şar sayalım.", "gorsel": [["buyuk", "6, 12, 18, 24, 30"]]},
        {"metin": "1000 içinde onar ve yüzer sayabiliriz. Geriye sayarken her adımda azaltırız.", "gorsel": [["kisa", [["Onar", "450, 460, 470"], ["Yüzer", "300, 400, 500"], ["Geriye yüzer", "800, 700, 600"]]]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "Yedişer say: 7, 14, 21, 28, ?", "veri": {"birim": ""}, "cevap": 35, "ipucu": "28’e 7 ekle.", "aciklama": "28 + 7 = 35"},
        {"tip": "sayi", "soru": "Onar say: 480, 490, ?", "veri": {"birim": ""}, "cevap": 500, "ipucu": "490’a 10 ekle.", "aciklama": "490 + 10 = 500"},
        {"tip": "dogru_yanlis", "soru": "Dokuzar sayarken 27’den sonra 35 gelir.", "cevap": false, "ipucu": "27’ye 9 ekle.", "aciklama": "27 + 9 = 36"},
        {"tip": "siralama", "soru": "Dokuzar ritmik saymayı sırala.", "cevap": ["9", "18", "27", "36", "45"], "ipucu": "Her adımda 9 artar.", "aciklama": "9, 18, 27, 36, 45: birler basamağı hep 1 azalıyor."},
        {"tip": "sayi", "soru": "Geriye doğru yüzer say: 900, 800, 700, ?", "veri": {"birim": ""}, "cevap": 600, "ipucu": "700’den 100 çıkar.", "aciklama": "700 − 100 = 600"},
        {"tip": "coktan_secmeli", "soru": "8, 16, 24, 32 dizisinde kaçar sayılmış?", "veri": {"secenekler": ["Sekizer", "Altışar", "Dokuzar"]}, "cevap": "Sekizer", "ipucu": "İki sayı arasındaki farkı bul.", "aciklama": "16 − 8 = 8"},
        {"tip": "coktan_secmeli", "soru": "Hangi sayı altışar sayarken söylenmez?", "veri": {"secenekler": ["32", "36", "42"]}, "cevap": "32", "ipucu": "6, 12, 18, 24, 30, 36, 42 diye say.", "aciklama": "30’dan sonra 36 gelir, 32 atlanır."}
      ] },
    { "hafta": 5, "baslik": "Tek, çift ve tahmin",
      "notlar": [
        {"metin": "İkişerli gruplara ayrılınca hiç artmayan sayılar çift, 1 artan sayılar tektir. Birler basamağına bakmak yeter.", "gorsel": [["kisa", [["Çift", "0, 2, 4, 6, 8 ile biter"], ["Tek", "1, 3, 5, 7, 9 ile biter"]]]]},
        {"metin": "Çok sayıda nesneyi tek tek saymadan tahmin edebiliriz. Bir sırayı say, kaç sıra olduğuna bak.", "gorsel": [["kume", 5, 8, 1]]}
      ],
      "sorular": [
        {"tip": "gruplama", "soru": "Sayıları ayır.", "veri": {"gruplar": ["Tek", "Çift"]}, "cevap": {"36": "Çift", "91": "Tek", "128": "Çift", "347": "Tek", "570": "Çift", "605": "Tek"}, "ipucu": "Yalnızca birler basamağına bak.", "aciklama": "Birler basamağı sayının tek mi çift mi olduğunu söyler."},
        {"tip": "coktan_secmeli", "soru": "İki tek sayının toplamı nasıl olur?", "veri": {"secenekler": ["Çift", "Tek"]}, "cevap": "Çift", "ipucu": "Dene: 3 + 5 kaç eder?", "aciklama": "3 + 5 = 8. Artan birler birleşip bir ikili oluşturur."},
        {"tip": "dogru_yanlis", "soru": "İki çift sayının toplamı her zaman çifttir.", "cevap": true, "ipucu": "4 + 6 gibi örnekler dene.", "aciklama": "İkişerli gruplar birleşince yine artan olmaz."},
        {"tip": "coktan_secmeli", "soru": "Bir tek sayı ile bir çift sayının toplamı nasıl olur?", "veri": {"secenekler": ["Tek", "Çift"]}, "cevap": "Tek", "ipucu": "Dene: 7 + 4 kaç eder?", "aciklama": "7 + 4 = 11, yani tek."},
        {"tip": "sayi", "soru": "Her sırada 10 nokta var. Toplam kaç nokta var?", "gorsel": [["kume", 6, 10, 1]], "veri": {"birim": "nokta"}, "cevap": 60, "ipucu": "Kaç sıra olduğunu say.", "aciklama": "6 × 10 = 60"},
        {"tip": "coktan_secmeli", "soru": "Bir kavanozda yaklaşık kaç bilye olduğunu en iyi nasıl tahmin ederiz?", "veri": {"secenekler": ["Bir katı sayıp kat sayısını düşünerek", "Gözümüzü kapatıp bir sayı söyleyerek", "Yalnızca en üsttekileri sayarak"]}, "cevap": "Bir katı sayıp kat sayısını düşünerek", "ipucu": "Bütünü küçük parçalara ayırmayı düşün.", "aciklama": "Bir parçayı sayıp kaç parça olduğunu düşünmek iyi bir yoldur."},
        {"tip": "coktan_secmeli", "soru": "Hangisi çift sayıdır?", "veri": {"secenekler": ["734", "743", "437"]}, "cevap": "734", "ipucu": "Son rakama bak.", "aciklama": "734’ün birler basamağında 4 var, çifttir."}
      ] },
    { "hafta": 6, "baslik": "Geometrik örüntüler",
      "notlar": [
        {"metin": "Örüntüde şekiller bir kurala göre tekrar eder. Kuralı bulursan sıradakini de bilirsin.", "gorsel": [["sira", "ukukuk"]]},
        {"metin": "Kaplama yaparken şekiller arasında boşluk kalmaz.", "gorsel": [["dose", "kare"]]}
      ],
      "sorular": [
        {"tip": "coktan_secmeli", "soru": "Soru işaretinin yerine hangisi gelir?", "gorsel": [["sira", "ukkukku?"]], "veri": {"secenekler": [{"ad": "Üçgen", "gorsel": [["sira", "u"]]}, {"ad": "Kare", "gorsel": [["sira", "k"]]}, {"ad": "Daire", "gorsel": [["sira", "y"]]}]}, "cevap": "Kare", "ipucu": "Kural: üçgen, kare, kare. Son üçgenden sonra ne gelir?", "aciklama": "Üçgenden sonra kare gelir."},
        {"tip": "coktan_secmeli", "soru": "Hangisi hiç boşluk bırakmadan kaplamış?", "veri": {"secenekler": [{"ad": "Daireler", "gorsel": [["dose", "daire"]]}, {"ad": "Yıldızlar", "gorsel": [["dose", "yildiz"]]}, {"ad": "Kareler", "gorsel": [["dose", "kare"]]}]}, "cevap": "Kareler", "ipucu": "Şekillerin arasına dikkatle bak.", "aciklama": "Karelerin kenarları birbirine tam oturur."},
        {"tip": "dogru_yanlis", "soru": "Üçgen, kare, üçgen, kare diye giden örüntüde 5. şekil üçgendir.", "cevap": true, "ipucu": "Sırayla parmaklarınla say.", "aciklama": "1, 3 ve 5. sıradaki şekiller üçgendir."},
        {"tip": "coktan_secmeli", "soru": "Üçgenler sırayla dönüyor. Sıradaki hangisi?", "gorsel": [["sira", "uauau?"]], "veri": {"secenekler": [{"ad": "Ters üçgen", "gorsel": [["sira", "a"]]}, {"ad": "Düz üçgen", "gorsel": [["sira", "u"]]}, {"ad": "Kare", "gorsel": [["sira", "k"]]}]}, "cevap": "Ters üçgen", "ipucu": "Bir düz, bir ters.", "aciklama": "Düz üçgenden sonra ters üçgen gelir."},
        {"tip": "simetri", "soru": "Satranç tahtası gibi giden örüntüyü sağa doğru tamamla.", "veri": {"sutun": 6, "satir": 3, "dolu": [0, 2, 7, 12, 14]}, "cevap": [4, 9, 11, 16], "ipucu": "Her satırda bir dolu, bir boş gider.", "aciklama": "Dolu kareler yan yana gelmez, birer atlayarak gider."},
        {"tip": "sayi", "soru": "Bir duvarın her sırasına 6 kare fayans sığıyor. 4 sıra için kaç fayans gerekir?", "gorsel": [["izgara", 4, 6, 6, null]], "veri": {"birim": "fayans"}, "cevap": 24, "ipucu": "6’yı 4 kez topla.", "aciklama": "4 × 6 = 24"},
        {"tip": "coktan_secmeli", "soru": "Kural: kırmızı, mavi, mavi. 7. kare hangi renk olur?", "gorsel": [["sira", "rbbrbb?"]], "veri": {"secenekler": ["Kırmızı", "Mavi"]}, "cevap": "Kırmızı", "ipucu": "3 karede bir baştan başlıyor.", "aciklama": "6 karede kural iki kez biter, 7. kare yeniden kırmızıdır."}
      ] },
    { "hafta": 7, "baslik": "Bütün, yarım, çeyrek",
      "notlar": [
        {"metin": "Bir bütünü eş parçalara ayıralım. Alttaki sayı payda: kaç eş parça var? Üstteki sayı pay: kaçını aldık?", "gorsel": [["pasta", 4, 3], ["buyuk", "{3/4}"]]},
        {"metin": "Payı 1 olan kesre birim kesir denir. Bütünün tek bir eş parçasıdır.", "gorsel": [["cubuk", 5, 1]]}
      ],
      "sorular": [
        {"tip": "coktan_secmeli", "soru": "Pastanın kaçta kaçı boyalı?", "gorsel": [["pasta", 4, 1]], "veri": {"secenekler": ["{1/2}", "{1/4}", "{3/4}"]}, "cevap": "{1/4}", "ipucu": "Önce bütün dilimleri say, bu sayı alta yazılır. Sonra boyalıları say.", "aciklama": "4 eş dilimden 1 tanesi boyalı: dörtte bir."},
        {"tip": "boyama", "soru": "Pastanın {3/4} kadarını boya.", "veri": {"bicim": "pasta", "parca": 4}, "cevap": 3, "ipucu": "Pay 3. Demek ki 3 dilim boyayacaksın.", "aciklama": "4 eş dilimden 3 tanesini boyarsan dörtte üç olur."},
        {"tip": "dogru_yanlis", "soru": "{1/2} ile yarım aynı şeydir.", "cevap": true, "ipucu": "Bütünü iki eş parçaya ayır.", "aciklama": "İki eş parçadan biri yarımdır."},
        {"tip": "eslestirme", "soru": "Kesirleri okunuşlarıyla eşleştir.", "cevap": [["{1/2}", "yarım"], ["{1/4}", "çeyrek"], ["{3/5}", "beşte üç"], ["{2/7}", "yedide iki"]], "ipucu": "Okurken önce paydayı söyleriz: beşte üç gibi.", "aciklama": "Önce payda, sonra pay okunur."},
        {"tip": "coktan_secmeli", "soru": "Hangisi birim kesirdir?", "veri": {"secenekler": ["{3/8}", "{5/9}", "{1/6}", "{2/3}"]}, "cevap": "{1/6}", "ipucu": "Birim kesir tek bir parçadır. Payına bak.", "aciklama": "Birim kesrin payı her zaman 1’dir."},
        {"tip": "coktan_secmeli", "soru": "Defne simidini 6 eş parçaya böldü. 5 parçasını kardeşine verdi. Kardeşine simidin kaçta kaçını verdi?", "gorsel": [["pasta", 6, 5]], "veri": {"secenekler": ["{1/6}", "{6/5}", "{5/6}"]}, "cevap": "{5/6}", "ipucu": "Toplam parça sayısı paydaya, verilen parça sayısı paya yazılır.", "aciklama": "6 parçanın 5’ini verdi: altıda beş."},
        {"tip": "coktan_secmeli", "soru": "{4/9} kesrinde 9 bize ne söyler?", "veri": {"secenekler": ["9 parça boyanmış", "Bütün 9 eş parçaya ayrılmış", "Bütün 4 eş parçaya ayrılmış"]}, "cevap": "Bütün 9 eş parçaya ayrılmış", "ipucu": "9 çizginin altında, yani payda.", "aciklama": "Payda, bütünün kaç eş parçaya ayrıldığını gösterir."}
      ] },
    { "hafta": 8, "baslik": "Onda, yüzde ve çokluklar",
      "notlar": [
        {"metin": "Bütünü 100 eş parçaya ayırırsak her parça yüzde bir olur. 10 eş parçaya ayırsaydık onda bir olurdu.", "gorsel": [["izgara", 10, 10, 1, 230]]},
        {"metin": "Bir çokluğun birim kesir kadarını bulmak için sayıyı paydaya böleriz. 12’nin {1/3} kadarı: 12 ÷ 3 = 4", "gorsel": [["kume", 3, 4, 1]]}
      ],
      "sorular": [
        {"tip": "isaretleme", "soru": "Sayı doğrusunda {7/10} nerede? Dokunarak göster.", "veri": {"parca": 10}, "cevap": 7, "ipucu": "0 ile 1 arası 10 eş parça. 0’dan başlayıp 7 adım say.", "aciklama": "0’dan sonra yedinci çizgi onda yedidir."},
        {"tip": "coktan_secmeli", "soru": "Yüzlük karenin kaçta kaçı boyalı?", "gorsel": [["izgara", 10, 10, 24, 230]], "veri": {"secenekler": ["{24/10}", "{76/100}", "{24/100}"]}, "cevap": "{24/100}", "ipucu": "Bir satırda 10 kare var. Kaç satır dolu, kaç kare fazla?", "aciklama": "2 dolu satır ve 4 kare, toplam 24 kare: yüzde yirmi dört."},
        {"tip": "dogru_yanlis", "soru": "{7/10} kesrinin paydası 7’dir.", "cevap": false, "ipucu": "Payda çizginin altındadır.", "aciklama": "Payda 10, pay 7’dir."},
        {"tip": "sayi", "soru": "20 cevizin {1/4} kadarı kaç cevizdir?", "gorsel": [["kume", 4, 5, 1]], "veri": {"birim": "ceviz"}, "cevap": 5, "ipucu": "20 cevizi 4 eş gruba ayır. Bir grupta kaç tane var?", "aciklama": "20 ÷ 4 = 5"},
        {"tip": "sayi", "soru": "Kerem’in 35 misketi var. {1/5} kadarını arkadaşına verdi. Kaç misket verdi?", "veri": {"birim": "misket"}, "cevap": 7, "ipucu": "35’i 5’e böl.", "aciklama": "35 ÷ 5 = 7"},
        {"tip": "coktan_secmeli", "soru": "Hangi kesrin payı paydasından küçüktür?", "veri": {"secenekler": ["{9/4}", "{5/5}", "{3/8}"]}, "cevap": "{3/8}", "ipucu": "Üstteki sayı alttakinden küçük olmalı.", "aciklama": "3, 8’den küçüktür."},
        {"tip": "boyama", "soru": "Şeklin {6/10} kadarını boya.", "veri": {"bicim": "kare", "parca": 10, "satir": 2}, "cevap": 6, "ipucu": "10 kareden kaç tanesi? Paya bak.", "aciklama": "10 eş kareden 6 tanesi onda altıdır."}
      ] },
    { "hafta": 9, "baslik": "Zaman ölçme",
      "notlar": [
        {"metin": "Kısa kol akreptir, saati gösterir. Uzun kol yelkovandır, dakikayı gösterir. Yelkovan bir sayıdan ötekine 5 dakikada gider.", "gorsel": [["saat", 9, 20]]},
        {"metin": "Zaman birimleri birbirine bağlıdır. Bunları aklında tut!", "gorsel": [["kisa", [["1 dakika", "60 saniye"], ["1 saat", "60 dakika"], ["1 gün", "24 saat"], ["1 hafta", "7 gün"], ["1 yıl", "52 hafta"], ["1 yıl", "365 gün"]]]]}
      ],
      "sorular": [
        {"tip": "coktan_secmeli", "soru": "Saat kaç?", "gorsel": [["saat", 8, 15]], "veri": {"secenekler": ["08.15", "03.40", "08.45"]}, "cevap": "08.15", "ipucu": "Kısa kol 8’i yeni geçmiş. Uzun kol 3’te: 5, 10, 15.", "aciklama": "Akrep 8’i biraz geçmiş, yelkovan 3’te: sekizi çeyrek geçiyor."},
        {"tip": "saat_kurma", "soru": "Saati 10.30’a ayarla.", "cevap": {"saat": 10, "dakika": 30}, "ipucu": "30 dakika için uzun kol 6’nın üstüne gelir.", "aciklama": "10.30’da yelkovan 6’da, akrep 10 ile 11’in tam ortasındadır."},
        {"tip": "dogru_yanlis", "soru": "Yelkovan 6’nın üstündeyken saat buçuktur.", "cevap": true, "ipucu": "Yelkovan 6’dayken kaç dakika geçmiştir?", "aciklama": "30 dakika geçmiştir, yani buçuk."},
        {"tip": "eslestirme", "soru": "Eşit olan süreleri eşleştir.", "cevap": [["1 dakika", "60 saniye"], ["1 gün", "24 saat"], ["1 hafta", "7 gün"], ["1 yıl", "52 hafta"]], "ipucu": "En kısa süreden başla: dakika ile saniye.", "aciklama": "Harika bir hafıza!"},
        {"tip": "saat_kurma", "soru": "Saati 04.45’e ayarla.", "cevap": {"saat": 4, "dakika": 45}, "ipucu": "45 dakika için uzun kol 9’a gelir.", "aciklama": "04.45’te yelkovan 9’da, akrep 5’e yaklaşmıştır."},
        {"tip": "coktan_secmeli", "soru": "Otobüs 09.10’da kalktı, 11.40’ta vardı. Yolculuk ne kadar sürdü?", "veri": {"secenekler": ["2 saat 10 dakika", "2 saat 30 dakika", "3 saat 30 dakika"]}, "cevap": "2 saat 30 dakika", "ipucu": "Önce saatleri say: 09.10’dan 11.10’a. Sonra kalan dakikaları ekle.", "aciklama": "09.10’dan 11.10’a 2 saat, 11.40’a 30 dakika daha."},
        {"tip": "sayi", "soru": "Elif her gün 20 dakika kitap okuyor. 3 günde toplam kaç dakika okur?", "veri": {"birim": "dakika"}, "cevap": 60, "ipucu": "20’yi 3 kez topla.", "aciklama": "20 + 20 + 20 = 60"}
      ] },
    { "hafta": 10, "baslik": "Olaylar ne kadar sürer?",
      "notlar": [
        {"metin": "Bazı işler saniyeler, bazıları dakikalar, bazıları saatler sürer. Süreyi tahmin ederken bildiğin bir işle karşılaştır.", "gorsel": [["kisa", [["El çırpmak", "1 saniye"], ["Diş fırçalamak", "2 dakika"], ["Bir ders", "40 dakika"], ["Gece uykusu", "9 saat"]]]]},
        {"metin": "Bitiş saatinden başlangıç saatini çıkarırsak geçen süreyi buluruz. 14.00’te başlayıp 14.40’ta biten ders 40 dakika sürer.", "gorsel": [["saat", 2, 40]]}
      ],
      "sorular": [
        {"tip": "eslestirme", "soru": "İşleri yaklaşık süreleriyle eşleştir.", "cevap": [["Hapşırmak", "1 saniye"], ["Diş fırçalamak", "2 dakika"], ["Çizgi film izlemek", "20 dakika"], ["Gece uykusu", "9 saat"]], "ipucu": "En kısa işten başla.", "aciklama": "Süreleri çok iyi tahmin ettin."},
        {"tip": "coktan_secmeli", "soru": "Bir bardak su içmek yaklaşık ne kadar sürer?", "veri": {"secenekler": ["10 saniye", "10 saat", "10 gün"]}, "cevap": "10 saniye", "ipucu": "Bardağı bitirene kadar kaça kadar sayarsın?", "aciklama": "Birkaç yudum, birkaç saniyedir."},
        {"tip": "dogru_yanlis", "soru": "Yarım saat 50 dakikadır.", "cevap": false, "ipucu": "1 saat 60 dakikadır.", "aciklama": "60’ın yarısı 30’dur. Yarım saat 30 dakikadır."},
        {"tip": "sayi", "soru": "Film 15.10’da başladı, 15.45’te bitti. Kaç dakika sürdü?", "veri": {"birim": "dakika"}, "cevap": 35, "ipucu": "45’ten 10’u çıkar.", "aciklama": "45 − 10 = 35"},
        {"tip": "siralama", "soru": "Kısa süreden uzun süreye sırala.", "cevap": ["1 saniye", "1 dakika", "1 saat", "1 gün", "1 hafta"], "ipucu": "En kısası saniyedir.", "aciklama": "60 saniye 1 dakika, 60 dakika 1 saat eder."},
        {"tip": "sayi", "soru": "2 saat kaç dakikadır?", "veri": {"birim": "dakika"}, "cevap": 120, "ipucu": "1 saat 60 dakikadır.", "aciklama": "60 + 60 = 120"},
        {"tip": "coktan_secmeli", "soru": "Hangi iş daha uzun sürer?", "veri": {"secenekler": ["Bir bitkinin çiçek açması", "Ayakkabı bağlamak", "Merdiven çıkmak"]}, "cevap": "Bir bitkinin çiçek açması", "ipucu": "Hangisi günler alır?", "aciklama": "Bitkinin çiçek açması günler, haftalar sürer."}
      ] },
    { "hafta": 11, "baslik": "Uzunluk ölçme",
      "notlar": [
        {"metin": "Kısa uzunlukları santimetreyle (cm), daha uzunları metreyle (m) ölçeriz.", "gorsel": [["buyuk", "1 m = 100 cm"]]},
        {"metin": "Şehirler arası gibi çok uzun yolları kilometreyle (km) söyleriz.", "gorsel": [["buyuk", "1 km = 1000 m"]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "3 metre kaç santimetredir?", "veri": {"birim": "cm"}, "cevap": 300, "ipucu": "1 metre 100 santimetre. 3 tane 100?", "aciklama": "100 + 100 + 100 = 300"},
        {"tip": "coktan_secmeli", "soru": "Kalemin boyu kaç santimetre?", "gorsel": [["cetvel", 12, 7]], "veri": {"secenekler": ["6 cm", "7 cm", "8 cm"]}, "cevap": "7 cm", "ipucu": "Kalem 0’dan başlıyor. Ucu hangi sayıda?", "aciklama": "Kalem 0’dan 7’ye kadar uzanıyor."},
        {"tip": "dogru_yanlis", "soru": "Bir kalemin boyunu kilometreyle ölçeriz.", "cevap": false, "ipucu": "Kilometre çok uzun yollar içindir.", "aciklama": "Kalemin boyunu santimetreyle ölçeriz."},
        {"tip": "eslestirme", "soru": "Uzunlukları eşleştir.", "cevap": [["Silginin boyu", "4 cm"], ["Kapının yüksekliği", "2 m"], ["Futbol sahasının boyu", "100 m"], ["Ankara–İstanbul arası", "452 km"]], "ipucu": "En kısa olandan başla.", "aciklama": "Doğru birimi seçmek ölçmenin yarısıdır."},
        {"tip": "coktan_secmeli", "soru": "250 santimetre başka nasıl yazılır?", "veri": {"secenekler": ["25 m", "2 m 5 cm", "2 m 50 cm"]}, "cevap": "2 m 50 cm", "ipucu": "250’nin içinde kaç tane 100 var?", "aciklama": "200 cm 2 metredir, geriye 50 cm kalır."},
        {"tip": "isaretleme", "soru": "Cetvelle 9 cm uzunluğunda bir doğru parçası çiz.", "veri": {"parca": 12, "cetvel": true}, "cevap": 9, "ipucu": "0’dan başladın. Bitiş için 9’a dokun.", "aciklama": "0 ile 9 arası 9 santimetredir."},
        {"tip": "coktan_secmeli", "soru": "1 kilometre kaç metredir?", "veri": {"secenekler": ["10 metre", "100 metre", "1000 metre"]}, "cevap": "1000 metre", "ipucu": "Kilogramı hatırla: “kilo” bin demekti.", "aciklama": "1 km = 1000 m"}
      ] },
    { "hafta": 12, "baslik": "Tartma",
      "notlar": [
        {"metin": "Ağır varlıkları kilogramla (kg), hafif varlıkları gramla (g) ölçeriz.", "gorsel": [["kisa", [["Bir kedi", "kilogram"], ["Bir karpuz", "kilogram"], ["Bir silgi", "gram"], ["Bir elma", "gram"]]]]},
        {"metin": "Terazide iki kefe aynı hizadaysa kütleler eşittir.", "gorsel": [["terazi", 500, 500]]}
      ],
      "sorular": [
        {"tip": "coktan_secmeli", "soru": "Hangisinin kütlesini gramla ölçeriz?", "veri": {"secenekler": ["Bisiklet", "Silgi", "Buzdolabı"]}, "cevap": "Silgi", "ipucu": "En hafif olanı düşün.", "aciklama": "Silgi çok hafiftir, gramla ölçülür."},
        {"tip": "toplama", "soru": "Teraziyi dengele: sağ kefeye 750 g koy.", "veri": {"birim": "tart", "hedef": 750, "parcalar": [500, 200, 100, 50]}, "cevap": 750, "ipucu": "500 ile başla. Geriye 250 kalır.", "aciklama": "500 + 200 + 50 = 750"},
        {"tip": "dogru_yanlis", "soru": "1 kilogram pamuk ile 1 kilogram demirin kütlesi eşittir.", "cevap": true, "ipucu": "İkisi de kaç kilogram?", "aciklama": "İkisi de 1 kilogramdır. Pamuk yalnızca daha çok yer kaplar."},
        {"tip": "eslestirme", "soru": "Hangisi yaklaşık kaç gram ya da kilogram?", "cevap": [["Kurşun kalem", "5 g"], ["Elma", "150 g"], ["Kedi", "4 kg"], ["Yetişkin insan", "70 kg"]], "ipucu": "En hafiften en ağıra doğru sırala.", "aciklama": "Tahmin gücün çok iyi!"},
        {"tip": "sayi", "soru": "Bir kasada 18 kg, diğerinde 24 kg elma var. Toplam kaç kilogram?", "veri": {"birim": "kg"}, "cevap": 42, "ipucu": "18 ile 24’ü topla.", "aciklama": "18 + 24 = 42"},
        {"tip": "sayi", "soru": "Marketten 250 g peynir ve 400 g zeytin aldık. Toplam kaç gram?", "veri": {"birim": "g"}, "cevap": 650, "ipucu": "Önce yüzlükleri topla: 200 + 400.", "aciklama": "250 + 400 = 650"},
        {"tip": "coktan_secmeli", "soru": "1 kilogram kaç gramdır?", "veri": {"secenekler": ["10 gram", "100 gram", "1000 gram"]}, "cevap": "1000 gram", "ipucu": "“Kilo” bin demektir.", "aciklama": "1 kilogram, bin gramdır."}
      ] },
    { "hafta": 13, "baslik": "Paralarımız",
      "notlar": [
        {"metin": "1 lira 100 kuruştur.", "gorsel": [["buyuk", "1 lira = 100 kuruş"]]},
        {"metin": "245 kuruşun içinde 2 tane 100 kuruş var. Bu yüzden 245 kuruş, 2 lira 45 kuruş eder.", "gorsel": [["kisa", [["200 kuruş", "2 lira"], ["45 kuruş", "45 kuruş"], ["245 kuruş", "2 lira 45 kuruş"]]]]}
      ],
      "sorular": [
        {"tip": "toplama", "soru": "Kumbaraya 1 lira 75 kuruş koy.", "veri": {"birim": "para", "parcalar": [100, 50, 25, 10]}, "cevap": 175, "ipucu": "Önce 1 lira at. Sonra 50 kuruşa ne eklersen 75 olur?", "aciklama": "1 lira + 50 kuruş + 25 kuruş = 1 lira 75 kuruş"},
        {"tip": "coktan_secmeli", "soru": "430 kuruş başka nasıl söylenir?", "veri": {"secenekler": ["43 lira", "4 lira 3 kuruş", "4 lira 30 kuruş"]}, "cevap": "4 lira 30 kuruş", "ipucu": "430’un içinde kaç tane 100 var?", "aciklama": "400 kuruş 4 liradır, geriye 30 kuruş kalır."},
        {"tip": "dogru_yanlis", "soru": "4 tane 25 kuruş 1 lira eder.", "cevap": true, "ipucu": "25, 50, 75… diye say.", "aciklama": "4 × 25 = 100 kuruş, yani 1 lira."},
        {"tip": "sayi", "soru": "3 lira kaç kuruş eder?", "veri": {"birim": "kuruş"}, "cevap": 300, "ipucu": "1 lira 100 kuruş. 3 tane 100 kaç eder?", "aciklama": "100 + 100 + 100 = 300"},
        {"tip": "coktan_secmeli", "soru": "Simit 12 lira 50 kuruş, ayran 10 lira 50 kuruş. İkisi birlikte ne kadar?", "veri": {"secenekler": ["23 lira", "22 lira 50 kuruş", "23 lira 50 kuruş"]}, "cevap": "23 lira", "ipucu": "Liraları topla. Sonra 50 kuruş ile 50 kuruşu topla.", "aciklama": "22 lira ve 100 kuruş. 100 kuruş 1 liradır: 23 lira."},
        {"tip": "toplama", "soru": "Kumbaraya 90 kuruş koy.", "veri": {"birim": "para", "parcalar": [50, 25, 10, 5]}, "cevap": 90, "ipucu": "50 kuruşla başla. Geriye 40 kuruş kalır.", "aciklama": "Örneğin 50 + 25 + 10 + 5 = 90"},
        {"tip": "sayi", "soru": "Defne’nin 50 lirası vardı. 32 liralık bir defter aldı. Kaç lirası kaldı?", "veri": {"birim": "lira"}, "cevap": 18, "ipucu": "50’den 32’yi çıkar.", "aciklama": "50 − 32 = 18"}
      ] },
    { "hafta": 14, "baslik": "Alışverişte liralar",
      "notlar": [
        {"metin": "Kâğıt paralarımız 5, 10, 20, 50, 100 ve 200 liradır. Aynı tutarı farklı paralarla ödeyebiliriz.", "gorsel": [["kisa", [["200 lira", "100 + 100"], ["200 lira", "4 tane 50"], ["200 lira", "10 tane 20"]]]]},
        {"metin": "200 liradan büyük tutarları birden çok kâğıt parayla öderiz.", "gorsel": [["buyuk", "350 = 200 + 100 + 50"]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "1 tane 200, 1 tane 50, 1 tane 20 lira kaç lira eder?", "veri": {"birim": "lira"}, "cevap": 270, "ipucu": "Büyük paradan başlayarak topla.", "aciklama": "200 + 50 + 20 = 270"},
        {"tip": "coktan_secmeli", "soru": "100 lira kaç tane 20 lira eder?", "veri": {"secenekler": ["5", "4", "10"]}, "cevap": "5", "ipucu": "Yirmişer say: 20, 40, 60…", "aciklama": "5 × 20 = 100"},
        {"tip": "dogru_yanlis", "soru": "3 tane 50 lira, 200 liradan fazladır.", "cevap": false, "ipucu": "50’yi 3 kez topla.", "aciklama": "3 × 50 = 150 lira, 200’den azdır."},
        {"tip": "sayi", "soru": "Kitap 85 lira. 100 lira verirsen kaç lira para üstü alırsın?", "veri": {"birim": "lira"}, "cevap": 15, "ipucu": "100’den 85’i çıkar.", "aciklama": "100 − 85 = 15"},
        {"tip": "eslestirme", "soru": "Eşit tutarları eşleştir.", "cevap": [["2 tane 100", "200 lira"], ["3 tane 50", "150 lira"], ["4 tane 20", "80 lira"], ["6 tane 10", "60 lira"]], "ipucu": "Aynı parayı kaç kez topladığına bak.", "aciklama": "Aynı tutarı farklı paralarla yapabiliriz."},
        {"tip": "coktan_secmeli", "soru": "480 lirayı en az sayıda kâğıt parayla nasıl öderiz?", "veri": {"secenekler": ["200 + 200 + 50 + 20 + 10", "100 + 100 + 100 + 100 + 80", "50 + 50 + 50 + 50"]}, "cevap": "200 + 200 + 50 + 20 + 10", "ipucu": "Önce en büyük parayı kullan. 80 liralık para var mı?", "aciklama": "200 + 200 + 50 + 20 + 10 = 480"},
        {"tip": "sayi", "soru": "Ela’nın 250 lirası var. 175 liralık oyuncağı aldı. Kaç lirası kaldı?", "veri": {"birim": "lira"}, "cevap": 75, "ipucu": "175’ten 200’e, sonra 250’ye çık.", "aciklama": "250 − 175 = 75"}
      ] },
    { "hafta": 15, "baslik": "Toplama",
      "notlar": [
        {"metin": "248 + 135 işlemine bakalım. Birlikleri birliklerle, onlukları onluklarla toplarız. 10 birlik olursa onu 1 onluğa çeviririz.", "gorsel": [["kisa", [["Birlikler", "8 + 5 = 13"], ["Onluklar", "40 + 30 + 10 = 80"], ["Yüzlükler", "200 + 100 = 300"], ["Toplam", "383"]]]]},
        {"metin": "Toplananların yerini değiştirirsek toplam değişmez.", "gorsel": [["buyuk", "120 + 45 = 45 + 120"]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "236 + 142 kaç eder?", "veri": {"birim": ""}, "cevap": 378, "ipucu": "Birlikler: 6 + 2.", "aciklama": "236 + 142 = 378"},
        {"tip": "sayi", "soru": "358 + 127 kaç eder?", "veri": {"birim": ""}, "cevap": 485, "ipucu": "8 + 7 = 15. 1 onluğu yana ekle.", "aciklama": "358 + 127 = 485"},
        {"tip": "dogru_yanlis", "soru": "125 + 75 işleminin sonucu 200’dür.", "cevap": true, "ipucu": "25 ile 75 birlikte 100 eder.", "aciklama": "125 + 75 = 200"},
        {"tip": "sayi", "soru": "467 + 285 kaç eder?", "veri": {"birim": ""}, "cevap": 752, "ipucu": "Hem birliklerde hem onluklarda artan var.", "aciklama": "467 + 285 = 752"},
        {"tip": "coktan_secmeli", "soru": "64 + 19 = 19 + ? Soru işaretinin yerine hangi sayı gelir?", "veri": {"secenekler": ["64", "83", "45"]}, "cevap": "64", "ipucu": "Toplananların yeri değişmiş.", "aciklama": "64 + 19 = 19 + 64"},
        {"tip": "sayi", "soru": "Kütüphanede 325 hikâye, 148 masal kitabı var. Toplam kaç kitap var?", "veri": {"birim": "kitap"}, "cevap": 473, "ipucu": "İki sayıyı topla.", "aciklama": "325 + 148 = 473"},
        {"tip": "sayi", "soru": "Bir toplamada toplananlardan biri 150, toplam 400. Diğer toplanan kaçtır?", "veri": {"birim": ""}, "cevap": 250, "ipucu": "400’den 150’yi çıkar.", "aciklama": "150 + 250 = 400"}
      ] },
    { "hafta": 16, "baslik": "Çıkarma",
      "notlar": [
        {"metin": "Birlikler yetmezse onlar basamağından 1 onluk bozarız. 1 onluk, 10 birlik eder.", "gorsel": [["kisa", [["352 − 128", "2’den 8 çıkmaz"], ["1 onluk bozalım", "12 − 8 = 4"], ["Onluklar", "40 − 20 = 20"], ["Yüzlükler", "300 − 100 = 200"], ["Sonuç", "224"]]]]},
        {"metin": "Çıkarmanın doğru olup olmadığını toplayarak kontrol ederiz.", "gorsel": [["buyuk", "224 + 128 = 352"]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "586 − 243 kaç eder?", "veri": {"birim": ""}, "cevap": 343, "ipucu": "Birliklerden başla: 6 − 3.", "aciklama": "586 − 243 = 343"},
        {"tip": "sayi", "soru": "471 − 156 kaç eder?", "veri": {"birim": ""}, "cevap": 315, "ipucu": "1’den 6 çıkmaz, bir onluk boz.", "aciklama": "471 − 156 = 315"},
        {"tip": "dogru_yanlis", "soru": "300 − 1 işleminin sonucu 298’dir.", "cevap": false, "ipucu": "300’den hemen önceki sayıyı düşün.", "aciklama": "300 − 1 = 299"},
        {"tip": "sayi", "soru": "500 − 175 kaç eder?", "veri": {"birim": ""}, "cevap": 325, "ipucu": "175’ten 200’e, 200’den 500’e kaç var?", "aciklama": "500 − 175 = 325"},
        {"tip": "coktan_secmeli", "soru": "Hangisi 64 − 28 = 36 işleminin kontrolüdür?", "veri": {"secenekler": ["36 + 28 = 64", "64 + 28 = 92", "36 − 28 = 8"]}, "cevap": "36 + 28 = 64", "ipucu": "Sonuca çıkanı geri ekle.", "aciklama": "36 + 28 = 64"},
        {"tip": "sayi", "soru": "Tarlada 430 fidan vardı. 215 fidan dikildi. Kaç fidan kaldı?", "veri": {"birim": "fidan"}, "cevap": 215, "ipucu": "430’un yarısı mı acaba?", "aciklama": "430 − 215 = 215"},
        {"tip": "sayi", "soru": "Bir çıkarmada eksilen 300, fark 120. Çıkan kaçtır?", "veri": {"birim": ""}, "cevap": 180, "ipucu": "300’den kaç çıkarsam 120 kalır?", "aciklama": "300 − 180 = 120"}
      ] },
    { "hafta": 17, "baslik": "Tahmin ve zihinden işlem",
      "notlar": [
        {"metin": "Sonucu tahmin etmek için sayıları en yakın onluğa ya da yüzlüğe yuvarlarız.", "gorsel": [["buyuk", "198 + 403 ≈ 200 + 400"]]},
        {"metin": "Zihinden toplarken kolay sayılar kur. 99 eklemek için 100 ekleyip 1 çıkarabilirsin.", "gorsel": [["buyuk", "245 + 99 = 345 − 1"]]}
      ],
      "sorular": [
        {"tip": "coktan_secmeli", "soru": "297 + 204 yaklaşık kaç eder?", "veri": {"secenekler": ["500", "400", "700"]}, "cevap": "500", "ipucu": "297’yi 300’e, 204’ü 200’e yuvarla.", "aciklama": "300 + 200 = 500"},
        {"tip": "sayi", "soru": "Zihinden topla: 350 + 99", "veri": {"birim": ""}, "cevap": 449, "ipucu": "100 ekle, sonra 1 çıkar.", "aciklama": "350 + 99 = 449"},
        {"tip": "dogru_yanlis", "soru": "399 + 201 yaklaşık 600’dür.", "cevap": true, "ipucu": "İki sayıyı da yüzlüğe yuvarla.", "aciklama": "400 + 200 = 600"},
        {"tip": "sayi", "soru": "Zihinden çıkar: 640 − 200", "veri": {"birim": ""}, "cevap": 440, "ipucu": "Yalnızca yüzlükler azalır.", "aciklama": "640 − 200 = 440"},
        {"tip": "coktan_secmeli", "soru": "512 − 198 yaklaşık kaç eder?", "veri": {"secenekler": ["300", "100", "700"]}, "cevap": "300", "ipucu": "198 yaklaşık 200’dür.", "aciklama": "500 − 200 = 300"},
        {"tip": "sayi", "soru": "Zihinden topla: 25 + 48 + 75", "veri": {"birim": ""}, "cevap": 148, "ipucu": "Önce 25 ile 75’i topla.", "aciklama": "25 + 48 + 75 = 148"},
        {"tip": "coktan_secmeli", "soru": "Markette 48 lira ve 31 liralık iki ürün aldın. Hangi para kesin yeter?", "veri": {"secenekler": ["100 lira", "50 lira", "20 lira"]}, "cevap": "100 lira", "ipucu": "48’i 50’ye, 31’i 30’a yuvarla.", "aciklama": "Yaklaşık 50 + 30 = 80 lira. 100 lira yeter."}
      ] },
    { "hafta": 18, "baslik": "Çarpım tablosu",
      "notlar": [
        {"metin": "Çarpma, aynı sayıyı tekrar tekrar toplamaktır. 4 sırada 6’şar nokta var.", "gorsel": [["kume", 4, 6, 4]]},
        {"metin": "Çarpanların yerini değiştirirsek çarpım değişmez. Bir sayıyı 1 ile çarparsan kendisi, 0 ile çarparsan 0 olur.", "gorsel": [["kisa", [["7 × 8", "56"], ["8 × 7", "56"], ["9 × 1", "9"], ["9 × 0", "0"]]]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "7 × 6 kaç eder?", "veri": {"birim": ""}, "cevap": 42, "ipucu": "7’yi 6 kez say: 7, 14, 21…", "aciklama": "7 × 6 = 42"},
        {"tip": "sayi", "soru": "8 × 9 kaç eder?", "veri": {"birim": ""}, "cevap": 72, "ipucu": "8 × 10’dan bir 8 çıkar.", "aciklama": "8 × 9 = 72"},
        {"tip": "dogru_yanlis", "soru": "6 × 9 ile 9 × 6’nın sonucu aynıdır.", "cevap": true, "ipucu": "Çarpanların yeri değişmiş.", "aciklama": "İkisi de 54 eder."},
        {"tip": "eslestirme", "soru": "İşlemleri sonuçlarıyla eşleştir.", "cevap": [["6 × 8", "48"], ["7 × 7", "49"], ["9 × 6", "54"], ["8 × 8", "64"]], "ipucu": "7 × 7’den başla.", "aciklama": "Çarpım tablosu sende!"},
        {"tip": "sayi", "soru": "Her masada 4 sandalye var. 9 masada kaç sandalye olur?", "veri": {"birim": "sandalye"}, "cevap": 36, "ipucu": "4’ü 9 kez topla.", "aciklama": "9 × 4 = 36"},
        {"tip": "coktan_secmeli", "soru": "Hangi işlemin sonucu 0’dır?", "veri": {"secenekler": ["58 × 0", "58 × 1", "0 + 58"]}, "cevap": "58 × 0", "ipucu": "Sıfır tane 58’i düşün.", "aciklama": "58 × 0 = 0"},
        {"tip": "sayi", "soru": "Hangi sayıyı 7 ile çarparsam 63 olur?", "veri": {"birim": ""}, "cevap": 9, "ipucu": "Yedişer say ve adımları say.", "aciklama": "9 × 7 = 63"}
      ] },
    { "hafta": 19, "baslik": "İki basamaklı sayılarla çarpma",
      "notlar": [
        {"metin": "23 × 4 işleminde 23’ü 20 ve 3 diye ayırabiliriz.", "gorsel": [["kisa", [["20 × 4", "80"], ["3 × 4", "12"], ["Toplam", "92"]]]]},
        {"metin": "14 × 12 işlemini yapalım. İki basamaklı bir çarpanla çarparken önce birliklerle, sonra onluklarla çarpıp toplarız.", "gorsel": [["kisa", [["14 × 2", "28"], ["14 × 10", "140"], ["Toplam", "168"]]]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "32 × 3 kaç eder?", "veri": {"birim": ""}, "cevap": 96, "ipucu": "30 × 3 ve 2 × 3", "aciklama": "32 × 3 = 96"},
        {"tip": "sayi", "soru": "45 × 2 kaç eder?", "veri": {"birim": ""}, "cevap": 90, "ipucu": "40 × 2 ve 5 × 2", "aciklama": "45 × 2 = 90"},
        {"tip": "dogru_yanlis", "soru": "21 × 4 işleminin sonucu 84’tür.", "cevap": true, "ipucu": "20 × 4 ile 1 × 4’ü topla.", "aciklama": "21 × 4 = 84"},
        {"tip": "sayi", "soru": "16 × 5 kaç eder?", "veri": {"birim": ""}, "cevap": 80, "ipucu": "10 × 5 ve 6 × 5", "aciklama": "16 × 5 = 80"},
        {"tip": "sayi", "soru": "13 × 11 kaç eder?", "veri": {"birim": ""}, "cevap": 143, "ipucu": "13 × 10, sonra bir 13 daha.", "aciklama": "13 × 11 = 143"},
        {"tip": "sayi", "soru": "Bir kutuda 24 boya kalemi var. 4 kutuda kaç kalem olur?", "veri": {"birim": "kalem"}, "cevap": 96, "ipucu": "20 × 4 ve 4 × 4", "aciklama": "24 × 4 = 96"},
        {"tip": "sayi", "soru": "Bir otobüs 120 kilometre gidiyor. 3 sefer yaparsa kaç kilometre yol gider?", "veri": {"birim": "kilometre"}, "cevap": 360, "ipucu": "100 × 3 ve 20 × 3", "aciklama": "120 × 3 = 360"}
      ] },
    { "hafta": 20, "baslik": "10 ve 100 ile çarpma",
      "notlar": [
        {"metin": "Bir sayıyı 10 ile çarpınca sağına bir sıfır, 100 ile çarpınca iki sıfır gelir.", "gorsel": [["kisa", [["7 × 10", "70"], ["24 × 10", "240"], ["7 × 100", "700"]]]]},
        {"metin": "5 ile çarpmak için 10 ile çarpıp yarısını alabilirsin.", "gorsel": [["buyuk", "18 × 10 = 180, yarısı 90"]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "36 × 10 kaç eder?", "veri": {"birim": ""}, "cevap": 360, "ipucu": "Sağına bir sıfır yaz.", "aciklama": "36 × 10 = 360"},
        {"tip": "sayi", "soru": "8 × 100 kaç eder?", "veri": {"birim": ""}, "cevap": 800, "ipucu": "8 tane yüzlük.", "aciklama": "8 × 100 = 800"},
        {"tip": "dogru_yanlis", "soru": "7 × 100 işleminin sonucu 70’tir.", "cevap": false, "ipucu": "100 ile çarpınca kaç sıfır gelir?", "aciklama": "7 × 100 = 700"},
        {"tip": "sayi", "soru": "14 × 5 kaç eder?", "veri": {"birim": ""}, "cevap": 70, "ipucu": "14 × 10’un yarısı.", "aciklama": "14 × 5 = 70"},
        {"tip": "coktan_secmeli", "soru": "29 × 3 yaklaşık kaç eder?", "veri": {"secenekler": ["90", "60", "900"]}, "cevap": "90", "ipucu": "29’u 30’a yuvarla.", "aciklama": "30 × 3 = 90"},
        {"tip": "sayi", "soru": "Bir pakette 10 defter var. 45 pakette kaç defter olur?", "veri": {"birim": "defter"}, "cevap": 450, "ipucu": "45’in sağına bir sıfır yaz.", "aciklama": "45 × 10 = 450"},
        {"tip": "coktan_secmeli", "soru": "Hangisi 5 × 100’e eşittir?", "veri": {"secenekler": ["50 × 10", "5 × 10", "500 × 10"]}, "cevap": "50 × 10", "ipucu": "İkisinin de sonucunu bul.", "aciklama": "50 × 10 = 500"}
      ] },
    { "hafta": 21, "baslik": "Bölme",
      "notlar": [
        {"metin": "Bölme, eşit paylaştırmaktır. 12 meyveyi 3 kişiye paylaştırırsak her birine 4 düşer.", "gorsel": [["kume", 3, 4, 1]]},
        {"metin": "Çarpma ile bölme birbirinin tersidir.", "gorsel": [["kisa", [["6 × 7", "42"], ["42 ÷ 6", "7"], ["42 ÷ 7", "6"]]]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "56 ÷ 8 kaç eder?", "veri": {"birim": ""}, "cevap": 7, "ipucu": "Hangi sayı 8 ile çarpılınca 56 olur?", "aciklama": "7 × 8 = 56"},
        {"tip": "sayi", "soru": "84 ÷ 4 kaç eder?", "veri": {"birim": ""}, "cevap": 21, "ipucu": "80 ÷ 4 ve 4 ÷ 4", "aciklama": "84 ÷ 4 = 21"},
        {"tip": "dogru_yanlis", "soru": "48 ÷ 6 işleminin sonucu 8’dir.", "cevap": true, "ipucu": "6’yı kaçla çarparsan 48 olur?", "aciklama": "6 × 8 = 48"},
        {"tip": "sayi", "soru": "72 cevizi 9 kişi eşit paylaşırsa her birine kaç ceviz düşer?", "veri": {"birim": "ceviz"}, "cevap": 8, "ipucu": "9’u kaçla çarparsan 72 olur?", "aciklama": "72 ÷ 9 = 8"},
        {"tip": "eslestirme", "soru": "İşlemleri sonuçlarıyla eşleştir.", "cevap": [["45 ÷ 9", "5"], ["36 ÷ 6", "6"], ["81 ÷ 9", "9"], ["40 ÷ 5", "8"]], "ipucu": "Çarpım tablosunu tersten düşün.", "aciklama": "Çarpmayı bilen bölmeyi de bilir."},
        {"tip": "sayi", "soru": "350 ÷ 10 kaç eder?", "veri": {"birim": ""}, "cevap": 35, "ipucu": "Sondaki sıfırı düşün.", "aciklama": "35 × 10 = 350"},
        {"tip": "coktan_secmeli", "soru": "6 × 9 = 54 ise hangisi doğrudur?", "veri": {"secenekler": ["54 ÷ 6 = 9", "54 ÷ 6 = 6", "9 ÷ 6 = 54"]}, "cevap": "54 ÷ 6 = 9", "ipucu": "Çarpımı çarpanlardan birine böl.", "aciklama": "54 ÷ 6 = 9"}
      ] },
    { "hafta": 22, "baslik": "Kalanlı bölme",
      "notlar": [
        {"metin": "17’yi 5’e bölelim. Eşit paylaştırırken bazen artan olur. Artana kalan denir.", "gorsel": [["kisa", [["Bölüm", "3"], ["Kalan", "2"]]]]},
        {"metin": "Kalan, her zaman bölenden küçüktür. Kontrol etmek için bölümle böleni çarpıp kalanı ekleriz.", "gorsel": [["buyuk", "3 × 5 + 2 = 17"]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "23 ÷ 4 işleminde kalan kaçtır?", "veri": {"birim": ""}, "cevap": 3, "ipucu": "4 × 5 = 20. Geriye kaç kaldı?", "aciklama": "4 × 5 + 3 = 23"},
        {"tip": "sayi", "soru": "38 ÷ 6 işleminde bölüm kaçtır?", "veri": {"birim": ""}, "cevap": 6, "ipucu": "6 × 6 ve 6 × 7’ye bak.", "aciklama": "6 × 6 + 2 = 38"},
        {"tip": "dogru_yanlis", "soru": "4 ile bölmede kalan 5 olabilir.", "cevap": false, "ipucu": "Kalan bölenden küçük olmalı.", "aciklama": "Kalan en çok 3 olabilir."},
        {"tip": "coktan_secmeli", "soru": "5 ile bölmede kalan hangisi olamaz?", "veri": {"secenekler": ["5", "4", "0"]}, "cevap": "5", "ipucu": "Kalan bölenden küçük olmalı.", "aciklama": "Kalan 5 olursa bir kez daha bölebiliriz."},
        {"tip": "sayi", "soru": "29 öğrenci dörderli gruplara ayrıldı. Kaç öğrenci açıkta kaldı?", "veri": {"birim": "öğrenci"}, "cevap": 1, "ipucu": "4 × 7 = 28", "aciklama": "4 × 7 + 1 = 29"},
        {"tip": "sayi", "soru": "50 yumurta, 6’lık kutulara konacak. Kaç kutu tam dolar?", "veri": {"birim": "kutu"}, "cevap": 8, "ipucu": "6 × 8 = 48", "aciklama": "6 × 8 + 2 = 50"},
        {"tip": "coktan_secmeli", "soru": "Hangi bölme kalansızdır?", "veri": {"secenekler": ["63 ÷ 7", "64 ÷ 7", "65 ÷ 7"]}, "cevap": "63 ÷ 7", "ipucu": "Yedişer sayarken hangisini söylersin?", "aciklama": "63 ÷ 7 = 9"}
      ] },
    { "hafta": 23, "baslik": "Yönergeyi izle",
      "notlar": [
        {"metin": "Bir yönergede adımları verilen sırayla yaparız. Bir adımı atlarsak sonuç değişir.", "gorsel": [["kisa", [["Başla", "6"], ["5 ile çarp", "30"], ["10 ekle", "40"], ["2’ye böl", "20"]]]]},
        {"metin": "Aynı adımlar farklı sırayla yapılırsa sonuç farklı olabilir.", "gorsel": [["kisa", [["4’e 2 ekle, 3 ile çarp", "18"], ["4’ü 3 ile çarp, 2 ekle", "14"]]]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "8 ile başla. 3 ile çarp. 6 çıkar. Kaç buldun?", "veri": {"birim": ""}, "cevap": 18, "ipucu": "Önce 8 × 3.", "aciklama": "24 − 6 = 18"},
        {"tip": "sayi", "soru": "50 ile başla. 5’e böl. 7 ekle. Kaç buldun?", "veri": {"birim": ""}, "cevap": 17, "ipucu": "Önce 50 ÷ 5.", "aciklama": "10 + 7 = 17"},
        {"tip": "dogru_yanlis", "soru": "“3 ekle, sonra 2 ile çarp” ile “2 ile çarp, sonra 3 ekle” hep aynı sonucu verir.", "cevap": false, "ipucu": "4 ile iki yolu da dene.", "aciklama": "Birincisi 14, ikincisi 11 verir. Sıra önemlidir."},
        {"tip": "siralama", "soru": "“Bir sayıyı ikiye katla, sonra 5 ekle” yönergesini 9 için sırala.", "cevap": ["9 yaz", "9 × 2 = 18 bul", "18 + 5 işlemini yap", "23 yaz"], "ipucu": "Önce sayıyı yazarız.", "aciklama": "18 + 5 = 23"},
        {"tip": "coktan_secmeli", "soru": "12 girince 36 çıkan makine ne yapıyor olabilir?", "veri": {"secenekler": ["3 ile çarpıyor", "3 ekliyor", "2 ile çarpıyor"]}, "cevap": "3 ile çarpıyor", "ipucu": "12’den 36’ya nasıl gidersin?", "aciklama": "12 × 3 = 36"},
        {"tip": "sayi", "soru": "Makine her sayıya 25 ekliyor. 140 girerse kaç çıkar?", "veri": {"birim": ""}, "cevap": 165, "ipucu": "140’a 25 ekle.", "aciklama": "140 + 25 = 165"},
        {"tip": "sayi", "soru": "Makine 4 ile çarpıyor. 48 çıktıysa kaç girmiştir?", "veri": {"birim": ""}, "cevap": 12, "ipucu": "Tersini yap: 4’e böl.", "aciklama": "48 ÷ 4 = 12"}
      ] },
    { "hafta": 24, "baslik": "Problem çözme",
      "notlar": [
        {"metin": "Problem çözerken dört adım izleriz.", "gorsel": [["kisa", [["Anla", "Ne biliyorum, ne soruluyor?"], ["Planla", "Hangi işlem?"], ["Uygula", "Hesapla"], ["Kontrol et", "Sonuç mantıklı mı?"]]]]},
        {"metin": "Bazı problemlerde iki işlem gerekir. Önce hangisini yapacağına karar ver.", "gorsel": [["kisa", [["3 kutu, kutuda 8 kalem", "3 × 8 = 24"], ["5 kalem verdim", "24 − 5 = 19"]]]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "Ali 4 paket çıkartma aldı. Her pakette 12 çıkartma var. 8 tanesini kardeşine verdi. Kaç çıkartması kaldı?", "veri": {"birim": "çıkartma"}, "cevap": 40, "ipucu": "Önce toplam çıkartmayı bul.", "aciklama": "4 × 12 = 48 ve 48 − 8 = 40"},
        {"tip": "sayi", "soru": "Zeynep 150 sayfalık kitabın 60 sayfasını okudu. Kalanı 9 günde eşit okuyacak. Günde kaç sayfa okur?", "veri": {"birim": "sayfa"}, "cevap": 10, "ipucu": "Önce kalan sayfayı bul.", "aciklama": "150 − 60 = 90 ve 90 ÷ 9 = 10"},
        {"tip": "dogru_yanlis", "soru": "Problemi çözdükten sonra sonucu kontrol etmek gerekir.", "cevap": true, "ipucu": "Sonuç mantıklı mı?", "aciklama": "Kontrol etmek hatayı bulmamızı sağlar."},
        {"tip": "coktan_secmeli", "soru": "“Kaç tane kaldı?” sorusu çoğunlukla hangi işlemi ister?", "veri": {"secenekler": ["Çıkarma", "Çarpma", "Toplama"]}, "cevap": "Çıkarma", "ipucu": "Azalan bir şey var.", "aciklama": "Eksilen durumlarda çıkarma yaparız."},
        {"tip": "sayi", "soru": "Bir çiftlikte 6 inek ve 9 tavuk var. Toplam kaç ayak vardır?", "veri": {"birim": "ayak"}, "cevap": 42, "ipucu": "İneğin 4, tavuğun 2 ayağı var.", "aciklama": "24 + 18 = 42"},
        {"tip": "siralama", "soru": "Problem çözme adımlarını sırala.", "cevap": ["Problemi anla", "Plan yap", "Planı uygula", "Sonucu kontrol et"], "ipucu": "Anlamadan işlem yapılmaz.", "aciklama": "Önce anla, en son kontrol et."},
        {"tip": "sayi", "soru": "3 arkadaş 48 lira ve 27 lira topladı. Parayı eşit paylaşırlarsa her birine kaç lira düşer?", "veri": {"birim": "lira"}, "cevap": 25, "ipucu": "Önce toplam parayı bul.", "aciklama": "48 + 27 = 75 ve 75 ÷ 3 = 25"}
      ] },
    { "hafta": 25, "baslik": "Eşitlik",
      "notlar": [
        {"metin": "Eşit işareti “iki taraf aynı değerde” demektir. Tıpkı dengedeki terazi gibi.", "gorsel": [["terazi", 500, 500]]},
        {"metin": "Eşitliğin iki yanında da işlem olabilir.", "gorsel": [["buyuk", "8 + 7 = 5 × 3"]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "12 + 8 = 4 × ? Soru işareti kaçtır?", "veri": {"birim": ""}, "cevap": 5, "ipucu": "Sol taraf 20.", "aciklama": "4 × 5 = 20"},
        {"tip": "coktan_secmeli", "soru": "Hangi eşitlik doğrudur?", "veri": {"secenekler": ["6 × 4 = 30 − 6", "6 × 4 = 20 + 5", "6 × 4 = 12 + 10"]}, "cevap": "6 × 4 = 30 − 6", "ipucu": "Sol taraf 24.", "aciklama": "30 − 6 = 24"},
        {"tip": "dogru_yanlis", "soru": "6 + 6 = 3 × 4 eşitliği doğrudur.", "cevap": true, "ipucu": "İki tarafı ayrı ayrı hesapla.", "aciklama": "İki taraf da 12’dir."},
        {"tip": "sayi", "soru": "45 − ? = 9 × 3", "veri": {"birim": ""}, "cevap": 18, "ipucu": "Sağ taraf 27.", "aciklama": "45 − 18 = 27"},
        {"tip": "eslestirme", "soru": "Eşit olanları eşleştir.", "cevap": [["5 × 6", "20 + 10"], ["36 ÷ 4", "15 − 6"], ["7 × 4", "30 − 2"], ["50 ÷ 5", "2 × 5"]], "ipucu": "Önce sol tarafların sonucunu bul.", "aciklama": "İki tarafın değeri aynı."},
        {"tip": "sayi", "soru": "20 + ? = 100 ÷ 2", "veri": {"birim": ""}, "cevap": 30, "ipucu": "Sağ taraf 50.", "aciklama": "20 + 30 = 50"},
        {"tip": "coktan_secmeli", "soru": "Terazinin sol kefesinde 3 × 50 g var. Dengelemek için sağ kefeye ne koymalı?", "veri": {"secenekler": ["100 g + 50 g", "100 g", "50 g + 50 g"]}, "cevap": "100 g + 50 g", "ipucu": "Sol kefede toplam kaç gram var?", "aciklama": "3 × 50 = 150"}
      ] },
    { "hafta": 26, "baslik": "Geometrik cisimler",
      "notlar": [
        {"metin": "Cismin düz yüzeylerine yüz, yüzlerin birleştiği çizgilere ayrıt, ayrıtların buluştuğu noktalara köşe denir.", "gorsel": [["uc3", "kup"]]},
        {"metin": "Küp, kare prizma ve dikdörtgen prizmada bu sayılar aynıdır.", "gorsel": [["kisa", [["Yüz", "6"], ["Köşe", "8"], ["Ayrıt", "12"]]]]}
      ],
      "sorular": [
        {"tip": "eslestirme", "soru": "Cisimleri adlarıyla eşleştir.", "cevap": [[{"ad": "küp", "gorsel": [["cisim", "kup"]]}, "küp"], [{"ad": "silindir", "gorsel": [["cisim", "silindir"]]}, "silindir"], [{"ad": "koni", "gorsel": [["cisim", "koni"]]}, "koni"], [{"ad": "küre", "gorsel": [["cisim", "kure"]]}, "küre"]], "ipucu": "Koni dondurma külahına, küre topa benzer.", "aciklama": "Cisimleri çok iyi tanıyorsun."},
        {"tip": "sayi", "soru": "Küpün kaç köşesi vardır?", "gorsel": [["uc3", "kup"]], "veri": {"birim": "köşe"}, "cevap": 8, "ipucu": "Üstte 4 köşe var. Altta da aynı sayıda.", "aciklama": "Üstte 4, altta 4: toplam 8 köşe."},
        {"tip": "dogru_yanlis", "soru": "Kürenin köşesi vardır.", "cevap": false, "ipucu": "Topu düşün.", "aciklama": "Kürenin tek ve eğri bir yüzü vardır, köşesi yoktur."},
        {"tip": "coktan_secmeli", "soru": "Bu cismin adı nedir?", "gorsel": [["uc3", "uprizma"]], "veri": {"secenekler": ["Koni", "Üçgen prizma", "Kare prizma"]}, "cevap": "Üçgen prizma", "ipucu": "Ön yüzü hangi şekle benziyor?", "aciklama": "Tabanları üçgen olduğu için üçgen prizmadır."},
        {"tip": "sayi", "soru": "Üçgen prizmanın kaç yüzü vardır?", "gorsel": [["uc3", "uprizma"]], "veri": {"birim": "yüz"}, "cevap": 5, "ipucu": "2 üçgen yüz var. Dikdörtgen yüzleri de ekle.", "aciklama": "2 üçgen + 3 dikdörtgen = 5 yüz"},
        {"tip": "coktan_secmeli", "soru": "Dikdörtgenin kaç köşegeni vardır?", "gorsel": [["kosegen"]], "veri": {"secenekler": ["1", "2", "4"]}, "cevap": "2", "ipucu": "Bir köşegen çizili. Çapraz duran diğer iki köşeyi de birleştir.", "aciklama": "Karşılıklı köşeleri birleştiren 2 çizgi vardır."},
        {"tip": "coktan_secmeli", "soru": "Hangi şeklin köşegeni yoktur?", "veri": {"secenekler": ["Kare", "Dikdörtgen", "Üçgen"]}, "cevap": "Üçgen", "ipucu": "Köşegen, komşu olmayan iki köşeyi birleştirir.", "aciklama": "Üçgende bütün köşeler birbirine komşudur, köşegen çizilemez."}
      ] },
    { "hafta": 27, "baslik": "Şekiller ve kenarları",
      "notlar": [
        {"metin": "Şekilleri kenar sayılarına göre adlandırırız.", "gorsel": [["cokgenler", [3, 4, 5, 6]]]},
        {"metin": "Kapalı ve düz kenarlı şekillerde kenar sayısı ile köşe sayısı eşittir. Dairenin kenarı da köşesi de yoktur.", "gorsel": [["kisa", [["Üçgen", "3 kenar"], ["Dörtgen", "4 kenar"], ["Beşgen", "5 kenar"], ["Altıgen", "6 kenar"]]]]}
      ],
      "sorular": [
        {"tip": "eslestirme", "soru": "Şekilleri kenar sayılarıyla eşleştir.", "cevap": [["Üçgen", "3 kenar"], ["Kare", "4 kenar"], ["Beşgen", "5 kenar"], ["Altıgen", "6 kenar"]], "ipucu": "Adlarındaki sayılara kulak ver.", "aciklama": "Şeklin adı kenar sayısını söyler."},
        {"tip": "coktan_secmeli", "soru": "Bu şeklin adı nedir?", "gorsel": [["cokgenler", [6]]], "veri": {"secenekler": ["Altıgen", "Beşgen", "Dörtgen"]}, "cevap": "Altıgen", "ipucu": "Kenarlarını tek tek say.", "aciklama": "6 kenarı var: altıgen."},
        {"tip": "dogru_yanlis", "soru": "Beşgenin 5 kenarı vardır.", "cevap": true, "ipucu": "Adına kulak ver.", "aciklama": "Beşgenin 5 kenarı ve 5 köşesi vardır."},
        {"tip": "sayi", "soru": "Bir beşgenin kaç köşesi vardır?", "gorsel": [["cokgenler", [5]]], "veri": {"birim": "köşe"}, "cevap": 5, "ipucu": "Kenar sayısı ile köşe sayısı eşittir.", "aciklama": "5 kenar, 5 köşe."},
        {"tip": "gruplama", "soru": "Şekilleri ayır.", "veri": {"gruplar": ["Dörtgen", "Dörtgen değil"]}, "cevap": {"Kare": "Dörtgen", "Dikdörtgen": "Dörtgen", "Üçgen": "Dörtgen değil", "Daire": "Dörtgen değil", "Altıgen": "Dörtgen değil"}, "ipucu": "4 kenarı olanları seç.", "aciklama": "Kare ve dikdörtgenin 4 kenarı vardır."},
        {"tip": "coktan_secmeli", "soru": "Hangi şeklin köşesi yoktur?", "veri": {"secenekler": ["Daire", "Üçgen", "Kare"]}, "cevap": "Daire", "ipucu": "Kenarı da yok.", "aciklama": "Daire yuvarlaktır, köşesi yoktur."},
        {"tip": "sayi", "soru": "2 üçgen ve 1 karenin toplam kaç kenarı vardır?", "veri": {"birim": "kenar"}, "cevap": 10, "ipucu": "3 + 3 + 4", "aciklama": "3 + 3 + 4 = 10"}
      ] },
    { "hafta": 28, "baslik": "Nokta, doğru, ışın, açı",
      "notlar": [
        {"metin": "Doğru iki uçtan da uzar. Işının başlangıcı bellidir, tek uçtan uzar. Doğru parçasının başı da sonu da bellidir.", "gorsel": [["cizgiler", ["dogru", "isin", "parca"], ["Doğru", "Işın", "Doğru parçası"]]]},
        {"metin": "Aynı noktadan çıkan iki ışının arasındaki açıklığa açı denir.", "gorsel": [["ciz", "aci", 260]]}
      ],
      "sorular": [
        {"tip": "eslestirme", "soru": "Çizimleri adlarıyla eşleştir.", "cevap": [[{"ad": "doğru", "gorsel": [["ciz", "dogru"]]}, "doğru"], [{"ad": "ışın", "gorsel": [["ciz", "isin"]]}, "ışın"], [{"ad": "doğru parçası", "gorsel": [["ciz", "parca"]]}, "doğru parçası"], [{"ad": "açı", "gorsel": [["ciz", "aci"]]}, "açı"]], "ipucu": "Oklara bak: ok varsa o uçtan uzar.", "aciklama": "Okları doğru okudun."},
        {"tip": "coktan_secmeli", "soru": "Başlangıcı belli olan ve tek ucundan uzayan çizgi hangisidir?", "veri": {"secenekler": ["Doğru", "Doğru parçası", "Işın"]}, "cevap": "Işın", "ipucu": "Güneşten çıkan ışık gibi düşün.", "aciklama": "Işın bir noktadan başlar, tek yönde uzar."},
        {"tip": "dogru_yanlis", "soru": "Doğru parçasının iki ucu da bellidir.", "cevap": true, "ipucu": "Uzayıp gidiyor mu?", "aciklama": "Doğru parçasının başı da sonu da bellidir."},
        {"tip": "coktan_secmeli", "soru": "Yatay doğru parçası hangisidir?", "veri": {"secenekler": [{"ad": "Birinci çizim", "gorsel": [["ciz", "dikey", null]]}, {"ad": "İkinci çizim", "gorsel": [["ciz", "yatay", null]]}, {"ad": "Üçüncü çizim", "gorsel": [["ciz", "egik", null]]}]}, "cevap": "İkinci çizim", "ipucu": "Yatay, yere yatmış gibi durur.", "aciklama": "Yatay doğru parçası ufuk çizgisi gibi durur."},
        {"tip": "coktan_secmeli", "soru": "El fenerinden çıkan ışık hangisine benzer?", "veri": {"secenekler": ["Işın", "Nokta", "Doğru parçası"]}, "cevap": "Işın", "ipucu": "Fenerde başlar, ileriye doğru gider.", "aciklama": "Fener başlangıç noktasıdır, ışık tek yönde uzar."},
        {"tip": "coktan_secmeli", "soru": "Hangisi açıya örnektir?", "veri": {"secenekler": ["Gergin bir ip", "Kalem ucunun bıraktığı iz", "Ağzı açık bir makas"]}, "cevap": "Ağzı açık bir makas", "ipucu": "Bir noktadan çıkan iki kol ara.", "aciklama": "Makasın iki kolu arasında bir açıklık oluşur."},
        {"tip": "coktan_secmeli", "soru": "Bu model nasıl okunur?", "gorsel": [["ciz", "nokta", 240]], "veri": {"secenekler": ["A doğrusu", "A noktası", "A ışını"]}, "cevap": "A noktası", "ipucu": "Çizgi yok, yalnızca küçük bir iz var.", "aciklama": "Noktalar büyük harfle adlandırılır: A noktası."}
      ] },
    { "hafta": 29, "baslik": "Çevre ölçme",
      "notlar": [
        {"metin": "Bir şeklin bütün kenarlarını toplarsak çevresini buluruz. Bu dikdörtgenin çevresi: 6 + 3 + 6 + 3 = 18 cm", "gorsel": [["kenar", "d", ["6 cm", "3 cm"]]]},
        {"metin": "Her kenarı bir kez ölç. Hiçbir kenarı atlama, hiçbirini iki kez sayma.", "gorsel": [["izgara", 2, 4, 8, null]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "Üçgenin çevresi kaç santimetre?", "gorsel": [["kenar", "u", ["6 cm", "7 cm", "5 cm"]]], "veri": {"birim": "cm"}, "cevap": 18, "ipucu": "Üç kenarı topla.", "aciklama": "6 + 7 + 5 = 18"},
        {"tip": "sayi", "soru": "Bir kenarı 9 cm olan karenin çevresi kaç santimetre?", "gorsel": [["kenar", "k", ["9 cm"]]], "veri": {"birim": "cm"}, "cevap": 36, "ipucu": "Karenin 4 kenarı da eşittir.", "aciklama": "4 × 9 = 36"},
        {"tip": "dogru_yanlis", "soru": "Kenarı 5 cm olan karenin çevresi 25 cm’dir.", "cevap": false, "ipucu": "Karenin 4 kenarı var.", "aciklama": "4 × 5 = 20 santimetre."},
        {"tip": "sayi", "soru": "Bir küçük karenin kenarı 1 birim. Boyalı şeklin çevresi kaç birim?", "gorsel": [["izgara", 2, 4, 8, null]], "veri": {"birim": "birim"}, "cevap": 12, "ipucu": "Şeklin dışını dolaş: üst, sağ, alt, sol.", "aciklama": "4 + 2 + 4 + 2 = 12"},
        {"tip": "sayi", "soru": "Uzun kenarı 20 m, kısa kenarı 10 m olan bahçenin etrafına bir sıra tel çekilecek. Kaç metre tel gerekir?", "gorsel": [["kenar", "d", ["20 m", "10 m"]]], "veri": {"birim": "m"}, "cevap": 60, "ipucu": "İki uzun kenar, iki kısa kenar var.", "aciklama": "20 + 10 + 20 + 10 = 60"},
        {"tip": "coktan_secmeli", "soru": "Çevre ölçerken hangisi yanlıştır?", "veri": {"secenekler": ["Her kenarı bir kez ölçmek", "Aynı kenarı iki kez ölçmek", "Bütün kenarları toplamak"]}, "cevap": "Aynı kenarı iki kez ölçmek", "ipucu": "Hangisi sonucu olduğundan büyük çıkarır?", "aciklama": "Bir kenarı iki kez sayarsak çevre yanlış çıkar."},
        {"tip": "sayi", "soru": "Kare şeklindeki bir peçetenin çevresi 80 cm. Bir kenarı kaç santimetre?", "veri": {"birim": "cm"}, "cevap": 20, "ipucu": "4 eş kenar birlikte 80 cm. 80’i 4’e böl.", "aciklama": "80 ÷ 4 = 20"}
      ] },
    { "hafta": 30, "baslik": "Sıvı ölçme",
      "notlar": [
        {"metin": "Su, süt, ayran gibi sıvıları litreyle ölçeriz. Litreyi kısaca L ile gösteririz.", "gorsel": [["siseler", 1, 0]]},
        {"metin": "İki yarım litre, bir litre eder.", "gorsel": [["siseler", 1, 2]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "3 litre suyu yarım litrelik şişelere doldur. Kaç şişe gerekir?", "gorsel": [["siseler", 3, 0]], "veri": {"birim": "şişe"}, "cevap": 6, "ipucu": "1 litre, 2 yarım litre eder.", "aciklama": "2 + 2 + 2 = 6"},
        {"tip": "toplama", "soru": "Sürahiye 2 buçuk litre su doldur.", "veri": {"birim": "su", "parcalar": [2, 1]}, "cevap": 5, "ipucu": "“Buçuk” yarım demek: 2 litre ve bir yarım litre.", "aciklama": "1 L + 1 L + yarım L = 2 buçuk litre"},
        {"tip": "dogru_yanlis", "soru": "2 yarım litre 1 litre eder.", "cevap": true, "ipucu": "İki yarımı birleştir.", "aciklama": "Yarım ile yarım bir bütün eder."},
        {"tip": "coktan_secmeli", "soru": "Hangisini litreyle ölçeriz?", "veri": {"secenekler": ["Un", "Süt", "Kumaş"]}, "cevap": "Süt", "ipucu": "Sıvı olanı bul.", "aciklama": "Süt sıvıdır, litreyle ölçülür."},
        {"tip": "sayi", "soru": "10 tane yarım litrelik şişede toplam kaç litre su vardır?", "gorsel": [["siseler", 0, 10]], "veri": {"birim": "litre"}, "cevap": 5, "ipucu": "Şişeleri ikişer ikişer grupla.", "aciklama": "Her 2 şişe 1 litre: 10 ÷ 2 = 5"},
        {"tip": "sayi", "soru": "Meyve suyunun yarım litresi 20 lira. 2 litresi kaç lira?", "veri": {"birim": "lira"}, "cevap": 80, "ipucu": "2 litrede kaç yarım litre var?", "aciklama": "4 yarım litre: 4 × 20 = 80"},
        {"tip": "sayi", "soru": "Bir sürahi 6 bardak su alıyor. 4 sürahi kaç bardak su alır?", "veri": {"birim": "bardak"}, "cevap": 24, "ipucu": "6’yı 4 kez topla.", "aciklama": "4 × 6 = 24"}
      ] },
    { "hafta": 31, "baslik": "Simetri",
      "notlar": [
        {"metin": "Şekli katladığında iki parça tam üst üste gelirse kat izi simetri doğrusudur.", "gorsel": [["kt3", "ok", 90]]},
        {"metin": "Karenin 4, dikdörtgenin 2 simetri doğrusu vardır.", "gorsel": [["kareSim"]]}
      ],
      "sorular": [
        {"tip": "simetri", "soru": "Kalbin öbür yarısını tamamla.", "veri": {"sutun": 6, "satir": 5, "dolu": [1, 6, 7, 8, 12, 13, 14, 19, 20, 26], "eksen": "dikey"}, "cevap": [4, 11, 10, 9, 17, 16, 15, 22, 21, 27], "ipucu": "Çizgiye 1 kare uzaksa, öbür tarafta da 1 kare uzak olmalı.", "aciklama": "Sağ taraf, sol tarafın aynadaki görüntüsüdür."},
        {"tip": "sayi", "soru": "Karenin kaç simetri doğrusu vardır?", "gorsel": [["kt3", "kare", 90]], "veri": {"birim": "tane"}, "cevap": 4, "ipucu": "Dikey, yatay ve iki çapraz katlamayı dene.", "aciklama": "1 dikey, 1 yatay, 2 köşegen: toplam 4."},
        {"tip": "dogru_yanlis", "soru": "Karenin 4 simetri doğrusu vardır.", "cevap": true, "ipucu": "Dikey, yatay ve iki çapraz katla.", "aciklama": "1 dikey, 1 yatay, 2 köşegen."},
        {"tip": "coktan_secmeli", "soru": "Dikdörtgenin köşegeni simetri doğrusu mudur?", "gorsel": [["kt3", "dikdortgen", 149.03624346792648, 1]], "veri": {"secenekler": ["Evet", "Hayır"]}, "cevap": "Hayır", "ipucu": "Katla düğmesine bas. Kenarlar üst üste geliyor mu?", "aciklama": "Köşegenden katlayınca kenarlar üst üste gelmez."},
        {"tip": "coktan_secmeli", "soru": "Okun simetri doğrusu hangisinde doğru çizilmiş?", "veri": {"secenekler": [{"ad": "Birinci çizim", "gorsel": [["okSekil", "y"]]}, {"ad": "İkinci çizim", "gorsel": [["okSekil", "c"]]}, {"ad": "Üçüncü çizim", "gorsel": [["okSekil", "d"]]}]}, "cevap": "Üçüncü çizim", "ipucu": "Katlayınca iki yanı eş olmalı.", "aciklama": "Dikey çizgi oku iki eş parçaya ayırır."},
        {"tip": "simetri", "soru": "Şeklin sudaki yansımasını tamamla.", "veri": {"sutun": 7, "satir": 6, "dolu": [3, 9, 10, 11, 15, 19], "eksen": "yatay"}, "cevap": [38, 30, 31, 32, 22, 26], "ipucu": "Bu kez simetri doğrusu yatay. Çizgiye en yakın satırdan başla.", "aciklama": "Alt taraf, üst tarafın ters dönmüş görüntüsüdür."},
        {"tip": "coktan_secmeli", "soru": "Dairenin kaç simetri doğrusu vardır?", "gorsel": [["kt3", "daire", 90]], "veri": {"secenekler": ["1", "4", "Sayılamayacak kadar çok"]}, "cevap": "Sayılamayacak kadar çok", "ipucu": "Merkezden geçen her katlamayı düşün.", "aciklama": "Merkezden geçen her çizgi daireyi iki eş parçaya ayırır."}
      ] },
    { "hafta": 32, "baslik": "Simetriyi tamamla",
      "notlar": [
        {"metin": "Simetri doğrusunun iki yanındaki parçalar birbirine eştir. Biri diğerinin aynadaki görüntüsü gibidir.", "gorsel": [["kisa", [["Solda", "kanat"], ["Sağda", "aynı kanat"]]]]},
        {"metin": "Yarısı verilen şekli tamamlarken her kareyi çizgiden aynı uzaklığa koyarız. Bunu yönergeyle de anlatabiliriz.", "gorsel": [["kisa", [["Solda 1 adım uzak", "Sağda 1 adım uzak"], ["Solda 3 adım uzak", "Sağda 3 adım uzak"]]]]}
      ],
      "sorular": [
        {"tip": "simetri", "soru": "Kelebeğin öbür kanadını tamamla.", "veri": {"sutun": 6, "satir": 4, "dolu": [1, 2, 6, 8, 12, 13, 14, 20], "eksen": "dikey"}, "cevap": [4, 3, 11, 9, 17, 16, 15, 21], "ipucu": "Çizgiden kaç adım uzakta olduğunu say.", "aciklama": "İki yan birbirine eş oldu."},
        {"tip": "coktan_secmeli", "soru": "Bir kare simetri doğrusunun 2 adım solunda. Eşi nerede olur?", "veri": {"secenekler": ["2 adım sağında", "2 adım yukarısında", "1 adım sağında"]}, "cevap": "2 adım sağında", "ipucu": "Uzaklık aynı kalır, yön değişir.", "aciklama": "Eşi, çizginin öbür yanında aynı uzaklıktadır."},
        {"tip": "dogru_yanlis", "soru": "Simetri doğrusunun iki yanındaki parçalar eştir.", "cevap": true, "ipucu": "Katlayınca ne olur?", "aciklama": "İki parça tam üst üste gelir."},
        {"tip": "simetri", "soru": "Şeklin alt yarısını tamamla.", "veri": {"sutun": 6, "satir": 6, "dolu": [1, 4, 7, 10, 13, 14, 15, 16], "eksen": "yatay"}, "cevap": [31, 34, 25, 28, 19, 20, 21, 22], "ipucu": "Bu kez çizgi yatay. En yakın satırdan başla.", "aciklama": "Üst ve alt yarı birbirine eş oldu."},
        {"tip": "coktan_secmeli", "soru": "Hangi harf dikey çizgiye göre simetriktir?", "veri": {"secenekler": ["A", "F", "R"]}, "cevap": "A", "ipucu": "Harfi ortasından dikey katladığını düşün.", "aciklama": "A harfinin sağı ve solu eştir."},
        {"tip": "siralama", "soru": "Şekli tamamlama yönergesini sırala.", "cevap": ["Simetri doğrusunu bul", "Karenin çizgiye uzaklığını say", "Öbür yanda aynı uzaklığı say", "O kareyi boya"], "ipucu": "Önce çizginin nerede olduğunu bilmeliyiz.", "aciklama": "Bu adımları her kare için tekrarlarsan şekil tamamlanır."},
        {"tip": "coktan_secmeli", "soru": "Simetri doğrusu bir şekli nasıl ayırır?", "veri": {"secenekler": ["İki eş parçaya", "Üç parçaya", "Biri büyük biri küçük iki parçaya"]}, "cevap": "İki eş parçaya", "ipucu": "Katlayınca üst üste gelmeli.", "aciklama": "İki parça birbirinin eşidir."}
      ] },
    { "hafta": 33, "baslik": "Çetele ve sıklık tablosu",
      "notlar": [
        {"metin": "Sayarken her biri için bir çizgi çekeriz. Beşinci çizgiyi üstünden geçiririz, böylece beşer beşer saymak kolay olur.", "gorsel": [["cetele", [["Elma", 7], ["Muz", 5], ["Kiraz", 3]]]]},
        {"metin": "Çetelenin yanına sayıları yazarsak sıklık tablosu olur.", "gorsel": [["kisa", [["Elma", "7"], ["Muz", "5"], ["Kiraz", "3"]]]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "Kaç kişi kedi seçmiş?", "gorsel": [["cetele", [["Kedi", 8], ["Köpek", 6], ["Kuş", 4]]]], "veri": {"birim": "kişi"}, "cevap": 8, "ipucu": "Bir demet 5 eder.", "aciklama": "5 + 3 = 8"},
        {"tip": "coktan_secmeli", "soru": "En çok hangisi seçilmiş?", "gorsel": [["cetele", [["Futbol", 9], ["Yüzme", 4], ["Koşu", 6]]]], "veri": {"secenekler": ["Futbol", "Yüzme", "Koşu"]}, "cevap": "Futbol", "ipucu": "En uzun çeteleye bak.", "aciklama": "Futbolu 9 kişi seçmiş."},
        {"tip": "dogru_yanlis", "soru": "Çetelede bir demet 10 eder.", "cevap": false, "ipucu": "Dört çizgi ve üstünden geçen bir çizgi.", "aciklama": "Bir demet 5 eder."},
        {"tip": "sayi", "soru": "Toplam kaç öğrenciye sorulmuş?", "gorsel": [["cetele", [["Kırmızı", 7], ["Mavi", 5], ["Yeşil", 3]]]], "veri": {"birim": "öğrenci"}, "cevap": 15, "ipucu": "Bütün sayıları topla.", "aciklama": "7 + 5 + 3 = 15"},
        {"tip": "coktan_secmeli", "soru": "12 sayısı çeteleyle nasıl gösterilir?", "veri": {"secenekler": ["2 demet ve 2 çizgi", "1 demet ve 2 çizgi", "12 demet"]}, "cevap": "2 demet ve 2 çizgi", "ipucu": "Bir demet 5 eder.", "aciklama": "5 + 5 + 2 = 12"},
        {"tip": "sayi", "soru": "Elmayı seçenler, kirazı seçenlerden kaç fazla?", "gorsel": [["cetele", [["Elma", 10], ["Muz", 7], ["Kiraz", 4]]]], "veri": {"birim": "kişi"}, "cevap": 6, "ipucu": "İki sayıyı çıkar.", "aciklama": "10 − 4 = 6"},
        {"tip": "coktan_secmeli", "soru": "Çetele ne işe yarar?", "veri": {"secenekler": ["Saydıklarımızı karıştırmadan işaretlemeye", "Resim çizmeye", "Uzunluk ölçmeye"]}, "cevap": "Saydıklarımızı karıştırmadan işaretlemeye", "ipucu": "Sayarken kullanırız.", "aciklama": "Her çizgi bir veriyi gösterir."}
      ] },
    { "hafta": 34, "baslik": "Nokta grafiği",
      "notlar": [
        {"metin": "Nokta grafiğinde her nokta bir veriyi gösterir. Noktalar üst üste dizilir.", "gorsel": [["noktaGrafigi", [["Pazartesi", 3], ["Salı", 5], ["Çarşamba", 2]]]]},
        {"metin": "Grafiğe bakınca en çok ve en az olanı hemen görürüz.", "gorsel": [["kisa", [["En yüksek sütun", "en çok"], ["En alçak sütun", "en az"]]]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "Salı günü kaç kitap okunmuş?", "gorsel": [["noktaGrafigi", [["Pazartesi", 4], ["Salı", 6], ["Çarşamba", 3]]]], "veri": {"birim": "kitap"}, "cevap": 6, "ipucu": "Salı sütunundaki noktaları say.", "aciklama": "Salı sütununda 6 nokta var."},
        {"tip": "coktan_secmeli", "soru": "En az hangi meyve seçilmiş?", "gorsel": [["noktaGrafigi", [["Elma", 5], ["Armut", 2], ["Üzüm", 4]]]], "veri": {"secenekler": ["Armut", "Elma", "Üzüm"]}, "cevap": "Armut", "ipucu": "En alçak sütunu bul.", "aciklama": "Armutta yalnızca 2 nokta var."},
        {"tip": "dogru_yanlis", "soru": "Nokta grafiğinde en yüksek sütun en çok olanı gösterir.", "cevap": true, "ipucu": "Çok nokta ne demek?", "aciklama": "Nokta sayısı arttıkça sütun yükselir."},
        {"tip": "sayi", "soru": "Grafikte toplam kaç veri var?", "gorsel": [["noktaGrafigi", [["Yürüyerek", 3], ["Servisle", 5], ["Bisikletle", 4]]]], "veri": {"birim": "veri"}, "cevap": 12, "ipucu": "Bütün noktaları say.", "aciklama": "3 + 5 + 4 = 12"},
        {"tip": "coktan_secmeli", "soru": "Hangi ikisi eşit sayıda seçilmiş?", "gorsel": [["noktaGrafigi", [["Kedi", 4], ["Köpek", 6], ["Kuş", 4]]]], "veri": {"secenekler": ["Kedi ve Kuş", "Kedi ve Köpek", "Köpek ve Kuş"]}, "cevap": "Kedi ve Kuş", "ipucu": "Aynı yükseklikteki sütunları bul.", "aciklama": "İkisinde de 4 nokta var."},
        {"tip": "sayi", "soru": "Köpek, kediden kaç fazla seçilmiş?", "gorsel": [["noktaGrafigi", [["Kedi", 4], ["Köpek", 7], ["Balık", 2]]]], "veri": {"birim": "kişi"}, "cevap": 3, "ipucu": "Noktaların farkını bul.", "aciklama": "7 − 4 = 3"},
        {"tip": "coktan_secmeli", "soru": "Nokta grafiğinde 1 nokta neyi gösterir?", "veri": {"secenekler": ["Bir veriyi", "On veriyi", "Grafiğin adını"]}, "cevap": "Bir veriyi", "ipucu": "Her cevap için bir nokta koyduk.", "aciklama": "Her veri bir noktayla gösterilir."}
      ] },
    { "hafta": 35, "baslik": "Küçük araştırmacı",
      "notlar": [
        {"metin": "Bir araştırma bir soruyla başlar. İyi bir soruya farklı kişiler farklı cevap verebilir.", "gorsel": [["kisa", [["İyi soru", "Sınıfımızda en sevilen meyve hangisi?"], ["Araştırma gerektirmez", "Bir haftada kaç gün var?"]]]]},
        {"metin": "Araştırmanın adımları vardır.", "gorsel": [["kisa", [["1", "Soruyu sor"], ["2", "Veriyi topla"], ["3", "Tabloya ya da grafiğe dök"], ["4", "Yorumla"]]]]}
      ],
      "sorular": [
        {"tip": "siralama", "soru": "Araştırma adımlarını sırala.", "cevap": ["Soruyu yaz", "Arkadaşlarına sor", "Çetele tut", "Grafik çiz", "Sonucu yorumla"], "ipucu": "Önce ne merak ettiğini bilmelisin.", "aciklama": "Soru olmadan veri toplanmaz."},
        {"tip": "coktan_secmeli", "soru": "Hangisi araştırma sorusu olabilir?", "veri": {"secenekler": ["Arkadaşlarım okula nasıl geliyor?", "Bir yılda kaç ay var?", "5 + 5 kaç eder?"]}, "cevap": "Arkadaşlarım okula nasıl geliyor?", "ipucu": "Cevabı kişiden kişiye değişmeli.", "aciklama": "Diğerlerinin tek bir cevabı var, sormaya gerek yok."},
        {"tip": "dogru_yanlis", "soru": "Araştırmaya önce grafik çizerek başlarız.", "cevap": false, "ipucu": "Veri olmadan grafik çizilir mi?", "aciklama": "Önce soru sorar, sonra veri toplarız."},
        {"tip": "sayi", "soru": "20 öğrenciden 8’i yürüyerek, 5’i bisikletle geliyor. Kalanlar servisle geliyor. Servisle kaç öğrenci geliyor?", "veri": {"birim": "öğrenci"}, "cevap": 7, "ipucu": "Önce 8 ile 5’i topla.", "aciklama": "8 + 5 = 13 ve 20 − 13 = 7"},
        {"tip": "coktan_secmeli", "soru": "Sınıfta en çok kitap okunan günü bulmak için ne yapmalıyız?", "veri": {"secenekler": ["Her gün okunan kitapları kaydetmeliyiz", "Bir arkadaşımıza tahmin ettirmeliyiz", "En sevdiğimiz günü yazmalıyız"]}, "cevap": "Her gün okunan kitapları kaydetmeliyiz", "ipucu": "Karar vermek için veriye ihtiyaç var.", "aciklama": "Kaydettiğimiz veriler bize doğru cevabı gösterir."},
        {"tip": "coktan_secmeli", "soru": "Gezi için oylama yapıldı. Hangi yer seçilmeli?", "gorsel": [["noktaGrafigi", [["Müze", 9], ["Park", 6], ["Hayvanat bahçesi", 7]]]], "veri": {"secenekler": ["Müze", "Park", "Hayvanat bahçesi"]}, "cevap": "Müze", "ipucu": "En çok oyu alan hangisi?", "aciklama": "Müze 9 oyla birinci."},
        {"tip": "gruplama", "soru": "Verileri ayır.", "veri": {"gruplar": ["Sayıyla söylenir", "Sözcükle söylenir"]}, "cevap": {"Kardeş sayısı": "Sayıyla söylenir", "Okunan kitap sayısı": "Sayıyla söylenir", "En sevilen renk": "Sözcükle söylenir", "Evcil hayvan türü": "Sözcükle söylenir"}, "ipucu": "“Kaç?” diye sorabildiklerin sayıyla söylenir.", "aciklama": "Bazı veriler sayı, bazıları gruptur."}
      ] },
    { "hafta": 36, "baslik": "Yıldız Şöleni",
      "notlar": [
        {"metin": "36 haftayı geride bıraktın! Bu derste yılın bütün konularından birer soru var.", "gorsel": [["kisa", [["Sayılar", "1000’e kadar"], ["İşlemler", "dört işlem"], ["Geometri", "şekil ve simetri"], ["Veri", "grafik"]]]]}
      ],
      "sorular": [
        {"tip": "coktan_secmeli", "soru": "605 sayısı nasıl okunur?", "veri": {"secenekler": ["altı yüz beş", "altmış beş", "altı yüz elli"]}, "cevap": "altı yüz beş", "ipucu": "Onlar basamağında 0 var.", "aciklama": "605: altı yüz beş."},
        {"tip": "sayi", "soru": "Bir pastanın {1/4} kadarı 2 dilim. Pasta toplam kaç dilimdir?", "veri": {"birim": "dilim"}, "cevap": 8, "ipucu": "4 tane çeyrek bir bütün eder.", "aciklama": "4 × 2 = 8"},
        {"tip": "dogru_yanlis", "soru": "1000’den 1 çıkarırsak 999 kalır.", "cevap": true, "ipucu": "1000’den hemen önce ne gelir?", "aciklama": "1000 − 1 = 999"},
        {"tip": "sayi", "soru": "375 + 248 kaç eder?", "veri": {"birim": ""}, "cevap": 623, "ipucu": "Birliklerden başla.", "aciklama": "375 + 248 = 623"},
        {"tip": "sayi", "soru": "Bir kenarı 12 cm olan karenin çevresi kaç santimetredir?", "veri": {"birim": "cm"}, "cevap": 48, "ipucu": "4 eş kenar var.", "aciklama": "4 × 12 = 48"},
        {"tip": "sayi", "soru": "64 ÷ 8 kaç eder?", "veri": {"birim": ""}, "cevap": 8, "ipucu": "Hangi sayının 8 katı 64’tür?", "aciklama": "8 × 8 = 64"},
        {"tip": "coktan_secmeli", "soru": "Dikdörtgenin kaç simetri doğrusu vardır?", "veri": {"secenekler": ["2", "4", "1"]}, "cevap": "2", "ipucu": "Yatay ve dikey katla.", "aciklama": "Bir yatay, bir dikey simetri doğrusu vardır."}
      ] }
  ], "ekDersler": [
    { "hafta": 29, "baslik": "Alan ölçme",
      "notlar": [
        {"metin": "Bir şeklin yüzeyinin büyüklüğüne alan denir. Eş karelerle kaplar, kareleri sayarız.", "gorsel": [["izgara", 3, 4, 12, null]]},
        {"metin": "Kareler arasında boşluk kalmamalı, kareler üst üste gelmemeli.", "gorsel": [["dose", "kare"]]}
      ],
      "sorular": [
        {"tip": "sayi", "soru": "Bu dikdörtgen kaç kareyle kaplanmış?", "gorsel": [["izgara", 3, 5, 15, null]], "veri": {"birim": "kare"}, "cevap": 15, "ipucu": "Bir satırda 5 kare var. Kaç satır var?", "aciklama": "3 satır, her satırda 5 kare: 15"},
        {"tip": "sayi", "soru": "Dikdörtgenin tamamı boyalı olsun. Kaç kare daha boyamalıyız?", "gorsel": [["izgara", 4, 6, 14, null]], "veri": {"birim": "kare"}, "cevap": 10, "ipucu": "Boş kareleri say.", "aciklama": "Toplam 24 kare var, 14’ü boyalı: 24 − 14 = 10"},
        {"tip": "coktan_secmeli", "soru": "Hangisinin alanı en büyük?", "veri": {"secenekler": [{"ad": "Birinci şekil", "gorsel": [["alanS", 3, 3]]}, {"ad": "İkinci şekil", "gorsel": [["alanS", 2, 5]]}, {"ad": "Üçüncü şekil", "gorsel": [["alanS", 2, 4]]}]}, "cevap": "İkinci şekil", "ipucu": "Her şekildeki kareleri say.", "aciklama": "9, 10 ve 8 kare var. En büyüğü 10."},
        {"tip": "boyama", "soru": "Alanı 12 kare olan bir şekil boya.", "veri": {"bicim": "kare", "parca": 20, "satir": 4}, "cevap": 12, "ipucu": "Satır satır boyarsan saymak kolaylaşır.", "aciklama": "12 kare boyarsan alan 12 birimkare olur."},
        {"tip": "sayi", "soru": "L şeklinin alanı kaç kare?", "gorsel": [["izgara", 4, 4, [1, null, null, null, 1, null, null, null, 1, null, null, null, 1, 1, 1, 1], null]], "veri": {"birim": "kare"}, "cevap": 7, "ipucu": "Köşedeki kareyi iki kez sayma.", "aciklama": "Dik kısımda 4, yanda 3 kare daha: 7"},
        {"tip": "coktan_secmeli", "soru": "Alan ölçerken kareleri nasıl dizmeliyiz?", "veri": {"secenekler": ["Arada boşluk bırakarak", "Üst üste koyarak", "Boşluk bırakmadan, yan yana"]}, "cevap": "Boşluk bırakmadan, yan yana", "ipucu": "Yer fayanslarını düşün.", "aciklama": "Boşluk ya da üst üste binme olursa ölçüm yanlış çıkar."}
      ] }
  ] }]
};

if (typeof module !== "undefined") module.exports = ICERIK;
