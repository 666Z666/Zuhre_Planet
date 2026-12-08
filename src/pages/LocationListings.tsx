/**
 * İlçe ilan vitrini — /konum/istanbul/:district
 *
 * Her desteklenen ilçe ayrı route ve API filtresi kullanır. Şehir kökü yalnızca ilçe dizinidir;
 * kapsam dışı yollar API çağırmaz ve tüm konum yüzeyleri noindex kalır.
 */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'wouter';
import { Helmet } from 'react-helmet-async';
import { ChevronRight, MapPin } from 'lucide-react';
import { SEOManager } from '@/components/SEOManager';
import { ListingShowcase } from '@/components/home/ListingShowcase';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { listingService } from '@/services/listingService';
import { useT } from '@/contexts/LanguageContext';
import { LAUNCH_CITY_NAME, LAUNCH_CITY_SLUG } from '@/data/launchRegion';
import { getRegionalCity, getRegionalDistricts } from '@/data/regionalDirectory';
import type { ListingProfile } from '@/types/domain';

const LAUNCH_DISTRICTS = getRegionalDistricts(LAUNCH_CITY_SLUG);

export function locationIndexable(_count: number, _indexingEnabled: boolean): boolean {
  return false;
}

export function slugOf(name: string): string {
  const map: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  return name
    .normalize('NFC')
    .toLocaleLowerCase('tr-TR')
    .replace(/[çğıöşüâîû]/g, (character) => map[character] ?? character)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function LocationListings() {
  const params = useParams<{ city: string; district?: string }>();
  const t = useT();
  const city = getRegionalCity(params.city);
  const district = city && params.district
    ? LAUNCH_DISTRICTS.find((candidate) => candidate.slug === params.district?.toLocaleLowerCase('tr-TR'))
    : undefined;
  const invalidLocation = !city || Boolean(params.district && !district);
  const isDistrictRoute = Boolean(city && district && !invalidLocation);
  const placeLabel = district ? `${district.name}, ${LAUNCH_CITY_NAME}` : `${LAUNCH_CITY_NAME} Anadolu Yakası`;
  const routePath = city
    ? district ? `/konum/${LAUNCH_CITY_SLUG}/${district.slug}` : `/konum/${LAUNCH_CITY_SLUG}`
    : undefined;

  const [listings, setListings] = useState<ListingProfile[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!isDistrictRoute || !district) {
      setListings([]);
      setIsLoading(false);
      return () => { cancelled = true; };
    }

    setIsLoading(true);
    listingService
      .getListings({ city: LAUNCH_CITY_NAME, district: district.name, limit: 100 })
      .then((results) => { if (!cancelled) setListings(results); })
      .catch(() => { if (!cancelled) setListings([]); })
      .finally(() => { if (!cancelled) setIsLoading(false); });

    return () => { cancelled = true; };
  }, [district, isDistrictRoute]);

  const count = listings.length;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: t('location.listings', { place: placeLabel }),
    numberOfItems: count,
    itemListElement: listings.slice(0, 20).map((listing, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${origin}/escort/${listing.id}`,
      name: listing.displayName,
    })),
  };

  return (
    <div className="min-h-screen bg-transparent pb-40">
      <SEOManager
        title={district ? t('location.listings', { place: placeLabel }) : `${placeLabel} · İlçe vitrinleri`}
        description={district && count > 0
          ? `${t('location.listings', { place: placeLabel })}: ${t('location.active', { count })}.`
          : `İstanbul Anadolu Yakası'nın 14 ilçe vitrini. Her ilçe ayrı bir ana-site yolunda açılır.`}
        canonical={routePath}
      />
      {isDistrictRoute && count > 0 && (
        <Helmet><script type="application/ld+json">{JSON.stringify(jsonLd)}</script></Helmet>
      )}

      <div className="mx-auto max-w-7xl space-y-10 px-4 pt-28">
        <nav aria-label="Konum gezinti yolu" className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-white/50">
          <Link href="/" className="hover:text-primary">{t('location.home')}</Link>
          <ChevronRight aria-hidden="true" className="h-3 w-3" />
          <Link href="/bolgeler" className="hover:text-primary">Bölgeler</Link>
          {city && <>
            <ChevronRight aria-hidden="true" className="h-3 w-3" />
            {district
              ? <Link href={`/konum/${LAUNCH_CITY_SLUG}`} className="hover:text-primary">İstanbul Anadolu Yakası</Link>
              : <span aria-current="page" className="text-white/80">İstanbul Anadolu Yakası</span>}
          </>}
          {district && <>
            <ChevronRight aria-hidden="true" className="h-3 w-3" />
            <span aria-current="page" className="text-white/80">{district.name}</span>
          </>}
        </nav>

        <header className="space-y-3">
          <h1 className="flex items-center gap-3 text-3xl font-black uppercase tracking-tighter text-white md:text-5xl">
            <MapPin aria-hidden="true" className="h-8 w-8 text-primary" /> {placeLabel}
          </h1>
          {district && !isLoading && <p className="flex flex-wrap items-center gap-4 text-sm font-bold text-white/70">
            <span>{t('location.active', { count })}</span>
          </p>}
          {invalidLocation && <p role="alert" className="text-sm text-amber-300">Bu yol ilk yayın kapsamındaki 14 ilçe arasında değil. Yalnız İstanbul Anadolu Yakası vitrinleri açıktır.</p>}
        </header>

        {isLoading ? (
          <div className="flex justify-center py-24"><LoadingSpinner size="lg" /></div>
        ) : district && count > 0 ? (
          <ListingShowcase profiles={listings} />
        ) : district ? (
          <div className="space-y-4 py-16 text-center">
            <p className="font-bold text-white/70">{t('location.empty', { place: placeLabel })}</p>
            <p className="text-sm text-white/50">Bu ilçe vitrini ayrı bir sayfadır; diğer ilçelerin ilanları burada birleştirilmez.</p>
          </div>
        ) : invalidLocation ? (
          <div className="py-10">
            <Link href="/bolgeler" className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              Bölge rehberine dön
            </Link>
          </div>
        ) : (
          <section aria-labelledby="district-directory-title" className="space-y-5">
            <div>
              <h2 id="district-directory-title" className="text-xl font-bold text-white sm:text-2xl">İlçe vitrini seçin</h2>
              <p className="mt-2 text-sm leading-6 text-white/60">İlk yayın kapsamındaki 14 ilçe ayrı ana-site yollarında açılır. Burada şehir geneli ilan listesi veya ilan sayısı gösterilmez.</p>
            </div>
            <ul className="grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {LAUNCH_DISTRICTS.map((launchDistrict) => (
                <li key={launchDistrict.slug}>
                  <Link
                    href={`/konum/${LAUNCH_CITY_SLUG}/${launchDistrict.slug}`}
                    className="group flex min-h-16 items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-white/85 transition-colors hover:border-primary/45 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span>{launchDistrict.name} vitrini</span>
                    <ChevronRight aria-hidden="true" className="h-4 w-4 text-white/40 transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
