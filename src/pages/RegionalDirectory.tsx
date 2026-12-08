import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'wouter';
import { ArrowLeft, ChevronRight, MapPin, Search, ShieldCheck } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import {
  getRegionalCities,
  getRegionalCity,
  getRegionalDistricts,
} from '@/data/regionalDirectory';

const regionPath = (citySlug?: string, districtSlug?: string) => {
  if (!citySlug) return ROUTES.REGIONS;
  return districtSlug
    ? `${ROUTES.REGIONS}/${citySlug}/${districtSlug}`
    : `${ROUTES.REGIONS}/${citySlug}`;
};

export default function RegionalDirectory() {
  const params = useParams<{ city?: string; district?: string }>();
  const city = getRegionalCity(params.city);
  const citySlug = city?.slug;
  const districts = useMemo(
    () => (citySlug ? getRegionalDistricts(citySlug) : []),
    [citySlug],
  );
  const selectedDistrict = city && params.district
    ? districts.find((district) => district.slug === params.district?.toLocaleLowerCase('tr-TR'))
    : undefined;
  const [districtQuery, setDistrictQuery] = useState('');

  useEffect(() => setDistrictQuery(''), [city?.slug]);

  const filteredDistricts = useMemo(() => {
    const query = districtQuery.trim().toLocaleLowerCase('tr-TR');
    return query
      ? districts.filter((district) => district.name.toLocaleLowerCase('tr-TR').includes(query))
      : districts;
  }, [districtQuery, districts]);

  const invalidLocation = Boolean(params.city && (!city || (params.district && !selectedDistrict)));
  const pageTitle = selectedDistrict && city
    ? `${selectedDistrict.name}, ${city.name} — Bölge Taslağı | Zühre Planet`
    : city
      ? `${city.name} — Bölge Taslağı | Zühre Planet`
      : 'Bölgesel Keşif Taslağı | Zühre Planet';
  const pageDescription = 'İndeks dışı bölgesel keşif önizlemesi. Gerçek profil, iletişim bilgisi, ilan stoğu veya arama hacmi gösterilmez.';

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="relative min-h-screen">
        <div className="mx-auto w-full max-w-7xl px-4 pb-20 pt-28 sm:px-6 sm:pt-36 lg:px-8">
          <nav aria-label="Konum gezinti yolu" className="mb-8 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Link href={ROUTES.HOME} className="rounded px-1 py-1 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              Ana sayfa
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link href={ROUTES.REGIONS} className="rounded px-1 py-1 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              Bölgeler
            </Link>
            {city && (
              <>
                <ChevronRight size={14} aria-hidden="true" />
                {selectedDistrict ? (
                  <Link href={regionPath(city.slug)} className="rounded px-1 py-1 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                    {city.name}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-foreground">{city.name}</span>
                )}
              </>
            )}
            {selectedDistrict && (
              <>
                <ChevronRight size={14} aria-hidden="true" />
                <span aria-current="page" className="text-foreground">{selectedDistrict.name}</span>
              </>
            )}
          </nav>

          <header className="mb-8 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-bold uppercase tracking-wider text-primary">
              <ShieldCheck size={15} aria-hidden="true" />
              Önizleme · noindex / nofollow
            </span>
            <h1 className="mt-5 text-3xl font-black leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {selectedDistrict && city
                ? `${selectedDistrict.name}, ${city.name}`
                : city
                  ? `${city.name} için bölgesel keşif`
                  : 'İstanbul Anadolu Yakası ilçe vitrinleri'}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Bölge dizini taslak/indeks dışı kalır; bu bağlantılardan şehir veya ilçeye ait ayrı canlı ilan vitrini açılır. Her ilçe ayrı tutulur, komşu ilçeler otomatik birleştirilmez.
            </p>
            {city && !invalidLocation && (
              <Link
                href={`/konum/${city.slug}`}
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {city.name} ilan vitrini <ChevronRight size={16} aria-hidden="true" />
              </Link>
            )}
          </header>

          <aside aria-label="Önizleme ve güvenlik bilgisi" className="mb-10 flex gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:p-5">
            <ShieldCheck className="mt-0.5 shrink-0 text-primary" size={20} aria-hidden="true" />
            <div className="space-y-1.5">
              <h2 className="font-bold text-foreground">Taslak verisi ve indeksleme kapalı</h2>
              <p className="text-sm leading-6 text-muted-foreground">
                Bu önizleme gerçek profil, kişi/iletişim bilgisi, production kaydı, ilan sayısı, uygunluk, puan veya yorum göstermez. İlçe listesi mevcut idari konum sözlüğünden gelir; popülerlik, arama talebi ya da ilan stoğu sıralaması değildir.
              </p>
              <p className="text-sm leading-6 text-muted-foreground">
                18+ erişim adımı kullanıcı öz-beyanıdır; kimlik veya yaş doğrulaması değildir. Taslak sayfalar noindex/nofollow kalır.
              </p>
            </div>
          </aside>

          {!params.city && (
            <section aria-labelledby="regional-city-heading">
              <div className="mb-5 max-w-2xl">
                <h2 id="regional-city-heading" className="text-xl font-bold text-foreground sm:text-2xl">İlk yayın bölgesi</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  İlk yayın kapsamı, her biri ana domainde ayrı ilçe yolu kullanan 14 Anadolu Yakası ilçesidir. Bu dizin gerçek ilan stoğu veya talep sıralaması göstermez.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {getRegionalCities().map((regionalCity) => (
                  <Link
                    key={regionalCity.slug}
                    href={regionPath(regionalCity.slug)}
                    aria-label={`${regionalCity.name} bölge taslağını aç`}
                    className="group flex min-h-36 items-center justify-between gap-4 rounded-3xl border border-border/70 bg-card/50 p-5 transition-colors hover:border-primary/40 hover:bg-card/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:p-6"
                  >
                    <span className="flex min-w-0 items-center gap-4">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                        <MapPin size={20} aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">İlk yayın bölgesi</span>
                        <span className="mt-1 block text-xl font-bold text-foreground">{regionalCity.name}</span>
                        <span className="mt-1 block text-sm text-muted-foreground">İlçe dizinini görüntüle</span>
                      </span>
                    </span>
                    <ChevronRight className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" size={20} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {city && !params.district && !invalidLocation && (
            <section aria-labelledby="regional-district-heading">
              <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs font-bold uppercase tracking-widest text-primary">İdari ilçe dizini · alfabetik</p>
                  <h2 id="regional-district-heading" className="mt-2 text-xl font-bold text-foreground sm:text-2xl">{city.name} ilçeleri</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    İlçe adları idari konum sözlüğünden gelir. Her ilçe kendi ilan vitrini rotasına gider; ilçe listesi ilan stoğu, popülerlik ya da yayın uygunluğu iddiası değildir.
                  </p>
                </div>
                <div className="w-full lg:max-w-sm">
                  <label htmlFor="regional-district-search" className="mb-2 block text-sm font-semibold text-foreground">İlçe ara</label>
                  <span className="relative block">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} aria-hidden="true" />
                    <input
                      id="regional-district-search"
                      type="search"
                      inputMode="search"
                      autoComplete="off"
                      value={districtQuery}
                      onChange={(event) => setDistrictQuery(event.target.value)}
                      placeholder="İlçe adı"
                      className="min-h-12 w-full rounded-xl border border-border bg-background/70 py-3 pl-10 pr-4 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
                    />
                  </span>
                </div>
              </div>

              {filteredDistricts.length > 0 ? (
                <ul className="grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredDistricts.map((district) => (
                    <li key={district.id}>
                      <Link
                        href={`/konum/${city.slug}/${district.slug}`}
                        aria-label={`${district.name}, ${city.name} ilan vitrini sayfasını aç`}
                        className="group flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card/40 px-4 py-3 transition-colors hover:border-primary/40 hover:bg-card/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <MapPin size={17} className="shrink-0 text-primary/80" aria-hidden="true" />
                          <span className="truncate font-semibold text-foreground">{district.name} vitrini</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          <ChevronRight size={17} className="text-muted-foreground" aria-hidden="true" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p role="status" className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
                  Aramanızla eşleşen ilçe bulunamadı.
                </p>
              )}
            </section>
          )}

          {city && selectedDistrict && !invalidLocation && (
            <section aria-labelledby="regional-district-preview-heading" className="max-w-3xl rounded-3xl border border-border/70 bg-card/50 p-5 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-primary">İlçe sayfası taslağı · indeks kapalı</p>
              <h2 id="regional-district-preview-heading" className="mt-3 text-2xl font-black text-foreground sm:text-3xl">{selectedDistrict.name}, {city.name}</h2>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                Bu noindex taslak yalnızca bölgesel gezinme içindir; ilan verisi göstermez. Canlı profiller, bu dizinden ayrı /konum rotasında ve public ilan kapısından geçirilerek sunulur.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={`/konum/${city.slug}/${selectedDistrict.slug}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {selectedDistrict.name} ilan vitrini
                  <ChevronRight size={16} aria-hidden="true" />
                </Link>
                <Link
                  href={regionPath(city.slug)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  {city.name} ilçe taslaklarına dön
                </Link>
              </div>
            </section>
          )}

          {invalidLocation && (
            <section role="alert" className="max-w-2xl rounded-3xl border border-border/70 bg-card/50 p-6 sm:p-8">
              <h2 className="text-xl font-bold text-foreground">Bu bölge bu önizlemede tanımlı değil</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Yalnızca doğrulanabilir şehir ve ilçe sözlüğü kullanılır; başka bölge için sahte içerik üretilmez.</p>
              <Link href={ROUTES.REGIONS} className="mt-5 inline-flex min-h-11 items-center rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                Şehir taslaklarına dön
              </Link>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
