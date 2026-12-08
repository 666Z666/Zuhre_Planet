# Zühre Planet — Proje Haritası

**Güncelleme:** 22 Kasım 2026 · Windows yerel çalışma ağacındaki bölgesel storefront ve ilk-yayın yüzeyleri.
**Durum:** Typecheck, strict lint, 39 dosya/183 test ve docs denetimi başarılı. 3D kapalı production build'inde 600 kB üzeri chunk uyarısı yok; yalnız opt-in 3D build'inde `three-vendor` sınırı aşıyor. Yerel önizleme loopback'te yanıt veriyor. Production yayını veya hukuki/operasyonel onay değildir.

## Ürün ve güvenlik sınırı

Zühre Planet yetişkin ilan/listeme iş akışıdır. Randevu/rezervasyon, buluşma ayarlama, para tahsil etme veya başka aracılık işlevlerini eklemeden önce hukuk ve güvenlik değerlendirmesi gerekir. `AgeGateOverlay` self-attestation'dır; kimlik veya yaş doğrulaması değildir. Ortak server-side ilan kapısı public visibility, moderation/admin onayı ve `age >= 18` koşullarını kullanır. Teknik kapı işletme/hukuk yükümlülüklerini kaldırmaz. Hukuk, gerçek yaş güvencesi, rıza/moderasyon, veri koruma ve olay müdahalesi onaylanmadan production/SEO açılmamalıdır. `appointment.create` ve `appointment.updateStatus` yazma uçları kapalıdır; appointment durum değişimi ve buna bağlı sadakat puanı yan etkisi yoktur.

## Mimari

| Katman | Uygulama |
|---|---|
| İstemci | React 18, TypeScript, Vite 5, Tailwind, wouter (`src/`) |
| API | Node.js, Express 5, tRPC, Zod (`server/`) |
| Veri | PostgreSQL + Drizzle (`src/drizzle/schema.ts`, `drizzle/`, `scripts/`) |
| Yayın koşulu | `server/lib/publicListing.ts` — public sorgulardaki ortak eligibility predicate |
| Test | Vitest (`src/tests`, `server/__tests__`); Playwright altyapısı `tests/e2e/` |
| Operasyon/belge | `AGENTS.md`, `README.md`, `docs/`, Docker/hosting ayarları |
| Güvenlik becerisi | `.agent/skills/adult-marketplace-safety-engineering/` |

## Kodda başlangıç noktaları

`src/pages/App.tsx` route/provider; `src/pages/Home.tsx` ve `src/components/home/ListingShowcase.tsx` ana sayfa ilan vitrini; `src/components/SkipLink.tsx` klavyeyle ana içeriğe geçiş; `src/components/AgeGateOverlay.tsx` öz-beyan ve odak; `src/lib/panicProtocol.ts` panic-shortcut eligibility; `src/pages/EscortProfile.tsx` public profile/JSON-LD; `src/pages/AdminDashboard.tsx` admin ekranı; `src/components/admin/tabs/` moderasyon UI; `src/hooks/useAdminData.ts` admin API client; `src/types/admin.ts` veri sözleşmeleri. Bölgesel taslak rotaları `src/pages/RegionalDirectory.tsx`, kontrollü pilot şehir/district sözlüğü `src/data/regionalDirectory.ts`; resmî alfabetik idari liste kaynağı `src/data/locations.ts`. Sunucu tarafında `server/server.ts`, `server/router.ts`, `server/routers/admin.router.ts`, `server/routers/escort.router.ts`, `server/routers/appointment.router.ts` ve `server/lib/publicListing.ts` temel referanslardır.

## Bölgesel keşif önizlemesi

Tek ana uygulama/marka altında `/bolgeler`, `/bolgeler/:city` ve `/bolgeler/:city/:district` route'ları bulunur; şehirler İstanbul, İzmir, Ankara, Bursa, Kocaeli ve Sakarya'dır. Mevcut `/konum/:city/:district?` akışı gerçek ilan listeleme işidir; o rotayı taslak sayfaya dönüştürüp canlı ilan verisini karıştırmamak için ayrı, noindex keşif rotası seçildi. İlçeler mevcut konum sözlüğünden alfabetik gösterilir; popülerlik, arama talebi veya ilan stoğu sıralaması değildir. İstanbul'da Ümraniye, Kadıköy, Beylikdüzü, Beşiktaş, Kartal, Pendik ve Tuzla örnekleri yalnızca taslak adaydır; Taksim, idari eşlemesi doğrulanana kadar ilçe sayılmaz.

