'use client';

import Link from 'next/link';
import { Check, ShoppingBag } from 'lucide-react';
import { COLORS, productBySlug } from '@/data/products';
import { PACKS } from '@/data/content';
import { PACK_DISCOUNT, euro, tierFor } from '@/config/pricing';
import { quickItem } from '@/lib/cart-helpers';
import { useHydrated, useStore } from '@/lib/store';
import { LogoPicker } from './LogoPicker';

export function Packs() {
  const hydrated = useHydrated();
  const logo = useStore((s) => s.activeLogo);
  const addToCart = useStore((s) => s.addToCart);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const notify = useStore((s) => s.notify);
  const shown = hydrated ? logo : null;

  return (
    <div className="pb-10">
      <section className="container-fb pt-10">
        <h1 className="display max-w-[16ch]">Un pack, toute l’équipe habillée.</h1>
        <p className="lead mt-5 max-w-[54ch]">Des sélections pensées par métier, personnalisées avec votre logo et ajoutées en une fois au panier, avec −{Math.round(PACK_DISCOUNT * 100)} % supplémentaires sur le pack.</p>
        <div className="mt-8 rounded-[24px] bg-paper p-5">
          <p className="mb-3 text-[14px] font-semibold">{shown ? `Logo appliqué : ${shown.name}` : 'Choisissez un logo pour voir les packs personnalisés'}</p>
          <LogoPicker />
        </div>
      </section>

      <div className="container-fb mt-16 space-y-20">
        {PACKS.map((pack) => {
          const items = pack.items.map((i) => ({ ...i, p: productBySlug(i.slug)! })).filter((i) => i.p);
          const lines = items.map((i) => quickItem(i.p, i.color && i.p.colors.includes(i.color) ? i.color : i.p.colors[0], shown, i.qty, pack.id));
          const qty = lines.reduce((s, l) => s + l.qty, 0);
          const gross = lines.reduce((s, l) => s + l.unit * l.qty, 0);
          const tier = tierFor(qty);
          const net = gross * (1 - tier.current.discount) * (1 - PACK_DISCOUNT);
          return (
            <section key={pack.id} id={pack.id} className="scroll-mt-32" aria-labelledby={`${pack.id}-h`}>
              <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
                <div>
                  <p className="text-[14px] text-mute">{pack.audience}</p>
                  <h2 id={`${pack.id}-h`} className="h2 mt-1">
                    {pack.name}
                  </h2>
                  <p className="mt-3 max-w-[40ch] text-[16px]">{pack.pitch}</p>
                  <ul className="mt-6 space-y-2 text-[14.5px]">
                    {items.map((i) => (
                      <li key={i.slug} className="flex gap-2">
                        <Check size={16} className="mt-0.5 shrink-0 text-cyan" /> {i.qty} × {i.p.name}
                        {i.color && COLORS[i.color] ? <span className="text-mute">, {COLORS[i.color].name.toLowerCase()}</span> : null}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6">
                    <span className="text-[28px] font-semibold tracking-[-0.02em]">{euro(net)}</span> <span className="text-[14px] text-mute">TTC</span>
                  </p>
                  <p className="text-[13px] text-mute">
                    au lieu de {euro(gross)} · {qty} articles, remise quantité et pack incluses{shown ? ', logo compris' : ', sans marquage'}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        lines.forEach((l) => addToCart(l));
                        notify(`${pack.name} ajouté au panier`);
                        setCartOpen(true);
                      }}
                      className="btn btn-dark"
                    >
                      <ShoppingBag size={17} /> Ajouter le pack
                    </button>
                    <Link href={`/devis/?pack=${pack.id}`} className="btn btn-light">
                      Adapter sur devis
                    </Link>
                  </div>
                </div>
                <ul className="grid grid-cols-2 gap-3">
                  {lines.map((l) => (
                    <li key={l.slug} className="relative overflow-hidden rounded-[22px] bg-stone">
                      {l.previews.front && <img src={l.previews.front} alt={`${l.name} du ${pack.name}`} className="mx-auto aspect-square w-[78%] object-contain" />}
                      <span className="absolute bottom-3 left-3 rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold">
                        {l.qty} × {l.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
