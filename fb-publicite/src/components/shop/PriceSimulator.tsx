'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { PRODUCTS, productBySlug } from '@/data/products';
import { euro, PRICING_DISCLAIMER, QUANTITY_TIERS, QUOTE_THRESHOLD, tierFor } from '@/config/pricing';

/** Simulateur de prix dégressif : montre l'intérêt de commander en volume. */
export function PriceSimulator({ initial = 'polo-classique' }: { initial?: string }) {
  const [slug, setSlug] = useState(initial);
  const [qty, setQty] = useState(25);
  const p = productBySlug(slug)!;
  const { current, needsQuote } = tierFor(qty);
  const unit = p.price * (1 - current.discount);
  const rows = useMemo(() => QUANTITY_TIERS.map((t) => ({ ...t, unit: p.price * (1 - t.discount) })), [p.price]);
  return (
    <div className="grid gap-6 rounded-[32px] bg-paper p-6 md:grid-cols-[1.1fr_1fr] md:p-10">
      <div>
        <h2 className="h2">Plus vous commandez, moins vous payez.</h2>
        <p className="lead mt-3">La remise s’applique automatiquement sur tout le panier, même en mélangeant les produits.</p>
        <label htmlFor="sim-product" className="label mt-8">
          Produit
        </label>
        <select id="sim-product" className="field max-w-sm" value={slug} onChange={(e) => setSlug(e.target.value)}>
          {PRODUCTS.filter((x) => x.category !== 'imprimes').map((x) => (
            <option key={x.slug} value={x.slug}>
              {x.name}
            </option>
          ))}
        </select>
        <label htmlFor="sim-qty" className="label mt-6">
          Quantité : <span className="text-magenta">{qty}</span>
        </label>
        <input id="sim-qty" type="range" min={1} max={300} value={qty} onChange={(e) => setQty(+e.target.value)} className="w-full max-w-sm accent-carbon" />
        <div className="mt-6 flex items-end gap-8">
          <div>
            <p className="text-[13px] text-mute">Prix unitaire</p>
            <p className="text-[34px] font-semibold tracking-[-0.03em]">{needsQuote ? 'Sur devis' : euro(unit)}</p>
          </div>
          {!needsQuote && (
            <div>
              <p className="text-[13px] text-mute">Total pour {qty}</p>
              <p className="text-[22px] font-semibold tracking-[-0.02em]">{euro(unit * qty)}</p>
            </div>
          )}
        </div>
        {needsQuote && (
          <Link href="/boutique/panier/?devis=1" className="btn btn-dark btn-sm mt-4">
            Demander un devis dès {QUOTE_THRESHOLD} pièces
          </Link>
        )}
      </div>
      <div className="rounded-[24px] bg-white p-2">
        <table className="w-full text-[15px]">
          <caption className="sr-only">Grille dégressive pour {p.name}</caption>
          <thead>
            <tr className="text-left text-[12.5px] text-mute">
              <th className="px-4 py-3 font-semibold">Quantité</th>
              <th className="px-4 py-3 font-semibold">Remise</th>
              <th className="px-4 py-3 text-right font-semibold">Prix unitaire</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.min} className={`transition-colors ${current.min === r.min && !needsQuote ? 'bg-carbon text-white' : ''}`}>
                <td className="rounded-l-xl px-4 py-3">{r.label}</td>
                <td className="px-4 py-3">{r.discount ? `−${r.discount * 100} %` : '—'}</td>
                <td className="rounded-r-xl px-4 py-3 text-right font-semibold">{euro(r.unit)}</td>
              </tr>
            ))}
            <tr className={needsQuote ? 'bg-carbon text-white' : ''}>
              <td className="rounded-l-xl px-4 py-3">Dès {QUOTE_THRESHOLD}</td>
              <td className="px-4 py-3">Sur mesure</td>
              <td className="rounded-r-xl px-4 py-3 text-right font-semibold">Devis</td>
            </tr>
          </tbody>
        </table>
        <p className="px-4 pb-3 pt-2 text-[12px] text-mute">Prix TTC avec un marquage cœur inclus. {PRICING_DISCLAIMER}</p>
      </div>
    </div>
  );
}
