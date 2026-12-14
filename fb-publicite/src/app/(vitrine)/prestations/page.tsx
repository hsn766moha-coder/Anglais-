import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { PageHero } from '@/components/ui/PageHero';
import { SERVICES } from '@/data/content';
import { Mockup } from '@/components/ui/Mockup';

export const metadata: Metadata = {
  title: 'Prestations — broderie, flocage, DTF, sérigraphie, objets publicitaires',
  description: 'Toutes les prestations de FB Publicité à Béziers : broderie, flocage, impression DTF, sérigraphie, vêtements professionnels, objets publicitaires et calendriers.',
  alternates: { canonical: '/prestations/' },
};

export default function PrestationsPage() {
  return (
    <>
      <PageHero
        crumbs={[
          { name: 'Accueil', path: '/' },
          { name: 'Prestations', path: '/prestations/' },
        ]}
        title="Nos prestations"
        lead="Du marquage textile aux objets publicitaires, choisissez la technique adaptée à votre projet. Nous vous conseillons si vous hésitez."
      />
      <section className="container-fb grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((s, i) => (
          <Link
            key={s.slug}
            href={`/prestations/${s.slug}/`}
            className={`group relative flex flex-col overflow-hidden rounded-[28px] bg-white ${i === 0 ? 'lg:col-span-2 lg:row-span-2' : ''}`}
          >
            <div className={`relative overflow-hidden bg-stone ${i === 0 ? 'aspect-[16/12] lg:flex-1' : 'aspect-[16/11]'}`}>
              {s.photo ? (
                <img src={s.photo} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              ) : (
                <Mockup type={s.mockup.type} color={s.mockup.color} className="mx-auto h-full w-[60%] py-6" />
              )}
            </div>
            <div className="flex items-start justify-between gap-4 p-6">
              <div>
                <h2 className="h3">{s.title}</h2>
                <p className="mt-1.5 text-[15px] leading-relaxed text-mute">{s.lead}</p>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line transition-colors group-hover:bg-carbon group-hover:text-white">
                <ArrowUpRight size={17} />
              </span>
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}
