import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CartPage } from '@/components/shop/CartPage';

export const metadata: Metadata = { title: 'Panier', robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Suspense>
      <CartPage />
    </Suspense>
  );
}
