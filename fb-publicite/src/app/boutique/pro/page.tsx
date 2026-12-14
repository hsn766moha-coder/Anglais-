import type { Metadata } from 'next';
import { ProSpace } from '@/components/shop/ProSpace';

export const metadata: Metadata = {
  title: 'Espace pro : tenues d’équipe, réassort et devis',
  description: 'Entreprises, artisans, restaurants, clubs et associations : tarifs dégressifs, compte pro, réassort en un clic, devis sous 24 h. Atelier à Béziers.',
  alternates: { canonical: '/boutique/pro/' },
};

export default function Page() {
  return <ProSpace />;
}
