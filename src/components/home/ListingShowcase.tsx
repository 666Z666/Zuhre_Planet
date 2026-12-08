import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, MapPin, RefreshCw } from 'lucide-react';
import { Link } from 'wouter';
import { listingService } from '@/services/listingService';
import type { FilterOptions, ListingProfile, MembershipTier } from '@/types/domain';
import { ROUTES } from '@/constants/routes';

type ShowcaseArea = 'gold' | 'platinum' | 'bronze';
type ShowcaseGroups = Record<ShowcaseArea, ListingProfile[]>;
type CardLayout = 'horizontal' | 'portrait';

const AREA_BY_TIER: Record<MembershipTier, ShowcaseArea> = {
  vip: 'gold',
  diamond: 'gold',
  gold: 'gold',
  platinum: 'platinum',
  elite: 'bronze',
  standard: 'bronze',
  free: 'bronze',
};

export function groupListingsByShowcaseArea(profiles: ListingProfile[]): ShowcaseGroups {
  const groups: ShowcaseGroups = { gold: [], platinum: [], bronze: [] };

  for (const profile of profiles) {
    // Defence in depth only; server/lib/publicListing.ts remains the publication gate.
    if (!Number.isInteger(profile.age) || profile.age < 18) continue;
    const tier = profile.tier ?? profile.membershipTier;
    const area = AREA_BY_TIER[tier] ?? 'bronze';
    groups[area].push(profile);
  }

  return groups;
}

function ProfileCard({ profile, layout }: { profile: ListingProfile; layout: CardLayout }) {
  const name = profile.displayName?.trim() || profile.stageName?.trim() || 'İlan';
  const location = [profile.district, profile.city].filter(Boolean).join(', ') || 'Konum belirtilmemiş';
  const image = profile.coverImage || profile.avatarUrl || '/brand/placeholders/portrait-1.svg';
  const ageIsDisplayable = Number.isInteger(profile.age) && profile.age >= 18;

  return (
    <Link
      href={`/profile/${encodeURIComponent(String(profile.id))}`}
      aria-label={`Profili görüntüle: ${name}`}
      className="group block rounded-3xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0f]"
    >
      <article
        data-layout={layout}
        className={`h-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] transition-colors motion-safe:duration-300 hover:border-primary/40 hover:bg-white/[0.06] ${
          layout === 'horizontal' ? 'flex min-h-[180px] sm:min-h-[220px]' : 'flex flex-col'
        }`}
      >
        <div
          className={`relative shrink-0 overflow-hidden bg-gradient-to-br from-primary/15 via-[#12201d] to-secondary/10 ${
            layout === 'horizontal' ? 'w-[38%] min-w-[112px] sm:w-[34%]' : 'aspect-[4/5] w-full'
          }`}
        >
          <img
            src={image}
            alt={`${name} profil görseli`}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform motion-safe:duration-500 group-hover:scale-[1.03]"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        </div>

        <div className={`flex min-w-0 flex-1 flex-col justify-between ${layout === 'horizontal' ? 'p-4 sm:p-6' : 'p-4 sm:p-5'}`}>
          <div>
            <h3 className="line-clamp-2 font-orbitron text-base font-bold uppercase tracking-wide text-white sm:text-lg">
              {name}
            </h3>
            <p className="mt-2 flex items-center gap-2 text-xs text-white/65 sm:text-sm">
              <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
              <span className="truncate">{location}</span>
            </p>
            {ageIsDisplayable && (
              <p className="mt-2 text-xs text-white/55">{profile.age} yaş</p>
            )}
          </div>

          <span className="mt-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-primary sm:text-xs">
            Profili görüntüle
            <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </article>
    </Link>
  );
}

const AREA_CONFIG: {
  key: ShowcaseArea;
  title: string;
  description: string;
  layout: CardLayout;
  limit: number;
}[] = [
  {
    key: 'gold',
    title: 'Gold Alan',
    description: 'Yatay vitrin kartları',
    layout: 'horizontal',
    limit: 4,
  },
  {
    key: 'platinum',
    title: 'Platin Alan',
    description: 'Dikdörtgen profil kartları',
    layout: 'portrait',
    limit: 8,
  },
  {
    key: 'bronze',
    title: 'Bronz Alan',
    description: 'Dikdörtgen profil kartları',
    layout: 'portrait',
    limit: 8,
  },
];

