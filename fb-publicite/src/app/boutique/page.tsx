import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Brush, PackageCheck, MapPin, Truck } from 'lucide-react';
import { HeroShop } from '@/components/shop/HeroShop';
import { ProductCard } from '@/components/shop/ProductCard';
import { PriceSimulator } from '@/components/shop/PriceSimulator';
import { LogoOnRange } from '@/components/shop/LogoOnRange';
import { Mockup } from '@/components/ui/Mockup';
import { CATEGORIES, PRODUCTS, productBySlug, COLORS } from '@/data/products';
import { PACKS, REALISATIONS } from '@/data/content';

export const metadata: Metadata = {
  title: { absolute: 'Boutique FB Publicité — personnalisez vos textiles et objets en ligne' },
  description: 'Créez vos t-shirts, polos, hoodies, casquettes et goodies personnalisés en ligne avec le FBP Design Studio. Prix dégressifs, fabrication à Béziers.',
  alternates: { canonical: '/boutique/' },
};

const BEST = ['t-shirt-classique', 'polo-classique', 'hoodie-classique', 'casquette-6-panneaux', 'tablier-cuisine', 'softshell', 'tote-bag-coton', 'porte-cles-pvc-2d'];

export default function ShopHome() {
  return (
    <>
      <HeroShop />

      <section className="border-y border-line bg-white" aria-label="Engagements">
        <ul className="container-fb grid grid-cols-2 gap-6 py-6 text-[14px] md:grid-cols-4">
          {[
            [Brush, 'Aperçu réel avant commande'],
            [PackageCheck, 'Bon à tirer validé par l’atelier'],
            [MapPin, 'Fabriqué à Béziers'],
            [Truck, 'Livraison partout en France'],
          ].map(([Icon, t]) => {
            const I = Icon as typeof Brush;
            return (
              <li key={t as string} className="flex items-center gap-3 font-medium">
                <I size={19} strokeWidth={1.75} /> {t as string}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="container-fb py-16 md:py-20" aria-labelledby="cats">
        <div className="flex items-end justify-between gap-4">
          <h2 id="cats" className="h2">
            Par catégorie
          </h2>
          <Link href="/boutique/produits/" className="btn-ghost text-[15px] font-semibold">
            Tout voir
          </Link>
        </div>
        <div className="hide-scrollbar -mx-[clamp(1.1rem,3.5vw,2.5rem)] mt-8 flex snap-x gap-3 overflow-x-auto px-[clamp(1.1rem,3.5vw,2.5rem)] pb-2">
          {CATEGORIES.map((c) => (
            <Link key={c.id} href={`/boutique/produits/?c=${c.id}`} className="group w-[44%] shrink-0 snap-start sm:w-[28%] lg:w-[15.5%]">
              <span className="block rounded-[22px] bg-paper p-4 transition-colors group-hover:bg-stone">
                <Mockup type={c.cover} color={c.coverColor} className="mx-auto aspect-[6/7] w-[85%] transition-transform duration-500 group-hover:scale-105" />
              </span>
              <span className="mt-3 block text-[15px] font-semibold">{c.short}</span>
              <span className="block text-[13px] text-mute">{c.blurb}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-fb pb-16 md:pb-24" aria-labelledby="best">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="best" className="h2">
              Les incontournables
            </h2>
            <p className="mt-2 text-mute">Survolez les pastilles pour changer la couleur.</p>
          </div>
          <Link href="/boutique/produits/" className="btn btn-light btn-sm hidden sm:inline-flex">
            Tous les produits <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-4">
          {BEST.map((s) => (
            <ProductCard key={s} p={productBySlug(s)!} />
          ))}
        </div>
      </section>

      <LogoOnRange />

      <section className="container-fb py-16 md:py-24">
        <PriceSimulator />
      </section>

      <section className="container-fb pb-16 md:pb-24" aria-labelledby="packs">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="packs" className="h2">
              Packs métiers
            </h2>
            <p className="mt-2 max-w-xl text-mute">Une sélection prête à personnaliser pour équiper une équipe d’un coup, avec 5 % de remise supplémentaire.</p>
          </div>
          <Link href="/boutique/packs/" className="btn btn-light btn-sm hidden sm:inline-flex">
            Voir les packs
          </Link>
        </div>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PACKS.map((pk) => (
            <Link key={pk.id} href={`/boutique/packs/#${pk.id}`} className="group rounded-[24px] bg-paper p-5 transition-colors hover:bg-stone">
              <span className="flex h-36 items-end justify-center -space-x-8">
                {pk.items.slice(0, 3).map((it, i) => {
                  const pr = productBySlug(it.slug)!;
                  return <Mockup key={it.slug} type={pr.type} color={COLORS[it.color ?? pr.colors[0]].hex} className={`w-28 transition-transform duration-500 ${i === 1 ? 'z-10 h-36 group-hover:-translate-y-1' : 'h-28'}`} />;
                })}
              </span>
              <span className="mt-4 block text-[17px] font-semibold">{pk.name}</span>
              <span className="block text-[13.5px] text-mute">{pk.audience}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-carbon text-white">
        <div className="container-fb grid gap-10 py-16 md:grid-cols-2 md:py-24">
          <div>
            <h2 className="h2">Un espace dédié aux professionnels.</h2>
            <p className="lead mt-4 !text-white/65">
              Réassort en deux clics, créations enregistrées, tailles par collaborateur, devis à partir du panier et avantage tarifaire pour
              les comptes validés.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/boutique/pro/" className="btn bg-white text-carbon hover:bg-paper">
                Découvrir l’espace pro
              </Link>
              <Link href="/boutique/studio/" className="btn border border-white/25 hover:bg-white/10">
                Ouvrir le Design Studio
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[REALISATIONS[7], REALISATIONS[1], REALISATIONS[4]].map((r) => (
              <img key={r.id} src={r.img} alt={r.alt} loading="lazy" className="aspect-[3/4] w-full rounded-[18px] object-cover" />
            ))}
            <p className="col-span-3 text-[13px] text-white/50">Réalisations récentes de l’atelier : polo brodé, porte-clés PVC 2D, transfert Grand Prix de la Féria.</p>
          </div>
        </div>
      </section>
    </>
  );
}
