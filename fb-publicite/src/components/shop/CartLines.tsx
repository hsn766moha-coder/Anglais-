'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2 } from 'lucide-react';
import { COLORS, SIZE_SETS, productBySlug } from '@/data/products';
import { euro } from '@/config/pricing';
import { useStore, type CartItem } from '@/lib/store';

/** Lignes du panier, avec répartition des tailles modifiable. */
export function CartLines({ editable = true }: { editable?: boolean }) {
  const cart = useStore((s) => s.cart);
  const update = useStore((s) => s.updateItemSizes);
  const remove = useStore((s) => s.removeFromCart);
  const saveDesign = useStore((s) => s.saveDesign);
  const router = useRouter();

  const edit = (c: CartItem) => {
    const id = saveDesign({ name: `${c.name} (panier)`, slug: c.slug, colorId: c.colorId, elements: c.elements, preview: c.previews.front ?? c.previews.back });
    router.push(`/boutique/studio/?design=${id}`);
  };

  return (
    <ul className="divide-y divide-line border-y border-line">
      {cart.map((c) => {
        const p = productBySlug(c.slug);
        const sizeList = p ? SIZE_SETS[p.sizes] : Object.keys(c.sizes);
        const views = (['front', 'back'] as const).filter((v) => c.previews[v]);
        return (
          <li key={c.id} className="grid gap-5 py-6 sm:grid-cols-[150px_1fr]">
            <div className="flex gap-2 sm:flex-col">
              {views.map((v) => (
                <span key={v} className="block w-28 overflow-hidden rounded-[18px] bg-stone sm:w-full">
                  <img src={c.previews[v]} alt={`${c.name}, ${v === 'front' ? 'recto' : 'verso'}`} className="aspect-[6/7] w-full object-contain" />
                </span>
              ))}
            </div>
            <div className="min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link href={`/boutique/produits/${c.slug}/?couleur=${c.colorId}`} className="text-[17px] font-semibold hover:underline">
                    {c.name}
                  </Link>
                  <p className="text-[13.5px] text-mute">
                    {COLORS[c.colorId]?.name} · {c.summary.join(' · ')}
                    {c.packId && ' · Pack'}
                  </p>
                </div>
                <p className="shrink-0 text-right">
                  <span className="block text-[17px] font-semibold">{euro(c.unit * c.qty)}</span>
                  <span className="block text-[12.5px] text-mute">
                    {c.qty} × {euro(c.unit)}
                  </span>
                </p>
              </div>
              {editable ? (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {sizeList.map((s) => (
                    <label key={s} className={`w-[74px] rounded-[12px] border px-2 py-1.5 ${c.sizes[s] ? 'border-carbon' : 'border-line'}`}>
                      <span className="block truncate text-[11px] font-semibold text-mute">{s}</span>
                      <input
                        inputMode="numeric"
                        aria-label={`${c.name}, quantité ${s}`}
                        value={c.sizes[s] || 0}
                        onChange={(e) => update(c.id, { ...c.sizes, [s]: Math.min(9999, parseInt(e.target.value.replace(/\D/g, ''), 10) || 0) })}
                        className="w-full bg-transparent text-[15px] font-semibold tabular-nums outline-none"
                      />
                    </label>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-[13.5px]">
                  {Object.entries(c.sizes)
                    .filter(([, v]) => v > 0)
                    .map(([k, v]) => `${k} × ${v}`)
                    .join(', ')}
                </p>
              )}
              {editable && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {c.elements.length > 0 && (
                    <button onClick={() => edit(c)} className="btn btn-light btn-sm">
                      <Pencil size={14} /> Modifier la création
                    </button>
                  )}
                  <button onClick={() => remove(c.id)} className="btn btn-ghost btn-sm">
                    <Trash2 size={14} /> Retirer
                  </button>
                </div>
              )}
              {c.qty === 0 && <p className="mt-2 text-[13px] font-medium text-magenta">Quantité nulle : cette ligne ne sera pas commandée.</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
