import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/ui/PageHero';
import { Mockup } from '@/components/ui/Mockup';
import { PACKS } from '@/data/content';
import { productBySlug, COLORS } from '@/data/products';

export const metadata: Metadata = {
  title: 'Professionnels et associations — vêtements de travail et goodies',
  description: 'Polos brodés d’entreprise, tenues de travail, tabliers de restaurant, maillots de club et objets publicitaires pour les professionnels et associations de l’Hérault.',
  alternates: { canonical: '/professionnels/' },
};

const SEGMENTS = [
  { t: 'Entreprises et commerces', d: 'Polos et softshells brodés, tenues d’accueil, cadeaux clients et supports de salon.', type: 'polo' as const, color: '#1E2A44' },
  { t: 'Artisans et bâtiment', d: 'Vêtements robustes, logo visible sur le chantier, réassort des nouvelles recrues.', type: 'vest-work' as const, color: '#3D3F43' },
  { t: 'Restaurants et métiers de bouche', d: 'Tabliers, t-shirts et casquettes assortis pour la cuisine, la salle et le comptoir.', type: 'apron' as const, color: '#151515' },
  { t: 'Clubs et associations', d: 'Maillots floqués avec noms et numéros, sweats de supporters, goodies pour vos événements.', type: 'tshirt' as const, color: '#2453A6' },
  { t: 'Événements et festivités', d: 'Féria, tournois, courses, mariages : des séries prêtes pour la date.', type: 'tshirt' as const, color: '#C8202F' },
  { t: 'Écoles et collectivités', d: 'T-shirts de sortie, sacs, tenues du personnel et objets de communication.', type: 'tote' as const, color: '#EFE9DC' },
];

export default function ProsPage() {
  return (
    <>
      <PageHero
        dark
        crumbs={[
          { name: 'Accueil', path: '/' },
          { name: 'Professionnels', path: '/professionnels/' },
        ]}
        title="Pour les professionnels et les associations."
        lead="Un interlocuteur unique pour habiller vos équipes et diffuser votre marque. Vos modèles sont conservés : vous recommandez à l’identique quand vous le souhaitez."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/devis/?profil=pro" className="btn bg-white text-carbon hover:bg-paper">
            Demander un devis pro
          </Link>
          <Link href="/catalogue/" className="btn border border-white/25 text-white hover:bg-white/10">
            Consulter le catalogue
          </Link>
        </div>
      </PageHero>
      <section className="container-fb grid gap-4 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {SEGMENTS.map((s) => (
          <div key={s.t} className="flex gap-5 rounded-[24px] bg-white p-6">
            <Mockup type={s.type} color={s.color} className="h-28 w-24 shrink-0" />
            <div>
              <h2 className="text-[18px] font-semibold tracking-[-0.02em]">{s.t}</h2>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-mute">{s.d}</p>
            </div>
          </div>
        ))}
      </section>
      <section className="bg-white py-20 md:py-24">
        <div className="container-fb">
          <h2 className="h2 max-w-2xl">Des packs pensés par métier.</h2>
          <p className="lead mt-4 max-w-2xl">Une base de départ que nous ajustons à votre équipe : quantités, coloris, emplacements du logo.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {PACKS.map((p) => (
              <div key={p.id} className="flex flex-col rounded-[24px] bg-paper p-6">
                <div className="flex -space-x-6">
                  {p.items.slice(0, 3).map((it) => {
                    const pr = productBySlug(it.slug)!;
                    return <Mockup key={it.slug} type={pr.type} color={COLORS[it.color ?? pr.colors[0]].hex} className="h-24 w-20" />;
                  })}
                </div>
                <h3 className="h3 mt-4">{p.name}</h3>
                <p className="text-[13px] font-semibold text-mute">{p.audience}</p>
                <ul className="mt-4 space-y-1.5 text-[14.5px]">
                  {p.items.map((it) => (
                    <li key={it.slug} className="flex justify-between gap-3">
                      <span>{productBySlug(it.slug)!.name}</span>
                      <span className="text-mute">× {it.qty}</span>
                    </li>
                  ))}
                </ul>
                <Link href={`/devis/?pack=${p.id}`} className="btn btn-light btn-sm mt-6">
                  Demander ce pack
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="container-fb grid gap-10 py-20 md:grid-cols-2 md:py-24">
        <h2 className="h2">Ce qui change quand on travaille ensemble.</h2>
        <ul className="divide-y divide-line border-y border-line text-[16px]">
          {[
            ['Modèles conservés', 'Logos, positions et coloris archivés pour vos réassorts.'],
            ['Tailles par collaborateur', 'Une commande, toutes les tailles de l’équipe.'],
            ['Conseil sur la technique', 'Broderie, DTF ou flocage selon l’usage et le budget.'],
            ['Tarifs dégressifs', 'Le prix unitaire baisse avec les quantités.'],
            ['Retrait ou livraison', 'À l’atelier de Béziers ou partout en France.'],
          ].map(([t, d]) => (
            <li key={t} className="grid gap-1 py-5 sm:grid-cols-[230px_1fr]">
              <span className="font-semibold">{t}</span>
              <span className="text-mute">{d}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
