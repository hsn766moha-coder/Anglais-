import type { Metadata } from 'next';
import { PageHero } from '@/components/ui/PageHero';
import { Gallery } from '@/components/vitrine/Gallery';

export const metadata: Metadata = {
  title: 'Réalisations — t-shirts, polos brodés, porte-clés et goodies',
  description: 'Les réalisations de l’atelier FB Publicité à Béziers : broderie, flocage, transferts DTF et objets publicitaires pour entreprises, clubs et événements.',
  alternates: { canonical: '/realisations/' },
};

export default function RealisationsPage() {
  return (
    <>
      <PageHero
        crumbs={[
          { name: 'Accueil', path: '/' },
          { name: 'Réalisations', path: '/realisations/' },
        ]}
        title="Réalisations"
        lead="Une sélection de commandes récentes publiées sur notre compte Instagram. Filtrez par technique et cliquez pour agrandir."
      />
      <Gallery />
    </>
  );
}
