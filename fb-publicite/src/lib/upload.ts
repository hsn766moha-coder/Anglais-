'use client';

import DOMPurify from 'dompurify';

export const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
export const ACCEPT_ATTR = '.png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml';
export const MAX_BYTES = 15 * 1024 * 1024;
const MAX_SIDE = 2000;

export interface LoadedImage {
  src: string;
  natW: number;
  natH: number;
  name: string;
  isVector: boolean;
}

export class UploadError extends Error {}

function readAs(file: File, mode: 'text' | 'dataurl') {
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new UploadError('Le fichier n’a pas pu être lu.'));
    if (mode === 'text') r.readAsText(file);
    else r.readAsDataURL(file);
  });
}

export function loadImg(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new UploadError('Cette image ne peut pas être affichée. Essayez un PNG ou un JPG.'));
    img.src = src;
  });
}

/**
 * Nettoie un SVG : suppression des scripts, objets étrangers, gestionnaires d'événements
 * et références externes. Seules les ressources internes (#id) et data:image sont conservées.
 */
export function sanitizeSvg(raw: string) {
  const clean = DOMPurify.sanitize(raw, {
    USE_PROFILES: { svg: true, svgFilters: true },
    FORBID_TAGS: ['script', 'foreignObject', 'iframe', 'object', 'embed', 'audio', 'video', 'animate', 'set'],
    FORBID_ATTR: ['onload', 'onerror', 'onclick', 'onmouseover', 'onfocus', 'onbegin', 'onend'],
  });
  const doc = new DOMParser().parseFromString(clean, 'image/svg+xml');
  const svg = doc.documentElement;
  if (!svg || svg.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror'))
    throw new UploadError('Ce fichier SVG est invalide.');
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const n = attr.name.toLowerCase();
      const v = attr.value.trim().toLowerCase();
      if (n.startsWith('on')) el.removeAttribute(attr.name);
      if ((n === 'href' || n === 'xlink:href') && !(v.startsWith('#') || v.startsWith('data:image/'))) el.removeAttribute(attr.name);
      if (n === 'style' && /url\(\s*['"]?(?!#)/.test(v)) el.removeAttribute(attr.name);
    }
  });
  // Dimensions explicites indispensables au rendu canvas.
  const vb = svg.getAttribute('viewBox')?.split(/[\s,]+/).map(Number);
  let w = parseFloat(svg.getAttribute('width') || '');
  let h = parseFloat(svg.getAttribute('height') || '');
  if ((!w || !h) && vb && vb.length === 4) {
    w = vb[2];
    h = vb[3];
  }
  if (!w || !h) {
    w = 1000;
    h = 1000;
  }
  const scale = Math.max(1, 1200 / Math.max(w, h));
  svg.setAttribute('width', String(Math.round(w * scale)));
  svg.setAttribute('height', String(Math.round(h * scale)));
  if (!vb) svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const out = new XMLSerializer().serializeToString(svg);
  return { markup: out, w: Math.round(w * scale), h: Math.round(h * scale) };
}

/** Lit un fichier image importé par le client, le valide et le prépare pour le studio. */
export async function readLogoFile(file: File): Promise<LoadedImage> {
  const type = file.type || (file.name.toLowerCase().endsWith('.svg') ? 'image/svg+xml' : '');
  if (!ACCEPTED.includes(type)) throw new UploadError('Format non pris en charge. Importez un PNG, JPG, WEBP ou SVG.');
  if (file.size > MAX_BYTES) throw new UploadError('Fichier trop lourd : 15 Mo maximum.');
  if (type === 'image/svg+xml') {
    const raw = await readAs(file, 'text');
    const { markup, w, h } = sanitizeSvg(raw);
    const src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(markup)))}`;
    await loadImg(src);
    return { src, natW: w, natH: h, name: file.name, isVector: true };
  }
  const dataUrl = await readAs(file, 'dataurl');
  const img = await loadImg(dataUrl);
  const ratio = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  // Réduction et conversion WebP pour un stockage local léger, transparence conservée.
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * ratio);
  c.height = Math.round(img.naturalHeight * ratio);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  let src = c.toDataURL('image/webp', 0.9);
  if (!src.startsWith('data:image/webp')) src = c.toDataURL('image/png');
  return { src, natW: img.naturalWidth, natH: img.naturalHeight, name: file.name, isVector: false };
}

/** Qualité d'impression estimée à partir de la résolution source et de la taille imprimée. */
export function printQuality(natW: number, printedCm: number, isVector: boolean) {
  if (isVector) return { dpi: Infinity, level: 'parfaite' as const, label: 'Vectoriel : qualité parfaite' };
  const dpi = Math.round(natW / (printedCm / 2.54));
  if (dpi >= 200) return { dpi, level: 'bonne' as const, label: `Bonne qualité (${dpi} dpi)` };
  if (dpi >= 120) return { dpi, level: 'moyenne' as const, label: `Qualité correcte (${dpi} dpi)` };
  return { dpi, level: 'faible' as const, label: `Résolution faible (${dpi} dpi) : fournissez un fichier plus grand` };
}
