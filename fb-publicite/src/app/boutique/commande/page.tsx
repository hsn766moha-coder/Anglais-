import type { Metadata } from 'next';
import { Checkout } from '@/components/shop/Checkout';

export const metadata: Metadata = { title: 'Commande', robots: { index: false, follow: false } };

export default function Page() {
  return <Checkout />;
}
