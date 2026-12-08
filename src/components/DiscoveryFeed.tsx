import { Sparkles } from 'lucide-react';

/** Discovery feed has no connected public-data source yet; never seed it with demo profiles. */
export function DiscoveryFeed() {
  return (
    <section aria-labelledby="discovery-feed-heading" className="space-y-6 py-12">
      <div className="flex items-center gap-3 px-2">
        <div className="rounded-xl bg-primary/10 p-2 text-primary" aria-hidden="true">
          <Sparkles className="h-5 w-5" />
        </div>
        <h2 id="discovery-feed-heading" className="text-2xl font-black uppercase italic tracking-tighter text-white">
          GALAKTİK <span className="text-primary">KEŞFET</span>
        </h2>
      </div>

      <div
        role="status"
        aria-live="polite"
        className="rounded-[2rem] border border-dashed border-white/15 bg-white/[0.03] px-6 py-10 text-center sm:px-10"
      >
        <p className="text-base font-bold text-white sm:text-lg">Henüz yayınlanmış keşif içeriği yok.</p>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-white/60">
          Bu alanda yalnızca gerçek ve yayına uygun kayıtlar gösterilecektir. Demo profili, sahte izlenme sayısı veya canlılık göstergesi kullanılmıyor.
        </p>
      </div>
    </section>
  );
}
