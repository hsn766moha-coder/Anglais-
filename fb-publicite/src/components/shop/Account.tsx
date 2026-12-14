'use client';

import Link from 'next/link';
import { Heart, LogOut, Package, Palette, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { COLORS, productBySlug } from '@/data/products';
import { euro } from '@/config/pricing';
import { useHydrated, useStore } from '@/lib/store';
import { reorder } from '@/lib/reorder';
import { ProductCard } from './ProductCard';

type Tab = 'creations' | 'commandes' | 'favoris' | 'profil';

export function Account() {
  const hydrated = useHydrated();
  const account = useStore((s) => s.account);
  const setAccount = useStore((s) => s.setAccount);
  const designs = useStore((s) => s.designs);
  const deleteDesign = useStore((s) => s.deleteDesign);
  const orders = useStore((s) => s.orders);
  const favorites = useStore((s) => s.favorites);
  const notify = useStore((s) => s.notify);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const [tab, setTab] = useState<Tab>('creations');
  const [form, setForm] = useState({ name: '', email: '', company: '', pro: false, siret: '' });
  const [err, setErr] = useState('');

  if (!hydrated) return <div className="container-fb min-h-[60vh]" aria-busy="true" />;

  if (!account)
    return (
      <div className="container-fb grid gap-12 pb-12 pt-10 lg:grid-cols-2">
        <div>
          <h1 className="h1">Votre espace client</h1>
          <p className="lead mt-3 max-w-[46ch]">Retrouvez vos créations enregistrées, suivez vos commandes et recommandez en un clic.</p>
          <ul className="mt-8 space-y-3 text-[15px]">
            <li className="flex gap-3">
              <Palette size={19} className="text-magenta" /> Créations du Design Studio sauvegardées
            </li>
            <li className="flex gap-3">
              <Package size={19} className="text-cyan" /> Historique et suivi des commandes, BAT
            </li>
            <li className="flex gap-3">
              <RotateCcw size={19} className="text-carbon" /> Réassort : recommandez les mêmes tenues en 2 clics
            </li>
          </ul>
          <p className="mt-8 text-[13px] text-mute">Démonstration : le compte est simulé et stocké uniquement dans ce navigateur.</p>
        </div>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) return setErr('Indiquez votre nom et une adresse e-mail valide.');
            if (form.pro && !/^\d{14}$/.test(form.siret.replace(/\s/g, ''))) return setErr('Le SIRET comporte 14 chiffres.');
            setAccount({ name: form.name.trim(), email: form.email.trim(), company: form.company.trim() || undefined, pro: form.pro, siret: form.pro ? form.siret.replace(/\s/g, '') : undefined });
            notify(form.pro ? 'Compte professionnel créé' : 'Bienvenue dans votre espace');
          }}
          className="rounded-[28px] bg-paper p-6 sm:p-8"
        >
          <p className="text-[18px] font-semibold">Se connecter ou créer un compte</p>
          <div className="mt-5 space-y-3">
            <div>
              <label className="label" htmlFor="a-name">
                Nom et prénom
              </label>
              <input id="a-name" className="field" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="a-mail">
                E-mail
              </label>
              <input id="a-mail" type="email" className="field" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="a-co">
                Société ou association (facultatif)
              </label>
              <input id="a-co" className="field" autoComplete="organization" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </div>
            <label className="flex items-center gap-3 pt-1 text-[14.5px]">
              <input type="checkbox" checked={form.pro} onChange={(e) => setForm({ ...form, pro: e.target.checked })} className="accent-carbon" />
              Je suis un professionnel (−5 % supplémentaires, paiement par virement)
            </label>
            {form.pro && (
              <div>
                <label className="label" htmlFor="a-siret">
                  SIRET
                </label>
                <input id="a-siret" inputMode="numeric" className="field" value={form.siret} onChange={(e) => setForm({ ...form, siret: e.target.value })} placeholder="14 chiffres" />
              </div>
            )}
            {err && (
              <p role="alert" className="text-[13px] font-medium text-magenta">
                {err}
              </p>
            )}
            <button className="btn btn-dark mt-2 w-full">Accéder à mon espace</button>
          </div>
        </form>
      </div>
    );

  const tabs: [Tab, string, number][] = [
    ['creations', 'Mes créations', designs.length],
    ['commandes', 'Commandes', orders.length],
    ['favoris', 'Favoris', favorites.length],
    ['profil', 'Profil', 0],
  ];

  return (
    <div className="container-fb pb-12 pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[14px] text-mute">{account.company ?? 'Espace client'}</p>
          <h1 className="h1">Bonjour {account.name.split(' ')[0]}</h1>
        </div>
        <div className="flex items-center gap-2">
          {account.pro && <span className="rounded-full bg-carbon px-3 py-1.5 text-[12.5px] font-semibold text-white">Compte pro · −5 %</span>}
          <button
            onClick={() => {
              setAccount(null);
              notify('Vous êtes déconnecté');
            }}
            className="btn btn-ghost btn-sm"
          >
            <LogOut size={15} /> Déconnexion
          </button>
        </div>
      </div>
      <div role="tablist" aria-label="Sections du compte" className="hide-scrollbar mt-8 flex gap-2 overflow-x-auto border-b border-line">
        {tabs.map(([k, l, n]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`-mb-px shrink-0 border-b-2 px-3 pb-3 text-[15px] font-semibold transition ${tab === k ? 'border-carbon' : 'border-transparent text-mute hover:text-carbon'}`}>
            {l} {n > 0 && <span className="ml-1 text-[12px] text-mute">{n}</span>}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'creations' &&
          (designs.length ? (
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {designs.map((d) => {
                const p = productBySlug(d.slug);
                return (
                  <li key={d.id}>
                    <Link href={`/boutique/studio/?design=${d.id}`} className="block overflow-hidden rounded-[20px] bg-stone">
                      {d.preview ? <img src={d.preview} alt={d.name} className="aspect-[6/7] w-full object-contain" /> : <div className="aspect-[6/7]" />}
                    </Link>
                    <p className="mt-2 truncate text-[14.5px] font-semibold">{d.name}</p>
                    <p className="text-[12.5px] text-mute">
                      {p?.name} · {COLORS[d.colorId]?.name} · {new Date(d.updatedAt).toLocaleDateString('fr-FR')}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <Link href={`/boutique/studio/?design=${d.id}`} className="btn btn-light btn-sm flex-1">
                        Ouvrir
                      </Link>
                      <button onClick={() => deleteDesign(d.id)} aria-label={`Supprimer ${d.name}`} className="btn btn-ghost btn-sm">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty icon={<Palette size={30} />} title="Aucune création enregistrée" text="Dans le Design Studio, cliquez sur « Enregistrer » pour retrouver vos créations ici." href="/boutique/studio/" cta="Ouvrir le studio" />
          ))}

        {tab === 'commandes' &&
          (orders.length ? (
            <ul className="space-y-4">
              {orders.map((o) => (
                <li key={o.id} className="rounded-[22px] border border-line p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[16px] font-semibold">
                        {o.id} <span className="ml-2 rounded-full bg-jaune/40 px-2.5 py-0.5 text-[12px] font-semibold">{o.status}</span>
                      </p>
                      <p className="text-[13px] text-mute">
                        {new Date(o.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} · {o.shipping} · réf. {o.reference}
                      </p>
                    </div>
                    <p className="text-[17px] font-semibold">{euro(o.total)}</p>
                  </div>
                  <ul className="mt-4 flex flex-wrap gap-3">
                    {o.items.map((it) => (
                      <li key={it.id} className="flex items-center gap-2 rounded-[14px] bg-paper p-2 pr-3 text-[13px]">
                        <span className="h-12 w-10 overflow-hidden rounded-[10px] bg-stone">{(it.previews.front ?? it.previews.back) && <img src={it.previews.front ?? it.previews.back} alt="" className="h-full w-full object-contain" />}</span>
                        <span>
                          <span className="block font-semibold">{it.name}</span>
                          <span className="text-mute">{it.qty} pc</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        reorder(o.items);
                        notify('Commande remise dans le panier');
                        setCartOpen(true);
                      }}
                      className="btn btn-dark btn-sm"
                    >
                      <RotateCcw size={14} /> Recommander à l’identique
                    </button>
                    <Link href="/boutique/pro/#reassort" className="btn btn-light btn-sm">
                      Réassort partiel
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={<Package size={30} />} title="Aucune commande pour l’instant" text="Vos commandes et leur statut (BAT, production, expédition) s’afficheront ici." href="/boutique/produits/" cta="Voir les produits" />
          ))}

        {tab === 'favoris' &&
          (favorites.length ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4">
              {favorites.map((s) => {
                const p = productBySlug(s);
                return p ? <ProductCard key={s} p={p} /> : null;
              })}
            </div>
          ) : (
            <Empty icon={<Heart size={30} />} title="Aucun favori" text="Touchez le cœur d’un produit pour le retrouver ici." href="/boutique/produits/" cta="Parcourir la boutique" />
          ))}

        {tab === 'profil' && (
          <dl className="max-w-lg divide-y divide-line rounded-[22px] border border-line px-5">
            {[
              ['Nom', account.name],
              ['E-mail', account.email],
              ['Société', account.company ?? '—'],
              ['Type de compte', account.pro ? 'Professionnel' : 'Particulier'],
              ['SIRET', account.siret ?? '—'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3.5 text-[14.5px]">
                <dt className="text-mute">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}

function Empty({ icon, title, text, href, cta }: { icon: React.ReactNode; title: string; text: string; href: string; cta: string }) {
  return (
    <div className="rounded-[26px] bg-paper px-6 py-14 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white text-soft">{icon}</span>
      <p className="mt-4 text-[17px] font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-[42ch] text-[14px] text-mute">{text}</p>
      <Link href={href} className="btn btn-dark btn-sm mt-6">
        {cta}
      </Link>
    </div>
  );
}
