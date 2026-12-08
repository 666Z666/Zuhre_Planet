import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'wouter';
import { ArrowLeft, MapPin, MessageCircle, Phone, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { Footer } from '@/components/Footer';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { SEO } from '@/pages/SEO';
import { listingService } from '@/services/listingService';
import type { ListingProfile } from '@/types/domain';

export default function EscortProfile() {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<ListingProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    listingService.getListingById(Number(id))
      .then((result) => { if (active) setProfile(result); })
      .catch(() => { if (active) setProfile(null); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [id]);

  const openContact = async (channel: 'phone' | 'whatsapp') => {
    if (!profile) return;
    try {
      const result = await listingService.revealContact(profile.id, channel);
      if ('error' in result) {
        toast.error(result.error);
        return;
      }
      if (channel === 'phone') window.location.assign(result.url);
      else window.open(result.url, '_blank', 'noopener,noreferrer');
    } catch {
      toast.error('İletişim bilgisi şu anda açılamıyor.');
    }
  };

  if (isLoading) {
    return <div className="flex min-h-[70vh] items-center justify-center"><LoadingSpinner size="lg" text="İlan yükleniyor…" /></div>;
  }

  if (!profile) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-5 text-center">
        <h1 className="font-orbitron text-3xl font-black text-foreground">İlan bulunamadı</h1>
        <p className="mt-3 text-sm text-muted-foreground">Bu ilan kaldırılmış, gizlenmiş veya artık yayında olmayabilir.</p>
        <Link href="/catalog" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/40 px-5 text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> İlanlara dön
        </Link>
      </main>
    );
  }

  const name = profile.displayName?.trim() || profile.stageName?.trim() || 'İlan';
  const place = [profile.district, profile.city].filter(Boolean).join(', ');
  const image = profile.coverImage || profile.avatarUrl;
  const gallery = [
    ...(image ? [{ id: 'cover', url: image }] : []),
    ...(Array.isArray(profile.gallery) ? profile.gallery.map((item, index) => typeof item === 'string' ? { id: `gallery-${index}`, url: item } : item) : []),
  ].filter((item, index, items) => item.url && items.findIndex((other) => other.url === item.url) === index);

  return (
    <div className="min-h-screen bg-transparent pt-24 text-foreground">
      <Helmet><meta name="robots" content="noindex, nofollow" /></Helmet>
      <SEO title={`${name} — İlan`} description="İlan sahibinin paylaştığı profil ve konum bilgileri. Yaş bilgisi öz-beyandır; bağımsız kimlik veya yaş doğrulaması anlamına gelmez." ogImage={image} />
      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <Link href="/catalog" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> İlan vitrini
        </Link>

        <section aria-labelledby="profile-title" className="mt-5 overflow-hidden rounded-[2rem] border border-border/70 bg-card/70 shadow-xl sm:rounded-[2.5rem]">
          <div className="grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="relative min-h-72 bg-gradient-to-br from-primary/15 via-background to-secondary/10 md:min-h-[460px]">
              {image ? <img src={image} alt={`${name} ilan görseli`} className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">Görsel paylaşılmamış</div>}
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent md:bg-gradient-to-r" />
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">İlan profili</p>
              <h1 id="profile-title" className="mt-3 break-words font-orbitron text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">{name}</h1>
              {place && <p className="mt-5 inline-flex items-center gap-2 text-sm text-muted-foreground"><MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />{place}</p>}
              {Number.isInteger(profile.age) && profile.age >= 18 && (
                <p className="mt-3 text-xs leading-5 text-muted-foreground">Yaş bilgisi ilan sahibi beyanıdır; bağımsız kimlik veya yaş doğrulaması değildir.</p>
              )}
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => void openContact('phone')} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                  <Phone aria-hidden="true" className="h-4 w-4" /> Telefonla iletişim
                </button>
                <button type="button" onClick={() => void openContact('whatsapp')} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-5 text-sm font-bold text-foreground transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                  <MessageCircle aria-hidden="true" className="h-4 w-4" /> WhatsApp
                </button>
              </div>
              <p className="mt-5 text-xs leading-5 text-muted-foreground">Zühre Planet ilan keşif hizmeti sunar; randevu, buluşma, rezervasyon veya ödeme ayarlamaz.</p>
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-6">
            {profile.biography?.trim() && (
              <section aria-labelledby="profile-description" className="rounded-3xl border border-border/70 bg-card/60 p-5 sm:p-7">
                <h2 id="profile-description" className="font-orbitron text-lg font-bold">İlan açıklaması</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">{profile.biography}</p>
              </section>
            )}
            {gallery.length > 0 && (
              <section aria-labelledby="profile-gallery" className="rounded-3xl border border-border/70 bg-card/60 p-5 sm:p-7">
                <h2 id="profile-gallery" className="font-orbitron text-lg font-bold">İlan görselleri</h2>
                <ul className="mt-4 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
                  {gallery.map((item, index) => <li key={item.id || item.url} className="overflow-hidden rounded-2xl border border-border/60 bg-background"><img src={item.url} alt={`${name} ilan görseli ${index + 1}`} loading="lazy" decoding="async" className="aspect-[4/5] h-full w-full object-cover" /></li>)}
                </ul>
              </section>
            )}
          </div>
          <aside aria-label="İlan ve güvenlik bilgisi" className="h-fit rounded-3xl border border-secondary/20 bg-secondary/5 p-5">
            <div className="flex items-center gap-2 font-semibold"><ShieldAlert aria-hidden="true" className="h-5 w-5 text-secondary" /> Bilgilendirme</div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Profil alanları ilan sahibi tarafından sağlanır. Platform, profildeki beyanların bağımsız doğrulandığını iddia etmez.</p>
            <Link href="/safety" className="mt-4 inline-flex min-h-10 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">Güvenlik bilgileri</Link>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
