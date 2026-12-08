import { ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from 'wouter';
import { ROUTES } from '@/constants/routes';
import { LAUNCH_CITY_SLUG } from '@/data/launchRegion';
import { getRegionalDistricts } from '@/data/regionalDirectory';

export function RegionalOrbitMap() {
  const districts = getRegionalDistricts(LAUNCH_CITY_SLUG);

  return (
    <section aria-labelledby="regional-orbit-title" className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6">
      <div className="overflow-hidden rounded-[2rem] border border-primary/20 bg-gradient-to-br from-[#0c1b17] via-[#0b1211] to-[#17150c] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.24)] sm:rounded-[2.5rem] sm:p-8 lg:p-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-secondary">İlk yayın bölgesi · 14 ilçe</p>
            <h2 id="regional-orbit-title" className="mt-2 font-orbitron text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">İstanbul Anadolu Yakası</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">İlçe vitrinlerine tek tek ulaşın. Bu şematik keşif alanı coğrafi koordinat, talep veya ilan yoğunluğu göstermez.</p>
          </div>
          <Link href={ROUTES.REGIONS} className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-primary/40 px-4 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:self-auto">
            Bölge rehberi <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <div className="relative mt-7 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(ellipse_at_top,rgba(56,185,141,0.12),transparent_58%),linear-gradient(145deg,rgba(255,255,255,0.035),rgba(0,0,0,0.2))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:p-6" style={{ perspective: '1200px' }}>
          <ul className="relative grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
            {districts.map((district, index) => (
              <li key={district.slug}>
                <Link
                  href={`/konum/${LAUNCH_CITY_SLUG}/${district.slug}`}
                  aria-label={`${district.name} ilçe vitrini sayfasını aç`}
                  className="group relative flex min-h-24 items-center gap-3 overflow-hidden rounded-2xl border border-white/10 bg-[#0b1613]/90 p-3 shadow-[0_8px_18px_rgba(0,0,0,0.18)] transition-[transform,box-shadow,border-color,background-color] duration-200 hover:-translate-y-1 hover:border-secondary/50 hover:bg-[#11231c] hover:shadow-[0_18px_34px_rgba(0,0,0,0.32)] hover:[transform:perspective(900px)_rotateX(2deg)_translateY(-2px)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary motion-reduce:transform-none motion-reduce:transition-none sm:min-h-28 sm:p-4"
                >
                  <span aria-hidden="true" className="absolute -right-5 -top-6 size-16 rounded-full bg-primary/10 blur-xl transition-colors group-hover:bg-secondary/15" />
                  <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary shadow-[0_4px_14px_rgba(56,185,141,0.12)]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <span className="relative min-w-0">
                    <span className="block truncate font-orbitron text-xs font-bold text-white sm:text-sm">{district.name}</span>
                    <span className="mt-1 block text-[10px] text-white/50">İlçe vitrini · {String(index + 1).padStart(2, '0')}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="relative mt-4 text-[10px] leading-4 text-white/45">İlçe sırası idari adlara göre alfabetiktir; sayısal rozet yalnızca gezinme kolaylığı içindir. Gerçek ilan stoğu gösterilmez.</p>
        </div>
      </div>
    </section>
  );
}
