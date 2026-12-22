# Türkçe Kahramanları

3. sınıf Türkçe dersi için ilerlemeli öğrenme oyunu. Sözyutan adlı canavar **ANA DİLİM** sözünün sekiz harfini yutmuş. Öğrenci, sekiz önemli isimle birlikte soruları cevaplayıp harfleri geri alır.

## Nasıl oynanır?

1. Haritadan bir durak seçilir ve kahramanın kısa tanıtımı okunur.
2. Soru doğru cevaplanınca nişan alınır ve Sözyutan'a harf atılır.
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

Tema adları ve karnedeki kodlar [MEB İlkokul Türkçe Dersi Öğretim Programı](https://tymm.meb.gov.tr/ogretim-programlari/ilkokul-turkce-dersi/4)'ndan alınmıştır. Kahraman eşleştirmeleri ve sorular bu proje için hazırlanmıştır, MEB onaylı değildir.

## Öğretmen için

**Karnem** sayfası, öğrencinin 13 becerideki başarısını MEB koduyla gösterir ve yazdırılabilir. Yalnızca ilk denemeler sayılır.

## Çalıştırma

`index.html` dosyasını tarayıcıda açmak yeterlidir. Kurulum gerekmez. İlerleme yalnızca o tarayıcıda saklanır, hiçbir yere gönderilmez.

## Dosyalar

- `icerik.js`: temalar, kahramanlar ve 80 soru. Yeni soru buraya eklenir.
- `oyun.js`: harita, düello, karne ve belge
- `stil.css`: görünüm
- `test.js`: içerik denetimi (`node test.js`)
- `img/`: karakterler, Gemini ile üretildi

Sesli okuma, bilgisayarda Türkçe ses yüklüyse çalışır. Yoksa metin ekranda gösterilir.