Sayfa gerçek profil/iletişim/production verisi veya uydurma stok/uygunluk/yorum/puan üretmez ve canlı ilan API'si çağırmaz. `index.html` içindeki genel `noindex,nofollow` ile sayfa seviyesindeki noindex korunur; sitemap/robots/canonical/public domain, backend yayın kuralı, DB/migration, domain/DNS ve public yayın değiştirilmedi. İleride seçilecek 5–6 ilçe ancak gerçek public ilan stoğu, arama talebi, özgün yerel fayda ve ürün/hukuk/yaş-güvencesi/moderasyon/veri-koruma onaylarından sonra ayrıca kararlaştırılabilir; Google ilk 5 sıralama garantisi verilemez.

## 14 Kasım ZIP entegrasyonu

`SkipLink` bileşeni ve tekil `#main-content` landmarkı eklendi; desktop/mobile navigasyonun accessible names/current state ve age-gate odağının regresyon kapsamı güçlendirildi. `SEO`/`SEOManager` testleri varsayılan metadata'nın keyword/canonical/og:url/schema üretmediğini ve mevcut indeks kapısının kaldırılmamasını kapsar. Üretim HTML'i hâlâ `noindex,nofollow`'dur. ZIP raporundaki Chromium/Scrapling smoke iddiaları bu Windows ortamında yeniden üretilmiş test olarak kabul edilmemiştir.

## Önceki güvenlik/kalite bakımı

Age gate storage hatasına dayanır, klavye odağını yönetir, 18 yaşını dahil eder ve öz-beyan olduğunu söyler. Panic kısayolu yazı alanı, modal ve IME'de tetiklenmez. Profil JSON-LD'sinden kaynaksız alanlar temizlenmiştir. Admin'de ölçülmeyen KPI'lar kaldırılmış; listeler UI filtreleriyle eşlenmiş, BAD_REQUEST doğrulaması, sayfalama ve batch sayımla N+1 azaltılmıştır. Gerçekte bulunmayan timestamp/online/fiyat/priority değerleri unknown/null'dır. Admin export, kapsam ve audit kaydı yokken devre dışıdır; no-op “Kanıtları Gör” kaldırılmıştır. Face mask overlay kaynak/yüklenen görseli anonimleştirmez; UI bunu açıkça belirtir.

`scripts/migrate.ts reset` `public` şemasını düşürmeden önce `NODE_ENV=development|test`, açık `ALLOW_DB_RESET=true` ve PostgreSQL loopback hedefini zorunlu kılar (`server/lib/databaseResetSafety.ts`). Bu, yanlış hedef riskini azaltır; atılabilir yerel DB şartını ortadan kaldırmaz ve canlı PostgreSQL entegrasyon provası değildir.

## Doğrulama — 14 Kasım 2026

`npm.cmd run typecheck`: başarılı. `npm.cmd run test:ci`: 29 dosya/166 test başarılı. `npm.cmd run lint:strict`: 0 warning/0 error; `.work/`, `dist/`, `node_modules/`, `coverage/` ve `playwright-report/` global ignore kapsamındadır. `npm.cmd run build`: istemci ve sunucu derlemesi başarılı; Vite `Texture` chunk'ı 901.58 kB (gzip 244.86 kB) ile 600 kB uyarı eşiğini aşıyor ve ayrı optimizasyon işi olarak kalıyor. Route manifesti 80/80 kaynak rotasıyla eşleşti; loopback HTTP'de `/`, `/bolgeler/istanbul/kadikoy` ve `/manus-routes.json` 200 verdi; başlangıç HTML'i `noindex,nofollow` içeriyor. Local preview 127.0.0.1:5173 üzerinde çalışıyor.

Playwright paketi yüklü, ancak kullanılabilir Chromium executable veya PATH'te sistem browser bulunmadığından E2E/screenshot çalıştırılmadı; makineye browser kurulmadı. E2E ve migration provası için disposable DB kullanılmadı; production DB'ye dokunulmadı. İndeksleme, domain/DNS, public publish ve Manus checkpoint bu turda etkinleştirilmedi.

## Yerel ilan vitrini ve randevu yazma kapısı — 20 Kasım 2026

