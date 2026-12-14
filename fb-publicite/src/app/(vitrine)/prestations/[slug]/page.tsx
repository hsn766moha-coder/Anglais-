import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';
import { PageHero } from '@/components/ui/PageHero';
import { SERVICES, serviceBySlug, REALISATIONS } from '@/data/content';
import { Mockup } from '@/components/ui/Mockup';
import { PRODUCTS } from '@/data/products';

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  if (!s) return {};
  return { title: s.seoTitle, description: s.seoDescription, alternates: { canonical: `/prestations/${s.slug}/` } };
}

const TAG_FOR: Record<string, string> = { broderie: 'Broderie', flocage: 'Flocage', 'impression-dtf': 'DTF', serigraphie: 'DTF', 'objets-publicitaires': 'Objets publicitaires' };

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  if (!s) notFound();
  const related = REALISATIONS.filter((r) => r.tags.includes(TAG_FOR[s.slug] as never)).slice(0, 3);
  const others = SERVICES.filter((x) => x.slug !== s.slug);
  const tech = s.slug === 'impression-dtf' ? 'dtf' : s.slug;
  const products = PRODUCTS.filter((p) => (p.techniques as string[]).includes(tech)).slice(0, 4);
  return (
    <>
      <PageHero
        crumbs={[
          { name: 'Accueil', path: '/' },
          { name: 'Prestations', path: '/prestations/' },
          { name: s.title, path: `/prestations/${s.slug}/` },
        ]}
        title={s.title}
        lead={s.lead}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/devis/?prestation=${s.slug}`} className="btn btn-dark">
            Demander un devis
          </Link>
          <Link href="/techniques/" className="btn btn-light">
            Comparer les techniques
          </Link>
        </div>
      </PageHero>

      <section className="container-fb grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="overflow-hidden rounded-[28px] bg-stone">
          {s.photo ? (
            <img src={s.photo} alt={`${s.title} réalisée par FB Publicité`} className="aspect-[4/3] h-full w-full object-cover" />
          ) : (
            <Mockup type={s.mockup.type} color={s.mockup.color} className="mx-auto aspect-[4/3] w-[70%] py-8" />
          )}
        </div>
        <div className="flex flex-col justify-between rounded-[28px] bg-white p-8">
          <Mockup type={s.mockup.type} color={s.mockup.color} className="mx-auto h-56 w-48" />
          <div>
            <p className="text-[13px] font-semibold text-mute">Supports</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {s.supports.map((x) => (
                <span key={x} className="chip pointer-events-none">
                  {x}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-fb grid gap-12 py-20 md:grid-cols-12 md:py-24">
        <div className="prose-fb lead md:col-span-6">
          {s.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="md:col-span-5 md:col-start-8">
          <h2 className="text-[15px] font-semibold text-mute">Idéal pour</h2>
          <ul className="mt-4 space-y-3">
            {s.idealFor.map((x) => (
              <li key={x} className="flex items-center gap-3 text-[17px] font-medium">
                <Check size={18} className="text-magenta" /> {x}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white py-20 md:py-24">
        <div className="container-fb">
          <h2 className="h2">Les points forts</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {s.strengths.map((x) => (
              <div key={x.t} className="border-t-2 border-carbon pt-5">
                <h3 className="h3">{x.t}</h3>
                <p className="mt-2 text-[15.5px] leading-relaxed text-mute">{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-fb py-20 md:py-24">
        <h2 className="h2">Comment se déroule votre commande</h2>
        <ol className="mt-10 grid gap-4 md:grid-cols-4">
          {s.steps.map((st, i) => (
            <li key={st.t} className="rounded-[24px] bg-white p-6">
              <span className="text-[14px] font-semibold text-mute">Étape {i + 1}</span>
              <p className="mt-3 text-[18px] font-semibold tracking-[-0.02em]">{st.t}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-mute">{st.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {related.length > 0 && (
        <section className="container-fb pb-8">
          <h2 className="h2">Réalisations</h2>
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
            {related.map((r) => (
              <Link key={r.id} href={`/realisations/#${r.id}`} className="group overflow-hidden rounded-[22px] bg-stone">
                <img src={r.img} alt={r.alt} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="container-fb py-16">
          <div className="flex items-end justify-between">
            <h2 className="h2">Produits compatibles</h2>
            <Link href="/catalogue/" className="btn-ghost text-[15px] font-semibold">
              Tout le catalogue
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {products.map((p) => (
              <Link key={p.slug} href={`/catalogue/?produit=${p.slug}`} className="group rounded-[22px] bg-white p-4">
                <Mockup type={p.type} color={p.colors[0] === 'blanc' ? '#FFFFFF' : '#1B1B1B'} hiVis={p.hiVis} className="mx-auto aspect-[6/7] w-[80%] transition-transform duration-500 group-hover:scale-[1.03]" />
                <p className="mt-3 text-[15px] font-semibold">{p.name}</p>
                <p className="text-[13px] text-mute">{p.material}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container-fb">
        <div className="rounded-[32px] bg-carbon p-8 text-white md:p-14">
          <h2 className="h2 max-w-2xl">Un projet de {s.name.toLowerCase()} ? Recevez votre devis.</h2>
          <p className="lead mt-4 max-w-xl !text-white/65">Joignez votre logo, indiquez les quantités : l’atelier revient vers vous avec une proposition chiffrée.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/devis/?prestation=${s.slug}`} className="btn bg-white text-carbon hover:bg-paper">
              Demander un devis
            </Link>
          </div>
          <div className="mt-12 flex flex-wrap gap-2 border-t border-white/10 pt-6 text-[14px]">
            <span className="mr-2 text-white/50">Autres prestations :</span>
            {others.map((o) => (
              <Link key={o.slug} href={`/prestations/${o.slug}/`} className="rounded-full bg-white/10 px-3 py-1 hover:bg-white/20">
                {o.title}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
