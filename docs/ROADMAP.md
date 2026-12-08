# Zühre Planet — Yol Haritası ve Açık İşler

**Güncelleme:** 17 Kasım 2026 · Durum, Windows çalışma ağacının incelemesine dayanır; production erişimi veya canlı kullanım kanıtı değildir.

## P0 — Yayın engelleri (ürün/uyum kararı olmadan başlatmayın)

- [ ] **Bağımsız hukuk incelemesi:** ürün sınırı, ilan modeli, ödeme, içerik, sorumluluk ve gerekli kayıt/başvuru yükümlülükleri için yazılı onay alın. Yeni işlevleri görüş öncesi yayına eklemeyin.
- [ ] **Yaş ve kimlik güvencesi:** UI yaşı öz-beyan ettiğini açıkça belirtir; buna rağmen mevzuat/risk modeline uygun, veri-minimizasyonlu gerçek age/identity assurance tasarlanmalı ve bypass, ret, itiraz, yeniden kontrol akışları belgelenmelidir. `server/routers/verification.router.ts` içindeki `Math.random()` tabanlı AI simülasyonu gerçek doğrulama kanıtı değildir; production öncesi bağımsız olarak incelenip devre dışı bırakılmalı veya gerçek, insan denetimli akışla değiştirilmelidir.
- [ ] **Rıza ve sömürü önleme:** ilan sahibinin 18+ oluşu, içerik/iletişim üzerinde yetkisi ve yayın rızası için bağımsız süreç kurun; şüpheli/zorlanmış/üçüncü kişiye ait içerikte yayınlamama ve insan eskalasyonu tanımlayın.
- [ ] **Moderasyon operasyonu:** rapor alma, acil risk triajı, ilan/medya kaldırma, itiraz, olay kaydı, süre hedefi ve erişim yetkisini yazılı hale getirip test edin.
- [ ] **Veri koruma:** aydınlatma, saklama/silme, veri sahibi talepleri, tedarikçi/ülke aktarımı, yedekleme ve ihlal müdahalesi için hukuk/teknik onay alın.
- [ ] **Üretim erişimi ve secret:** secret manager, rotasyon, admin MFA/ayrıcalık en azlığı ve acil erişim prosedürünü doğrulayın.
- [ ] **İndeksleme:** yazılı hukuk/uyum, yaş güvencesi ve moderasyon onayı tamamlanana kadar `SEO_INDEXING=false`, `VITE_SEO_INDEXING=false` tutun.

**Kabul ölçütü:** her madde sahibini, kanıtını ve istisna/olay akışını içermeli; bu kanıtlar onaylanmadan public production yayını yok.

## P1 — Veri tabanı ve uçtan uca güvenlik

- [ ] Güncel Drizzle şemasını (`src/drizzle/schema.ts`) tüm migration'larla karşılaştırın; başlangıç migration'ının boş DB kurulumu, upgrade ve rollback provasını disposable test ortamında yapın. Production'da kör reset/push çalıştırmayın.
- [ ] Gerçek test DB'sinde `publicListingCondition` için public/private, onaysız/onaylı, 18 altı/18+, ret/gizleme kombinasyonlarını test edin; tüm public list/profile/location/sitemap/favorite/contact yollarının aynı kuralı kullandığını doğrulayın.
- [ ] Admin list/mutation için yetki, Zod validation, audit log, sayfalama, filtre ve çoklu rol senaryolarını API seviyesinde test edin.
- [ ] Medya ingest pipeline yoksa production upload kapalı olsun. Eklenecekse MIME/codec/metadata, malware/abuse tarama, özel depolama/signed URL, moderasyon öncesi gizlilik ve kaldırma/itiraz akışı şart.
- [x] No-op “Kanıtları Gör” rapor eylemi kaldırıldı; ayrı kanıt görüntüleme bu sürümde desteklenmediği açıkça belirtiliyor. Gelecekte eklenecekse güvenli hedef erişimi ve audit trail gerekir.
- [x] Admin kişisel veri export'u, kapsam ve denetim kaydı tanımlı olmadığı için devre dışı bırakıldı.
- [ ] Test ve production verisini kesin ayırın; seed/example şifreleri disposable test DB'si dışına çıkmayın.
- [x] Yıkıcı `db:reset` öncesi development/test ortamı, açık `ALLOW_DB_RESET=true` ve loopback PostgreSQL hedefi doğrulanır; uzak/production hedefler reddedilir (12 saf unit testi; gerçek DB provası değildir).