`Home.tsx` ana içeriği üç ilan alanı sunar: VIP/Diamond **Üst Alan** yatay kartlar; Platinum/Gold/Elite **Orta Alan** ve Standard/Free **Alt Alan** dikdörtgen/portre kartlar. Portre grid'i telefonda 2, tablette 3, 1024 px ve üzeri masaüstünde 4 sütun; üst yatay alan telefonda 1, masaüstünde 2 sütundur. Hesaplanan kart enleri 390 px telefonda 173 px, 768 px tablette 227 px, 1024 px'te 229 px, 1440 px'te 293 px'dir; bunlar rakip ölçümü değildir. Ayrıntı: [rakip vitrin araştırması ve yerleşim hesabı](./COMPETITOR_VITRINE_RESEARCH_2026-11-20.md). Kartlar `listingService` verisini kullanır; profil adı, görsel, konum ve varsa beyan edilen yaş dışındaki puan, ücret, iletişim, online/uygunluk veya doğrulanma iddiaları üretilmez. Boş/yükleniyor/hata durumları açıkça gösterilir. Mevcut `/catalog` ve `/profile/:id` akışları korunur.

`server/routers/appointment.router.ts` içindeki `appointment.create` ve `appointment.updateStatus` aynı `FORBIDDEN` kapısını kullanır. Randevu tamamlandı durumundan sadakat puanı yazan kod kaldırılmıştır. `server/__tests__/appointmentWriteGuard.test.ts` endpoint'lerin reddedildiğini ve tamamlanma isteğinin DB update/insert yapmadığını sınar.

**Yerel kanıt:** `npm.cmd run typecheck`, `npm.cmd run test:ci` (35 dosya/177 test), `npm.cmd run lint:strict`, `npm.cmd run check:docs` ve `npm.cmd run build` başarılı. Vite geliştirme sunucusu yalnızca `127.0.0.1:5173` arayüzüne bağlıdır; `/` ve `/manus-routes.json` HTTP 200 verir, başlangıç HTML'inde `noindex` vardır ve route manifestinde 80 kayıt bulunur. Regresyon testleri yatay/portre kart düzenini doğrular.

**Sınırlar:** `VITE_ENABLE_3D_BACKGROUND=false` release varsayılanında production build başarılıdır, 600 kB üstü chunk uyarısı ve 3D JS chunk'ı yoktur. Bilinçli opt-in `true` build'i başarılı olsa da `three-vendor` 666.76 kB (gzip 172.48 kB) ile uyarı eşiğini aşar; 3D açılmadan önce bu ayrı performans işi çözülmelidir. Chromium/E2E, ekran görüntüsü ve görsel/WCAG denetimi yapılmadı; disposable DB olmadığı için E2E/migration provası çalıştırılmadı. Hukuk/ürün kararı, gerçek yaş/kimlik güvencesi, rıza/moderasyon ve veri koruma açık yayın blocker'larıdır. Production API/DB, migration, indeksleme, domain/DNS ve public deployment yapılmadı.

**Yeniden doğrulama (22 Kasım 2026):** `AgeGateOverlay.test.tsx` tek başına 2/2, tam `npm.cmd run test:ci` 35 dosya/177 test geçti; daha önce görülen 176/177 sonucu yeniden üretilemedi. `npm.cmd run typecheck`, `npm.cmd run lint:strict`, `npm.cmd run check:docs` (9 Markdown) ve yalnız bu komut için `VITE_ENABLE_3D_BACKGROUND=false` override'lı `npm.cmd run build` başarılı. Yerel preview `/` ve `/manus-routes.json` için HTTP 200; HTML `noindex,nofollow`, manifest 80 rota. `git diff --check` whitespace hatası vermedi; yalnız LF/CRLF uyarıları kaldı. `.env.example` varsayılanı `false`; gerçek `.env` ve production ortam değişkeni okunmadı/doğrulanmadı. E2E, DB/migration ve görsel tarayıcı denetimi yapılmadı.

## İlk yayın keşif yüzeyleri — 22 Kasım 2026

Ana sayfaya `RegionalOrbitMap` eklendi: altı pilot şehir ve idari ilçe sayıları mevcut bölge sözlüğünden gelir. Yörünge çizimi şematiktir; koordinat, talep veya stok yoğunluğu anlamına gelmez. Şehir bağlantıları noindex bölge taslaklarına gider; ilanlar ayrı `ListingShowcase` vitrininde kalır. `Header` ana akışında yalnız Ana Sayfa, Bölgeler ve İlanlar görünür; diğer sayfa route'ları silinmemiştir ve footer, güvenlik/yasal bağlantılar ile doğrudan URL'ler üzerinden erişilebilir.

