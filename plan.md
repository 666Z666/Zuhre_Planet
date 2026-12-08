# Zühre Planet Site Güçlendirme Planı

> **Uygulayıcı için:** Bu plan, mevcut çalışma ağacı için uygulanacaktır. Önce kullanıcı onayını bekle; ardından küçük ve geri alınabilir değişiklikler halinde ilerle.

**Hedef:** Zühre Planet’in mevcut marka kimliğini ve ürün sınırlarını koruyarak temel sayfa kabuğu, klavye/ekran okuyucu kullanımı, hareket azaltma ve teknik metadata davranışını güvenilir hale getirmek.

**Mimari:** React 18/TypeScript/Vite istemcisi ve mevcut Express/tRPC sunucusu korunur. İlk iyileştirme yalnızca ortak istemci kabuğu, navigasyon/age-gate erişilebilirliği, SEO metadata güvenli varsayılanları ve bunlara bağlı test/dokümantasyonla sınırlıdır; API, veritabanı, ödeme, kullanıcı içeriği ve üretim ortamı değiştirilmez.

**Teknoloji:** React, TypeScript, wouter, Tailwind/CSS tokens, Vitest ve mevcut Playwright E2E altyapısı.

**İstek kaynağı:** Kullanıcının “siteyi iyileştir geliştir güçlendir kur” talebi ve arşivdeki mevcut Zühre Planet uygulaması. Keyword research, trafik analizi ve dış web scraping için gerekli hedef/tohum, ülke, veri kaynağı ve canlı URL henüz verilmediğinden bu plan bu ölçümleri kapsamaz.

## Global Kısıtlar

- Mevcut Zühre Planet logosu ve zümrüt-altın/krem marka tokenları korunur; rotalar, ana gezinme, yasal/izin metinleri ve kullanıcı akışları sessizce değiştirilmez.
- Arama motoru indekslemesi `noindex, nofollow` olarak kalır; `SEO_INDEXING` / `VITE_SEO_INDEXING` açılmaz, tahmini anahtar kelime/ziyaret/rekabet metriği eklenmez.
- Yaş kapısı öz-beyan olarak tanımlanmaya devam eder; yaş/kimlik doğrulaması iddiası eklenmez.
- Randevu, rezervasyon, buluşma ayarlama, tahsilat/aracılık, yeni medya veya kişisel veri işlevi eklenmez.
- `.env`, gerçek secret, üretim DB’si, migration, domain/DNS, public yayın veya kullanıcı verisi kullanılmaz.
- Mevcut kullanıcı değişiklikleri korunur; ilgisiz dosyalar sıfırlanmaz, commit/push yapılmaz.
- Harici Scrapling taraması, canlı domain ve kullanıcı tarafından sağlanmış yetkili URL olmadan yapılmaz. İstenirse yalnızca kullanıcıya ait yerel geliştirme önizlemesi ayrıca taranabilir.

## Risk Odakları

- Sayfa kabuğunda hedefi olmayan veya görünür olmayan skip link; ilk klavye odağının gerçek ana içeriğe ulaşması gerekir.
- Mobil menüde link içinde tıklanabilir span ve desktop navigasyonunda link içinde button gibi iç içe etkileşimler, klavye ve ekran okuyucu semantiğini bozabilir.
- Age gate odak tuzağı/odak iadesi ve Escape davranışı mevcut güvenlik akışıyla çelişmeden test edilmelidir.
- `SEOManager` varsayılanı `noindex=false` olsa da sayfa HTML’inde küresel `noindex,nofollow` vardır; metadata değişikliği bu kapıyı asla kaldırmamalıdır.
- `prefers-reduced-motion` desteği yalnız CSS ile kalmamalı; uygulama animasyonlarının önemli başlangıç/hareket durumları da azaltılmalıdır.

## Proje Yapısı

