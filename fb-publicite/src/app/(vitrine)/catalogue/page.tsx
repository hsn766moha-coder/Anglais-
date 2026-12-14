import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHero } from '@/components/ui/PageHero';
import { CatalogueBrowser } from '@/components/vitrine/CatalogueBrowser';

export const metadata: Metadata = {
  title: 'Catalogue — textiles et objets personnalisables',
  description: 'Consultez le catalogue FB Publicité : t-shirts, polos, sweats, vestes, vêtements de travail, casquettes, tabliers, sacs, mugs et objets publicitaires à personnaliser.',
  alternates: { canonical: '/catalogue/' },
};

export default function CataloguePage() {
  return (
    <>
      <PageHero
        crumbs={[
          { name: 'Accueil', path: '/' },
          { name: 'Catalogue', path: '/catalogue/' },
        ]}
        title="Catalogue"
        lead="Une sélection de supports que nous personnalisons régulièrement. D’autres modèles et marques sont disponibles sur demande."
      />
      <Suspense>
        <CatalogueBrowser />
      </Suspense>
    </>
  );
}
