'use client';

import { euro, SHIPPING } from '@/config/pricing';
import { cartTotals } from '@/lib/pricing-engine';
import { useStore } from '@/lib/store';

export type ShippingId = 'pickup' | 'colissimo' | 'pro';

export function useCartTotals(shipping: ShippingId | null = null) {
  const cart = useStore((s) => s.cart);
  const pro = useStore((s) => !!s.account?.pro);
  return cartTotals(
    cart.filter((c) => c.qty > 0).map((c) => ({ unit: c.unit, qty: c.qty, setupFee: c.setupFee, pack: !!c.packId })),
    { pro, shipping },
  );
}

export function CartTotals({ shipping = null }: { shipping?: ShippingId | null }) {
  const t = useCartTotals(shipping);
  const pro = useStore((s) => !!s.account?.pro);
  const Row = ({ l, v, accent }: { l: string; v: string; accent?: boolean }) => (
    <div className={`flex justify-between ${accent ? 'text-[#0a7d4f]' : ''}`}>
      <dt className={accent ? '' : 'text-mute'}>{l}</dt>
      <dd className="tabular-nums">{v}</dd>
    </div>
  );
  return (
    <dl className="space-y-2 text-[14.5px]">
      <Row l={`Articles (${t.totalQty})`} v={euro(t.subtotal)} />
      {t.tierDiscount > 0 && <Row accent l={`Remise quantité (−${Math.round(t.tier.current.discount * 100)} %)`} v={`−${euro(t.tierDiscount)}`} />}
      {t.packDiscount > 0 && <Row accent l="Remise pack (−5 %)" v={`−${euro(t.packDiscount)}`} />}
      {t.proDiscount > 0 && <Row accent l={`Avantage compte pro${pro ? '' : ''} (−5 %)`} v={`−${euro(t.proDiscount)}`} />}
      {t.setup > 0 && <Row l="Mise en carte broderie" v={euro(t.setup)} />}
      {shipping && <Row l={SHIPPING[shipping].label} v={t.shipping ? euro(t.shipping) : 'Offert'} />}
      <div className="flex justify-between border-t border-line pt-3 text-[19px] font-semibold">
        <dt>Total TTC</dt>
        <dd className="tabular-nums">{euro(t.total)}</dd>
      </div>
      <p className="text-right text-[12.5px] text-mute">
        dont TVA 20 % : {euro(t.vat)} · {euro(t.ht)} HT
      </p>
    </dl>
  );
}
