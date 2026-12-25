# Türkçe Kahramanları

3. sınıf Türkçe dersi için ilerlemeli öğrenme oyunu. Sözyutan adlı canavar **ANA DİLİM** sözünün sekiz harfini yutmuş. Öğrenci, sekiz önemli isimle birlikte soruları cevaplayıp harfleri geri alır.

## Ana sayfa

`index.html` beş dersi yan yana gösterir: Matematik, Türkçe, Fen Bilimleri, Hayat Bilgisi ve İngilizce. Bir karaktere tıklanınca zıplayıp öne çıkar, sütunu genişler ve altta yalnızca o dersin bilgileri açılır. Türkçede arkasına üç fırça darbesiyle Türk bayrağı, Matematikte ise yayılan mürekkepten yeşil bir tahta oluşur. Karaktere yeniden tıklamak ya da "Başla" düğmesi, fırça darbeli bir geçişle dersi başlatır. Ödev verilen dersin tabelasında "Ödevin var" yazar (`dersler.js` içinde `odev: true`). Türkçenin karakteri Cemal Safi'dir. Türk Dil Kurumu 2003'te ona Türkçeyi en etkin ve güzel kullanan şair ödülünü vermiştir ([kaynak](https://www.biyografiler.com/kimdir/cemal-safi)).

Matematiğin karakteri, gökbilimci ve matematikçi Ali Kuşçu'dur; omzunda doğanı, elinde usturlabı vardır. Mürekkep yayıldıkça tahtadaki tebeşir çizimleri görünür: 7 × 8 = 56, bir üçgen, yarısı boyalı bir pasta (1/2) ve bir yıldız. Tahtayı `dersler.js` içindeki `tahta: true` alanı açar, bayrağı ise `bayrak: true`. Bir derste ikisinden biri kullanılır. Tahtadaki yazılar `ana.js` içindeki `YAZI` listesindedir.

**Diğer dersleri eklemek için:** `dersler.js` dosyasında kendi dersinizi bulun, karakterinizin resmini `img/` klasörüne koyun ve `kahraman`, `tanitim`, `resim`, `sahneResmi`, `sayfa` alanlarını doldurun. İlerleme de görünsün isterseniz `ilerleme` alanını Türkçedeki örneğe bakarak ekleyin. Ders seçilince altta çıkacak bilgileri `index.html` içinde bir `<template>` olarak yazıp adını `bilgi` alanına girin.

## Matematik oyunu: Yıldız Yolu

Ali Kuşçu ile 36 haftalık yol. Her haftada konu anlatımı ve 7 soru vardır; 29. haftada bir de ek ders (alan ölçme) bulunur. Yanlış sorular "Hatalarım" bölümünde birikir, atölyelerde cisim, kâğıt katlama, ölçme ve kesir etkinlikleri vardır. Üyelik yoktur, isim sorulmaz. Ligdeki diğer öğrenciler örnektir. Sorular bu proje için yazılmıştır, MEB onaylı değildir. Haftaların programla uyumu bu depoda ayrıca denetlenmemiştir.

## Türkçe oyunu nasıl oynanır?

Harita, sekiz temanın bölgelerinden geçen tek bir yoldur. Yolda 16 bölüm vardır ve her bölüm 5 soruluk bir düellodur. Bir bölüm kazanılınca yol boyanır, kahraman yürür ve sıradaki bölüm açılır. Her temada önce Sözyutan'ın bir gölgesi, sonra harfi saklayan Sözyutan'ın kendisi yenilir.

1. Sıradaki bölüme tıklanır. Yeni temaya girerken kahramanın kısa tanıtımı okunur, sonra rakip görünür.
2. Soru doğru cevaplanınca nişan alınır ve rakibe harf atılır.
3. Yanlış cevapta Nasreddin Hoca konuyu açıklar, soru sonra tekrar gelir.
4. Her temanın sonunda bir harf kurtarılır. Sekiz harf tamamlanınca belge alınır.

## Temalar ve kahramanlar

| MEB teması | Kahraman |
|---|---|
| Değerlerimizle Yaşıyoruz | Yunus Emre |
| Atatürk ve Kahramanlarımız | Mehmed Âkif Ersoy |
| Doğayı Tanıyoruz | Âşık Veysel |
| Bilgi Hazinemiz | Kâşgarlı Mahmud |
| Yeteneklerimizi Kullanıyoruz | Evliya Çelebi |
| Bilim Yolculuğu | Oktay Sinanoğlu |
| Millî Kültürümüz | Dede Korkut |
| Hak ve Sorumluluklarımız | Karamanoğlu Mehmet Bey |

Tema adları ve karnedeki kodlar [MEB İlkokul Türkçe Dersi Öğretim Programı](https://tymm.meb.gov.tr/ogretim-programlari/ilkokul-turkce-dersi/4)'ndan alınmıştır. Her soru, kendi temasında yer alan bir öğrenme çıktısına bağlıdır ve `test.js` bunu denetler. Tek istisna, programın uygulama ilkelerinde geçen İstiklâl Marşı sorusudur. Oyun bütün çıktıları kapsamaz; konuşma ve yazma çıktılarını yalnızca seçme ve eşleştirmeyle destekler, sınıf içi çalışmanın yerini tutmaz. Kahraman eşleştirmeleri, metinler ve sorular bu proje için yazılmıştır, ders kitabından alınmamıştır ve MEB onaylı değildir.

## Öğretmen için

**Karnem** sayfası, öğrencinin 21 becerideki başarısını MEB koduyla gösterir ve yazdırılabilir. Yalnızca ilk denemeler sayılır.

## Çalıştırma

`index.html` dosyasını tarayıcıda açmak yeterlidir. Kurulum gerekmez. İlerleme yalnızca o tarayıcıda saklanır, hiçbir yere gönderilmez.

## Dosyalar

- `index.html`, `ana.js`, `ana.css`: ana sayfa
- `gecis.js`, `gecis.css`: sayfalar arası fırça geçişi
- `dersler.js`: ana sayfadaki derslerin listesi
- `matematik.html`, `matematik.js`, `matematik.css`: matematik oyunu
- `matematik-icerik.js`: matematik konuları ve soruları
- `font/`: matematik oyununun yazı tipleri (Andika, Baloo 2)
- `turkce.html`: Türkçe oyunu
- `icerik.js`: temalar, kahramanlar ve 80 soru. Yeni soru buraya eklenir. Gölge rakiplerin adları `golge` alanındadır.
- `manzara.js`: haritadaki bölgelerin çizimleri
- `oyun.js`: harita, rakip ekranı, düello, karne ve belge
- `stil.css`: görünüm
- `mufredat.js`: her temanın MEB öğrenme çıktısı kodları
- `test.js`: içerik ve müfredat denetimi (`node test.js`)
- `img/`: karakterler, Gemini ile üretildi

Sesli okuma, bilgisayarda Türkçe ses yüklüyse çalışır. Yoksa metin ekranda gösterilir.
