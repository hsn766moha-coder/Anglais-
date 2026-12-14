import type { Metadata } from 'next';
import { Favorites } from '@/components/shop/Favorites';

export const metadata: Metadata = { title: 'Favoris', robots: { index: false, follow: false } };

export default function Page() {
  return <Favorites />;
}
