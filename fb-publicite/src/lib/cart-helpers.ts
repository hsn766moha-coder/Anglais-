'use client';

import { COLORS, SIZE_SETS, type Product } from '@/data/products';
import { TECHNIQUES, type TechniqueId } from '@/config/pricing';
import { logoOverlay, mockupSVG, svgToDataUrl, TYPE_DEFS, zoneById, type PrintZone } from '@/lib/mockups';
import { setupFees, unitBreakdown, type DesignElement } from '@/lib/pricing-engine';
import type { ActiveLogo, CartItem } from '@/lib/store';

export const elId = () => `el-${Math.random().toString(36).slice(2, 9)}`;

/** Crée un élément « logo » centré et contenu dans une zone. */
export function logoElement(zone: PrintZone, logo: { src: string; ratio: number; name?: string; natW?: number; natH?: number }, technique: TechniqueId, fill = 0.8): DesignElement {
  let w = zone.w * fill;
  let h = w / logo.ratio;
  if (h > zone.h * fill) {
    h = zone.h * fill;
    w = h * logo.ratio;
  }
  return {
    id: elId(),
    kind: 'image',
    view: zone.view,
    zone: zone.id,
    x: zone.x + zone.w / 2,
    y: zone.y + zone.h / 2,
    w,
    h,
    rotation: 0,
    technique,
    src: logo.src,
    name: logo.name ?? 'Logo',
    natW: logo.natW ?? 1200,
    natH: logo.natH ?? Math.round(1200 / logo.ratio),
  };
}

export function defaultTechnique(p: Product): TechniqueId {
  return p.techniques.includes('dtf') ? 'dtf' : p.techniques[0];
}

/** Aperçu SVG (data URL) d'un produit avec ses éléments, pour une vue donnée. */
export function previewFor(p: Product, colorHex: string, elements: DesignElement[], view: 'front' | 'back' = 'front') {
  const overlay = elements
    .filter((e) => e.view === view && !e.hidden)
    .map((e) => {
      const tr = `transform="rotate(${e.rotation} ${e.x} ${e.y})"`;
      if (e.kind === 'image' && e.src)
        return `<image href="${e.src}" x="${e.x - e.w / 2}" y="${e.y - e.h / 2}" width="${e.w}" height="${e.h}" preserveAspectRatio="none" ${tr}/>`;
      if (e.kind === 'text')
        return `<text x="${e.x}" y="${e.y}" ${tr} text-anchor="middle" dominant-baseline="central" font-family="${e.font}" font-size="${e.fontSize}" font-weight="${e.bold ? 700 : 400}" font-style="${e.italic ? 'italic' : 'normal'}" fill="${e.fill}">${(e.text ?? '').replace(/[<&>]/g, '')}</text>`;
      return '';
    })
    .join('');
  return svgToDataUrl(mockupSVG({ type: p.type, view, color: colorHex, overlay, hiVis: p.hiVis }));
}

/** Construit une ligne de panier « prête à commander » avec le logo actif appliqué sur la zone par défaut. */
export function quickItem(p: Product, colorId: string, logo: ActiveLogo | null, qty: number, packId?: string): Omit<CartItem, 'id' | 'addedAt'> {
  const zone = zoneById(p.type, TYPE_DEFS[p.type].defaultZone)!;
  const tech = defaultTechnique(p);
  const elements = logo ? [logoElement(zone, logo, tech)] : [];
  const sizes = SIZE_SETS[p.sizes];
  const sizeKey = sizes.includes('M') ? 'M' : sizes[0];
  const { unit, markings } = unitBreakdown(p, elements);
  const hex = COLORS[colorId]?.hex ?? COLORS[p.colors[0]].hex;
  return {
    slug: p.slug,
    name: p.name,
    colorId,
    sizes: { [sizeKey]: qty },
    qty,
    unit,
    setupFee: setupFees(elements, qty),
    elements,
    previews: { front: previewFor(p, hex, elements, zone.view) },
    summary: markings.length ? markings.map((m) => `${m.label} · ${TECHNIQUES[m.technique].short}`) : ['Sans marquage'],
    packId,
  };
}
