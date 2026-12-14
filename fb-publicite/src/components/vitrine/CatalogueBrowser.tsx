'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, COLORS, PRODUCTS, SIZE_SETS, type CategoryId, type Product } from '@/data/products';
import { TECHNIQUES } from '@/config/pricing';
import { Mockup } from '@/components/ui/Mockup';

export function CatalogueBrowser() {
  const params = useSearchParams();
  const [cat, setCat] = useState<CategoryId | 'all'>('all');
  const [quick, setQuick] = useState<Product | null>(null);
  const [color, setColor] = useState<string>('');
  useEffect(() => {
    const slug = params.get('produit');
    const p = PRODUCTS.find((x) => x.slug === slug);
    if (p) setQuick(p);
  }, [params]);
  useEffect(() => setColor(quick?.colors[0] ?? ''), [quick]);
  const list = useMemo(() => (cat === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === cat)), [cat]);

  return (
    <section className="container-fb">
      <div role="group" aria-label="Catégories" className="hide-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
        <button className="chip shrink-0" aria-pressed={cat === 'all'} onClick={() => setCat('all')}>
          Tout <span className="text-[12px] opacity-60">{PRODUCTS.length}</span>
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className="chip shrink-0" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
            {c.short}
          </button>
        ))}
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        {list.map((p) => (
          <li key={p.slug}>
            <button onClick={() => setQuick(p)} className="group block w-full text-left">
              <span className="block rounded-[22px] bg-stone p-4 transition-colors group-hover:bg-[#e8e5de]">
                <Mockup type={p.type} color={COLORS[p.colors[0]].hex} hiVis={p.hiVis} className="mx-auto aspect-[6/7] w-[86%] transition-transform duration-500 group-hover:scale-[1.03]" />
              </span>
              <span className="mt-3 block text-[15.5px] font-semibold tracking-[-0.01em]">{p.name}</span>
              <span className="block text-[13.5px] text-mute">{p.material}</span>
              <span className="mt-2 flex gap-1">
                {p.colors.slice(0, 7).map((c) => (
                  <span key={c} className="h-3 w-3 rounded-full ring-1 ring-black/10" style={{ background: COLORS[c].hex }} />
                ))}
                {p.colors.length > 7 && <span className="text-[11px] text-mute">+{p.colors.length - 7}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {quick && (
          <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/45" onClick={() => setQuick(null)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={quick.name}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="relative grid max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-t-[28px] bg-paper sm:rounded-[28px] md:grid-cols-2"
            >
              <button onClick={() => setQuick(null)} aria-label="Fermer" className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white">
                <X size={18} />
              </button>
              <div className="bg-stone p-8">
                <Mockup type={quick.type} color={COLORS[color || quick.colors[0]].hex} hiVis={quick.hiVis} className="mx-auto aspect-[6/7] w-full max-w-sm" />
              </div>
              <div className="p-7 md:p-9">
                <h2 className="h3 !text-[1.8rem]">{quick.name}</h2>
                <p className="mt-1 text-[14px] text-mute">{quick.material}</p>
                <p className="mt-4 text-[15.5px] leading-relaxed">{quick.description}</p>
                <p className="mt-6 text-[13px] font-semibold">Coloris : {COLORS[color || quick.colors[0]].name}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {quick.colors.map((c) => (
                    <button
                      key={c}
                      aria-label={COLORS[c].name}
                      aria-pressed={color === c}
                      onClick={() => setColor(c)}
                      className={`h-8 w-8 rounded-full ring-1 ring-black/15 ring-offset-2 ring-offset-paper transition ${color === c ? '!ring-2 !ring-carbon' : ''}`}
                      style={{ background: COLORS[c].hex }}
                    />
                  ))}
                </div>
                <p className="mt-5 text-[13px] font-semibold">Tailles</p>
                <p className="text-[14px] text-mute">{SIZE_SETS[quick.sizes].join(' · ')}</p>
                <p className="mt-5 text-[13px] font-semibold">Techniques</p>
                <p className="text-[14px] text-mute">{quick.techniques.map((t) => TECHNIQUES[t].label).join(', ')}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={`/devis/?produit=${quick.slug}&couleur=${color}`} className="btn btn-dark">
                    Demander un devis
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
