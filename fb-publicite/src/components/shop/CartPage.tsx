'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FileText, Printer, ShoppingBag, Check } from 'lucide-react';
import { useState } from 'react';
import { QUOTE_THRESHOLD, PRICING_DISCLAIMER } from '@/config/pricing';
import { SITE } from '@/config/site';
import { useHydrated, useStore } from '@/lib/store';
import { CartLines } from './CartLines';
import { CartTotals, useCartTotals } from './CartTotals';
import { TierProgress } from './TierProgress';
import { Recommendations } from './Recommendations';

export function CartPage() {
  const hydrated = useHydrated();
  const cart = useStore((s) => s.cart);
  const account = useStore((s) => s.account);
  const params = useSearchParams();
  const router = useRouter();
  const quote = params.get('devis') === '1';
  const t = useCartTotals();
  const [sent, setSent] = useState<string | null>(null);
  const [form, setForm] = useState({ name: account?.name ?? '', email: account?.email ?? '', company: account?.company ?? '', phone: '', deadline: '', message: '' });
  const [err, setErr] = useState('');

  if (!hydrated) return <div className="container-fb min-h-[50vh] pt-10" aria-busy="true" />;

  if (!cart.length && !sent)
    return (
      <div className="container-fb py-20 text-center">
        <ShoppingBag size={40} className="mx-auto text-soft" />
        <h1 className="h1 mt-5">Votre panier est vide</h1>
        <p className="lead mx-auto mt-3 max-w-[44ch]">Choisissez un produit, posez votre logo dans le Design Studio et retrouvez-le ici.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/boutique/produits/" className="btn btn-dark">
            Voir les produits
          </Link>
          <Link href="/boutique/studio/" className="btn btn-light">
            Ouvrir le studio
          </Link>
        </div>
      </div>
    );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) {
      setErr('Indiquez votre nom et une adresse e-mail valide.');
      return;
    }
    setErr('');
    setSent(`DEV-${Date.now().toString().slice(-6)}`);
  };

  return (
    <div className="container-fb pb-10 pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="h1">{quote ? 'Votre demande de devis' : 'Panier'}</h1>
          <p className="mt-2 text-mute">
            {t.totalQty} article{t.totalQty > 1 ? 's' : ''} · {cart.length} référence{cart.length > 1 ? 's' : ''}
          </p>
        </div>
        {quote ? (
          <button onClick={() => router.push('/boutique/panier/')} className="btn btn-ghost btn-sm">
            Revenir au panier
          </button>
        ) : (
          <button onClick={() => router.push('/boutique/panier/?devis=1')} className="btn btn-light btn-sm">
            <FileText size={15} /> Transformer en devis
          </button>
        )}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px]">
        <div>
          {!quote && (
            <div className="mb-6 rounded-[20px] bg-paper p-5">
              <TierProgress qty={t.totalQty} />
            </div>
          )}
          {quote && (
            <div className="mb-6 hidden print:block">
              <p className="text-[20px] font-semibold">
                {SITE.name} · Récapitulatif de demande de devis {sent ?? ''}
              </p>
              <p className="text-[13px]">
                {SITE.address.street}, {SITE.address.postalCode} {SITE.address.city} · {SITE.phones[0].display} · {SITE.email}
              </p>
            </div>
          )}
          <CartLines editable={!sent} />
          {!quote && <Recommendations />}
        </div>

        <aside className="lg:sticky lg:top-36 lg:self-start">
          <div className="rounded-[26px] border border-line p-6">
            <CartTotals />
            {!quote ? (
              <div className="mt-6 space-y-2.5">
                {t.tier.needsQuote ? (
                  <>
                    <p className="text-[13.5px]">À partir de {QUOTE_THRESHOLD} articles, l’atelier vous établit un devis sur mesure.</p>
                    <Link href="/boutique/panier/?devis=1" className="btn btn-dark w-full">
                      Demander mon devis
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/boutique/commande/" className={`btn btn-dark w-full ${t.totalQty === 0 ? 'pointer-events-none opacity-40' : ''}`}>
                      Commander
                    </Link>
                    <Link href="/boutique/panier/?devis=1" className="btn btn-light w-full">
                      Recevoir un devis PDF à la place
                    </Link>
                  </>
                )}
                <p className="pt-2 text-[12px] leading-snug text-mute">{PRICING_DISCLAIMER} Chaque commande est validée par un BAT avant production.</p>
              </div>
            ) : sent ? (
              <div className="mt-6" role="status">
                <p className="flex items-center gap-2 text-[17px] font-semibold">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-carbon text-white">
                    <Check size={15} />
                  </span>
                  Demande {sent} transmise
                </p>
                <p className="mt-2 text-[14px] text-mute">Simulation : dans le site final, l’atelier reçoit ce récapitulatif avec vos fichiers et vous répond sous 24 h ouvrées.</p>
                <button onClick={() => window.print()} className="btn btn-light mt-4 w-full">
                  <Printer size={16} /> Imprimer ou enregistrer en PDF
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-6 space-y-3 print:hidden" noValidate>
                <div>
                  <label className="label" htmlFor="q-name">
                    Nom et prénom
                  </label>
                  <input id="q-name" className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" required />
                </div>
                <div>
                  <label className="label" htmlFor="q-mail">
                    E-mail
                  </label>
                  <input id="q-mail" type="email" className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label" htmlFor="q-co">
                      Société (facultatif)
                    </label>
                    <input id="q-co" className="field" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} autoComplete="organization" />
                  </div>
                  <div>
                    <label className="label" htmlFor="q-tel">
                      Téléphone
                    </label>
                    <input id="q-tel" type="tel" className="field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="q-date">
                    Date souhaitée
                  </label>
                  <input id="q-date" type="date" className="field" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
                </div>
                <div>
                  <label className="label" htmlFor="q-msg">
                    Précisions
                  </label>
                  <textarea id="q-msg" rows={3} className="field !h-auto py-3" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                </div>
                {err && (
                  <p role="alert" className="text-[13px] font-medium text-magenta">
                    {err}
                  </p>
                )}
                <button className="btn btn-dark w-full">Envoyer la demande de devis</button>
                <button type="button" onClick={() => window.print()} className="btn btn-ghost w-full">
                  <Printer size={16} /> Imprimer le récapitulatif
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
