'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { productBySlug } from '@/data/products';
import { useHydrated, useStore } from '@/lib/store';
import { ProductCard } from './ProductCard';

export function Favorites() {
  const hydrated = useHydrated();
  const favorites = useStore((s) => s.favorites);
  const list = hydrated ? favorites.map(productBySlug).filter((p): p is NonNullable<typeof p> => !!p) : [];
  return (
    <div className="container-fb pb-12 pt-8">
      <h1 className="h1">Favoris</h1>
      {hydrated && !list.length ? (
        <div className="mt-8 rounded-[26px] bg-paper px-6 py-16 text-center">
          <Heart size={32} className="mx-auto text-soft" />
          <p className="mt-4 text-[17px] font-semibold">Aucun favori pour l’instant</p>
          <p className="mx-auto mt-1 max-w-[40ch] text-[14px] text-mute">Touchez le cœur d’un produit pour le mettre de côté et comparer plus tard.</p>
          <Link href="/boutique/produits/" className="btn btn-dark btn-sm mt-6">
            Parcourir la boutique
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-2 text-mute">
            {list.length} produit{list.length > 1 ? 's' : ''} mis de côté
          </p>
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4">
            {list.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
