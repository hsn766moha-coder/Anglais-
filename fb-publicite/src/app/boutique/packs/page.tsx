import type { Metadata } from 'next';
import { Packs } from '@/components/shop/Packs';

export const metadata: Metadata = {
  title: 'Packs métiers personnalisés : artisans, restaurants, entreprises, associations',
  description: 'Des lots de textiles et objets personnalisés avec votre logo, pensés par métier, avec une remise pack supplémentaire.',
  alternates: { canonical: '/boutique/packs/' },
};

export default function Page() {
  return <Packs />;
}
