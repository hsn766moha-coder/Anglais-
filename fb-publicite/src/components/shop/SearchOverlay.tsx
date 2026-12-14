'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, COLORS, PRODUCTS, categoryById } from '@/data/products';
import { TECHNIQUES, euro } from '@/config/pricing';
import { Mockup } from '@/components/ui/Mockup';

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

export function searchProducts(q: string) {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return PRODUCTS.map((p) => {
    const hay = norm(
      [p.name, p.material, p.description, categoryById(p.category).name, p.keywords ?? '', p.techniques.map((t) => TECHNIQUES[t].label).join(' '), p.colors.map((c) => COLORS[c].name).join(' ')].join(' '),
    );
    let score = 0;
    for (const t of terms) {
      if (!hay.includes(t)) return { p, score: 0 };
      score += norm(p.name).includes(t) ? 3 : 1;
    }
    return { p, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}

const SUGGEST = ['polo brodé', 'hoodie', 'casquette', 'tablier', 'tote bag', 'mug', 'softshell', 'bio'];

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => searchProducts(q).slice(0, 8), [q]);
  useEffect(() => {
    if (!open) return;
    setTimeout(() => input.current?.focus(), 60);
    const on = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[78]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Recherche"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="relative mx-auto mt-[calc(var(--demobar-h)+12px)] w-[calc(100%-24px)] max-w-3xl overflow-hidden rounded-[24px] bg-white shadow-2xl"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                window.location.href = `/boutique/produits/?q=${encodeURIComponent(q)}`;
              }}
              className="flex items-center gap-3 border-b border-line px-5"
            >
              <Search size={20} className="text-mute" />
              <label htmlFor="search-input" className="sr-only">
                Rechercher
              </label>
              <input
                id="search-input"
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Polo, hoodie, tablier, broderie…"
                className="h-16 flex-1 bg-transparent text-[18px] outline-none"
                autoComplete="off"
              />
              <button type="button" onClick={onClose} aria-label="Fermer la recherche" className="grid h-10 w-10 place-items-center rounded-full hover:bg-paper">
                <X size={18} />
              </button>
            </form>
            <div className="max-h-[60vh] overflow-y-auto p-3">
              {q && results.length === 0 && (
                <p className="p-5 text-[15px] text-mute">
                  Aucun produit ne correspond à « {q} ». Essayez un autre mot, ou{' '}
                  <Link href="/devis/" className="font-semibold text-carbon underline">
                    demandez un devis sur mesure
                  </Link>
                  .
                </p>
              )}
              {!q && (
                <div className="p-3">
                  <p className="text-[13px] font-semibold text-mute">Recherches fréquentes</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {SUGGEST.map((s) => (
                      <button key={s} className="chip" onClick={() => setQ(s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                  <p className="mt-6 text-[13px] font-semibold text-mute">Catégories</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {CATEGORIES.map((c) => (
                      <Link key={c.id} href={`/boutique/produits/?c=${c.id}`} onClick={onClose} className="chip">
                        {c.short}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              <ul aria-live="polite">
                {results.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/boutique/produits/${p.slug}/`} onClick={onClose} className="flex items-center gap-4 rounded-2xl p-2.5 hover:bg-paper">
                      <span className="grid h-16 w-14 place-items-center rounded-xl bg-paper">
                        <Mockup type={p.type} color={COLORS[p.colors[0]].hex} hiVis={p.hiVis} className="h-14 w-12" />
                      </span>
                      <span className="flex-1">
                        <span className="block font-semibold">{p.name}</span>
                        <span className="text-[13px] text-mute">{categoryById(p.category).name}</span>
                      </span>
                      <span className="text-[14px] font-semibold">dès {euro(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
