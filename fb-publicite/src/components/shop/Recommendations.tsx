'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import { COLORS, PRODUCTS } from '@/data/products';
import { euro } from '@/config/pricing';
import { quickItem, previewFor, logoElement, defaultTechnique } from '@/lib/cart-helpers';
import { TYPE_DEFS, zoneById } from '@/lib/mockups';
import { unitBreakdown } from '@/lib/pricing-engine';
import { useStore, type ActiveLogo } from '@/lib/store';

const PICKS = ['casquette-6-panneaux', 'tote-bag-coton', 'mug-ceramique', 'hoodie-classique', 'polo-classique', 'gourde-inox', 'tablier-cuisine', 't-shirt-classique', 'porte-cles-pvc-2d', 'softshell'];

/** Produits complémentaires, affichés avec le logo du client déjà appliqué. Ajout en un clic. */
export function Recommendations({ title = 'Complétez avec votre logo', exclude = [] as string[], count = 4 }) {
  const cart = useStore((s) => s.cart);
  const active = useStore((s) => s.activeLogo);
  const addToCart = useStore((s) => s.addToCart);
  const notify = useStore((s) => s.notify);
  const logo: ActiveLogo | null = useMemo(() => {
    for (const c of cart) {
      const img = c.elements.find((e) => e.kind === 'image' && e.src);
      if (img?.src) return { src: img.src, ratio: img.w / img.h, name: img.name ?? 'Votre logo' };
    }
    return active;
  }, [cart, active]);
  const inCart = new Set([...cart.map((c) => c.slug), ...exclude]);
  const list = PICKS.map((s) => PRODUCTS.find((p) => p.slug === s)!).filter((p) => p && !inCart.has(p.slug)).slice(0, count);
  if (!list.length) return null;
  return (
    <section aria-labelledby="reco-h" className="mt-16">
      <h2 id="reco-h" className="h2">
        {title}
      </h2>
      <p className="lead mt-1">{logo ? 'Déjà personnalisés avec votre logo. Ajoutez-les en un clic.' : 'Les compléments les plus demandés par nos clients professionnels.'}</p>
      <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {list.map((p) => {
          const color = p.colors.includes('noir') && !['mug-ceramique'].includes(p.slug) ? 'noir' : p.colors[0];
          const zone = zoneById(p.type, TYPE_DEFS[p.type].defaultZone)!;
          const els = logo ? [logoElement(zone, logo, defaultTechnique(p))] : [];
          const unit = unitBreakdown(p, els).unit;
          const qty = p.minQty ?? (p.category === 'mugs-gourdes' || p.category === 'objets-publicitaires' ? 20 : 10);
          return (
            <li key={p.slug} className="group">
              <Link href={`/boutique/produits/${p.slug}/?couleur=${color}`} className="block overflow-hidden rounded-[20px] bg-stone">
                <img src={previewFor(p, COLORS[color].hex, els, zone.view)} alt={`${p.name} personnalisé`} className="mx-auto aspect-[6/7] w-[86%] transition duration-500 group-hover:scale-[1.03]" />
              </Link>
              <p className="mt-3 text-[15px] font-semibold">{p.name}</p>
              <p className="text-[13px] text-mute">
                {euro(unit)} / pièce {els.length ? 'avec logo' : ''}
              </p>
              <button
                onClick={() => {
                  addToCart(quickItem(p, color, logo, qty));
                  notify(`${qty} × ${p.name} ajoutés`);
                }}
                className="btn btn-light btn-sm mt-3 w-full"
              >
                <Plus size={14} /> Ajouter {qty}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
