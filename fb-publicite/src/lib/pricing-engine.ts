import {
  EMBROIDERY_SETUP_FEE,
  EMBROIDERY_SETUP_FREE_FROM,
  INCLUDED_MARKING_CREDIT,
  PACK_DISCOUNT,
  PRO_ACCOUNT_DISCOUNT,
  SHIPPING,
  TECHNIQUES,
  tierFor,
  type TechniqueId,
} from '@/config/pricing';
import type { Product } from '@/data/products';
import { zoneById, type View } from '@/lib/mockups';

export interface DesignElement {
  id: string;
  kind: 'image' | 'text';
  view: View;
  zone: string;
  /** Centre de l'élément, en coordonnées de maquette (600×700). */
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  technique: TechniqueId;
  name?: string;
  src?: string;
  natW?: number;
  natH?: number;
  text?: string;
  font?: string;
  fontSize?: number;
  fill?: string;
  bold?: boolean;
  italic?: boolean;
  hidden?: boolean;
}

export interface MarkingLine {
  zone: string;
  label: string;
  technique: TechniqueId;
  size: 'S' | 'L';
  cost: number;
}

/** Prix unitaire d'un article personnalisé (avant remise quantitative). */
export function unitBreakdown(product: Product, elements: DesignElement[]) {
  const t = product.type;
  const byZone = new Map<string, DesignElement[]>();
  for (const el of elements) {
    if (el.hidden) continue;
    const arr = byZone.get(el.zone) ?? [];
    arr.push(el);
    byZone.set(el.zone, arr);
  }
  const markings: MarkingLine[] = [];
  for (const [zoneId, els] of byZone) {
    const zone = zoneById(t, zoneId);
    if (!zone) continue;
    // La technique la plus coûteuse de la zone s'applique.
    let tech = els[0].technique;
    for (const e of els)
      if (TECHNIQUES[e.technique].supplement[zone.size] > TECHNIQUES[tech].supplement[zone.size]) tech = e.technique;
    markings.push({ zone: zoneId, label: zone.label, technique: tech, size: zone.size, cost: TECHNIQUES[tech].supplement[zone.size] });
  }
  const isTextileCredit = ['broderie', 'dtf', 'flocage'].some((x) => product.techniques.includes(x as TechniqueId));
  const markingTotal = markings.reduce((s, m) => s + m.cost, 0);
  const credit = isTextileCredit && markings.length ? Math.min(INCLUDED_MARKING_CREDIT, markingTotal) : 0;
  const unit = round2(product.price + markingTotal - credit);
  return { base: product.price, markings, credit, unit };
}

/** Frais de mise en carte broderie : une fois par logo brodé, offerts au-delà d'un seuil. */
export function setupFees(elements: DesignElement[], totalQty: number) {
  if (totalQty >= EMBROIDERY_SETUP_FREE_FROM) return 0;
  const logos = new Set(
    elements.filter((e) => !e.hidden && e.technique === 'broderie').map((e) => (e.kind === 'image' ? e.src : `txt:${e.text}`)),
  );
  return logos.size * EMBROIDERY_SETUP_FEE;
}

export interface PricedLine {
  unit: number;
  qty: number;
  setupFee: number;
  pack?: boolean;
}

export function cartTotals(lines: PricedLine[], opts: { shipping?: keyof typeof SHIPPING | null; pro?: boolean } = {}) {
  const totalQty = lines.reduce((s, l) => s + l.qty, 0);
  const tier = tierFor(totalQty);
  const subtotal = round2(lines.reduce((s, l) => s + l.unit * l.qty, 0));
  const tierDiscount = round2(subtotal * tier.current.discount);
  const packSub = lines.filter((l) => l.pack).reduce((s, l) => s + l.unit * l.qty, 0);
  const packDiscount = round2(packSub * (1 - tier.current.discount) * PACK_DISCOUNT);
  const afterDiscount = subtotal - tierDiscount - packDiscount;
  const proDiscount = opts.pro ? round2(afterDiscount * PRO_ACCOUNT_DISCOUNT) : 0;
  const setup = totalQty >= EMBROIDERY_SETUP_FREE_FROM ? 0 : round2(lines.reduce((s, l) => s + l.setupFee, 0));
  const merch = round2(afterDiscount - proDiscount + setup);
  let shipping = 0;
  if (opts.shipping && opts.shipping !== 'freeFrom') {
    const sh = SHIPPING[opts.shipping] as { price: number };
    shipping = opts.shipping === 'colissimo' && merch >= SHIPPING.freeFrom ? 0 : sh.price;
  }
  const total = round2(merch + shipping);
  const ht = round2(total / 1.2);
  return { totalQty, tier, subtotal, tierDiscount, packDiscount, proDiscount, setup, shipping, total, ht, vat: round2(total - ht) };
}

export const round2 = (n: number) => Math.round(n * 100) / 100;
