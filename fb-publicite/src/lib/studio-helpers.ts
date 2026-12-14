import type Konva from 'konva';
import { TECHNIQUES, type TechniqueId } from '@/config/pricing';
import type { Product } from '@/data/products';
import { TYPE_DEFS, zoneById, zonesFor, type PrintZone, type View } from '@/lib/mockups';
import type { DesignElement } from '@/lib/pricing-engine';
import { defaultTechnique, elId } from '@/lib/cart-helpers';

export const STUDIO_FONTS = [
  { family: 'Manrope Variable', label: 'Manrope' },
  { family: 'Bebas Neue', label: 'Bebas Neue' },
  { family: 'Archivo Black', label: 'Archivo Black' },
  { family: 'Oswald', label: 'Oswald' },
  { family: 'Playfair Display', label: 'Playfair' },
  { family: 'Pacifico', label: 'Pacifico' },
  { family: 'Permanent Marker', label: 'Marker' },
];

export const INK_COLORS = ['#FFFFFF', '#151515', '#DE2682', '#00A8DF', '#F4D525', '#C8202F', '#1E2A44', '#1F4D3A', '#B8925A', '#8A8D91'];

/** Zone d'un point, ou zone la plus proche sur la même vue. */
export function zoneAt(type: Product['type'], view: View, x: number, y: number): PrintZone {
  const zones = zonesFor(type, view);
  const inside = zones.find((z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
  if (inside) return inside;
  let best = zones[0];
  let bd = Infinity;
  for (const z of zones) {
    const dx = Math.max(z.x - x, 0, x - (z.x + z.w));
    const dy = Math.max(z.y - y, 0, y - (z.y + z.h));
    const d = dx * dx + dy * dy;
    if (d < bd) {
      bd = d;
      best = z;
    }
  }
  return best;
}

/** Ramène un élément dans les limites de sa zone (taille puis position). */
export function fitInZone(el: DesignElement, z: PrintZone): DesignElement {
  let { w, h, fontSize } = el;
  const k = Math.min(1, z.w / w, z.h / h);
  if (k < 1) {
    w *= k;
    h *= k;
    if (fontSize) fontSize *= k;
  }
  const x = Math.min(Math.max(el.x, z.x + w / 2), z.x + z.w - w / 2);
  const y = Math.min(Math.max(el.y, z.y + h / 2), z.y + z.h - h / 2);
  return { ...el, w, h, fontSize, x, y, zone: z.id, view: z.view };
}

/** Transpose une création d'un produit à un autre en conservant la position relative dans la zone. */
export function transferElements(elements: DesignElement[], fromType: Product['type'], to: Product): DesignElement[] {
  const def = TYPE_DEFS[to.type];
  return elements.map((el) => {
    const src = zoneById(fromType, el.zone);
    let tgt = zoneById(to.type, el.zone);
    if (!tgt && src) {
      const sameView = def.zones.filter((z) => z.view === src.view);
      tgt = sameView.find((z) => z.size === src.size) ?? sameView[0];
    }
    if (!tgt) tgt = zoneById(to.type, def.defaultZone)!;
    const s = src ?? tgt;
    const scale = Math.min(tgt.w / s.w, tgt.h / s.h);
    const rx = (el.x - s.x) / s.w;
    const ry = (el.y - s.y) / s.h;
    const technique: TechniqueId = to.techniques.includes(el.technique) ? el.technique : defaultTechnique(to);
    const moved: DesignElement = {
      ...el,
      id: elId(),
      view: tgt.view,
      zone: tgt.id,
      x: tgt.x + rx * tgt.w,
      y: tgt.y + ry * tgt.h,
      w: el.w * scale,
      h: el.h * scale,
      fontSize: el.fontSize ? el.fontSize * scale : undefined,
      technique,
    };
    return fitInZone(moved, tgt);
  });
}

export const isVectorSrc = (src?: string) => !!src && src.startsWith('data:image/svg');

/* ───────── Rendus « matière » (filtres Konva maison) ───────── */

type ImgData = { data: Uint8ClampedArray; width: number; height: number };

/** Broderie : stries de fil en diagonale + léger relief. */
export function StitchFilter(this: Konva.Node, imageData: ImgData) {
  const { data: d, width: w } = imageData;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const p = i / 4;
    const x = p % w;
    const y = (p / w) | 0;
    const f = 0.78 + 0.3 * Math.abs(Math.sin(x * 0.55 + y * 0.28));
    d[i] = Math.min(255, d[i] * f);
    d[i + 1] = Math.min(255, d[i + 1] * f);
    d[i + 2] = Math.min(255, d[i + 2] * f);
  }
}

/** Flocage : aspect velours mat, grain fin. */
export function VelvetFilter(this: Konva.Node, imageData: ImgData) {
  const d = imageData.data;
  let seed = 7;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    seed = (seed * 16807) % 2147483647;
    const n = ((seed % 1000) / 1000 - 0.5) * 22;
    d[i] = Math.max(0, Math.min(255, d[i] * 0.94 + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] * 0.94 + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] * 0.94 + n));
  }
}

/** Gravure laser : ton métal/bois monochrome. */
export function EngraveFilter(this: Konva.Node, imageData: ImgData) {
  const d = imageData.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    const v = 90 + l * 0.35;
    d[i] = v;
    d[i + 1] = v * 0.98;
    d[i + 2] = v * 0.95;
    d[i + 3] = d[i + 3] * 0.85;
  }
}

export function techniqueLook(t: TechniqueId) {
  switch (t) {
    case 'broderie':
      return { filters: [StitchFilter], shadow: { color: '#000', blur: 2.5, offset: 1.2, opacity: 0.45 }, opacity: 1 };
    case 'flocage':
      return { filters: [VelvetFilter], shadow: { color: '#000', blur: 1.5, offset: 0.6, opacity: 0.3 }, opacity: 1 };
    case 'gravure':
      return { filters: [EngraveFilter], shadow: null, opacity: 1 };
    case 'sublimation':
      return { filters: [], shadow: null, opacity: 0.93 };
    default:
      return { filters: [], shadow: null, opacity: 0.97 };
  }
}

export const techniqueHint = (t: TechniqueId) => TECHNIQUES[t].description;
