import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/ui/PageHero';
import { DemoNote } from '@/components/ui/DemoNote';
import { Mockup } from '@/components/ui/Mockup';
import { SITE } from '@/config/site';

export const metadata: Metadata = {
  title: 'L’atelier de Béziers — savoir-faire en marquage textile',
  description: 'Découvrez l’atelier FB Publicité à Béziers : broderie, flocage, impression DTF et sérigraphie réalisés sur place, avec un contrôle pièce par pièce.',
  alternates: { canonical: '/atelier/' },
};

const EQUIP = [
  { t: 'Broderie', d: 'Mise en carte de vos logos et broderie sur polos, casquettes, vestes et pièces épaisses.', type: 'cap' as const, color: '#151515' },
  { t: 'Impression DTF', d: 'Transferts couleur haute définition, découpés et pressés à chaud sur le textile.', type: 'tshirt' as const, color: '#FFFFFF' },
  { t: 'Flocage', d: 'Découpe de matières flex et flock pour les textes, noms, numéros et logos en aplat.', type: 'tshirt' as const, color: '#C8202F' },
  { t: 'Objets et imprimés', d: 'Porte-clés, mugs, gourdes, calendriers et supports de communication.', type: 'mug' as const, color: '#FFFFFF' },
];

export default function AtelierPage() {
  return (
    <>
      <PageHero
        crumbs={[
          { name: 'Accueil', path: '/' },
          { name: 'L’atelier', path: '/atelier/' },
        ]}
        title="Un atelier de Béziers, au service de votre image."
        lead="FB Publicité personnalise textiles et objets pour les entreprises, les associations et les particuliers. Tout est préparé, marqué et contrôlé sur place."
      />
      <section className="container-fb grid gap-4 md:grid-cols-3">
        <img src="/img/dtf-petanque-pelage.webp" alt="Transfert DTF en cours de pelage" className="aspect-[4/5] w-full rounded-[28px] object-cover md:col-span-2 md:aspect-[16/11]" />
        <img src="/img/polo-brode-horse-power.webp" alt="Polo brodé porté" className="aspect-[4/5] w-full rounded-[28px] object-cover md:aspect-auto md:h-full" />
      </section>

      <section className="container-fb grid gap-12 py-20 md:grid-cols-12 md:py-28">
        <h2 className="h2 md:col-span-5">Le conseil d’un artisan, la capacité d’un atelier.</h2>
        <div className="prose-fb lead space-y-5 md:col-span-6 md:col-start-7">
          <p>
            Choisir un textile, une technique et un emplacement ne s’improvise pas. Nous vous orientons selon votre usage, votre budget et
            votre délai : une broderie pour durer, un DTF pour la couleur, un flocage pour la lisibilité.
          </p>
          <p>
            Comme nous réalisons nous-mêmes vos marquages, nous pouvons produire une pièce unique pour un cadeau comme une série complète
            pour une équipe, un club ou un événement comme la Féria de Béziers.
          </p>
          <p className="!text-[15px] !text-mute">
            <DemoNote>À compléter</DemoNote> Histoire de l’entreprise, date de création, équipe et parc machines : informations à fournir
            par FB Publicité.
          </p>
        </div>
      </section>

      <section className="bg-white py-20 md:py-28" aria-labelledby="savoirs">
        <div className="container-fb">
          <h2 id="savoirs" className="h2 max-w-2xl">
            Ce qui se fabrique ici.
          </h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-[28px] bg-line sm:grid-cols-2 lg:grid-cols-4">
            {EQUIP.map((e) => (
              <div key={e.t} className="bg-paper p-7">
                <Mockup type={e.type} color={e.color} className="mx-auto h-44 w-40" />
                <h3 className="h3 mt-6">{e.t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-mute">{e.d}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-[13px] text-mute">
            <DemoNote>Photos à fournir</DemoNote> Des photos des machines et de l’équipe remplaceront ces illustrations.
          </p>
        </div>
      </section>

      <section className="container-fb grid items-center gap-10 py-20 md:grid-cols-2 md:py-28">
        <div>
          <h2 className="h2">Des finitions qu’on assume.</h2>
          <ul className="mt-8 divide-y divide-line border-y border-line text-[16px]">
            {[
              ['Bon à tirer systématique', 'Vous validez le rendu avant toute production.'],
              ['Contrôle pièce par pièce', 'Centrage, tension du fil, adhérence des transferts.'],
              ['Conseil textile', 'Grammage, coupe et matière adaptés à l’usage.'],
              ['Proximité', `Un atelier à ${SITE.address.city}, joignable et accessible.`],
            ].map(([t, d]) => (
              <li key={t} className="grid gap-1 py-5 sm:grid-cols-[220px_1fr]">
                <span className="font-semibold">{t}</span>
                <span className="text-mute">{d}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex gap-3">
            <Link href="/devis/" className="btn btn-dark">
              Demander un devis
            </Link>
            <Link href="/contact/" className="btn btn-light">
              Venir à l’atelier
            </Link>
          </div>
        </div>
        <img src="/img/broderie-temps-de-gaston.webp" alt="Détail de broderie rouge" className="aspect-square w-full rounded-[28px] object-cover" loading="lazy" />
      </section>
    </>
  );
}
