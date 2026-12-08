# Zühre Planet — Görev İndeksi

Eski tarihli, kaynak kodla uyuşmayan görev listeleri bu dosyada tutulmuyor. Öncelikli açık işler ve kabul ölçütleri [docs/ROADMAP.md](./docs/ROADMAP.md) içindedir.

## Bu teslimde tamamlanan bakım

- [x] Admin API filtre eşlemesi, BAD_REQUEST doğrulaması, sayfalama ve batch sayımları.
- [x] Sahte online/tarih/fiyat/priority alanlarını null veya bilinmiyor olarak gösterme.
- [x] Rapor hedefi N+1 sorgusunu kaldırma ve no-op “Kanıtları Gör” eylemini çıkarma.
- [x] Admin kişisel veri export'unu kapsam/audit akışı yokken kapatma.
- [x] Age gate ve panic shortcut regresyon testleri; storage ve yaş ifadesi düzeltmeleri.
- [x] Face mask overlay'in gerçek dosyayı maskelemediğini açıkça belirtme.
- [x] Dokümantasyon komut kontrolü, proje haritası ve güvenlik becerisi.

## Açık işin tek kaynağı

1. **P0:** Hukuk, yaş/kimlik güvencesi, rıza, moderasyon ve veri koruma — [ROADMAP P0](./docs/ROADMAP.md#p0--yayın-engelleri-ürünuyum-kararı-olmadan-başlatmayın).
2. **P1:** DB migration, gerçek DB gate/admin testleri, güvenli medya — [ROADMAP P1](./docs/ROADMAP.md#p1--veri-tabanı-ve-uçtan-uca-güvenlik).
3. **P2:** CI, E2E ve performans — [ROADMAP P2](./docs/ROADMAP.md#p2--sürekli-entegrasyon-kod-sağlığı-ve-performans).
4. **P3–P4:** Ürün/veri kararları, erişilebilirlik ve içerik doğruluğu — [ROADMAP](./docs/ROADMAP.md).

Typecheck/test/docs/build komutları README'dedir. E2E yalnız disposable test DB'siyle çalıştırılır.

## Onaylı bölgesel keşif önizlemesi — tamamlandı (13 Kasım 2026)

- [x] Mevcut ana Zühre Planet uygulamasını ve tek marka/domain yapısını kullan; ayrı şehir sitesi veya microsite oluşturma. İstanbul, İzmir, Ankara, Bursa, Kocaeli ve Sakarya için mevcut responsive tasarımla uyumlu bölgesel keşif ve şehir/ilçe taslaklarını hazırla; `/konum/:city/:district?` akışını inceleyip uygun olduğunda yeniden kullan.
- [x] Her şehirde ileride arama talebi ve yayına uygun gerçek ilan stoğuna göre seçilebilecek 5–6 ilçe yapısını destekle. Doğrulanmış talep/ilan verisi olmayan önizleme adaylarını açıkça “taslak/doğrulanacak” göster; bunları sıralama kanıtı gibi sunma. İstanbul adaylarında Ümraniye, Kadıköy, Beylikdüzü, Beşiktaş, Kartal ve Pendik/Tuzla'yı değerlendir; Taksim'i idari statüsü doğrulanmadan ilçe olarak sınıflandırma.
- [x] Önizlemede gerçek profil, kişi/iletişim bilgisi veya production verisi kullanma; sahte ilan, stok sayısı, çevrimiçi/uygunluk, doğrulanma, puan, yorum ya da talep metriği üretme. 18+ yaş kapısının öz-beyan olduğunu belirt; ortak sunucu ilan-yayın uygunluk kuralını koru; randevu/buluşma/rezervasyon/ödeme/aracılık/ajans işlevi ekleme.
- [x] Global `noindex,nofollow` ve taslak bölge sayfalarının indeks dışı durumunu koru. Sitemap, robots, canonical/public domain veya indeksleme ayarlarını açma/değiştirme; public yayın, domain/DNS ve production DB/migration yapma. Kopya/ölçekli doorway sayfalar oluşturma. İndeksleme ancak yeterli gerçek public ilan, özgün yerel fayda ve ürün/hukuk/yaş-güvencesi/moderasyon/veri-koruma onaylarından sonra ayrıca kararlaştırılabilir; Google ilk 5 sıralama garantisi verilmez.

**Doğrulama:** `npm.cmd run typecheck`, `npm.cmd run test:ci` (25 dosya/161 test), `npm.cmd run lint:strict` (0 uyarı/0 hata), `npm.cmd run check:docs` (9 Markdown belgesi) ve `npm.cmd run build` başarılı. Route manifesti kaynaktaki 80 rotayla birebir eşleşiyor; loopback HTTP'de `/`, `/bolgeler/istanbul/kadikoy` ve `/manus-routes.json` 200 döndü. Local preview 127.0.0.1:5173 üzerinde çalışıyor.

**Sınırlar:** Playwright paketi mevcut ancak Chromium executable bulunmadığından görsel tarayıcı testi/screenshot çalıştırılmadı ve browser indirilmedi; kullanıcı canlı önizlemede bizzat inceleyebilir. Build başarılı olsa da Vite `Texture` chunk'ı 901.58 kB (gzip 244.86 kB) ile 600 kB uyarı eşiğini aşıyor; bu bölgesel sayfa dışındaki mevcut 3D bundle için ayrı performans işi olarak açık kalıyor. Production API/DB, migration, E2E, domain/DNS, indeksleme ve public yayın bu turda kullanılmadı.

## Güncel teslim ZIP'i — erişilebilirlik ve SEO güvenli varsayılanı (14 Kasım 2026)

- [x] Güncel teslim arşivini mevcut çalışma ağacıyla karşılaştırıp yalnız incelenmiş kaynak/test değişikliklerini seçici birleştir; kullanıcı değişikliklerini, `.env`, production verisini, Git history, `.work` staging alanı ve mevcut Manus/Git kimliğini koru.
- [x] Ana içerik landmarkına klavyeyle erişilebilir `SkipLink`, navigasyon erişilebilir ad/etkin durumları ve age-gate focus-return testi ekle; 18+ yaş kapısının self-attestation olduğu iddiasını koru.
- [x] SEO metadata testlerinde otomatik keywords/canonical/og:url/default schema türetilmediğini doğrula; global HTML `noindex,nofollow` politikasını ve SEO indeksleme kapalı durumunu koru.
- [x] `.work/`, `dist/`, `node_modules/`, `coverage/` ve `playwright-report/` dizinlerini ayrı ESLint global-ignore bloğunda dışla; gerçek kaynak ağaç için strict lint'i çalıştır.

**Yerel kanıt (14 Kasım):** `npm.cmd run typecheck`, `npm.cmd run test:ci` (29 dosya/166 test), `npm.cmd run lint:strict` (0 warning/0 error) ve `npm.cmd run build` geçti. Client/server build başarılı; `Texture` 901.58 kB (gzip 244.86 kB) ve 600 kB warning eşiğini aşıyor. `/`, `/bolgeler/istanbul/kadikoy` ve `/manus-routes.json` 200; manifest 80 route, başlangıç HTML `noindex,nofollow`.

**Açık doğrulama/sınır:** Chromium executable yok ve bu makinede tarayıcı yüklenmediğinden E2E, screenshot veya görsel kontrast/WCAG sertifikasyonu yapılmadı; ZIP raporundaki Chromium smoke adımları bu Windows ortamında tekrar edilmedi. Production DB/migration, DNS, indexing ve public publish bu turda yok. Local preview kullanıcı incelemesi için çalışıyor; Manus checkpoint kaydedilmedi.

## Tasarım denetimi — 17 Kasım 2026

Boş keşif/hikâye durumları, klavye erişimli StoryRing/SeductiveCard, öz-beyan ve platform inceleme işaretinin açık metni, StandardCard’daki sahte puan/ücret varsayılanlarının kaldırılması ve Sakarya noindex önizlemesi tamamlandı. Ayrıntı: [tasarım denetimi raporu](./docs/DESIGN_AUDIT_IMPLEMENTATION_2026-11-17.md).

**Doğrulama:** 33 dosya/171 test, typecheck, strict lint, docs checker ve istemci/sunucu build başarılı. `Texture` chunk boyutu uyarısı açık; Chromium/E2E ve ekran görüntüsü doğrulaması yapılmadı. 23 ilçe SEO araştırması yeni iş/agent bütçesi onayına bağlıdır. Bu kayıt production yayını onayı değildir.

## İlk yayın vitrini, rakip araştırması ve responsive ölçüler — 20 Kasım 2026

- [x] Ana sayfada kısa giriş ve yalnızca **Üst Alan**, **Orta Alan**, **Alt Alan** ilan grupları gösterilsin; mevcut `/catalog` ve `/profile/:id` rotaları korunsun.
- [x] Üst Alan profilleri yatay vitrin kartlarında; Orta Alan ve Alt Alan profilleri responsive dikdörtgen kartlarda gösterilsin. Portre grid'i telefonlarda 2, tabletlerde 3, 1024 px+ masaüstünde 4 sütun; üst yatay alan telefonlarda 1, masaüstünde 2 sütun olsun.
- [x] Üç alan mevcut tier gösterim eşlemesiyle doldurulsun: VIP/Diamond üst, Platinum/Gold/Elite orta, Standard/Free alt; yeni ücret veya üyelik hakkı kuralı eklenmesin.
- [x] Kartlar mevcut `listingService` public verisini kullansın; yalnız profil adı, görsel, konum ve varsa beyan edilen yaş gösterilsin. Puan, ücret, online/uygunluk, kimlik/yaş doğrulama, iletişim veya rezervasyon vaadi uydurulmasın.
- [x] EscortNews, Tryst, EuroGirlsEscort ve EscortTema açık sayfalarının liste/filtre ve tanıtılan vitrin desenleri araştırılsın; kesin rakip CSS/piksel ölçüsü yayımlanmamışsa tahminler rakip ölçümü gibi sunulmasın. Bulgular ve Zühre Planet'in hesaplanmış hedef boyutları [araştırma notunda](./docs/COMPETITOR_VITRINE_RESEARCH_2026-11-20.md) belgelensin.
- [x] 390 px telefonda 173 px portre kartı eni (görsel yaklaşık 173×216), 768 px tablette yaklaşık 227 px, 1024 px'te 229 px, 1440 px'te 293 px hedefleri Tailwind kapsayıcı/aralıklarından hesaplansın; yatay üst kartların boyutları aynı raporda ayrı gösterilsin. Bunlar rakiplerde ölçülmüş sonuçlar değildir.
- [x] Boş/yükleniyor/hata durumu ve öz-beyan açıklaması yer alsın; 18+ gate, global noindex ve yayına çıkış güvenlik engelleri korunup public deployment yapılmasın.
- [x] `appointment.create` ve `appointment.updateStatus` yazma uçları `FORBIDDEN` döndürür; durum değiştirme/puan yan etkisi kaldırılmış ve tamamlanma isteğinde DB update/insert olmadığını sınayan regresyon testi eklenmiştir.
- [x] `VITE_ENABLE_3D_BACKGROUND=false` ilk yayın varsayılanı olsun; `true` yalnız bilinçli opt-in ile 3D'yi lazy-load etsin. Mevcut vendor chunk bölme 3D paketlerini ayırır, ancak opt-in `three-vendor` chunk'ı hâlâ limit üstü olduğundan default kapalı kalır.

**Doğrulama (20 Kasım; yeniden koşum 22 Kasım):** `AgeGateOverlay.test.tsx` tek başına 2/2, tam `npm.cmd run test:ci` 35 dosya/177 test geçti; daha önce görülen 176/177 sonucu tekrarlanmadı. `npm.cmd run typecheck`, `npm.cmd run lint:strict`, `npm.cmd run check:docs` (9 Markdown belgesi) ve `VITE_ENABLE_3D_BACKGROUND=false` ile production build başarılı. Default build'de 600 kB üstü uyarı ve `three`/R3F/UniverseScene JS chunk'ı yok. Son kaydedilmiş opt-in `true` build'inde `three-vendor` 666.76 kB (gzip 172.48 kB) ile uyarı verir. Yerel `127.0.0.1:5173` önizlemesi `/` ve `/manus-routes.json` için HTTP 200; HTML `noindex,nofollow`, manifest 80 rota. `.env.example` false varsayılanını içerir; gerçek `.env` ve production flag doğrulanmamıştır. `git diff --check` whitespace hatası vermedi; LF/CRLF uyarıları sürüyor.

**Sınırlar:** Rakip sayfaların erişilebilir metinleri kesin px ölçüsü sağlamadığından rapor yalnız doğrulanabilir yapı desenlerini ve kendi yerleşim hesabımızı içerir. Chromium/E2E, ekran görüntüsü ve görsel/WCAG denetimi çalıştırılmadı; disposable DB olmadığı için E2E/migration provası yapılmadı. 3D özelliği açık build'de hâlâ >600 kB'dir; ilk yayın için kapalıdır, opt-in bundle optimizasyonu ayrı iş olarak kalır. Hukuk/ürün kararı, gerçek yaş/kimlik güvencesi, rıza/moderasyon ve veri koruma yayına çıkış blocker'ları açıktır. Production API/DB, migration, indeksleme, domain/DNS ve public deployment yapılmadı.

## İlk yayın için keşif ve profil yüzeyleri — 22 Kasım 2026

- [x] Ana sayfaya sözlük verisiyle sınırlı, şematik yörünge temalı şehir keşif alanı ekle; ilan vitrinini ayrı ve belirgin tut.
- [x] Üst gezinmeyi Ana Sayfa / Bölgeler / İlanlar akışına indir; diğer rotaları silmeden ikincil bırak.
- [x] Public profili beyan edilen ilan içeriği ve mevcut güvenli iletişim reveal akışıyla sadeleştir; öz-beyan notunu göster, doğrulanmamış rozet/puan/aktiflik/fiyat ve buluşma tavsiyesi verme.
- [x] Bölge taslakları ile profil için regresyon testleri ekle; global noindex ve ortak server publication gate'i koru.

**Yerel doğrulama:** `npm run typecheck`, `npm run test:ci` (37 dosya/180 test), `npm run lint:strict`, `npm run check:docs`, `VITE_ENABLE_3D_BACKGROUND=false npm run build` başarılı. Loopback'te ana sayfa, bölge ve profil için SPA fallback yanıtları HTTP 200; `/manus-routes.json` içindeki 80 route doğrulandı; HTML `noindex, nofollow`. 3D opt-in chunk eşiği aşımı, Chromium/E2E ve gerçek DB testleri açık; legal, yaş/kimlik güvencesi, rıza/moderasyon ve veri koruma onayı olmadan yayın hazır/uyumlu iddiası yoktur. Diğer uygulama sayfaları/route'ları silinmedi.


## İl/ilçe vitrinleri — tamamlandı (22 Kasım 2026)

- [x] Ana vitrini aşağı doğru Gold → Platin → Bronz sırala; mevcut tier alanlarını yalnız sunum kategorilerine eşle, yeni ödeme/üyelik hakkı veya doğrulama vaadi ekleme.
- [x] Her pilot şehri ve sözlükteki idari ilçeyi ayrı `/konum/:city` ve `/konum/:city/:district` storefront rotasına bağla; bölge dizininden gezinmeyi sağla.
- [x] Konum sayfası tek şehir listesi sorgusu yapsın; seçili ilçeyi aynı sonuçta filtreleyip ortak showcase'e versin. Komşu ilçeleri birleştirme; listeyi alfabetik tut.
- [x] Vitrin, location filter/tek sorgu, şehir-ilçe bağlantıları ve noindex için regresyon kapsamı ekle.

**Yerel kanıt:** `npm run typecheck`, `npm run test:ci` (39 dosya/183 test), `npm run lint:strict`, `npm run check:docs`, `VITE_ENABLE_3D_BACKGROUND=false npm run build` geçti. Loopback'teki ana/bölge/konum/profil/route-manifest URL'leri HTTP 200 verdi; HTML `noindex,nofollow`, manifest 80 kayıt. `git diff --check` whitespace hatası vermedi.

**Sınırlar:** Herhangi bir indeksleme açılmadı. Komşu ilçe kümeleri kararlaştırılmadı. E2E/Chromium, DB migration ve gerçek veri entegrasyon provası, görsel/WCAG denetimi, 3D opt-in chunk, hukuk/yaş güvencesi/rıza/moderasyon/veri koruma onayları açık kalır; bu kayıt production yayın onayı değildir.


## İlk yayın bölgesi — İstanbul Anadolu Yakası (23 Kasım 2026)

Bu kapsam, yukarıdaki 13 Kasım tarihli çok-şehirli keşif önizlemesinin ve 5–6 ilçelik taslak hedefin yerini alır. Güncel kapsam tek ana domainde yalnız Anadolu Yakası'nın İBB kaynaklı 14 ilçesi ve ilçe başına ayrı `/konum/istanbul/:district` yoludur; domain henüz satın alınmamış, ayrı ilçe domainleri oluşturulmamıştır.

- [x] Ana sayfa ve rehberde yalnız 14 ilçe sun; her ilçe kartı kendi storefront yoluna gider ve hafif CSS perspektifiyle erişilebilir/duyarlıdır.
- [x] İlçe vitrini doğrudan ilgili ilçe sorgusunu yapar; şehir kökü rehberdir, geçersiz yol ilan API'si çağırmaz.
- [x] Public listing ve kayıt sunucusunda İstanbul/ilçe allowlist'i uygula; yaş beyanını doğrulanmış kimlik gibi gösterme, yeni kayıt ilanlarını gizli/moderasyon bekler tut.
- [x] Regresyon testleri, typecheck, tam unit test, strict lint ve default-3D-off build'i yerelde doğrula.

**Kanıt:** tam test 41 dosya/207 test; son hedefli tekrar 6 dosya/43 test; typecheck, strict lint ve build geçti. Üç doküman güncellemesinden sonra docs komut denetimi 9 Markdown belgesini doğruladı; `git diff --check` whitespace hatası bulmadı. Ayrıntı [proje haritasında](./docs/PROJE_HARITASI.md) ve [yol haritasında](./docs/ROADMAP.md).

**Açık blocker'lar:** gerçek telefon/SMS ve yaş/kimlik güvencesi, hukuk/ürün, rıza/moderasyon ve veri koruma; ayrıca gerçek DB/migration/E2E ve erişilebilirlik görsel denetimi. Üretim/indeksleme/domain/DNS değişikliği yapılmadı; bu görev yayına çıkış onayı değildir.
