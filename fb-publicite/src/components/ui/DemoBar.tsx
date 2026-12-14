'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Columns2, Info } from 'lucide-react';
import { CompareModal } from './CompareModal';

const TO_SHOP: [RegExp, string][] = [
  [/^\/catalogue/, '/boutique/produits/'],
  [/^\/prestations\/vetements-professionnels/, '/boutique/produits/?c=vetements-pro'],
  [/^\/prestations\/objets-publicitaires/, '/boutique/produits/?c=objets-publicitaires'],
  [/^\/prestations\/calendriers-imprimes/, '/boutique/produits/?c=imprimes'],
  [/^\/professionnels/, '/boutique/pro/'],
  [/^\/devis/, '/boutique/studio/'],
];
const TO_VITRINE: [RegExp, string][] = [
  [/^\/boutique\/produits/, '/catalogue/'],
  [/^\/boutique\/pro/, '/professionnels/'],
  [/^\/boutique\/packs/, '/professionnels/'],
  [/^\/boutique\/studio/, '/devis/'],
  [/^\/boutique\/panier/, '/devis/'],
];

export function DemoBar() {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const isShop = pathname.startsWith('/boutique');
  const [compare, setCompare] = useState(false);
  const [mode, setMode] = useState<'vitrine' | 'shop'>(isShop ? 'shop' : 'vitrine');
  useEffect(() => setMode(isShop ? 'shop' : 'vitrine'), [isShop]);

  const go = (target: 'vitrine' | 'shop') => {
    if ((target === 'shop') === isShop) return;
    setMode(target);
    const table = target === 'shop' ? TO_SHOP : TO_VITRINE;
    const hit = table.find(([re]) => re.test(pathname));
    const dest = hit ? hit[1] : target === 'shop' ? '/boutique/' : '/';
    window.scrollTo({ top: 0 });
    router.push(dest);
  };

  return (
    <>
      <div
        role="region"
        aria-label="Barre de démonstration"
        className="no-print fixed inset-x-0 top-0 z-[70] flex h-[var(--demobar-h)] items-center bg-carbon text-white"
      >
        <div className="container-fb flex items-center justify-between gap-3">
          <Link href="/" className="hidden items-center gap-2.5 text-[13px] font-medium text-white/70 hover:text-white md:flex">
            <span className="cmy" aria-hidden>
              <i />
              <i />
              <i />
            </span>
            Démonstration FB Publicité
          </Link>
          <div
            role="tablist"
            aria-label="Choisir la version du site"
            className="relative mx-auto flex rounded-full bg-white/[0.08] p-1 md:mx-0"
          >
            {(
              [
                ['vitrine', 'Site vitrine'],
                ['shop', 'Site e-commerce'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={mode === id}
                onClick={() => go(id)}
                className={`relative z-10 h-8 rounded-full px-3.5 text-[13px] font-semibold transition-colors sm:px-5 ${
                  mode === id ? 'text-carbon' : 'text-white/70 hover:text-white'
                }`}
              >
                {mode === id && (
                  <motion.span
                    layoutId="demo-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-white"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  />
                )}
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCompare(true)}
              className="flex h-8 items-center gap-2 rounded-full px-3 text-[13px] font-medium text-white/70 hover:bg-white/10 hover:text-white"
            >
              <Columns2 size={15} />
              <span className="hidden sm:inline">Comparer les offres</span>
            </button>
            <span className="group relative hidden lg:block">
              <button aria-label="À propos de cette démonstration" className="grid h-8 w-8 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white">
                <Info size={15} />
              </button>
              <span className="pointer-events-none absolute right-0 top-10 w-72 rounded-2xl bg-white p-4 text-[13px] leading-relaxed text-carbon opacity-0 shadow-2xl transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                Maquette non indexée, proposée à FB Publicité. Paiements simulés, tarifs de démonstration. Le site officiel reste
                flocagebroderiepublicite.fr.
              </span>
            </span>
          </div>
        </div>
      </div>
      <CompareModal open={compare} onClose={() => setCompare(false)} onPick={(m) => { setCompare(false); go(m); }} />
    </>
  );
}
