'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, COLORS, PRODUCTS, type CategoryId } from '@/data/products';
import { TECHNIQUES, type TechniqueId, euro } from '@/config/pricing';
import { ProductCard } from './ProductCard';
import { searchProducts } from './SearchOverlay';

type Sort = 'pertinence' | 'prix-asc' | 'prix-desc' | 'nom';
const FAMILY_COLORS = ['blanc', 'noir', 'gris-chine', 'marine', 'royal', 'rouge', 'bouteille', 'jaune', 'rose', 'sable'];

export function ShopCatalog() {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [cat, setCat] = useState<CategoryId | ''>((params.get('c') as CategoryId) ?? '');
  const [techs, setTechs] = useState<TechniqueId[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(60);
  const [sort, setSort] = useState<Sort>('pertinence');
  const [panel, setPanel] = useState(false);

  useEffect(() => {
    setCat((params.get('c') as CategoryId) ?? '');
    setQ(params.get('q') ?? '');
  }, [params]);

  const list = useMemo(() => {
    let l = q.trim() ? searchProducts(q) : PRODUCTS;
    if (cat) l = l.filter((p) => p.category === cat);
    if (techs.length) l = l.filter((p) => techs.some((t) => p.techniques.includes(t)));
    if (colors.length) l = l.filter((p) => colors.some((c) => p.colors.includes(c)));
    l = l.filter((p) => p.price <= maxPrice);
    if (sort === 'prix-asc') l = [...l].sort((a, b) => a.price - b.price);
    if (sort === 'prix-desc') l = [...l].sort((a, b) => b.price - a.price);
    if (sort === 'nom') l = [...l].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    return l;
  }, [q, cat, techs, colors, maxPrice, sort]);

  const activeCount = techs.length + colors.length + (maxPrice < 60 ? 1 : 0);
  const setCategory = (c: CategoryId | '') => {
    setCat(c);
    const sp = new URLSearchParams(params.toString());
    if (c) sp.set('c', c);
    else sp.delete('c');
    router.replace(`/boutique/produits/${sp.toString() ? `?${sp}` : ''}`, { scroll: false });
  };
  const reset = () => {
    setTechs([]);
    setColors([]);
    setMaxPrice(60);
    setQ('');
    setCategory('');
  };
  const title = cat ? CATEGORIES.find((c) => c.id === cat)?.name : q ? `Résultats pour « ${q} »` : 'Tous les produits';

  const Filters = (
    <div className="space-y-8">
      <div>
        <p className="text-[13px] font-semibold">Technique</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(Object.keys(TECHNIQUES) as TechniqueId[]).map((t) => (
            <button key={t} className="chip !h-9 !text-[13px]" aria-pressed={techs.includes(t)} onClick={() => setTechs(techs.includes(t) ? techs.filter((x) => x !== t) : [...techs, t])}>
              {TECHNIQUES[t].short}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-[13px] font-semibold">Couleur</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {FAMILY_COLORS.map((c) => (
            <button
              key={c}
              aria-label={COLORS[c].name}
              aria-pressed={colors.includes(c)}
              onClick={() => setColors(colors.includes(c) ? colors.filter((x) => x !== c) : [...colors, c])}
              className={`h-8 w-8 rounded-full ring-1 ring-black/15 ring-offset-2 transition ${colors.includes(c) ? '!ring-2 !ring-carbon' : ''}`}
              style={{ background: COLORS[c].hex }}
            />
          ))}
        </div>
      </div>
      <div>
        <label htmlFor="max" className="text-[13px] font-semibold">
          Prix de départ maximum : {maxPrice >= 60 ? 'tous' : euro(maxPrice)}
        </label>
        <input id="max" type="range" min={5} max={60} step={1} value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} className="mt-3 w-full accent-carbon" />
      </div>
      {activeCount > 0 && (
        <button onClick={reset} className="btn-ghost text-[14px] font-semibold">
          Effacer les filtres
        </button>
      )}
    </div>
  );

  return (
    <div className="container-fb pb-10 pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="h1">{title}</h1>
          <p className="mt-2 text-mute" aria-live="polite">
            {list.length} produit{list.length > 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <label className="relative flex-1 sm:w-72">
            <span className="sr-only">Rechercher dans le catalogue</span>
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mute" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher" className="field !h-11 !rounded-full !pl-10" />
          </label>
          <label className="sr-only" htmlFor="sort">
            Trier
          </label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field !h-11 !w-auto !rounded-full">
            <option value="pertinence">Pertinence</option>
            <option value="prix-asc">Prix croissant</option>
            <option value="prix-desc">Prix décroissant</option>
            <option value="nom">Nom</option>
          </select>
          <button onClick={() => setPanel(true)} className="chip !h-11 lg:hidden">
            <SlidersHorizontal size={15} /> Filtres {activeCount > 0 && `(${activeCount})`}
          </button>
        </div>
      </div>

      <div role="group" aria-label="Catégories" className="hide-scrollbar -mx-1 mt-8 flex gap-2 overflow-x-auto px-1 pb-2">
        <button className="chip shrink-0" aria-pressed={!cat} onClick={() => setCategory('')}>
          Tout
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className="chip shrink-0" aria-pressed={cat === c.id} onClick={() => setCategory(c.id)}>
            {c.short}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block" aria-label="Filtres">
          <div className="sticky top-40">{Filters}</div>
        </aside>
        <div>
          {list.length === 0 ? (
            <div className="rounded-[24px] bg-paper p-10 text-center">
              <p className="text-[17px] font-semibold">Aucun produit ne correspond à ces critères.</p>
              <p className="mt-1 text-mute">Retirez un filtre ou demandez-nous un produit sur mesure.</p>
              <button onClick={reset} className="btn btn-dark btn-sm mt-5">
                Effacer les filtres
              </button>
            </div>
          ) : (
            <motion.ul layout className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-4">
              <AnimatePresence mode="popLayout">
                {list.map((p) => (
                  <motion.li layout key={p.slug} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    <ProductCard p={p} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </div>
      </div>

      <AnimatePresence>
        {panel && (
          <motion.div className="fixed inset-0 z-[78] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/40" onClick={() => setPanel(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filtres"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-[28px] bg-white p-6"
            >
              <div className="mb-6 flex items-center justify-between">
                <p className="text-[18px] font-semibold">Filtres</p>
                <button onClick={() => setPanel(false)} aria-label="Fermer" className="grid h-10 w-10 place-items-center rounded-full bg-paper">
                  <X size={18} />
                </button>
              </div>
              {Filters}
              <button onClick={() => setPanel(false)} className="btn btn-dark mt-8 w-full">
                Voir {list.length} produit{list.length > 1 ? 's' : ''}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