- `src/pages/App.tsx`: ortak uygulama kabuğu, skip link ve ana içerik landmark hedefi.
- `src/components/Header.tsx`: nav landmarkları, mobil menü aç/kapa ve link/buton semantiği.
- `src/components/AgeGateOverlay.tsx`: erişilebilir adlandırma, odak yönetimi ve hareket azaltma.
- `src/components/SEOManager.tsx` ve `index.html`: noindex/nofollow güvenli varsayılanı; indeksleme bayrağına dokunmadan.
- `src/index.css` ve `src/styles/brand.css`: görünür odak, hedef ölçüsü ve reduced-motion davranışı; marka tokenları korunur.
- `src/tests/` ve `tests/e2e/`: regresyon testleri; E2E çalıştırması gerekiyorsa yalnızca mevcut yapılandırmadaki güvenli test koşullarıyla.
- `docs/PROJE_HARITASI.md`, `docs/ROADMAP.md`, `TODO.md`: doğrulanmış değişiklik ve açık engelleri kaydetme.

## Tasarım Kararları

**Design Read:** Mevcut premium, kozmik/gece temalı 18+ ilan platformu; kullanıcı ve ilan sahipleri için ortak web arayüzü. **Mod:** Redesign · Preserve. Arayüz tamamen yeniden kurulmaz.

- **Varyans:** 4/10 — tanınabilir renk ve yerleşim korunur; yalnızca erişilebilirlik ve hiyerarşinin gerektirdiği kadar değişir.
- **Hareket:** 2/10 — mevcut animasyonlar korunurken azaltılmış hareket tercihi kesin biçimde izlenir; zorunlu olmayan giriş animasyonları içerik erişimini geciktirmez.
- **Bilgi yoğunluğu:** 5/10 — mevcut sayfa yapısı ve içerik miktarı korunur.
- **Varlık bağımlılığı:** 7/10 — mevcut gerçek logo ve marka görselleri kullanılır; yeni/fabrike görsel veya veri eklenmez.
- **Marka sadakati:** 10/10 — mevcut zümrüt, altın ve krem tonları, Cormorant Garamond/Inter tipografi sistemi ve logo korunur.

**Renk ve tipografi:** `src/styles/brand.css` içindeki marka tokenları tek kaynak kabul edilir. Yeni renk paleti, başka tema veya yeni font ailesi eklenmez. Metin/odak kontrastı mevcut marka renkleri içinde iyileştirilir.

**Yerleşim ve etkileşim:** Mevcut bilgi mimarisi ve CTA’lar sabit kalır. Klavye sırası DOM sırasını izler; skip link ilk odak olur; menü aç/kapa durumu erişilebilir biçimde duyurulur; focus-visible net ve markaya uyumlu görünür.

**Marka özü:** Zümrüt-altın kozmik kimliğiyle yetişkin ilan keşfi sunan mevcut platform; ayırt edici, kontrollü ve mahremiyet odaklı. Yeni ürün iddiası ya da doğrulanmamış güvenlik vaadi yazılmaz.

**En yüksek riskli değişiklik:** Global metadata/robots davranışı. Geri dönüş: `index.html` içindeki mevcut `noindex,nofollow` meta etiketi ve mevcut SEO bayrakları korunur; test başarısız olursa yalnızca metadata bileşenindeki değişiklik geri alınır.

## İşler

### İş 1: Ortak klavye gezinmesi ve ana içerik landmarkı

- [ ] `App.tsx` içinde `#main-content` hedefli skip link ve odaklanabilir ana landmark oluştur; her route değişiminde aynı hedefi koru.
- [ ] İlk Tab odağında skip link görünmesini, Enter ile ana içeriğe gidilmesini ve ana landmarkın tekil olmasını doğrulayan test ekle.
- [ ] Skip link ve focus-visible görünümünü mevcut marka tokenlarıyla, sabit header tarafından örtülmeyecek şekilde biçimlendir.

### İş 2: Navigasyon ve age gate erişilebilirliği

