'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Instagram } from '@/components/ui/Icons';
import { useEffect, useMemo, useState } from 'react';
import { REALISATIONS, type RealisationTag } from '@/data/content';
import { SITE } from '@/config/site';

const FILTERS: ('Toutes' | RealisationTag)[] = ['Toutes', 'Broderie', 'Flocage', 'DTF', 'Objets publicitaires'];

export function Gallery() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Toutes');
  const [open, setOpen] = useState<number | null>(null);
  const items = useMemo(() => (filter === 'Toutes' ? REALISATIONS : REALISATIONS.filter((r) => r.tags.includes(filter))), [filter]);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    const i = REALISATIONS.findIndex((r) => r.id === id);
    if (i >= 0) setOpen(i);
  }, []);

  const current = open !== null ? REALISATIONS[open] : null;
  const move = (d: number) => {
    if (open === null) return;
    const idx = items.indexOf(REALISATIONS[open]);
    const next = items[(idx + d + items.length) % items.length];
    setOpen(REALISATIONS.indexOf(next));
  };

  useEffect(() => {
    if (open === null) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    };
    window.addEventListener('keydown', on);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', on);
      document.body.style.overflow = '';
    };
  });

  return (
    <section className="container-fb">
      <div role="group" aria-label="Filtrer par technique" className="hide-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
        {FILTERS.map((f) => (
          <button key={f} className="chip shrink-0" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f}
            <span className="text-[12px] opacity-60">{f === 'Toutes' ? REALISATIONS.length : REALISATIONS.filter((r) => r.tags.includes(f)).length}</span>
          </button>
        ))}
      </div>
      <motion.ul layout className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3">
        <AnimatePresence mode="popLayout">
          {items.map((r) => (
            <motion.li
              layout
              key={r.id}
              id={r.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3 }}
              className="mb-4 break-inside-avoid"
            >
              <button onClick={() => setOpen(REALISATIONS.indexOf(r))} className="group block w-full overflow-hidden rounded-[24px] bg-white text-left">
                <span className="block overflow-hidden">
                  <img src={r.img} alt={r.alt} loading="lazy" className="w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </span>
                <span className="flex items-start justify-between gap-3 p-5">
                  <span>
                    <span className="block text-[16px] font-semibold tracking-[-0.01em]">{r.title}</span>
                    <span className="mt-0.5 block text-[13.5px] text-mute">
                      {r.client ? `${r.client}, ` : ''}
                      {r.date}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-paper px-3 py-1 text-[12px] font-semibold">{r.tags[0]}</span>
                </span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      <div className="mt-10 flex flex-col items-center gap-3 text-center">
        <p className="text-mute">Toutes nos nouveautés sont publiées sur Instagram.</p>
        <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-dark">
          <Instagram size={17} /> Voir {SITE.instagramHandle}
        </a>
      </div>

      <AnimatePresence>
        {current && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <button aria-label="Fermer" className="absolute right-4 top-16 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" onClick={() => setOpen(null)}>
              <X />
            </button>
            <button aria-label="Précédente" onClick={(e) => { e.stopPropagation(); move(-1); }} className="absolute left-3 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 md:left-8">
              <ChevronLeft />
            </button>
            <button aria-label="Suivante" onClick={(e) => { e.stopPropagation(); move(1); }} className="absolute right-3 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 md:right-8">
              <ChevronRight />
            </button>
            <motion.figure key={current.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-h-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
              <img src={current.img} alt={current.alt} className="max-h-[74vh] w-auto rounded-2xl object-contain" />
              <figcaption className="mt-4 text-white">
                <p className="text-lg font-semibold">{current.title}</p>
                <p className="text-[14px] text-white/60">
                  {current.caption} · {current.date}
                </p>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
