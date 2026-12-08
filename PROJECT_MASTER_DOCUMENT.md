# Zühre Planet — Ana Teknik Belge

**Güncelleme:** 14 Kasım 2026. Bu dosya güncel yerel çalışma ağacının teknik haritası ve test durumudur; production yayını, gerçek veri, domain sahipliği veya hukuk/operasyon onayı kanıtı değildir.

## Ürün çerçevesi

Yetişkin ilan/listeme uygulaması. Randevu/buluşma/ödeme/aracılık kapsamı eklenmeden önce hukuk ve safety incelemesi gerekir. `AgeGateOverlay` kullanıcı öz-beyanıdır; kimlik/yaş doğrulaması değildir. `server/lib/publicListing.ts` ortak sunucu tarafı public ilan eligibility predicate'idir; teknik kontrol tek başına hukuki veya operasyonel uyum sağlamaz.

## Mimari

- İstemci: React 18, TypeScript, Vite 5, Tailwind, wouter (`src/`).
- API: Express 5, tRPC, Zod (`server/`).
- Veri: PostgreSQL + Drizzle (`src/drizzle/schema.ts`, `drizzle/`, `scripts/`).
- Test: Vitest (`src/tests/`, `server/__tests__/`); Playwright E2E altyapısı `tests/e2e/`.
- Route/proje haritası: [docs/PROJE_HARITASI.md](./docs/PROJE_HARITASI.md); açık yayın kapıları: [docs/ROADMAP.md](./docs/ROADMAP.md).

## 13–14 Kasım çalışma ağacı güncellemeleri

- Tek ana site içinde noindex bölgesel keşif taslakları `/bolgeler`, `/bolgeler/:city`, `/bolgeler/:city/:district`; canlı ilan/kişisel veri veya yapay stok/puan/uygunluk yok.
- 14 Kasım teslim ZIP entegrasyonu ortak `SkipLink` ve `#main-content` landmarkı, klavye navigasyon/age-gate odağı ve metadata güvenli varsayılanları için uygulama/test güncellemelerini içeriyor.
- Global `noindex,nofollow` kapısı, SEO indeksleme bayrakları, `server/lib/publicListing.ts`, database ve production kapsamı değiştirilmedi.
- ZIP içindeki kalite/smoke test iddialarından yalnız yerel olarak tekrar edilenler aşağıda yazılıdır; bu Windows ortamında Chromium E2E çalıştırılamadı.

## Doğrulama ve sınırlar — 14 Kasım 2026

- `npm.cmd run typecheck`: başarılı.
- `npm.cmd run test:ci`: 29 Vitest dosyası, 166 test başarılı.
- `npm.cmd run lint:strict`: 0 uyarı, 0 hata; `.work/`, `dist/`, `node_modules/`, `coverage/` ve `playwright-report/` global ignore kapsamındadır.
- `npm.cmd run build`: istemci ve sunucu derlemeleri başarılı; `Texture` chunk 901.58 kB (gzip 244.86 kB) ile 600 kB eşiğini aşar.
- Yerel Preview: `/`, `/bolgeler/istanbul/kadikoy` ve `/manus-routes.json` HTTP 200; manifest 80 kaynak rotasıyla tutarlı; başlangıç HTML `noindex,nofollow` içeriyor.
- Chromium executable bulunmadığından Playwright E2E/screenshot çalıştırılmadı; E2E için disposable PostgreSQL ve migration provası da yapılmadı.

## Release durumu

Production hazır olduğu doğrulanmamıştır. Açık kapılar: bağımsız hukuk/ürün kapsamı; gerçek yaş/kimlik güvencesi ve rıza; insan moderasyonu/takedown/appeal; veri saklama/silme/ihlâl planı; production secret/MFA/backup/monitoring/incident; disposable DB migration ve public-listing/admin integration testleri; CI/E2E ve büyük 3D chunk etkisinin gerçek cihazlarda ölçülmesi. İndeksleme kapalıdır. Bu turda code checkpoint veya public yayın yapılmadı.

## Operasyonel referanslar

- [Kurulum ve komutlar](./README.md)
- [Güncel mimari ve kod haritası](./docs/PROJE_HARITASI.md)
- [Öncelik/acceptance ve gelecek işler](./docs/ROADMAP.md)
- [Görev indeksi](./TODO.md)
