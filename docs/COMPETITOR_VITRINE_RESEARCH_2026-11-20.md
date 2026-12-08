# Rakip ilan vitrini: yapı ve responsive ölçü notu

**İnceleme tarihi:** 20 Kasım 2026. Bu not yalnızca herkese açık kategori/listeme sayfalarının genel bilgi mimarisini özetler; profil, iletişim veya görsel içeriği kopyalamaz.

## Gözlenen yapısal desenler

[EscortNews Türkiye dizini](https://turkey.escortnews.com/tr) ülke/şehir navigasyonunu ve ilanlardan önce geniş bir filtre kümesini (konum ve birden çok profil niteliği) öne çıkarıyor. Bu yapı kapsamlı arama sağlar; ilk ekranda çok fazla kontrol ve uzun kategori listesi de oluşturuyor. Zühre Planet'in ilk sürüm vitrininde bunun yerine üç net alanı ve ayrı katalog rotasını korumak daha sade.

[Tryst Türkiye dizini](https://tryst.link/tr/escorts) aramayı listenin önüne koyuyor ve kart özetlerinde konum/tarih gibi seyahat ve müsaitlik bağlamı kullanıyor. Bu, dizin keşfi için güçlü bir tarama deseni olsa da randevu/uygunluk vaadi içerir; Zühre Planet'in mevcut ürün sınırında bu alanlar kopyalanmamalı.

**Tek sayfalık render gözlemi:** Cue araştırma agentı, [Tryst Türkiye dizininde][2] 1024 px viewport'ta iki sütun ve yaklaşık 480 px dış kart; 390 px'te tek sütun ve yaklaşık 358 px kart alanı gözlediğini bildirdi. Bu tek sayfaya ait agent ölçüm notudur; yerel ekran görüntüsü veya CSS artefaktı saklanmadığı için bağımsız tekrarlanmış ölçüm ya da sektör standardı değildir.

[EuroGirlsEscort Türkiye kategorisi](https://www.eurogirlsescort.com/escorts/turkey/) kategori başlığı altında yoğun profil dizini sunuyor. Sayfanın metin çıkarımı kartların tam CSS breakpoint veya piksel ölçülerini göstermediğinden bu kaynak için kesin kart eni/yüksekliği raporlanmıyor.

[EscortTema'nın vitrin yazılımı sayfası](https://escorttema.com/) “mobil AMP vitrin” bağlamında dört sütunlu foto-tile düzeni ile VIP/Platin/Gold seviyelerini ve tema demolarını tanıtıyor. Bunlar yazılım satıcısının pazarlama beyanıdır; canlı rakip sitelerde doğrulanmış ölçüm veya performans kanıtı olarak kabul edilmemiştir.

## Zühre Planet için seçilen ölçü hedefi

Rakip sayfaların erişilebilir metinleri gerçek CSS kutu ölçülerini yayımlamıyor. Bu yüzden aşağıdaki sayılar rakip ölçümü değil, mevcut Tailwind yerleşim kurallarından hesaplanan Zühre Planet hedefleridir.

Telefon için 390 px viewport'ta vitrin iç genişliği 358 px'tir (`px-4`). İki sütun ve 12 px aralıkta portre kart eni `(358 - 12) / 2 = 173 px`; `4:5` görsel alanı yaklaşık 173 × 216 px olur. Üst alan yatay kartı tek sütunda, en az 180 px yükseklikte kalır; görsel genişliği yüzde 38 ile yaklaşık 136 px'tir.

768 px tablette 24 px yan boşluk sonrası 720 px içerik kalır. Üç sütun ve 20 px aralık portre kartlarını yaklaşık 227 px yapar. 1024 px'ten itibaren dört sütun hedeflenir; 1024 viewport'ta yaklaşık 229 px kart eni, 1440 viewport'ta (1280 px maksimum kapsayıcı, 24 px iç boşluk ve 20 px aralıkla) yaklaşık 293 px kart eni elde edilir. 1440 px masaüstünde görsel alanı 4:5 oranında yaklaşık 293 × 366 px olur.

Masaüstü üst alanında iki yatay kart için yaklaşık 608 px kart eni hedeflenir; görsel bölümü yüzde 34 ile yaklaşık 207 px, minimum kart yüksekliği 220 px'tir. Bu, yatay üst vitrin ile portre orta/alt alan ayrımını korurken telefonda iki sütunlu küçük profil kartları, masaüstünde dört sütunlu daha geniş katalog sunar.

Tryst için yukarıdaki tek render gözlemi dışında, kesin rakip piksel ölçüleri erişilebilir metin kaynaklarıyla doğrulanamadı. Bu nedenle rapor, açıklanmayan ölçüleri rakip sonucu gibi göstermiyor. Mobil/masaüstü davranışı değişen profiller, yaş doğrulaması, ücret, müsaitlik, iletişim veya rezervasyon iddiaları eklenmemelidir; genel düzen ilhamı ürün sınırını değiştirmez.

## Kaynaklar

[1]: https://turkey.escortnews.com/tr "EscortNews Türkiye dizini"
[2]: https://tryst.link/tr/escorts "Tryst Türkiye dizini"
[3]: https://www.eurogirlsescort.com/escorts/turkey/ "EuroGirlsEscort Türkiye kategori sayfası"
[4]: https://escorttema.com/ "EscortTema vitrin yazılımı ve tema sayfası"
