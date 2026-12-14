import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHero } from '@/components/ui/PageHero';
import { QuoteForm } from '@/components/vitrine/QuoteForm';

export const metadata: Metadata = {
  title: 'Demande de devis — flocage, broderie et objets publicitaires',
  description: 'Demandez votre devis en ligne : choisissez vos produits, joignez votre logo, l’atelier FB Publicité de Béziers vous répond rapidement.',
  alternates: { canonical: '/devis/' },
};

export default function DevisPage() {
  return (
    <>
      <PageHero
        crumbs={[
          { name: 'Accueil', path: '/' },
          { name: 'Demande de devis', path: '/devis/' },
        ]}
        title="Votre devis, en quatre étapes."
        lead="Décrivez votre projet et joignez votre logo. Le formulaire vous suggère la technique la plus adaptée."
      />
      <section className="container-fb">
        <Suspense>
          <QuoteForm />
        </Suspense>
      </section>
    </>
  );
}
