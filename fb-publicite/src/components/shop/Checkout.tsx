'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, Lock, Loader2, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { SHIPPING, euro } from '@/config/pricing';
import { SITE } from '@/config/site';
import { COLORS } from '@/data/products';
import { useHydrated, useStore, type Order } from '@/lib/store';
import { PAYMENT_METHODS, paymentProvider, type PaymentMethod } from '@/lib/payments';
import { CartTotals, useCartTotals, type ShippingId } from './CartTotals';

const STEPS = ['Coordonnées', 'Livraison', 'Paiement'];

export function Checkout() {
  const hydrated = useHydrated();
  const cart = useStore((s) => s.cart);
  const account = useStore((s) => s.account);
  const placeOrder = useStore((s) => s.placeOrder);
  const clearCart = useStore((s) => s.clearCart);
  const [step, setStep] = useState(0);
  const [info, setInfo] = useState({ name: account?.name ?? '', email: account?.email ?? '', phone: '', company: account?.company ?? '', address: '', zip: '', city: '', reference: '' });
  const [shipping, setShipping] = useState<ShippingId>('pickup');
  const [method, setMethod] = useState<PaymentMethod>('carte');
  const [accept, setAccept] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState<Order | null>(null);
  const t = useCartTotals(shipping);
  const lines = cart.filter((c) => c.qty > 0);

  if (!hydrated) return <div className="container-fb min-h-[60vh]" aria-busy="true" />;

  if (done)
    return (
      <div className="container-fb max-w-3xl py-16">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid h-16 w-16 place-items-center rounded-full bg-carbon text-white">
          <Check size={30} />
        </motion.div>
        <h1 className="h1 mt-6">Merci, votre commande {done.id} est enregistrée.</h1>
        <p className="lead mt-3">Démonstration : aucun paiement réel n’a été effectué et aucune commande n’a été transmise à l’atelier.</p>
        <ol className="mt-10 space-y-5">
          {[
            ['BAT sous 24 h ouvrées', 'L’atelier vérifie vos fichiers et vous envoie un bon à tirer à valider.'],
            ['Production', 'Après validation, comptez 5 à 7 jours ouvrés selon la technique et la quantité.'],
            [done.shipping, shipping === 'pickup' ? `${SITE.address.street}, ${SITE.address.postalCode} ${SITE.address.city}.` : 'Vous recevez le numéro de suivi par e-mail.'],
          ].map(([a, b], i) => (
            <li key={a} className="flex gap-4">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-[14px] font-semibold">{i + 1}</span>
              <span>
                <span className="block font-semibold">{a}</span>
                <span className="text-mute">{b}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/boutique/compte/" className="btn btn-dark">
            Suivre ma commande
          </Link>
          <Link href="/boutique/" className="btn btn-light">
            Retour à la boutique
          </Link>
        </div>
      </div>
    );

  if (!lines.length)
    return (
      <div className="container-fb py-20 text-center">
        <h1 className="h1">Aucun article à commander</h1>
        <Link href="/boutique/produits/" className="btn btn-dark mt-8">
          Voir les produits
        </Link>
      </div>
    );

  const validate = () => {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (!info.name.trim()) e.name = 'Indiquez votre nom.';
      if (!/^\S+@\S+\.\S+$/.test(info.email)) e.email = 'Adresse e-mail invalide.';
      if (info.phone && !/^[\d\s+().-]{8,}$/.test(info.phone)) e.phone = 'Numéro de téléphone invalide.';
    }
    if (step === 1 && shipping !== 'pickup') {
      if (!info.address.trim()) e.address = 'Indiquez l’adresse de livraison.';
      if (!/^\d{5}$/.test(info.zip)) e.zip = 'Code postal à 5 chiffres.';
      if (!info.city.trim()) e.city = 'Indiquez la ville.';
    }
    if (step === 2 && !accept) e.accept = 'Validez les conditions pour continuer.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const next = async () => {
    if (!validate()) return;
    if (step < 2) return setStep(step + 1);
    setPaying(true);
    const res = await paymentProvider.pay({ items: lines, total: t.total, email: info.email, method });
    setPaying(false);
    if (!res.ok) {
      setErrors({ accept: res.message });
      return;
    }
    const order = placeOrder({ items: lines, total: t.total, shipping: SHIPPING[shipping].label, reference: info.reference || res.reference });
    clearCart();
    setDone(order);
    window.scrollTo({ top: 0 });
  };

  const F = ({ id, label, type = 'text', auto, half }: { id: keyof typeof info; label: string; type?: string; auto?: string; half?: boolean }) => (
    <div className={half ? '' : 'sm:col-span-2'}>
      <label className="label" htmlFor={`co-${id}`}>
        {label}
      </label>
      <input
        id={`co-${id}`}
        type={type}
        autoComplete={auto}
        className="field"
        value={info[id]}
        aria-invalid={!!errors[id]}
        aria-describedby={errors[id] ? `co-${id}-err` : undefined}
        onChange={(e) => setInfo((s) => ({ ...s, [id]: e.target.value }))}
      />
      {errors[id] && (
        <p id={`co-${id}-err`} className="mt-1 text-[13px] font-medium text-magenta">
          {errors[id]}
        </p>
      )}
    </div>
  );

  return (
    <div className="container-fb pb-12 pt-8">
      <Link href="/boutique/panier/" className="inline-flex items-center gap-1 text-[14px] text-mute hover:text-carbon">
        <ChevronLeft size={16} /> Panier
      </Link>
      <h1 className="h1 mt-3">Commande</h1>
      <ol className="mt-6 flex gap-2" aria-label="Étapes">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? 'step' : undefined} className={`flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-semibold ${i === step ? 'bg-carbon text-white' : i < step ? 'bg-paper' : 'text-mute'}`}>
            {i < step ? <Check size={14} /> : <span>{i + 1}</span>} {s}
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
          noValidate
        >
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.22 }}>
              {step === 0 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {F({ id: 'name', label: 'Nom et prénom', auto: 'name' })}
                  {F({ id: 'email', label: 'E-mail', type: 'email', auto: 'email', half: true })}
                  {F({ id: 'phone', label: 'Téléphone (facultatif)', type: 'tel', auto: 'tel', half: true })}
                  {F({ id: 'company', label: 'Société ou association (facultatif)', auto: 'organization', half: true })}
                  {F({ id: 'reference', label: 'Votre référence interne (facultatif)', half: true })}
                </div>
              )}
              {step === 1 && (
                <div>
                  <fieldset className="space-y-2.5">
                    <legend className="mb-3 text-[15px] font-semibold">Mode de livraison</legend>
                    {(['pickup', 'colissimo', 'pro'] as ShippingId[]).map((s) => (
                      <label key={s} className={`flex cursor-pointer items-center gap-4 rounded-[18px] border p-4 transition ${shipping === s ? 'border-carbon bg-paper' : 'border-line'}`}>
                        <input type="radio" name="ship" checked={shipping === s} onChange={() => setShipping(s)} className="accent-carbon" />
                        <span className="flex-1">
                          <span className="block font-semibold">{SHIPPING[s].label}</span>
                          <span className="text-[13px] text-mute">{SHIPPING[s].delay}</span>
                        </span>
                        <span className="font-semibold">{SHIPPING[s].price === 0 ? 'Gratuit' : s === 'colissimo' ? `${euro(SHIPPING[s].price)} · offert dès ${SHIPPING.freeFrom} €` : euro(SHIPPING[s].price)}</span>
                      </label>
                    ))}
                  </fieldset>
                  {shipping === 'pickup' ? (
                    <p className="mt-5 text-[14px] text-mute">
                      Retrait au {SITE.address.street}, {SITE.address.postalCode} {SITE.address.city}, aux horaires d’ouverture.
                    </p>
                  ) : (
                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      {F({ id: 'address', label: 'Adresse', auto: 'street-address' })}
                      {F({ id: 'zip', label: 'Code postal', auto: 'postal-code', half: true })}
                      {F({ id: 'city', label: 'Ville', auto: 'address-level2', half: true })}
                    </div>
                  )}
                </div>
              )}
              {step === 2 && (
                <div>
                  <div className="flex gap-3 rounded-[18px] bg-jaune/25 p-4 text-[14px]">
                    <ShieldCheck size={20} className="shrink-0" />
                    <p>
                      <strong>Paiement simulé.</strong> Cette démonstration ne demande aucune donnée bancaire. Le site final utilisera Stripe : vous serez redirigé vers une page de paiement sécurisée.
                    </p>
                  </div>
                  <fieldset className="mt-6 space-y-2.5">
                    <legend className="mb-3 text-[15px] font-semibold">Moyen de paiement</legend>
                    {PAYMENT_METHODS.filter((m) => m.id !== 'atelier' || shipping === 'pickup').map((m) => (
                      <label key={m.id} className={`flex cursor-pointer items-center gap-4 rounded-[18px] border p-4 transition ${method === m.id ? 'border-carbon bg-paper' : 'border-line'}`}>
                        <input type="radio" name="pay" checked={method === m.id} onChange={() => setMethod(m.id)} className="accent-carbon" />
                        <span>
                          <span className="block font-semibold">{m.label}</span>
                          <span className="text-[13px] text-mute">{m.hint}</span>
                        </span>
                      </label>
                    ))}
                  </fieldset>
                  <label className="mt-6 flex items-start gap-3 text-[14px]">
                    <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} className="mt-1 accent-carbon" aria-describedby={errors.accept ? 'acc-err' : undefined} />
                    <span>J’ai compris que la production démarre après validation du BAT et j’accepte les conditions de vente (démonstration).</span>
                  </label>
                  {errors.accept && (
                    <p id="acc-err" role="alert" className="mt-1 text-[13px] font-medium text-magenta">
                      {errors.accept}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex gap-3">
            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)} className="btn btn-light">
                Retour
              </button>
            )}
            <button type="submit" disabled={paying} className="btn btn-dark min-w-[220px]">
              {paying ? (
                <>
                  <Loader2 size={17} className="animate-spin" /> Paiement en cours…
                </>
              ) : step < 2 ? (
                'Continuer'
              ) : (
                <>
                  <Lock size={16} /> Payer {euro(t.total)}
                </>
              )}
            </button>
          </div>
        </form>

        <aside className="lg:sticky lg:top-36 lg:self-start">
          <div className="rounded-[26px] border border-line p-6">
            <p className="text-[15px] font-semibold">Récapitulatif</p>
            <ul className="mt-4 space-y-3">
              {lines.map((c) => (
                <li key={c.id} className="flex gap-3">
                  <span className="h-16 w-14 shrink-0 overflow-hidden rounded-[12px] bg-stone">{(c.previews.front ?? c.previews.back) && <img src={c.previews.front ?? c.previews.back} alt="" className="h-full w-full object-contain" />}</span>
                  <span className="min-w-0 flex-1 text-[13.5px]">
                    <span className="block truncate font-semibold">{c.name}</span>
                    <span className="block text-mute">
                      {COLORS[c.colorId]?.name} · {c.qty} pc
                    </span>
                  </span>
                  <span className="text-[13.5px] font-semibold">{euro(c.unit * c.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-line pt-5">
              <CartTotals shipping={shipping} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
