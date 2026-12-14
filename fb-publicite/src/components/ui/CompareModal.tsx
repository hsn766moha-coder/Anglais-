'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Check, Minus, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

const ROWS: { label: string; vitrine: boolean | string; shop: boolean | string }[] = [
  { label: 'Présentation de l’atelier et du savoir-faire', vitrine: true, shop: true },
  { label: 'Pages dédiées à chaque prestation', vitrine: true, shop: true },
  { label: 'Galerie de réalisations filtrable', vitrine: true, shop: true },
  { label: 'Référencement local (Béziers, Hérault)', vitrine: true, shop: true },
  { label: 'Demande de devis avec import du logo', vitrine: true, shop: true },
  { label: 'Catalogue produits', vitrine: 'Consultable', shop: 'Avec prix et commande' },
  { label: 'Personnalisation en ligne (FBP Design Studio)', vitrine: false, shop: true },
  { label: 'Prix calculés automatiquement, remises par quantité', vitrine: false, shop: true },
  { label: 'Panier, commande et paiement en ligne', vitrine: false, shop: true },
  { label: 'Compte client : créations, favoris, historique', vitrine: false, shop: true },
  { label: 'Espace pro : réassort, packs métiers, devis', vitrine: false, shop: true },
  { label: 'Ventes possibles 24 h/24, 7 j/7', vitrine: false, shop: true },
];

function Cell({ v }: { v: boolean | string }) {
  if (typeof v === 'string') return <span className="text-[13px] font-semibold">{v}</span>;
  return v ? (
    <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-carbon text-white">
      <Check size={14} strokeWidth={3} />
    </span>
  ) : (
    <Minus size={16} className="text-soft" aria-label="Non inclus" />
  );
}

export function CompareModal({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (m: 'vitrine' | 'shop') => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    setTimeout(() => ref.current?.focus(), 50);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="compare-title"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-[28px] bg-paper outline-none sm:rounded-[28px]"
          >
            <button onClick={onClose} aria-label="Fermer" className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white hover:bg-stone">
              <X size={18} />
            </button>
            <div className="p-6 sm:p-10">
              <div className="thread mb-6 h-[3px] w-16 rounded-full" />
              <h2 id="compare-title" className="h2 max-w-xl">
                Deux façons de faire grandir l’atelier en ligne.
              </h2>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                <div className="rounded-3xl bg-white p-6">
                  <p className="text-sm font-semibold text-mute">Site vitrine</p>
                  <p className="h3 mt-2">Présenter, rassurer, générer des demandes de devis.</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-mute">
                    Il valorise le savoir-faire de l’atelier, ses réalisations et ses techniques, et transforme les visiteurs en demandes
                    qualifiées, logo joint.
                  </p>
                  <button onClick={() => onPick('vitrine')} className="btn btn-light btn-sm mt-5">
                    Voir le site vitrine
                  </button>
                </div>
                <div className="rounded-3xl bg-carbon p-6 text-white">
                  <p className="text-sm font-semibold text-white/60">Site e-commerce</p>
                  <p className="h3 mt-2">Tout le site vitrine, plus la vente en ligne.</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-white/70">
                    Les clients personnalisent eux-mêmes leurs produits, voient le prix en direct et commandent. Une partie des commandes
                    s’automatise et les professionnels recommandent en quelques clics.
                  </p>
                  <button onClick={() => onPick('shop')} className="btn btn-sm mt-5 bg-white text-carbon hover:bg-paper">
                    Voir la boutique
                  </button>
                </div>
              </div>
              <div className="mt-8 overflow-hidden rounded-3xl bg-white">
                <table className="w-full text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-line text-[13px] text-mute">
                      <th className="px-5 py-4 font-semibold">Fonctionnalité</th>
                      <th className="w-28 px-3 py-4 text-center font-semibold sm:w-36">Vitrine</th>
                      <th className="w-28 px-3 py-4 text-center font-semibold sm:w-36">E-commerce</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ROWS.map((r) => (
                      <tr key={r.label} className="border-b border-line/70 last:border-0">
                        <td className="px-5 py-3.5">{r.label}</td>
                        <td className="px-3 py-3.5 text-center">
                          <Cell v={r.vitrine} />
                        </td>
                        <td className="px-3 py-3.5 text-center">
                          <Cell v={r.shop} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-6 text-[13px] leading-relaxed text-mute">
                Les deux versions partagent la même identité, le même contenu et le même référencement : on peut démarrer par la vitrine et
                activer la boutique ensuite, sans repartir de zéro.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
