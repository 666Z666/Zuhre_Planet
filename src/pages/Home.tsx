import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { ListingShowcase } from '@/components/home/ListingShowcase';
import { RegionalOrbitMap } from '@/components/home/RegionalOrbitMap';
import { SEOManager } from '@/components/SEOManager';
import { ROUTES } from '@/constants/routes';

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0a0a0f] text-white">
      <SEOManager
        title="Zühre Planet | 18+ İlan Vitrini"
        description="Zühre Planet, yetişkin ilanlarını Gold, Platin ve Bronz vitrin alanlarında sunar. Profil ve yaş bilgileri ilan sahibi beyanıdır; platform randevu veya ödeme aracılığı yapmaz."
      />

      <section aria-labelledby="home-heading" className="relative z-10 mx-auto max-w-7xl px-4 pb-10 pt-20 text-center sm:px-6 sm:pt-28">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.22em] text-white/70">
          <Sparkles aria-hidden="true" className="h-4 w-4 text-primary" />
          18+ ilan vitrini
        </div>

        <h1 id="home-heading" className="mx-auto mt-6 max-w-4xl font-orbitron text-3xl font-black uppercase tracking-tight text-white sm:text-5xl lg:text-6xl">
          İlan vitrini
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-white/70 sm:text-base">
          Profilleri Gold, Platin ve Bronz vitrin alanlarında keşfedin. Gold alanında yatay kartlar; Platin ve Bronz alanlarında dikdörtgen kartlar yer alır.
        </p>

        <Button asChild size="lg" className="mt-7 min-h-12 rounded-full bg-primary px-7 font-bold text-white hover:bg-primary/90">
          <Link href={ROUTES.CATALOG}>
            Tüm ilanları görüntüle
            <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
          </Link>
        </Button>

        <p className="mx-auto mt-5 max-w-3xl text-xs leading-5 text-white/50">
          Yaş ve profil bilgileri ilan sahibi beyanıdır; bağımsız kimlik veya yaş doğrulaması anlamına gelmez. Platform randevu, buluşma ya da ödeme ayarlamaz.
        </p>
      </section>

      <RegionalOrbitMap />
      <ListingShowcase />
    </div>
  );
}