`EscortProfile` ilk yayın yüzeyi ilan görseli, konum, açıklama ve iletişim reveal akışıyla sadeleştirildi. Yaş beyanı açıkça öz-beyan olarak nitelenir; doğrulama rozeti, puan/yorum, aktiflik, görüntülenme, ücret/rate table ve buluşma/ön ödeme tavsiyesi gösterilmez. Profil route'u ve ortak server-side public listing uygunluk kapısı değişmedi; yaş/kimlik güvencesi ya da yasal yayın onayı anlamına gelmez. İndeksleme kapalıdır.

**Yerel kanıt:** `npm run typecheck`, `npm run test:ci` (37 dosya/180 test), `npm run lint:strict`, `npm run check:docs` ve `VITE_ENABLE_3D_BACKGROUND=false npm run build` başarılı. Varsayılan üretim derlemesinde 600 kB üstü chunk uyarısı veya 3D JS chunk'ı yok; 3D opt-in limit aşımı ayrı açık iştir. `127.0.0.1:5173` üzerinde `/`, `/bolgeler/istanbul`, `/profile/17` SPA fallback yanıtları ve `/manus-routes.json` HTTP 200; başlangıç HTML `noindex, nofollow`, route manifestinde 80 kayıt; `git diff --check` temiz. Profile UI için unit regresyonları var, ancak E2E/Chromium screenshot, DB/migration veya production deploy yapılmadı.

## Halen açık yayın kapıları

Bağımsız hukuk/ürün incelemesi; gerçek yaş/kimlik güvencesi ve rıza; insan moderasyonu/takedown/appeal; KVKK ve veri saklama/ihlâl planı; Drizzle başlangıç migrasyonlarının test DB'sinde sıfırdan kurulum/upgrade/rollback provası; admin ve publicListing integration testleri; medya ingest lifecycle; production secret/MFA/backup/monitoring/incident; CI/E2E; büyük chunk optimizasyonu. Doğrulanmış production domain/Similarweb trafik ölçümü yoktur.

Ayrıntılı başvuru haritası (ortam değişkenleri, sayfalar, sunucu uçları, tablolar): [PROJE_HARITASI_DETAY.md](./PROJE_HARITASI_DETAY.md). Öncelik/acceptance: [ROADMAP.md](./ROADMAP.md). Kurulum/komutlar: [README.md](../README.md). Görev indeksi: [TODO.md](../TODO.md).


## Ayrı il/ilçe vitrinleri — 22 Kasım 2026

`ListingShowcase` dikey akışta **Gold → Platin → Bronz** bölümlerini sunar. Yatay kart düzeni Gold, portre/dikdörtgen grid düzeni Platin ve Bronz alanlarında kullanılır. Mevcut tier'lar görüntü alanlarına eşlenmiştir: VIP/Diamond/Gold → Gold; Platinum → Platin; Elite/Standard/Free veya bilinmeyen → Bronz. Bu adlar sadece vitrin alanı etiketleridir; yeni ücret, üyelik hakkı veya doğrulanmışlık vaadi değildir.

`/konum/:city` ve sözlükteki her idari ilçe için `/konum/:city/:district` ayrı canlı storefront'tur. `/bolgeler` şehir/ilçe önizleme dizini noindex kalır ve şehir ile ilçe vitrinlerine bağlanır. İlçe sayfası aynı şehir için tek liste isteği yapar, ilçe filtresini aynı veri üzerinde uygular ve profilleri ortak `ListingShowcase` bileşenine verir; vitrin ikinci kez liste sorgusu başlatmaz. İlçe bağlantıları alfabetiktir; komşu ilçeler birleştirilmez ve sonraki ürün kararı olarak bırakılır. Konum sayfalarında gerçek public kayıt yoksa açık boş durum gösterilir.

SEO `SEOManager` global olarak `noindex,nofollow` tutar; konum yardımcı kontrolü de bu aşamada indekslemeyi daima kapalı döndürür. Ortak server-side `publicListing` kapısı, yaş öz-beyanı ayrımı, iletişim/güvenlik sınırları ve diğer uygulama rotaları korunmuştur.

**Yerel doğrulama (22 Kasım):** `npm run typecheck`, `npm run test:ci` (39 dosya/183 test), `npm run lint:strict`, `npm run check:docs` ve `VITE_ENABLE_3D_BACKGROUND=false npm run build` başarılı. `/`, `/bolgeler/istanbul`, `/konum/istanbul/kadikoy`, `/profile/17` ve `/manus-routes.json` loopback HTTP 200; başlangıç HTML `noindex,nofollow`, route manifesti 80 kayıt. `git diff --check` whitespace hatası bulmadı; mevcut LF/CRLF çalışma ağacı uyarıları görüldü.

