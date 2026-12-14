'use client';
import { QUANTITY_TIERS, QUOTE_THRESHOLD, tierFor } from '@/config/pricing';

/** Jauge des paliers de remise : montre au client combien d'articles il lui manque pour le palier suivant. */
export function TierProgress({ qty, dark = false }: { qty: number; dark?: boolean }) {
  const { current, next, needsQuote } = tierFor(qty);
  const max = QUANTITY_TIERS[QUANTITY_TIERS.length - 1].min;
  const pct = Math.min(100, (qty / max) * 100);
  return (
    <div>
      <p className={`text-[13.5px] ${dark ? 'text-white/80' : ''}`}>
        {needsQuote ? (
          <strong>Dès {QUOTE_THRESHOLD} articles, l’atelier vous établit un devis personnalisé.</strong>
        ) : next ? (
          <>
            Plus que <strong>{next.min - qty} article{next.min - qty > 1 ? 's' : ''}</strong> pour <strong>−{Math.round(next.discount * 100)} %</strong> sur tout le panier.
          </>
        ) : (
          <strong>Remise maximale de −{Math.round(current.discount * 100)} % appliquée.</strong>
        )}
      </p>
      <div className={`relative mt-2.5 h-1.5 rounded-full ${dark ? 'bg-white/15' : 'bg-line'}`}>
        <div className="thread absolute inset-y-0 left-0 rounded-full transition-[width] duration-500" style={{ width: `${pct}%` }} />
        {QUANTITY_TIERS.slice(1).map((t) => (
          <span key={t.min} className={`absolute top-1/2 h-2.5 w-0.5 -translate-y-1/2 ${dark ? 'bg-white/30' : 'bg-carbon/25'}`} style={{ left: `${(t.min / max) * 100}%` }} />
        ))}
      </div>
      <div className={`mt-1.5 flex justify-between text-[11px] ${dark ? 'text-white/50' : 'text-mute'}`}>
        <span>1</span>
        {QUANTITY_TIERS.slice(1).map((t) => (
          <span key={t.min}>
            {t.min}+ <span className="font-semibold">−{t.discount * 100}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}
