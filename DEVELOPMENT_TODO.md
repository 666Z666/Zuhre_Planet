# Teknik İş Listesi — 17 Kasım 2026

Bu özet production hazırlığı kanıtı değildir. Öncelik ve kabul koşullarının tek kaynağı [docs/ROADMAP.md](./docs/ROADMAP.md).

## Tamamlananlar

- [x] Age gate storage/odak ve 18+ öz-beyan açıklaması; Panic Protocol bağlam koruması ve regresyon testleri.
- [x] Profil yapılandırılmış verisinden kaynaksız fiziksel özellik/fiyat/yorum/doğrulanmışlık alanlarını temizleme; ölçülmeyen admin gelir/aktif kullanıcı KPI'larını kaldırma.
- [x] Admin filtre/status eşlemesi, BAD_REQUEST doğrulaması, sayfalama ve rapor hedefi N+1 iyileştirmesi; gerçek olmayan tarih/online/priority/fiyatı unknown/null gösterme.
- [x] No-op “Kanıtları Gör” eylemi ve kapsam/audit akışı olmayan kişisel veri export'unu kapatma; face-mask overlay'in kaynak/yüklenen görseli anonimize etmediğini belirtme.
- [x] `db:reset` için development/test, loopback PostgreSQL ve açık `ALLOW_DB_RESET=true` koruması; remote/production hedeflerini reddeden regresyon testleri.
- [x] 13 Kasım bölgesel preview: aynı ana uygulamada beş şehir, noindex rotalar ve örnek aday etiketleri; gerçek ilan, indeksleme veya sıralama iddiası yok.
- [x] 14 Kasım teslim ZIP'inden seçici birleştirme: `SkipLink`, tekil `#main-content` landmarkı, navigasyon/age-gate klavye odağı ve noindex metadata testleri.
- [x] ESLint flat config: parser kapsamı ve ayrı global ignore bloğu; `.work/`, `dist/`, `node_modules/`, `coverage/`, `playwright-report/` kaynak taramasına karışmaz.
- [x] 17 Kasım tasarım denetimi: demo keşif/hikâye içeriklerini boş durumla değiştirme; öz-beyan ile kimlik/yaş doğrulamasını ayırma; `SeductiveCard`/`StoryRing` klavye erişimi; Sakarya noindex önizlemesi.
- [x] Aktif `StandardCard` üzerinde kaynaksız varsayılan puan/ücretleri ve doğrulanmış profil iddiasını kaldırma; filtre/rozet açıklamalarını platform işareti olarak netleştirme.
- [x] Backend yapı düzeni: `server/server.ts` monoliti davranış koruyarak modüllere ayrıldı — `server/app.ts` (Express app factory + güvenlik middleware zinciri), `server/routes/auth.rest.ts` (REST `/api/auth/*` uçları), `server/routes/system.routes.ts` (health + konum sitemap), `server/realtime/websocket.ts` (WebSocket: origin kısıtı, çerez doğrulama, rate limit, presence). Giriş noktası `server/server.ts` ince bootstrap olarak kaldı; Docker/esbuild komutları değişmedi.

## Son yerel doğrulama — 14 Kasım 2026

- `npm.cmd run typecheck`: başarılı.
- `npm.cmd run test:ci`: 29 dosya, 166 test başarılı.
- `npm.cmd run lint:strict`: 0 warning, 0 error.
- `npm.cmd run build`: client/server başarılı; `Texture` chunk 901.58 kB, gzip 244.86 kB ve 600 kB uyarı eşiği üzeri.
- Loopback Preview: `/`, `/bolgeler/istanbul/kadikoy`, `/manus-routes.json` HTTP 200; manifest 80 kaynak rotasıyla eşleşiyor; başlangıç HTML'inde `noindex,nofollow` var.
- Playwright paketi mevcut, fakat Chromium executable ve PATH'te system browser yok. E2E/screenshot çalıştırılmadı ve browser kurulmadı; ZIP raporundaki önceki Chromium smoke iddiası bu Windows çalışma ortamında bağımsız olarak tekrar edilmedi.

## Açık işler ve yayın kapıları

- Drizzle migration boş kurulum/upgrade/rollback provası ve production dışı disposable PostgreSQL entegrasyon testleri.
- CI ve ayrılmış test DB ile E2E; doğrulanmış domain/Core Web Vitals verisiyle performans ölçümü.
- Hukuk, gerçek yaş/kimlik güvencesi, ilan sahibinin rızası, moderasyon/takedown/appeal, veri saklama/ihlâl planı, secret/MFA/backup/monitoring/incident onayı.
- SEO `noindex` kapısı ve production/domainden bağımsızlık korunur; bu turda migration, production DB, DNS, checkpoint veya public yayın yapılmadı.

Öncelik/acceptance: [Yol haritası](./docs/ROADMAP.md); mimari: [Proje haritası](./docs/PROJE_HARITASI.md).

## Son yerel doğrulama — 17 Kasım 2026

`npm.cmd run test:ci`: 33 dosya/171 test başarılı. `npm.cmd run typecheck`, `npm.cmd run lint:strict` (0 warning/0 error), `npm.cmd run check:docs` (9 Markdown belgesi) ve `npm.cmd run build` başarılı. Vite, `Texture` chunk’ı 901.58 kB (gzip 244.86 kB) için 600 kB uyarı eşiğinin aşıldığını bildirdi. Chromium/E2E ve screenshot yapılmadı; `git diff --check` depo Git checkout olmadığı için çalıştırılamadı. Gerçek yaş/kimlik güvencesi, simüle doğrulama akışı ve production yayın kapıları açık.
