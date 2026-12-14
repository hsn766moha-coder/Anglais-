'use client';

import Link from 'next/link';
import { BadgePercent, FileText, Minus, Plus, RotateCcw, Truck, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { COLORS } from '@/data/products';
import { PACKS } from '@/data/content';
import { PRO_ACCOUNT_DISCOUNT, QUANTITY_TIERS, QUOTE_THRESHOLD, euro } from '@/config/pricing';
import { SITE } from '@/config/site';
import { useHydrated, useStore, type CartItem } from '@/lib/store';
import { reorder } from '@/lib/reorder';

export function ProSpace() {
  const hydrated = useHydrated();
  const account = useStore((s) => s.account);
  const setAccount = useStore((s) => s.setAccount);
  const orders = useStore((s) => s.orders);
  const notify = useStore((s) => s.notify);
  const setCartOpen = useStore((s) => s.setCartOpen);

  // Dernière version commandée de chaque article (pour le réassort)
  const lines = useMemo(() => {
    const seen = new Map<string, CartItem>();
    for (const o of orders) for (const it of o.items) {
      const key = `${it.slug}|${it.colorId}|${it.summary.join()}`;
      if (!seen.has(key)) seen.set(key, it);
    }
    return [...seen.values()];
  }, [orders]);
  const [restock, setRestock] = useState<Record<string, Record<string, number>>>({});

  const addRestock = () => {
    const items = lines
      .map((it) => ({ ...it, sizes: restock[it.id] ?? {} }))
      .filter((it) => Object.values(it.sizes).some((v) => v > 0));
    if (!items.length) return notify('Indiquez au moins une quantité');
    reorder(items);
    setRestock({});
    notify('Réassort ajouté au panier');
    setCartOpen(true);
  };

  return (
    <div className="pb-10">
      <section className="container-fb pt-10">
        <div className="grid items-end gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h1 className="display max-w-[14ch]">Équipez toute votre équipe, sans y passer la journée.</h1>
            <p className="lead mt-5 max-w-[52ch]">Artisans, commerces, restaurants, clubs et associations : un espace pour commander vos tenues et supports, réassortir en deux clics et obtenir vos devis.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {hydrated && account?.pro ? (
                <span className="btn btn-light pointer-events-none">Compte pro actif · −{Math.round(PRO_ACCOUNT_DISCOUNT * 100)} %</span>
              ) : (
                <button
                  onClick={() => {
                    if (account) {
                      setAccount({ ...account, pro: true });
                      notify('Avantages pro activés (démonstration)');
                    } else window.location.href = '/boutique/compte/';
                  }}
                  className="btn btn-dark"
                >
                  {account ? 'Activer mon compte pro' : 'Créer un compte pro'}
                </button>
              )}
              <Link href="/devis/?profil=professionnel" className="btn btn-light">
                <FileText size={16} /> Demander un devis
              </Link>
            </div>
          </div>
          <img src="/img/polo-brode-horse-power.webp" alt="Polo brodé Horse Power Garage réalisé par FB Publicité" className="aspect-[4/3] w-full rounded-[28px] object-cover" />
        </div>
      </section>

      <section className="container-fb mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Avantages professionnels">
        {[
          [BadgePercent, 'Tarifs dégressifs', `Jusqu’à −${Math.round(QUANTITY_TIERS[QUANTITY_TIERS.length - 1].discount * 100)} % calculés sur tout le panier, plus −${Math.round(PRO_ACCOUNT_DISCOUNT * 100)} % avec le compte pro.`],
          [RotateCcw, 'Réassort express', 'Vos tenues restent enregistrées : complétez une taille ou un nouvel arrivant sans tout refaire.'],
          [FileText, 'Devis et virement', `Panier transformable en devis, paiement par virement. Sur devis dès ${QUOTE_THRESHOLD} pièces.`],
          [Truck, 'Retrait à Béziers', `Retrait gratuit à l’atelier ou livraison partout en France.`],
        ].map(([Icon, t, d]) => {
          const I = Icon as typeof BadgePercent;
          return (
            <div key={t as string} className="rounded-[24px] bg-paper p-6">
              <I size={22} />
              <p className="mt-5 text-[17px] font-semibold">{t as string}</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-mute">{d as string}</p>
            </div>
          );
        })}
      </section>

      <section id="reassort" className="container-fb mt-24 scroll-mt-32" aria-labelledby="re-h">
        <h2 id="re-h" className="h2">
          Réassort rapide
        </h2>
        <p className="lead mt-2 max-w-[58ch]">Les articles déjà commandés, avec le même marquage et la même couleur. Indiquez seulement les tailles à compléter.</p>
        {!hydrated ? null : lines.length === 0 ? (
          <div className="mt-8 rounded-[24px] border border-dashed border-line p-8">
            <p className="font-semibold">Aucune commande passée dans cette démonstration.</p>
            <p className="mt-1 text-[14px] text-mute">Passez une commande test : elle apparaîtra ici, prête à être réassortie.</p>
            <Link href="/boutique/packs/" className="btn btn-dark btn-sm mt-5">
              Commencer par un pack
            </Link>
          </div>
        ) : (
          <>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {lines.map((it) => (
                <li key={it.id} className="flex flex-wrap items-center gap-4 py-4">
                  <span className="h-20 w-16 shrink-0 overflow-hidden rounded-[14px] bg-stone">{(it.previews.front ?? it.previews.back) && <img src={it.previews.front ?? it.previews.back} alt="" className="h-full w-full object-contain" />}</span>
                  <span className="min-w-[180px] flex-1">
                    <span className="block font-semibold">{it.name}</span>
                    <span className="text-[13px] text-mute">
                      {COLORS[it.colorId]?.name} · {it.summary.join(' · ')} · {euro(it.unit)}
                    </span>
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    {Object.keys(it.sizes).map((s) => {
                      const v = restock[it.id]?.[s] ?? 0;
                      const set = (n: number) => setRestock((r) => ({ ...r, [it.id]: { ...(r[it.id] ?? {}), [s]: Math.max(0, n) } }));
                      return (
                        <span key={s} className="flex items-center gap-1 rounded-full border border-line py-1 pl-3 pr-1 text-[13px]">
                          <span className="font-semibold">{s}</span>
                          <button aria-label={`Moins ${s}`} onClick={() => set(v - 1)} className="grid h-6 w-6 place-items-center rounded-full bg-paper">
                            <Minus size={11} />
                          </button>
                          <span className="w-6 text-center tabular-nums">{v}</span>
                          <button aria-label={`Plus ${s}`} onClick={() => set(v + 1)} className="grid h-6 w-6 place-items-center rounded-full bg-paper">
                            <Plus size={11} />
                          </button>
                        </span>
                      );
                    })}
                  </span>
                </li>
              ))}
            </ul>
            <button onClick={addRestock} className="btn btn-dark mt-6">
              <RotateCcw size={16} /> Ajouter le réassort au panier
            </button>
          </>
        )}
      </section>

      <section className="container-fb mt-24" aria-labelledby="tiers-h">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 id="tiers-h" className="h2">
              Plus vous commandez, moins vous payez
            </h2>
            <p className="lead mt-2">La remise se calcule sur le total d’articles du panier, toutes références confondues : un t-shirt et une casquette comptent pareil.</p>
            <p className="mt-4 text-[13px] text-mute">Tarifs de démonstration, à valider par FB Publicité.</p>
          </div>
          <table className="w-full text-[15px]">
            <caption className="sr-only">Paliers de remise</caption>
            <tbody>
              {QUANTITY_TIERS.map((t) => (
                <tr key={t.min} className="border-b border-line">
                  <th scope="row" className="py-3.5 text-left font-medium">
                    {t.label}
                  </th>
                  <td className="py-3.5 text-right font-semibold">{t.discount ? `−${Math.round(t.discount * 100)} %` : 'Prix catalogue'}</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="py-3.5 text-left font-medium">
                  {QUOTE_THRESHOLD} articles et plus
                </th>
                <td className="py-3.5 text-right font-semibold">Devis personnalisé</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="container-fb mt-24" aria-labelledby="packs-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="packs-h" className="h2">
            Des packs prêts à commander
          </h2>
          <Link href="/boutique/packs/" className="btn btn-light btn-sm">
            Voir les packs
          </Link>
        </div>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PACKS.map((p) => (
            <li key={p.id}>
              <Link href={`/boutique/packs/#${p.id}`} className="block h-full rounded-[22px] border border-line p-5 transition hover:border-carbon">
                <Users size={19} />
                <p className="mt-4 font-semibold">{p.name}</p>
                <p className="text-[13.5px] text-mute">{p.audience}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-fb mt-24">
        <div className="rounded-[28px] bg-carbon p-8 text-white sm:p-12">
          <p className="h2 max-w-[22ch]">Un projet particulier ? Parlons-en de vive voix.</p>
          <p className="mt-3 max-w-[52ch] text-white/70">L’atelier vous conseille sur la technique, les textiles et les délais.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={SITE.phones[0].href} className="btn bg-white text-carbon">
              Appeler le {SITE.phones[0].display}
            </a>
            <a href={`mailto:${SITE.email}`} className="btn border border-white/25 hover:bg-white/10">
              {SITE.email}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