export function ListingShowcase({ profiles: suppliedProfiles, filters }: { profiles?: ListingProfile[]; filters?: FilterOptions }) {
  const [profiles, setProfiles] = useState<ListingProfile[]>(suppliedProfiles ?? []);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>(suppliedProfiles ? 'ready' : 'loading');
  const [reloadKey, setReloadKey] = useState(0);
  const cityFilter = filters?.city;
  const districtFilter = filters?.district;
  const limitFilter = filters?.limit;

  useEffect(() => {
    if (suppliedProfiles) {
      setProfiles(suppliedProfiles);
      setLoadState('ready');
      return;
    }
    let active = true;
    setLoadState('loading');

    listingService
      .getListings({ ...(cityFilter ? { city: cityFilter } : {}), ...(districtFilter ? { district: districtFilter } : {}), sortBy: 'newest', limit: limitFilter ?? 24 })
      .then((result) => {
        if (!active) return;
        setProfiles(result);
        setLoadState('ready');
      })
      .catch(() => {
        if (active) setLoadState('error');
      });

    return () => {
      active = false;
    };
  }, [reloadKey, suppliedProfiles, cityFilter, districtFilter, limitFilter]);

  const groups = useMemo(() => groupListingsByShowcaseArea(profiles), [profiles]);

  return (
    <section aria-label="İlan vitrini" className="mx-auto w-full max-w-7xl space-y-14 px-4 pb-20 sm:px-6 lg:space-y-20">
      <p className="-mb-8 text-xs leading-5 text-white/50">
        İlan bilgileri kullanıcı beyanıdır. Yaş bilgisi öz-beyandır; kimlik veya yaş doğrulaması anlamına gelmez.
      </p>
      {loadState === 'loading' && (
        <p role="status" className="py-8 text-center text-sm text-white/60">İlanlar yükleniyor…</p>
      )}

      {loadState === 'error' && (
        <div role="alert" className="rounded-3xl border border-white/10 bg-white/[0.035] px-6 py-8 text-center">
          <p className="text-sm text-white/75">İlanlar şu anda yüklenemiyor. Biraz sonra tekrar deneyin.</p>
          <button
            type="button"
            onClick={() => setReloadKey((current) => current + 1)}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-bold text-white transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <RefreshCw aria-hidden="true" className="h-4 w-4" /> Tekrar dene
          </button>
        </div>
      )}

      {loadState === 'ready' && AREA_CONFIG.map((area) => {
        const items = suppliedProfiles ? groups[area.key] : groups[area.key].slice(0, area.limit);
        const headingId = `showcase-${area.key}-heading`;

        return (
          <section key={area.key} aria-labelledby={headingId}>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4 sm:mb-7">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-primary">İlan vitrini</p>
                <h2 id={headingId} className="mt-2 font-orbitron text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
                  {area.title}
                </h2>
              </div>
              <p className="text-xs text-white/50">{area.description}</p>
            </div>

            {items.length > 0 ? (
              <div
                data-testid={`showcase-grid-${area.key}`}
                className={area.layout === 'horizontal'
                  ? 'grid grid-cols-1 gap-4 lg:grid-cols-2'
                  : 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4'}
              >
                {items.map((profile) => (
                  <ProfileCard key={profile.id} profile={profile} layout={area.layout} />
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-white/10 px-5 py-8 text-center text-sm text-white/45">
                Bu alanda şu anda listelenecek ilan bulunmuyor.
              </p>
            )}
          </section>
        );
      })}

      {!suppliedProfiles && (
        <div className="flex justify-center pt-2">
          <Link
            href={ROUTES.CATALOG}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/40 px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Tüm ilanları görüntüle <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      )}
    </section>
  );
}