**Tamamlanan bu tur:** public listing kapısı, age/panic testleri, admin null/unknown veri gösterimi ve filtre haritalaması, sayfalama, rapor hedefi N+1 iyileştirmesi ve yalnız açık yerel/test opt-in ile çalışan yıkıcı DB-reset guard'ı. 17 Kasım'da demo keşif/hikâye verisi boş durumla değiştirildi; yaş/kimlik beyanı ve platform işareti metinleri netleştirildi; `SeductiveCard`/`StoryRing` klavye erişimi ve Sakarya noindex taslağı eklendi. Bunlar release onayı değildir; ayrıntı [tasarım denetimi notunda](./DESIGN_AUDIT_IMPLEMENTATION_2026-11-17.md).

## P2 — Sürekli entegrasyon, kod sağlığı ve performans

- [x] ESLint flat-config tüm JS/TS/TSX kodunu TypeScript parser ile işler; `dist/`, `node_modules/`, `.work/`, `coverage/` ve `playwright-report/` kuralları ayrı global ignore bloğundadır.
- [x] `npm.cmd run lint:strict` 14 Kasım 2026'da staging kopyaları dışarıda bırakılmış yerel kaynak ağacında 0 warning, 0 error ile geçti.
- [ ] CI kurun: lockfile `npm ci`, check:docs, typecheck, unit, lint, build ve ayrı test DB E2E; merge koşullarına bağlayın.
- [ ] Admin filtre/mutation ve yayın kapısı için server/API integration testleri ekleyin; AgeGate/Panic unit testlerini koruyun.
- [ ] **3D bundle optimizasyonu açık:** `VITE_ENABLE_3D_BACKGROUND=false` ile 22 Kasım yerel production build'inde 3D JS chunk'ı ve 600 kB üstü uyarı yok; `.env.example` da varsayılanı `false` tutuyor. Opt-in `true` için son kaydedilmiş ölçümde `three-vendor` 666.76 kB (gzip 172.48 kB), yani eşik üstü. Gerçek production ortam değişkeni bu turda doğrulanmadı; açmadan önce opt-in bundle'ı küçültüp gerçek cihazda LCP/INP/CLS etkisini ölçün. 14 Kasım'daki `Texture` 901.58 kB ölçümü tarihsel başlangıç ölçümüdür.
- [ ] Riskli rotalar için privacy-safe audit/operational logging, rate limit, alert ve incident playbook sağlayın.

## P3 — Ürün/veri yetenekleri (P0 onayı ve kullanım senaryosu netleşince)

- [ ] Ödeme/üyelik modelini hukuk ve sağlayıcı kabulünden sonra seçin; webhook imza doğrulama, idempotency, iade/uyuşmazlık ve muhasebe olmadan tahsilat açmayın. SDK varlığı, ödeme özelliğinin hazır olduğu anlamına gelmez.
- [ ] E-posta, mesajlaşma, forum, bildirim ve rapor sayfalarını gerçek API'ye bağlayın veya demo olduğunu görünür biçimde belirtin; sahte başarı/şifreleme/online göstergesi üretmeyin.
- [ ] Arama/analitik için amaç, rıza/hukuki dayanak, saklama ve opt-out tasarlayın; toplamadan önce gizlilik incelemesi yapın.
- [ ] Trafik/rekabet analizi istenirse doğrulanmış domain ile Similarweb tahminlerini tarih, kaynak ve sınırlılıklarıyla belgeleyin; bu teslimde canlı domain/Similarweb ölçümü yok.

