'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronRight, Heart, Minus, Plus, Ruler, ShoppingBag, Sparkles, Truck, Wand2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { COLORS, PRODUCTS, SIZE_SETS, categoryById, productBySlug, type CategoryId } from '@/data/products';
import { PRICING_DISCLAIMER, QUANTITY_TIERS, QUOTE_THRESHOLD, TECHNIQUES, euro, tierFor, type TechniqueId } from '@/config/pricing';
import { DEMO_LOGOS, demoLogoDataUrl } from '@/data/content';
import { Mockup } from '@/components/ui/Mockup';
import { DemoNote } from '@/components/ui/DemoNote';
import { ProductCard } from './ProductCard';
import { LogoPicker } from './LogoPicker';
import { useHydrated, useStore } from '@/lib/store';
import { detailViewBox, TYPE_DEFS, zoneById, zonesFor, type View } from '@/lib/mockups';
import { defaultTechnique, logoElement, previewFor } from '@/lib/cart-helpers';
import { setupFees, unitBreakdown } from '@/lib/pricing-engine';

const COMPLEMENTS: Record<CategoryId, CategoryId[]> = {
  'tshirts-polos-sweats': ['hoodies-vestes', 'casquettes-bonnets', 'sacs'],
  'hoodies-vestes': ['tshirts-polos-sweats', 'casquettes-bonnets', 'mugs-gourdes'],
  'vetements-pro': ['hoodies-vestes', 'casquettes-bonnets', 'imprimes'],
  'casquettes-bonnets': ['tshirts-polos-sweats', 'hoodies-vestes', 'sacs'],
  tabliers: ['tshirts-polos-sweats', 'casquettes-bonnets', 'imprimes'],
  sacs: ['tshirts-polos-sweats', 'mugs-gourdes', 'objets-publicitaires'],
  'mugs-gourdes': ['sacs', 'objets-publicitaires', 'imprimes'],
  'objets-publicitaires': ['mugs-gourdes', 'sacs', 'imprimes'],
  imprimes: ['objets-publicitaires', 'mugs-gourdes', 'tshirts-polos-sweats'],
};

type Shot = { kind: 'mockup'; view: View; detail?: boolean; label: string } | { kind: 'photo'; src: string; label: string };

