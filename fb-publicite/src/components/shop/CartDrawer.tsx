'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { useStore } from '@/lib/store';
import { cartTotals } from '@/lib/pricing-engine';
import { COLORS } from '@/data/products';
import { euro } from '@/config/pricing';
import { TierProgress } from './TierProgress';

export function CartDrawer() {
  const open = useStore((s) => s.cartOpen);
  const setOpen = useStore((s) => s.setCartOpen);
  const cart = useStore((s) => s.cart);
  const remove = useStore((s) => s.removeFromCart);
  const pro = useStore((s) => !!s.account?.pro);
  const t = cartTotals(
    cart.map((c) => ({ unit: c.unit, qty: c.qty, setupFee: c.setupFee, pack: !!c.packId })),
    { pro },
  );
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const on = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', on);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', on);
    };
  }, [open, setOpen]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[78]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Panier"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-0 right-0 top-0 flex w-full max-w-md flex-col bg-white"
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <p className="text-[18px] font-semibold">Panier {t.totalQty > 0 && <span className="text-mute">({t.totalQty})</span>}</p>
              <button onClick={() => setOpen(false)} aria-label="Fermer le panier" className="grid h-10 w-10 place-items-center rounded-full hover:bg-paper">
                <X size={18} />
              </button>
            </div>
            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <ShoppingBag size={36} className="text-soft" />
                <p className="mt-4 text-[17px] font-semibold">Votre panier est vide.</p>
                <p className="mt-1 text-[14px] text-mute">Choisissez un produit et personnalisez-le dans le Design Studio.</p>
                <div className="mt-6 flex gap-2">
                  <Link href="/boutique/produits/" onClick={() => setOpen(false)} className="btn btn-dark btn-sm">
                    Voir les produits
                  </Link>
                  <Link href="/boutique/studio/" onClick={() => setOpen(false)} className="btn btn-light btn-sm">
                    Ouvrir le studio
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="border-b border-line px-6 py-4">
                  <TierProgress qty={t.totalQty} />
                </div>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
                  {cart.map((c) => (
                    <li key={c.id} className="flex gap-4 py-4">
                      <span className="grid h-24 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-paper">
                        {(c.previews.front ?? c.previews.back) && <img src={c.previews.front ?? c.previews.back} alt={`Aperçu ${c.name}`} className="h-full w-full object-contain" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold leading-tight">{c.name}</p>
                        <p className="mt-0.5 text-[13px] text-mute">
                          {COLORS[c.colorId]?.name} · {Object.entries(c.sizes).filter(([, v]) => v > 0).map(([k, v]) => `${k} ×${v}`).join(', ')}
                        </p>
                        <p className="text-[12.5px] text-mute">{c.summary.join(' · ')}</p>
                        <p className="mt-1.5 text-[14px] font-semibold">
                          {c.qty} × {euro(c.unit)}
                        </p>
                      </div>
                      <button onClick={() => remove(c.id)} aria-label={`Retirer ${c.name}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-paper">
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="space-y-1.5 border-t border-line bg-paper px-6 py-5 text-[14px]">
                  <div className="flex justify-between">
                    <span className="text-mute">Sous-total</span>
                    <span>{euro(t.subtotal)}</span>
                  </div>
                  {t.tierDiscount > 0 && (
                    <div className="flex justify-between text-magenta">
                      <span>Remise quantité (−{Math.round(t.tier.current.discount * 100)} %)</span>
                      <span>−{euro(t.tierDiscount)}</span>
                    </div>
                  )}
                  {t.packDiscount > 0 && (
                    <div className="flex justify-between text-magenta">
                      <span>Remise pack</span>
                      <span>−{euro(t.packDiscount)}</span>
                    </div>
                  )}
                  {t.setup > 0 && (
                    <div className="flex justify-between">
                      <span className="text-mute">Mise en carte broderie</span>
                      <span>{euro(t.setup)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1 text-[17px] font-semibold">
                    <span>Total TTC</span>
                    <span>{euro(t.total)}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-3">
                    <Link href="/boutique/panier/" onClick={() => setOpen(false)} className="btn btn-light btn-sm">
                      Voir le panier
                    </Link>
                    {t.tier.needsQuote ? (
                      <Link href="/boutique/panier/?devis=1" onClick={() => setOpen(false)} className="btn btn-dark btn-sm">
                        Demander un devis
                      </Link>
                    ) : (
                      <Link href="/boutique/commande/" onClick={() => setOpen(false)} className="btn btn-dark btn-sm">
                        Commander
                      </Link>
                    )}
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
