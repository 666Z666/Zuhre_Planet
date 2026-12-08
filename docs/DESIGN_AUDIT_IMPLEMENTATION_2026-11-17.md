# Tasarım denetimi — 17 Kasım 2026

## Uygulanan düzeltmeler

DiscoveryFeed ve katalogdaki sabit Elara/Luna hikâyeleri kaldırıldı; gerçek yayın yokken profiller, izlenme sayıları veya canlılık işaretleri yerine açık boş durum gösteriliyor. StoryRing artık semantik düğme, erişilebilir ad, odak halkası ve gerçek veri yokken boş durum kullanıyor. Hikâye penceresi dialog olarak etiketlendi, başlangıç odağını alıyor, Escape ile kapanıyor ve kapanınca odağı tetikleyiciye iade ediyor. SeductiveCard hızlı görünümü klavyeyle etkinleşen düğme oldu; kaynağı yaş/kimlik doğrulamasını kanıtlamayan “ONAYLI” rozeti kaldırıldı.

Hero’daki “18+ doğrulanmış vitrin”, doğrulanmış bölge sayısı, “18+ moderasyonlu alan” ve “7/24 doğrudan erişim” iddiaları kaldırıldı. Yaş kapısının kullanıcı öz-beyanı olduğu, bağımsız kimlik veya gerçek yaş doğrulaması sağlamadığı açıklandı. Footer’daki “Verified Secure”, ölçülmeyen “SYSTEM STATUS: OPTIMAL” ve örnek telefon numarası kaldırıldı; noindex kapısı korundu. Aktif StandardCard’da kaynaksız 4.9 puan ve 5.000 TL varsayılanları kaldırıldı; veri yokken “Puan yok” ve “Ücret belirtilmemiş” gösteriliyor. Katalog filtresi ile ikincil premium rozetinde platform profil işaretinin kimlik/yaş doğrulaması olmadığı netleştirildi.

Sakarya bölgesel sözlüğe eklendi. Şehir ve ilçeler yalnızca noindex taslak önizlemesinde görünür; sıralama, arama talebi, gerçek ilan stoğu veya SEO performansı iddiası eklenmedi.

## Güvenlik ve kapsam sınırı

18+ erişim adımı kullanıcı öz-beyanıdır; kimlik veya gerçek yaş güvencesi değildir. `server/routers/verification.router.ts` içindeki AI doğrulama adımı `Math.random()` ile başarı/ret simüle eder; gerçek yaş veya kimlik doğrulaması olarak sunulamaz. Bu akış ve insan incelemesi operasyonu doğrulanmadan public doğrulama rozeti, production yayını veya SEO indekslemesi onaylanmış sayılmaz. İndeksleme kapısı ve bölgesel sayfaların `noindex,nofollow` davranışı değiştirilmedi.

Bu yerel checkout veya 14 Kasım teslim ZIP’inde “Tasarım ve Rakip Boşluk Analizi” PDF dosyası bulunamadı. Uygulama, oturum devrinde korunan dört somut bulguya dayanır; PDF’nin tamamının incelendiği iddia edilmez.

## Doğrulama

| Kontrol | Sonuç |
|---|---|
| `npm.cmd run test:ci` | 33 dosya, 171 test başarılı |
| `npm.cmd run typecheck` | Başarılı |
| `npm.cmd run lint:strict` | Başarılı, 0 lint uyarısı/hatası |
| `npm.cmd run check:docs` | Başarılı; 9 Markdown belgesindeki komutlar `package.json` ile uyumlu |
| `npm.cmd run build` | İstemci ve sunucu derlemesi başarılı |
| `git diff --check` | Çalıştırılamadı; teslim edilen klasör Git checkout değil |

Build, minify sonrası `Texture` chunk’ının 901.58 kB (gzip 244.86 kB) olarak 600 kB uyarı eşiğini aşması konusunda başarıyı engellemeyen bir Vite uyarısı verdi. Tam test çıktısında ayrıca AgeGateOverlay testleri için var olan Framer Motion `ref` uyarısı görüldü; testler geçti. E2E, gerçek tarayıcı ekran görüntüsü veya WCAG görsel denetimi yapılmadı; Chromium bu yerel ortamda bulunmuyor. Vite `http://localhost:5173` için “ready” çıktısı verdi, ancak ayrı terminalden yapılan loopback ve port-forward sağlık kontrolleri bağlanamadı; bu yüzden preview erişilebilirliği doğrulanmış olarak sunulmuyor.

## Açık yayın kapıları

Gerçek yaş/kimlik güvencesi, insan moderasyonu ve itiraz/takedown süreçleri, hukuki/ürün onayı, veri koruma, test veritabanında migration/E2E doğrulaması ve doğrulanmış public ilan stoğu beklemededir. Bölgesel SEO araştırması önceki notta 7/30 olarak kalmıştı; kalan 23 ilçe için doğrulanmış skor veya arama hacmi üretildiği iddia edilmez.
