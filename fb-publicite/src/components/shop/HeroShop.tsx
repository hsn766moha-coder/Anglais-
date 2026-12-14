'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { COLORS, PRODUCTS, productBySlug } from '@/data/products';
import { Mockup } from '@/components/ui/Mockup';
import { logoOverlay, TYPE_DEFS, zoneById } from '@/lib/mockups';
import { useHydrated, useStore } from '@/lib/store';
import { DEMO_LOGOS, demoLogoDataUrl } from '@/data/content';
import { LogoPicker } from './LogoPicker';
import { euro } from '@/config/pricing';

const PICKS = ['t-shirt-classique', 'polo-classique', 'hoodie-classique', 'casquette-6-panneaux', 'tote-bag-coton', 'mug-ceramique'];
const ease = [0.22, 1, 0.36, 1] as const;

/** Hero de la boutique : un mini-configurateur vivant, le cœur de la promesse e-commerce. */
export function HeroShop() {
  const hydrated = useHydrated();
  const activeLogo = useStore((s) => s.activeLogo);
  const [slug, setSlug] = useState(PICKS[0]);
  const p = productBySlug(slug)!;
  const [color, setColor] = useState(p.colors[0]);
  useEffect(() => setColor(p.colors.includes(color) ? color : p.colors[0]), [slug]); // eslint-disable-line react-hooks/exhaustive-deps
  const fallback = DEMO_LOGOS[0];
  const logo = hydrated && activeLogo ? activeLogo : { src: demoLogoDataUrl(fallback), ratio: fallback.ratio, name: fallback.name };
  const zone = zoneById(p.type, TYPE_DEFS[p.type].defaultZone)!;
  const big = { ...zone };
  // Sur le hero, on montre le logo en grand sur la poitrine pour l'effet « waouh ».
  const heroZone = p.type === 'tshirt' || p.type === 'hoodie' || p.type === 'polo' ? TYPE_DEFS[p.type].zones.find((z) => z.id === 'poitrine') ?? big : big;
  const overlay = logoOverlay(heroZone, logo.src, logo.ratio, p.type === 'polo' ? 0.5 : 0.62);

  return (
    <section className="relative overflow-hidden bg-white" aria-labelledby="shop-hero">
      <div className="container-fb grid items-center gap-10 pb-14 pt-10 lg:grid-cols-[1fr_1.05fr] lg:pb-20 lg:pt-14">
        <div className="min-w-0">
          <h1 id="shop-hero" className="display display-hero">
            {['Imaginez-le.', 'Personnalisez-le.', 'Portez-le.'].map((l, i) => (
              <span key={l} className="block overflow-hidden pb-[0.06em]">
                <motion.span className="block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.08 + i * 0.1, ease }}>
                  {l}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.6 }} className="lead mt-7 max-w-lg">
            Importez votre logo, choisissez le produit et la couleur, voyez le résultat et le prix en direct. Fabrication dans notre atelier de
            Béziers.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.6, ease }} className="mt-8">
            <LogoPicker />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.6, ease }} className="mt-8 flex flex-wrap gap-3">
            <Link href={`/boutique/studio/?p=${slug}&c=${color}&apply=1`} className="btn btn-dark">
              Personnaliser ce {p.name.toLowerCase().split(' ')[0]}
            </Link>
            <Link href="/boutique/produits/" className="btn btn-light">
              Voir les {PRODUCTS.length} produits
            </Link>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.15, ease }} className="relative min-w-0 rounded-[36px] bg-stone p-5 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div role="tablist" aria-label="Produit" className="hide-scrollbar flex gap-1 overflow-x-auto rounded-full bg-white/70 p-1">
              {PICKS.map((s) => {
                const pr = productBySlug(s)!;
                return (
                  <button key={s} role="tab" aria-selected={slug === s} onClick={() => setSlug(s)} className={`h-8 shrink-0 rounded-full px-3 text-[12.5px] font-semibold transition ${slug === s ? 'bg-carbon text-white' : 'text-carbon/70 hover:text-carbon'}`}>
                    {pr.name.replace(' classique', '').replace(' céramique', '').replace(' 6 panneaux', '').replace(' coton', '')}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="relative mx-auto mt-2 aspect-[6/7] w-full max-w-[460px]">
            <AnimatePresence mode="wait">
              <motion.div key={slug} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease }} className="absolute inset-0">
                <Mockup type={p.type} color={COLORS[color].hex} overlay={overlay} title={`${p.name} personnalisé`} className="h-full w-full" />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[12.5px] font-semibold text-mute">Couleur : {COLORS[color].name}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.colors.map((c) => (
                  <button
                    key={c}
                    aria-label={COLORS[c].name}
                    aria-pressed={color === c}
                    onClick={() => setColor(c)}
                    className={`h-7 w-7 rounded-full ring-1 ring-black/15 ring-offset-2 ring-offset-stone transition hover:scale-110 ${color === c ? '!ring-2 !ring-carbon' : ''}`}
                    style={{ background: COLORS[c].hex }}
                  />
                ))}
              </div>
            </div>
            <div className="text-right">
              <p className="text-[12px] text-mute">À partir de</p>
              <p className="text-[26px] font-semibold tracking-[-0.03em]">{euro(p.price)}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
