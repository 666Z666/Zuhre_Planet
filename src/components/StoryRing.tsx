import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CosmicStories, UserStoryGroup } from './CosmicStories';

interface StoryRingProps {
  storyGroups: UserStoryGroup[];
}

export function StoryRingGallery({ storyGroups }: StoryRingProps) {
  const [activeStoryIdx, setActiveStoryIdx] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (activeStoryIdx === null) triggerRef.current?.focus();
  }, [activeStoryIdx]);

  if (!storyGroups || storyGroups.length === 0) {
    return (
      <section aria-label="Hikâyeler" className="w-full py-4">
        <p role="status" className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-5 py-4 text-sm text-white/60">
          Henüz yayınlanmış hikâye yok. Gerçek içerik olmadan örnek kişi gösterilmez.
        </p>
      </section>
    );
  }

  return (
    <>
      <div className="w-full overflow-x-auto py-6">
        <div className="mx-auto flex w-max gap-6 px-6 md:mx-0 md:px-12">
          {storyGroups.map((group, idx) => (
            <motion.button
              key={group.userId}
              type="button"
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={(event) => {
                triggerRef.current = event.currentTarget;
                setActiveStoryIdx(idx);
              }}
              aria-label={`${group.userName} hikâyesini aç${group.isLive ? ', canlı' : ''}`}
              aria-haspopup="dialog"
              className="group flex w-20 flex-col items-center gap-2 rounded-2xl text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background md:w-24"
            >
              <span
                aria-hidden="true"
                className={`relative h-20 w-20 rounded-full p-[3px] transition-all duration-500 md:h-24 md:w-24
                  ${group.isLive
                    ? 'bg-gradient-to-tr from-primary to-emerald-400 shadow-[0_0_30px_rgba(var(--primary-rgb),0.5)]'
                    : group.isVip
                      ? 'bg-gradient-to-tr from-yellow-500 via-orange-400 to-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.4)] group-hover:shadow-[0_0_30px_rgba(251,191,36,0.6)]'
                      : 'bg-gradient-to-tr from-gold-600 via-gold-500 to-pink-500 shadow-[0_0_15px_rgba(139,92,246,0.4)] group-hover:shadow-[0_0_25px_rgba(139,92,246,0.6)]'
                  }`}
              >
                {group.isLive && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.2], opacity: [0.5, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-0 rounded-full border-4 border-primary/50"
                  />
                )}
                <span className="block h-full w-full rounded-full bg-slate-950 p-[2px]">
                  <img src={group.avatar} alt="" className="h-full w-full rounded-full object-cover" />
                </span>
                {group.isLive && (
                  <span className="absolute -bottom-1 left-1/2 z-10 -translate-x-1/2 rounded-md border border-white/20 bg-primary px-2 py-0.5">
                    <span className="whitespace-nowrap text-[7px] font-black uppercase italic tracking-tighter text-white">CANLI</span>
                  </span>
                )}
              </span>

              <span className="w-full truncate text-center text-[9px] font-black uppercase tracking-widest text-white transition-colors group-hover:text-primary md:text-[10px]">
                {group.userName}
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {activeStoryIdx !== null && (
        <CosmicStories
          storyGroups={storyGroups}
          initialGroupIndex={activeStoryIdx}
          onClose={() => setActiveStoryIdx(null)}
        />
      )}
    </>
  );
}