## P4 — Erişilebilirlik, içerik ve bakım

- [ ] Keyboard, screen reader, modal focus, contrast ve reduced-motion akışlarını CI'a ekleyin.
- [ ] TR/EN ve desteklenen diğer dil dosyalarının anahtar/parite denetimini otomatikleştirin.
- [ ] Rating, fiyat, doğrulanmışlık, online, şifreleme ve hizmet vaatlerini kanıt/kaynakla eşleyin; kanıtsız iddiayı çıkarın. Görsel maske yalnız preview ise bu durumu upload öncesi görünür tutun.
- [ ] README, harita, TODO, sürüm notu ve komutları `npm run check:docs` ile güncel tutun.

## Sonraki adımlar

1. Önce P0 hukuk/ürün/safety kapsamı ve sahiplerini netleştirin; alan adı yoksa Similarweb ölçümü başlatmayın.
2. Disposable PostgreSQL test ortamında migration karşılaştırması ve public listing gate integration testleri kurun.
3. CI ve ayrı DB E2E kabul ölçütlerini tanımlayıp merge koşullarına bağlayın; güncel yerel lint ölçümünü CI'da sürdürün.
4. `Texture` bundle'ını ölçüm ve gerçek cihaz testiyle küçültün; kullanıcı verisi export veya medya kanıtı görüntüleme gerekirse kapsam/izin/audit tasarımından sonra açın.


## İlk yayın kapsamı: İstanbul Anadolu Yakası — 23 Kasım 2026

- [x] Önceki çok-şehirli keşif taslağını güncel lansman kararıyla daralt; ilk pilotu yalnız İBB kaynağıyla doğrulanmış Anadolu Yakası'nın 14 ilçesiyle sınırla. Kaynak ve canonical liste: `.work/research/istanbul-anadolu-districts.md`.
- [x] Tek ana marka/domain altında `/konum/istanbul` ilçe dizini ve 14 ayrı `/konum/istanbul/:district` vitrini kullan; ayrı ilçe domaini/microsite oluşturma. İlçe sayfası doğrudan ilçe API filtresi ister; şehir kökü ilan envanteri istemez; kapsam dışı yol API çağrısı yapmaz.
- [x] Kapsamı `src/data/launchRegion.ts` içinde ortaklaştır; kayıt doğrulaması, mock yüzeyler ve server-side `publicListing` kapısında aynı İstanbul/ilçe kapsamını uygula. Yeni kayıt profilini hidden tut; yaşın kullanıcı beyanı olduğunu açıkla.
- [x] Ana sayfadaki ilçe girişlerini responsive ve klavyeyle erişilebilir kartlarla göster; yalnız CSS perspektifi kullan, 3D vendor'ı yükleme.
- [x] İndeksleme, domain/DNS, production DB/API, migration ve public deployment kapsam dışında bırak.

**Doğrulama:** `npm.cmd run typecheck` geçti; tam `npm.cmd run test:ci` 41 dosya/207 test geçti; hedefli son tekrar 6 dosya/43 test geçti; `npm.cmd run lint:strict` 0 warning/0 error ile geçti; doküman eklerinden sonra `npm.cmd run check:docs` 9 Markdown belgesinde npm komutlarını doğruladı; `git diff --check` whitespace hatası bulmadı; `VITE_ENABLE_3D_BACKGROUND=false npm.cmd run build` başarılı, 600 kB üstü chunk uyarısı yok.

**Açık sınırlar:** Age/identity assurance, telefonun gerçek SMS doğrulaması, hukuk/ürün onayı, ilan rızası ve insan moderasyonu, raporlama/takedown/appeal, KVKK/veri saklama/ihlal planı ve production kontrolleri açık release blocker'lardır. DB integration/migration/E2E ve görsel/WCAG browser denetimi yapılmadı. Bu tamamlanmış yerel kapsam uygulaması production'a hazır veya uyumlu olduğu anlamına gelmez; P0/P1 maddeleri geçerlidir.
