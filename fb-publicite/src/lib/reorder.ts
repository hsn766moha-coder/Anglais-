import type { CartItem } from '@/lib/store';
import { useStore } from '@/lib/store';

/** Remet dans le panier les articles d'une commande passée (prix et créations conservés). */
export function reorder(items: CartItem[], factor = 1) {
  const { addToCart } = useStore.getState();
  for (const it of items) {
    const sizes = Object.fromEntries(Object.entries(it.sizes).map(([k, v]) => [k, Math.max(0, Math.round(v * factor))]));
    const qty = Object.values(sizes).reduce((a, b) => a + b, 0);
    if (!qty) continue;
    const { id: _id, addedAt: _a, ...rest } = it;
    void _id;
    void _a;
    addToCart({ ...rest, sizes, qty });
  }
}
