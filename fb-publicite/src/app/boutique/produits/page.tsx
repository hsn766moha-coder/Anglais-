import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShopCatalog } from '@/components/shop/ShopCatalog';

export const metadata: Metadata = {
  title: 'Tous les produits personnalisables',
  description: 'T-shirts, polos, sweats, hoodies, vêtements professionnels, casquettes, tabliers, sacs, mugs, gourdes et objets publicitaires à personnaliser en ligne.',
  alternates: { canonical: '/boutique/produits/' },
};

export default function ProductsPage() {
  return (
    <Suspense>
      <ShopCatalog />
    </Suspense>
  );
}