**Açık sınırlar:** Komşu ilçelerin kümelenmesi yapılmadı. E2E/Chromium/screenshot/WCAG görsel denetimi, disposable DB migration/integration provası, 3D opt-in bundle optimizasyonu, hukuk/ürün onayı, gerçek yaş/kimlik güvencesi, rıza/moderasyon ve veri koruma yayına çıkış önkoşulu olarak kalır. SEO indeksleme, public deployment, production API/DB, DNS ve secret değişikliği yapılmadı.


## Güncel ilk yayın kapsamı — İstanbul Anadolu Yakası (23 Kasım 2026)

Bu bölüm güncel ürün kapsamıdır ve yukarıdaki 22 Kasım tarihli çok-şehirli/ilçe taslaklarının yerini alır; eski notlar yalnız tarihsel bağlamdır. İlk yerel pilot yalnız İstanbul Anadolu Yakası'nın 14 ilçesidir: Adalar, Ataşehir, Beykoz, Çekmeköy, Kadıköy, Kartal, Maltepe, Pendik, Sancaktepe, Sultanbeyli, Şile, Tuzla, Ümraniye ve Üsküdar. Liste İBB'nin [Yetki Alanı](https://ibb.istanbul/ibb/belediye-hakkinda/yetki-alani/) sayfasından doğrulandı ve `src/data/locations.ts` ile çapraz kontrol edildi; kaynak notu `.work/research/istanbul-anadolu-districts.md` içindedir.

Kapsamın tek ana marka/domain altında ayrı yolları vardır; ayrı ilçe domainleri veya microsite oluşturulmadı ve henüz satın alınmış domain yoktur. Ana sayfadaki `RegionalOrbitMap` responsive 14 ilçe bağlantısı ve hafif CSS perspektifi kullanır; harita/yörünge şematiktir, coğrafi koordinat veya stok yoğunluğu değildir ve ek 3D JavaScript paketi yüklemez. `/konum/istanbul` yalnız ilçe seçme rehberidir; `/konum/istanbul/:district` ilgili ilçeyi doğrudan API filtresiyle isteyen ayrı vitrindir. Kapsam dışı rota API çağrısı yapmaz. `/bolgeler` keşif taslağı güncel pilot kapsamı gibi yorumlanmamalıdır.

`src/data/launchRegion.ts` ortak şehir/ilçe kapsamını sağlar. `server/lib/publicListing.ts` yaş `>=18`, public görünürlük, admin/moderasyon ve İstanbul/izinli ilçe koşullarını aynı SQL kapısında birleştirir; admin aktif etiketi de bu kapıyı izler. Escort kayıt API'si yaş beyanını ve ilçe kapsamını doğrular, canonical konumu kaydeder ve yeni profili moderasyon için `hidden` tutar. Yaş alanı kimlik/yaş doğrulaması değildir. Kayıt ekranı yalnız gerçek terms checkbox seçimini şart koşar; telefon doğrulaması bu çalışmada SMS olarak uygulanmış değildir.

**Yerel doğrulama (23 Kasım):** `npm.cmd run typecheck`, `npm.cmd run test:ci` (41 dosya/207 test), `npm.cmd run lint:strict` (0 uyarı/hata), `npm.cmd run check:docs` (9 Markdown) ve `VITE_ENABLE_3D_BACKGROUND=false` ile `npm.cmd run build` başarılıdır. Son etki değişikliği sonrası 6 hedef dosya/43 test tekrar geçti. Build'de en büyük JS chunk 340.70 kB; 600 kB uyarısı yoktur. `check:docs`, bu ek notlardan önce çalıştırılmıştır; dokümanlar eklendikten sonra yeniden çalıştırılmalıdır.

**Sınırlar ve kalan blocker'lar:** Bu doğrulama birim/UI testleri ve build düzeyindedir; gerçek PostgreSQL entegrasyonu, migration, E2E/Chromium/screenshot veya WCAG görsel denetimi yapılmadı. Hukuk/ürün incelemesi, yaş/kimlik güvencesi, rıza, insan moderasyonu/takedown/appeal, veri koruma ve olay müdahalesi production önkoşulu olarak kalır. Global `noindex,nofollow`, domain/DNS, sitemap/canonical/robots, production API/DB, migration ve public deployment değiştirilmedi. Bu kayıt yayın/uyum onayı değildir.
