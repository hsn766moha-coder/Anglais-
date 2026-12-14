'use client';

import Link from 'next/link';
import { productBySlug } from '@/data/products';
import { useHydrated, useStore } from '@/lib/store';
import { ProductCard } from './ProductCard';
import { LogoPicker } from './LogoPicker';

const RANGE = ['polo-classique', 'sweat-col-rond', 'casquette-6-panneaux', 'mug-ceramique', 'tote-bag-premium', 'tablier-cuisine'];

/** « Votre logo sur toute la gamme » : le logo actif est appliqué automatiquement à plusieurs produits. */
export function LogoOnRange() {
  const hydrated = useHydrated();
  const logo = useStore((s) => s.activeLogo);
  return (
    <section className="bg-paper py-16 md:py-24" aria-labelledby="range">
      <div className="container-fb">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <h2 id="range" className="h2 max-w-2xl">
              {hydrated && logo ? `${logo.name.replace(/\.(png|jpe?g|webp|svg)$/i, '')}, sur toute la gamme.` : 'Votre logo, sur toute la gamme.'}
            </h2>
            <p className="lead mt-3 max-w-xl">Importez votre logo une fois : il est appliqué instantanément sur chaque produit de la boutique.</p>
          </div>
          <Link href="/boutique/studio/?apply=1&multi=1" className="btn btn-dark">
            Créer ma collection
          </Link>
        </div>
        <div className="mt-6">
          <LogoPicker compact />
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 lg:grid-cols-6">
          {RANGE.map((s) => (
            <ProductCard key={s} p={productBySlug(s)!} />
          ))}
        </div>
      </div>
    </section>
  );
}