- [ ] Header’daki iç içe link/button/span etkileşimlerini uygun tekil native link/button yapısına dönüştür; mobil menü düğmesinin adı, `aria-expanded` ve ilişkilendirilmiş menü durumunu koru.
- [ ] Her gezinme landmarkına gerektiğinde ayırt edici erişilebilir ad ve etkin sayfaya `aria-current="page"` ekle; mevcut rotaları ve görünür menü adlarını değiştirme.
- [ ] Age gate’in adlandırma, odak tuzağı, odak iadesi ve Escape davranışını regresyon testleriyle doğrula; Escape ile kapatılamama davranışını koru.

### İş 3: Reduced-motion ve odak/focus görünürlüğü

- [ ] `prefers-reduced-motion: reduce` durumunda AgeGate/Header/başlangıç animasyonlarını azalt; normal hareket ayarında marka davranışını koru.
- [ ] Ortak klavye odak stilini tutarlı hale getir; buton, link ve form kontrolleri için minimum 24×24 CSS piksel hedefi/uygun istisnalar korunur.
- [ ] Otomatik testlerle CSS/DOM tercih davranışını kapsa; desteklenmeyen görsel kontrast sonucunu “WCAG uyumlu” diye iddia etme.

### İş 4: SEO metadata güvenli varsayılanı

- [ ] `SEOManager` davranışını test ederek dinamik metadata’nın `index.html` içindeki `noindex,nofollow` değerini kaldıramadığını güvenceye al.
- [ ] Gerçek public origin kullanıcı/proje ayarıyla verilmedikçe tahmini canonical URL üretme; anahtar kelime listesi veya trafik verisi uydurma.
- [ ] Mevcut indexleme bayrakları kapalı kaldığını doğrula; SEO_INDEXING’i etkinleştirme.

### İş 5: Proje kayıtları ve doğrulama

- [ ] Değişen davranış, kullanılan komutlar ve browser/harici veri sınırlamalarını proje haritası/yol haritasında kaydet; ilgisiz açık işleri kapatma.
- [ ] İlgili `typecheck`, `test:ci`, `lint:strict`, `check:docs` ve `build` komutlarını çalıştır; her başarısızlığı kanıtla ve nedeni çözmeden “tamamlandı” deme.
- [ ] Herhangi bir başarısızlıkta yalnız etkilenen alanı düzelt ve ilgili kontrolü yeniden çalıştır; üretim DB, migration, yayın veya e2e verisi kullanma.


## Kapsam güncellemesi — 20 Kasım 2026

Kullanıcının ilk-yayın isteği, önceki ana sayfa planındaki “mevcut bilgi miktarı ve CTA'lar sabit” varsayımını değiştirir: ana sayfa sade, ilan vitrini odaklı olmalıdır. Aynı Home rotası ve mevcut `listingService` kullanılacak; backend, veritabanı, rotalar, iletişim açma, randevu, rezervasyon, ödeme veya aracılık akışları değiştirilmeyecektir.

Ana sayfa kısa bir başlık/açıklama ve üç yerleşim alanı sunar: **Üst Alan** yatay kartlar, **Orta Alan** ve **Alt Alan** responsive dikdörtgen kart ızgaraları. Geri alınabilir ilk UI eşlemesi mevcut üyelik sırasına dayanır: VIP/Diamond → üst; Platinum/Gold/Elite → orta; Standard/Free → alt. Bu eşleme ücret, üyelik hakkı veya backend sıralamasını değiştirmez.

Kartlar yalnızca mevcut public servis dönüşünden profil adı, görsel, konum ve varsa beyan edilen yaş bilgisini kullanır; puan, fiyat, çevrimiçi/uygunluk, kimlik/yaş doğrulama rozeti, telefon/WhatsApp ve sahte stok sayısı gösterilmez. Boş/yükleme/hata durumları açıkça gösterilir; karta tıklama mevcut `/profile/:id` rotasına gider. Yaş kapısının öz-beyan olduğu açıklaması, global `noindex,nofollow` ve yayın öncesi release blocker'lar korunur; hiçbir deployment veya production erişimi yapılmaz.