export function ProductDetail({ slug }: { slug: string }) {
  const p = productBySlug(slug)!;
  const params = useSearchParams();
  const hydrated = useHydrated();
  const logo = useStore((s) => s.activeLogo);
  const setLogo = useStore((s) => s.setActiveLogo);
  const fav = useStore((s) => s.favorites.includes(p.slug));
  const toggleFav = useStore((s) => s.toggleFavorite);
  const addToCart = useStore((s) => s.addToCart);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const notify = useStore((s) => s.notify);

  const initialColor = params.get('couleur');
  const [color, setColor] = useState(initialColor && p.colors.includes(initialColor) ? initialColor : p.colors[0]);
  useEffect(() => {
    if (initialColor && p.colors.includes(initialColor)) setColor(initialColor);
  }, [initialColor, p.colors]);

  const def = TYPE_DEFS[p.type];
  const [zoneId, setZoneId] = useState(def.defaultZone);
  const [tech, setTech] = useState<TechniqueId>(defaultTechnique(p));
  const [shot, setShot] = useState(0);
  const sizeList = SIZE_SETS[p.sizes];
  const startKey = sizeList.includes('M') ? 'M' : sizeList[0];
  const [sizes, setSizes] = useState<Record<string, number>>({ [startKey]: p.minQty ?? 1 });
  const qty = Object.values(sizes).reduce((a, b) => a + (b || 0), 0);

  const zone = zoneById(p.type, zoneId)!;
  const hex = COLORS[color].hex;
  const shownLogo = hydrated ? logo : null;
  const elements = useMemo(() => (shownLogo ? [logoElement(zone, shownLogo, tech)] : []), [shownLogo, zone, tech]);
  const overlayFor = (v: View) =>
    elements
      .filter((e) => e.view === v)
      .map((e) => `<image href="${e.src}" x="${e.x - e.w / 2}" y="${e.y - e.h / 2}" width="${e.w}" height="${e.h}" preserveAspectRatio="none"/>`)
      .join('');

  const shots: Shot[] = [
    ...def.views.map((v) => ({ kind: 'mockup' as const, view: v, label: def.viewLabels[v] })),
    { kind: 'mockup', view: zone.view, detail: true, label: `Détail ${zone.label.toLowerCase()}` },
    ...(p.realPhotos ?? []).map((src) => ({ kind: 'photo' as const, src, label: 'Réalisation de l’atelier' })),
  ];
  const current = shots[Math.min(shot, shots.length - 1)];

  // Prix
  const { unit, markings, credit } = unitBreakdown(p, elements);
  const tier = tierFor(qty);
  const discounted = unit * (1 - tier.current.discount);
  const setup = setupFees(elements, qty);
  const total = discounted * qty + setup;
  const belowMin = p.minQty ? qty < p.minQty : qty < 1;

  const recos = useMemo(() => {
    const cats = COMPLEMENTS[p.category];
    return cats.map((c) => PRODUCTS.find((x) => x.category === c && x.slug !== p.slug)!).concat(PRODUCTS.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 1)).filter(Boolean);
  }, [p]);

  const setSize = (s: string, v: number) => setSizes((cur) => ({ ...cur, [s]: Math.max(0, Math.min(9999, v || 0)) }));

  const add = () => {
    if (belowMin) return;
    const clean = Object.fromEntries(Object.entries(sizes).filter(([, v]) => v > 0));
    addToCart({
      slug: p.slug,
      name: p.name,
      colorId: color,
      sizes: clean,
      qty,
      unit,
      setupFee: setup,
      elements,
      previews: { [zone.view]: previewFor(p, hex, elements, zone.view), ...(zone.view === 'back' ? { front: previewFor(p, hex, [], 'front') } : {}) },
      summary: markings.length ? markings.map((m) => `${m.label} · ${TECHNIQUES[m.technique].short}`) : ['Sans marquage'],
    });
    notify(`${p.name} ajouté au panier`);
    setCartOpen(true);
  };

  const studioHref = `/boutique/studio/?p=${p.slug}&c=${color}${shownLogo ? '&apply=1' : ''}&z=${zoneId}&t=${tech}`;
  const cat = categoryById(p.category);

  return (
    <div className="container-fb pb-8 pt-6">
      <nav aria-label="Fil d’Ariane" className="flex flex-wrap items-center gap-1 text-[13px] text-mute">
        <Link href="/boutique/" className="hover:text-carbon">
          Boutique
        </Link>
        <ChevronRight size={13} />
        <Link href={`/boutique/produits/?c=${p.category}`} className="hover:text-carbon">
          {cat.name}
        </Link>
        <ChevronRight size={13} />
        <span className="text-carbon">{p.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        {/* Galerie */}
        <div className="lg:sticky lg:top-36 lg:self-start">
          <div className="relative overflow-hidden rounded-[28px] bg-stone">
            <AnimatePresence mode="wait">
              <motion.div key={`${shot}-${color}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="aspect-[6/7] w-full">
                {current.kind === 'photo' ? (
                  <img src={current.src} alt={`${p.name} : réalisation FB Publicité`} className="h-full w-full object-cover" />
                ) : (
                  <Mockup
                    type={p.type}
                    view={current.view}
                    color={hex}
                    hiVis={p.hiVis}
                    overlay={overlayFor(current.view)}
                    viewBox={current.detail ? detailViewBox(zone) : undefined}
                    title={`${p.name}, ${current.label}`}
                    className="mx-auto h-full w-[86%] p-6"
                  />
                )}
              </motion.div>
            </AnimatePresence>
            <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-[12.5px] font-medium">{current.label}</span>
            {p.badge && <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-[12px] font-semibold">{p.badge}</span>}
          </div>
          <div role="tablist" aria-label="Vues du produit" className="hide-scrollbar mt-3 flex gap-2 overflow-x-auto">
            {shots.map((s, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={shot === i}
                aria-label={s.label}
                onClick={() => setShot(i)}
                className={`h-20 w-[70px] shrink-0 overflow-hidden rounded-[14px] bg-stone ring-offset-2 transition ${shot === i ? 'ring-2 ring-carbon' : 'opacity-70 hover:opacity-100'}`}
              >
                {s.kind === 'photo' ? (
                  <img src={s.src} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Mockup type={p.type} view={s.view} color={hex} hiVis={p.hiVis} overlay={overlayFor(s.view)} viewBox={s.detail ? detailViewBox(zone) : undefined} className="h-full w-full p-1.5" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Configuration */}
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="h1">{p.name}</h1>
              <p className="mt-2 text-[15px] text-mute">{p.material}</p>
            </div>
            <button
              onClick={() => {
                toggleFav(p.slug);
                notify(fav ? 'Retiré des favoris' : 'Ajouté aux favoris');
              }}
              aria-pressed={hydrated && fav}
              aria-label={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-paper transition hover:bg-stone"
            >
              <Heart size={19} className={hydrated && fav ? 'fill-magenta text-magenta' : ''} />
            </button>
          </div>
          <p className="mt-5 flex items-baseline gap-2">
            <span className="text-[30px] font-semibold tracking-[-0.02em]">{euro(discounted)}</span>
            <span className="text-[14px] text-mute">TTC / pièce {elements.length ? 'avec marquage' : 'sans marquage'}</span>
          </p>
          <p className="mt-1 text-[13px] text-mute">Prix de base {euro(p.price)}. Tarifs de démonstration, à valider par FB Publicité.</p>
          <p className="mt-6 max-w-[60ch] text-[16px] leading-relaxed">{p.description}</p>

          {/* Couleur */}
          <fieldset className="mt-8">
            <legend className="text-[14px] font-semibold">
              Couleur : <span className="font-normal text-mute">{COLORS[color].name}</span>
            </legend>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {p.colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  aria-pressed={color === c}
                  aria-label={COLORS[c].name}
                  title={COLORS[c].name}
                  className={`h-9 w-9 rounded-full ring-1 ring-black/15 ring-offset-2 transition hover:scale-105 ${color === c ? '!ring-2 !ring-carbon' : ''}`}
                  style={{ background: COLORS[c].hex }}
                />
              ))}
            </div>
          </fieldset>

          {/* Logo */}
          <div className="mt-8 rounded-[22px] bg-paper p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[14px] font-semibold">Votre logo</p>
              {shownLogo && (
                <button onClick={() => setLogo(null)} className="text-[13px] text-mute underline-offset-2 hover:underline">
                  Retirer
                </button>
              )}
            </div>
            <p className="mt-1 text-[13px] text-mute">{shownLogo ? `${shownLogo.name} appliqué en ${zone.label.toLowerCase()}.` : 'Importez votre fichier pour le voir directement sur le produit.'}</p>
            <div className="mt-4">
              <LogoPicker compact />
            </div>
          </div>

          {/* Emplacement + technique */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="zone" className="text-[14px] font-semibold">
                Emplacement
              </label>
              <select
                id="zone"
                value={zoneId}
                onChange={(e) => {
                  setZoneId(e.target.value);
                  const z = zoneById(p.type, e.target.value)!;
                  const idx = shots.findIndex((s) => s.kind === 'mockup' && !s.detail && s.view === z.view);
                  if (idx >= 0) setShot(idx);
                }}
                className="field mt-2"
              >
                {(['front', 'back'] as View[]).filter((v) => def.views.includes(v)).map((v) => (
                  <optgroup key={v} label={def.viewLabels[v]}>
                    {zonesFor(p.type, v).map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.label} (jusqu’à {z.cm} cm)
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            <div>
              <p className="text-[14px] font-semibold" id="tech-label">
                Technique
              </p>
              <div role="radiogroup" aria-labelledby="tech-label" className="mt-2 flex flex-wrap gap-2">
                {p.techniques.map((t) => (
                  <button key={t} role="radio" aria-checked={tech === t} aria-pressed={tech === t} onClick={() => setTech(t)} className="chip !h-10">
                    {TECHNIQUES[t].short}
                    <span className="text-[12px] opacity-60">+{euro(TECHNIQUES[t].supplement[zone.size])}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-3 text-[13px] text-mute">{TECHNIQUES[tech].description}</p>

          {/* Tailles et quantités */}
          <fieldset className="mt-8">
            <legend className="flex w-full items-center justify-between text-[14px] font-semibold">
              <span>{p.sizes === 'unique' || p.sizes === 'lot' ? 'Quantité' : 'Tailles et quantités'}</span>
              {p.sizes !== 'unique' && p.sizes !== 'lot' && (
                <span className="inline-flex items-center gap-1 text-[12.5px] font-normal text-mute">
                  <Ruler size={13} /> Mélangez les tailles librement
                </span>
              )}
            </legend>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {sizeList.map((s) => (
                <div key={s} className={`rounded-[14px] border p-2.5 transition ${sizes[s] ? 'border-carbon bg-white' : 'border-line bg-white'}`}>
                  <label htmlFor={`sz-${s}`} className="block text-[12.5px] font-semibold">
                    {s}
                  </label>
                  <div className="mt-1 flex items-center gap-1">
                    <button aria-label={`Retirer une pièce en ${s}`} onClick={() => setSize(s, (sizes[s] || 0) - 1)} className="grid h-7 w-7 place-items-center rounded-full bg-paper">
                      <Minus size={13} />
                    </button>
                    <input
                      id={`sz-${s}`}
                      inputMode="numeric"
                      value={sizes[s] || 0}
                      onChange={(e) => setSize(s, parseInt(e.target.value.replace(/\D/g, ''), 10))}
                      className="w-full min-w-0 bg-transparent text-center text-[15px] font-semibold outline-none"
                    />
                    <button aria-label={`Ajouter une pièce en ${s}`} onClick={() => setSize(s, (sizes[s] || 0) + 1)} className="grid h-7 w-7 place-items-center rounded-full bg-paper">
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {p.minQty && <p className="mt-2 text-[13px] text-mute">Minimum de commande : {p.minQty}.</p>}
          </fieldset>

          {/* Récap prix */}
          <div className="mt-8 rounded-[22px] border border-line p-5">
            <dl className="space-y-1.5 text-[14px]">
              <div className="flex justify-between">
                <dt className="text-mute">Article</dt>
                <dd>{euro(p.price)}</dd>
              </div>
              {markings.map((m) => (
                <div key={m.zone} className="flex justify-between">
                  <dt className="text-mute">
                    {TECHNIQUES[m.technique].label}, {m.label.toLowerCase()}
                  </dt>
                  <dd>+{euro(m.cost)}</dd>
                </div>
              ))}
              {credit > 0 && (
                <div className="flex justify-between">
                  <dt className="text-mute">Premier marquage inclus</dt>
                  <dd>−{euro(credit)}</dd>
                </div>
              )}
              {tier.current.discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-mute">Remise quantité</dt>
                  <dd className="text-[#0a7d4f]">−{Math.round(tier.current.discount * 100)} %</dd>
                </div>
              )}
              {setup > 0 && (
                <div className="flex justify-between">
                  <dt className="text-mute">Mise en carte broderie (une fois)</dt>
                  <dd>+{euro(setup)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-line pt-3 text-[17px] font-semibold">
                <dt>
                  Total pour {qty} pièce{qty > 1 ? 's' : ''}
                </dt>
                <dd>{euro(total)}</dd>
              </div>
            </dl>
            {tier.next && qty < QUOTE_THRESHOLD && (
              <p className="mt-3 flex items-center gap-1.5 text-[13px] text-mute">
                <Sparkles size={14} className="text-magenta" /> Encore {tier.next.min - qty} pièce{tier.next.min - qty > 1 ? 's' : ''} pour passer à −{Math.round(tier.next.discount * 100)} %
                (toutes références confondues dans le panier).
              </p>
            )}
            {tier.needsQuote && <p className="mt-3 text-[13px] font-medium">À partir de {QUOTE_THRESHOLD} pièces, nous établissons un devis sur mesure.</p>}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href={studioHref} className="btn btn-dark flex-1">
              <Wand2 size={17} /> Personnaliser
            </Link>
            {tier.needsQuote ? (
              <Link href={`/devis/?produit=${p.slug}&couleur=${color}`} className="btn btn-light flex-1">
                Demander un devis
              </Link>
            ) : (
              <button onClick={add} disabled={belowMin} className="btn btn-light flex-1 disabled:opacity-40">
                <ShoppingBag size={17} /> {shownLogo ? 'Ajouter avec mon logo' : 'Ajouter sans marquage'}
              </button>
            )}
          </div>
          {!shownLogo && <p className="mt-2 text-[13px] text-mute">Astuce : sélectionnez un logo ci-dessus pour l’ajouter déjà personnalisé.</p>}

          <ul className="mt-8 grid gap-3 text-[14px] sm:grid-cols-2">
            <li className="flex gap-2">
              <Check size={17} className="mt-0.5 shrink-0 text-cyan" /> BAT envoyé avant toute production
            </li>
            <li className="flex gap-2">
              <Truck size={17} className="mt-0.5 shrink-0 text-cyan" /> Retrait à l’atelier de Béziers ou livraison
            </li>
          </ul>

          {/* Détails */}
          <div className="mt-10 divide-y divide-line border-y border-line">
            <details className="group py-4" open>
              <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] font-semibold">
                Caractéristiques <Plus size={16} className="transition group-open:rotate-45" />
              </summary>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-[14.5px] text-mute">
                {p.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </details>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] font-semibold">
                Tarifs dégressifs <Plus size={16} className="transition group-open:rotate-45" />
              </summary>
              <table className="mt-3 w-full text-[14px]">
                <caption className="sr-only">Prix unitaire selon la quantité totale du panier</caption>
                <thead>
                  <tr className="text-left text-mute">
                    <th className="py-1 font-medium">Quantité</th>
                    <th className="py-1 font-medium">Remise</th>
                    <th className="py-1 text-right font-medium">Prix / pièce</th>
                  </tr>
                </thead>
                <tbody>
                  {QUANTITY_TIERS.map((t) => (
                    <tr key={t.min} className={`border-t border-line ${tier.current.min === t.min ? 'font-semibold' : ''}`}>
                      <td className="py-2">{t.label}</td>
                      <td className="py-2">{t.discount ? `−${Math.round(t.discount * 100)} %` : '—'}</td>
                      <td className="py-2 text-right">{euro(unit * (1 - t.discount))}</td>
                    </tr>
                  ))}
                  <tr className="border-t border-line">
                    <td className="py-2">{QUOTE_THRESHOLD} et plus</td>
                    <td className="py-2" colSpan={2}>
                      Sur devis
                    </td>
                  </tr>
                </tbody>
              </table>
            </details>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] font-semibold">
                Techniques possibles <Plus size={16} className="transition group-open:rotate-45" />
              </summary>
              <ul className="mt-3 space-y-3 text-[14.5px]">
                {p.techniques.map((t) => (
                  <li key={t}>
                    <span className="font-semibold">{TECHNIQUES[t].label}.</span> <span className="text-mute">{TECHNIQUES[t].description}</span>
                  </li>
                ))}
              </ul>
              <Link href="/techniques/" className="mt-3 inline-block text-[14px] font-semibold underline underline-offset-4">
                Comparer les techniques
              </Link>
            </details>
          </div>
          <p className="mt-6 text-[12.5px] leading-relaxed text-mute">
            <DemoNote /> {PRICING_DISCLAIMER}
          </p>
        </div>
      </div>

      {p.realPhotos && p.realPhotos.length > 0 && (
        <section className="mt-24" aria-labelledby="real-title">
          <h2 id="real-title" className="h2">
            Sorti de l’atelier
          </h2>
          <p className="lead mt-2 max-w-[56ch]">Des pièces réalisées par FB Publicité, publiées sur Instagram.</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {p.realPhotos.map((src) => (
              <img key={src} src={src} alt={`Réalisation FB Publicité : ${p.name}`} loading="lazy" className="aspect-square w-full rounded-[24px] object-cover" />
            ))}
          </div>
        </section>
      )}

      <section className="mt-24" aria-labelledby="reco-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="reco-title" className="h2">
              {shownLogo ? 'Votre logo va aussi très bien ici' : 'À associer'}
            </h2>
            <p className="lead mt-2">{shownLogo ? 'Les mêmes couleurs sur toute votre équipe, en un panier.' : 'Choisissez un logo pour voir ces produits personnalisés.'}</p>
          </div>
          {!shownLogo && (
            <button onClick={() => setLogo({ src: demoLogoDataUrl(DEMO_LOGOS[0]), ratio: DEMO_LOGOS[0].ratio, name: DEMO_LOGOS[0].name })} className="btn btn-light btn-sm">
              Essayer avec un logo de démo
            </button>
          )}
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-4">
          {recos.map((r) => (
            <ProductCard key={r.slug} p={r} />
          ))}
        </div>
      </section>
    </div>
  );
}
