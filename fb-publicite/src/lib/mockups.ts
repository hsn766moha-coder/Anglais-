/**
 * Moteur de maquettes produits FBP.
 * Chaque produit est dessiné en SVG vectoriel (viewBox 600×700) et se recolore en temps réel.
 * Trois couches : base (produit + texture), overlay (marquage), shade (plis appliqués en « multiply »
 * pour que le marquage épouse le tissu).
 */

export type MockupType =
  | 'tshirt'
  | 'longsleeve'
  | 'polo'
  | 'sweat'
  | 'hoodie'
  | 'hoodie-zip'
  | 'jacket'
  | 'vest'
  | 'vest-work'
  | 'cap'
  | 'trucker'
  | 'beanie'
  | 'apron'
  | 'apron-short'
  | 'tote'
  | 'gymsac'
  | 'mug'
  | 'mug-enamel'
  | 'bottle'
  | 'keychain'
  | 'pen'
  | 'notebook'
  | 'card'
  | 'flyer'
  | 'calendar';

export type View = 'front' | 'back';

export interface PrintZone {
  id: string;
  label: string;
  view: View;
  x: number;
  y: number;
  w: number;
  h: number;
  size: 'S' | 'L';
  /** Largeur physique maximale du marquage, en cm (sert au contrôle de qualité d'image). */
  cm: number;
}

export const VIEWBOX = { w: 600, h: 700 };

/* ───────────────────────────── Couleurs ───────────────────────────── */

export function hexToRgb(hex: string) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
export function mix(hex: string, target: string, amt: number) {
  const a = hexToRgb(hex);
  const b = hexToRgb(target);
  const c = (x: number, y: number) => Math.round(x + (y - x) * amt);
  return `rgb(${c(a.r, b.r)},${c(a.g, b.g)},${c(a.b, b.b)})`;
}
export const darken = (hex: string, amt: number) => mix(hex, '#000000', amt);
export const lighten = (hex: string, amt: number) => mix(hex, '#ffffff', amt);
export function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/* ───────────────────────────── Zones ───────────────────────────── */

const Z = (
  id: string,
  label: string,
  view: View,
  x: number,
  y: number,
  w: number,
  h: number,
  size: 'S' | 'L',
  cm: number,
): PrintZone => ({ id, label, view, x, y, w, h, size, cm });

const TOP_ZONES: PrintZone[] = [
  Z('coeur', 'Cœur', 'front', 336, 162, 84, 84, 'S', 10),
  Z('poitrine', 'Poitrine', 'front', 208, 168, 184, 236, 'L', 28),
  Z('manche-d', 'Manche droite', 'front', 72, 196, 44, 44, 'S', 8),
  Z('manche-g', 'Manche gauche', 'front', 484, 196, 44, 44, 'S', 8),
  Z('dos', 'Dos', 'back', 196, 150, 208, 280, 'L', 30),
  Z('nuque', 'Nuque', 'back', 262, 112, 76, 32, 'S', 8),
];
const LONG_ZONES: PrintZone[] = [
  Z('coeur', 'Cœur', 'front', 334, 168, 84, 84, 'S', 10),
  Z('poitrine', 'Poitrine', 'front', 206, 172, 188, 230, 'L', 28),
  Z('manche-d', 'Manche droite', 'front', 66, 360, 46, 96, 'S', 8),
  Z('manche-g', 'Manche gauche', 'front', 488, 360, 46, 96, 'S', 8),
  Z('dos', 'Dos', 'back', 196, 160, 208, 280, 'L', 30),
  Z('nuque', 'Nuque', 'back', 262, 118, 76, 32, 'S', 8),
];
const HOODIE_ZONES: PrintZone[] = [
  Z('coeur', 'Cœur', 'front', 340, 180, 80, 80, 'S', 10),
  Z('poitrine', 'Poitrine', 'front', 206, 236, 188, 176, 'L', 26),
  Z('manche-d', 'Manche droite', 'front', 66, 360, 46, 96, 'S', 8),
  Z('manche-g', 'Manche gauche', 'front', 488, 360, 46, 96, 'S', 8),
  Z('dos', 'Dos', 'back', 196, 180, 208, 270, 'L', 30),
];
const HOODIE_ZIP_ZONES: PrintZone[] = [
  Z('coeur', 'Cœur', 'front', 330, 176, 84, 84, 'S', 10),
  Z('coeur-g', 'Poitrine droite', 'front', 186, 176, 84, 84, 'S', 10),
  Z('manche-d', 'Manche droite', 'front', 66, 360, 46, 96, 'S', 8),
  Z('manche-g', 'Manche gauche', 'front', 488, 360, 46, 96, 'S', 8),
  Z('dos', 'Dos', 'back', 196, 180, 208, 270, 'L', 30),
];
const JACKET_ZONES: PrintZone[] = [
  Z('coeur', 'Cœur', 'front', 330, 166, 84, 80, 'S', 10),
  Z('coeur-g', 'Poitrine droite', 'front', 186, 166, 84, 80, 'S', 10),
  Z('manche-d', 'Manche droite', 'front', 66, 360, 46, 96, 'S', 8),
  Z('manche-g', 'Manche gauche', 'front', 488, 360, 46, 96, 'S', 8),
  Z('dos', 'Dos', 'back', 192, 150, 216, 250, 'L', 30),
];
const VEST_ZONES: PrintZone[] = [
  Z('coeur', 'Cœur', 'front', 330, 170, 84, 80, 'S', 10),
  Z('coeur-g', 'Poitrine droite', 'front', 186, 170, 84, 80, 'S', 10),
  Z('dos', 'Dos', 'back', 192, 150, 216, 250, 'L', 30),
];

interface TypeDef {
  label: string;
  views: View[];
  viewLabels: Record<View, string>;
  zones: PrintZone[];
  defaultZone: string;
  textile: boolean;
}

const garmentViews = { front: 'Recto', back: 'Verso' } as Record<View, string>;

export const TYPE_DEFS: Record<MockupType, TypeDef> = {
  tshirt: { label: 'T-shirt', views: ['front', 'back'], viewLabels: garmentViews, zones: TOP_ZONES, defaultZone: 'coeur', textile: true },
  longsleeve: { label: 'T-shirt manches longues', views: ['front', 'back'], viewLabels: garmentViews, zones: LONG_ZONES, defaultZone: 'coeur', textile: true },
  polo: {
    label: 'Polo',
    views: ['front', 'back'],
    viewLabels: garmentViews,
    zones: [
      Z('coeur', 'Cœur', 'front', 336, 176, 80, 76, 'S', 10),
      Z('coeur-g', 'Poitrine droite', 'front', 184, 176, 80, 76, 'S', 10),
      Z('manche-d', 'Manche droite', 'front', 72, 196, 44, 44, 'S', 8),
      Z('manche-g', 'Manche gauche', 'front', 484, 196, 44, 44, 'S', 8),
      Z('dos', 'Dos', 'back', 196, 160, 208, 270, 'L', 30),
      Z('nuque', 'Nuque', 'back', 262, 116, 76, 30, 'S', 8),
    ],
    defaultZone: 'coeur',
    textile: true,
  },
  sweat: { label: 'Sweat', views: ['front', 'back'], viewLabels: garmentViews, zones: LONG_ZONES, defaultZone: 'coeur', textile: true },
  hoodie: { label: 'Hoodie', views: ['front', 'back'], viewLabels: garmentViews, zones: HOODIE_ZONES, defaultZone: 'coeur', textile: true },
  'hoodie-zip': { label: 'Sweat zippé', views: ['front', 'back'], viewLabels: garmentViews, zones: HOODIE_ZIP_ZONES, defaultZone: 'coeur', textile: true },
  jacket: { label: 'Veste', views: ['front', 'back'], viewLabels: garmentViews, zones: JACKET_ZONES, defaultZone: 'coeur', textile: true },
  vest: { label: 'Bodywarmer', views: ['front', 'back'], viewLabels: garmentViews, zones: VEST_ZONES, defaultZone: 'coeur', textile: true },
  'vest-work': { label: 'Gilet de travail', views: ['front', 'back'], viewLabels: garmentViews, zones: VEST_ZONES, defaultZone: 'coeur', textile: true },
  cap: {
    label: 'Casquette',
    views: ['front', 'back'],
    viewLabels: { front: 'Face', back: 'Arrière' },
    zones: [Z('face', 'Face avant', 'front', 222, 262, 156, 104, 'S', 10), Z('arriere', 'Arrière', 'back', 248, 300, 104, 48, 'S', 7)],
    defaultZone: 'face',
    textile: true,
  },
  trucker: {
    label: 'Casquette trucker',
    views: ['front', 'back'],
    viewLabels: { front: 'Face', back: 'Arrière' },
    zones: [Z('face', 'Face avant', 'front', 222, 262, 156, 104, 'S', 10), Z('arriere', 'Arrière', 'back', 248, 300, 104, 48, 'S', 7)],
    defaultZone: 'face',
    textile: true,
  },
  beanie: {
    label: 'Bonnet',
    views: ['front', 'back'],
    viewLabels: garmentViews,
    zones: [Z('revers', 'Revers avant', 'front', 236, 462, 128, 66, 'S', 8), Z('revers-dos', 'Revers arrière', 'back', 236, 462, 128, 66, 'S', 8)],
    defaultZone: 'revers',
    textile: true,
  },
  apron: {
    label: 'Tablier',
    views: ['front'],
    viewLabels: { front: 'Face', back: 'Face' },
    zones: [Z('bavette', 'Bavette', 'front', 238, 150, 124, 104, 'S', 12), Z('poche', 'Poche / ventre', 'front', 196, 360, 208, 140, 'L', 24)],
    defaultZone: 'bavette',
    textile: true,
  },
  'apron-short': {
    label: 'Tablier bistrot',
    views: ['front'],
    viewLabels: { front: 'Face', back: 'Face' },
    zones: [Z('centre', 'Centre', 'front', 196, 270, 208, 170, 'L', 26), Z('coin', 'Coin bas', 'front', 360, 560, 90, 54, 'S', 10)],
    defaultZone: 'centre',
    textile: true,
  },
  tote: {
    label: 'Tote bag',
    views: ['front', 'back'],
    viewLabels: { front: 'Face A', back: 'Face B' },
    zones: [Z('face-a', 'Face A', 'front', 186, 330, 228, 250, 'L', 28), Z('face-b', 'Face B', 'back', 186, 330, 228, 250, 'L', 28)],
    defaultZone: 'face-a',
    textile: true,
  },
  gymsac: {
    label: 'Sac à cordelettes',
    views: ['front', 'back'],
    viewLabels: { front: 'Face A', back: 'Face B' },
    zones: [Z('face-a', 'Face A', 'front', 196, 250, 208, 250, 'L', 26), Z('face-b', 'Face B', 'back', 196, 250, 208, 250, 'L', 26)],
    defaultZone: 'face-a',
    textile: true,
  },
  mug: {
    label: 'Mug',
    views: ['front', 'back'],
    viewLabels: { front: 'Face A', back: 'Face B' },
    zones: [Z('face-a', 'Face A', 'front', 188, 250, 200, 250, 'L', 9), Z('face-b', 'Face B', 'back', 212, 250, 200, 250, 'L', 9)],
    defaultZone: 'face-a',
    textile: false,
  },
  'mug-enamel': {
    label: 'Mug émaillé',
    views: ['front', 'back'],
    viewLabels: { front: 'Face A', back: 'Face B' },
    zones: [Z('face-a', 'Face A', 'front', 188, 270, 200, 220, 'L', 8), Z('face-b', 'Face B', 'back', 212, 270, 200, 220, 'L', 8)],
    defaultZone: 'face-a',
    textile: false,
  },
  bottle: {
    label: 'Gourde',
    views: ['front', 'back'],
    viewLabels: { front: 'Face A', back: 'Face B' },
    zones: [Z('face-a', 'Face A', 'front', 224, 330, 152, 230, 'S', 6), Z('face-b', 'Face B', 'back', 224, 330, 152, 230, 'S', 6)],
    defaultZone: 'face-a',
    textile: false,
  },
  keychain: {
    label: 'Porte-clés',
    views: ['front', 'back'],
    viewLabels: { front: 'Recto', back: 'Verso' },
    zones: [Z('recto', 'Recto', 'front', 222, 260, 156, 280, 'S', 6), Z('verso', 'Verso', 'back', 222, 260, 156, 280, 'S', 6)],
    defaultZone: 'recto',
    textile: false,
  },
  pen: {
    label: 'Stylo',
    views: ['front'],
    viewLabels: { front: 'Corps', back: 'Corps' },
    zones: [Z('corps', 'Corps du stylo', 'front', 196, 330, 220, 40, 'S', 5)],
    defaultZone: 'corps',
    textile: false,
  },
  notebook: {
    label: 'Carnet',
    views: ['front', 'back'],
    viewLabels: { front: 'Couverture', back: 'Dos' },
    zones: [Z('couverture', 'Couverture', 'front', 190, 190, 220, 260, 'L', 12), Z('quatrieme', '4e de couverture', 'back', 230, 470, 140, 70, 'S', 6)],
    defaultZone: 'couverture',
    textile: false,
  },
  card: {
    label: 'Carte de visite',
    views: ['front', 'back'],
    viewLabels: { front: 'Recto', back: 'Verso' },
    zones: [Z('recto', 'Recto', 'front', 104, 228, 392, 244, 'L', 8.5), Z('verso', 'Verso', 'back', 104, 228, 392, 244, 'L', 8.5)],
    defaultZone: 'recto',
    textile: false,
  },
  flyer: {
    label: 'Flyer A5',
    views: ['front', 'back'],
    viewLabels: { front: 'Recto', back: 'Verso' },
    zones: [Z('recto', 'Recto', 'front', 164, 134, 272, 396, 'L', 14.8), Z('verso', 'Verso', 'back', 164, 134, 272, 396, 'L', 14.8)],
    defaultZone: 'recto',
    textile: false,
  },
  calendar: {
    label: 'Calendrier',
    views: ['front'],
    viewLabels: { front: 'Face', back: 'Face' },
    zones: [Z('visuel', 'Visuel', 'front', 160, 112, 280, 216, 'L', 28), Z('signature', 'Signature', 'front', 320, 572, 120, 36, 'S', 10)],
    defaultZone: 'visuel',
    textile: false,
  },
};

export function zonesFor(type: MockupType, view?: View) {
  const z = TYPE_DEFS[type].zones;
  return view ? z.filter((zz) => zz.view === view) : z;
}
export function zoneById(type: MockupType, id: string) {
  return TYPE_DEFS[type].zones.find((z) => z.id === id);
}

/* ───────────────────────────── Primitives SVG ───────────────────────────── */

interface Ctx {
  u: string; // préfixe d'identifiants unique
  c: string; // couleur principale
  light: boolean;
}

const defs = (k: Ctx, extra = '') => `<defs>
<filter id="${k.u}sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#000" flood-opacity="0.16"/></filter>
<filter id="${k.u}b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="${k.u}b16" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="${k.u}b30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>
<filter id="${k.u}nz" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.55"/></feComponentTransfer></filter>
<pattern id="${k.u}knit" width="7" height="9" patternUnits="userSpaceOnUse"><path d="M0 0 L3.5 9 L7 0" fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="1.6"/></pattern>
<pattern id="${k.u}rib" width="6" height="10" patternUnits="userSpaceOnUse"><rect width="2.4" height="10" fill="#000" fill-opacity="0.13"/></pattern>
<pattern id="${k.u}mesh" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="2.3" fill="#000" fill-opacity="0.22"/></pattern>
${extra}
</defs>`;

const texture = (k: Ctx, clip: string, opacity = 0.32) =>
  `<g clip-path="url(#${k.u}${clip})"><rect x="0" y="0" width="600" height="700" filter="url(#${k.u}nz)" opacity="${opacity}" style="mix-blend-mode:overlay"/></g>`;

const stitch = (d: string, k: Ctx, w = 1.4) =>
  `<path d="${d}" fill="none" stroke="${k.light ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.16)'}" stroke-width="${w}" stroke-dasharray="4 3" stroke-linecap="round"/>`;

const seam = (d: string, k: Ctx, w = 1.2) =>
  `<path d="${d}" fill="none" stroke="${k.light ? 'rgba(0,0,0,.14)' : 'rgba(0,0,0,.35)'}" stroke-width="${w}"/>`;

const fold = (d: string, k: Ctx, w = 18, o = 0.2, soft = false) =>
  `<path d="${d}" fill="none" stroke="#000" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" filter="url(#${k.u}${soft ? 'b16' : 'b8'})"/>`;

const hi = (d: string, k: Ctx, w = 40, o = 0.1) =>
  `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${k.light ? o * 0.7 : o * 1.1}" stroke-width="${w}" stroke-linecap="round" filter="url(#${k.u}${w > 40 ? 'b30' : 'b16'})"/>`;

const sideShade = (k: Ctx, id: string, x0: number, x1: number, strength = 0.22) => `
<linearGradient id="${k.u}${id}" x1="${x0}" x2="${x1}" y1="0" y2="0" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#000" stop-opacity="${strength}"/><stop offset="0.18" stop-color="#000" stop-opacity="0"/>
<stop offset="0.82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${strength}"/></linearGradient>`;

/* ───────────────────────────── Vêtements ───────────────────────────── */

interface Layers {
  base: string;
  shade: string;
  extraDefs?: string;
}

function tshirt(k: Ctx, view: View, opts: { polo?: boolean; hiVis?: boolean } = {}): Layers {
  const neckDepth = view === 'front' ? (opts.polo ? 112 : 136) : 104;
  const body = `M232 92 C250 ${neckDepth} 350 ${neckDepth} 368 92 L446 112 C472 124 502 152 532 192 L486 254 C474 246 462 238 452 232 L455 626 C455 636 449 642 439 642 L161 642 C151 642 145 636 145 626 L148 232 C138 238 126 246 114 254 L68 192 C98 152 128 124 154 112 Z`;
  const sleeves = `M446 112 C472 124 502 152 532 192 L486 254 C474 246 462 238 452 232 C444 196 440 150 446 112 Z M154 112 C128 124 98 152 68 192 L114 254 C126 246 138 238 148 232 C156 196 160 150 154 112 Z`;
  let neck = '';
  if (view === 'front' && !opts.polo) {
    neck = `<path d="M244 92 C266 80 334 80 356 92 C340 122 260 122 244 92 Z" fill="${darken(k.c, 0.32)}"/>
<path d="M232 92 C250 136 350 136 368 92 L356 90 C342 122 258 122 244 90 Z" fill="${darken(k.c, 0.06)}"/>
<path d="M244 90 C258 122 342 122 356 90" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="1.5"/>
${stitch('M236 97 C254 134 346 134 364 97', k)}`;
  } else if (view === 'back' && !opts.polo) {
    neck = `<path d="M232 92 C250 104 350 104 368 92 L360 86 C340 96 260 96 240 86 Z" fill="${darken(k.c, 0.08)}"/>${stitch('M236 96 C254 108 346 108 364 96', k)}`;
  }
  let polo = '';
  if (opts.polo && view === 'front') {
    polo = `<path d="M238 90 C266 76 334 76 362 90 L300 142 Z" fill="${darken(k.c, 0.3)}"/>
<path d="M286 120 L314 120 L314 262 C314 266 311 268 307 268 L293 268 C289 268 286 266 286 262 Z" fill="${darken(k.c, 0.04)}" stroke="rgba(0,0,0,.14)" stroke-width="1"/>
${stitch('M290 126 L290 262 M310 126 L310 262', k, 1.1)}
${[160, 198, 236].map((y) => `<circle cx="300" cy="${y}" r="5.2" fill="${k.light ? darken(k.c, 0.12) : lighten(k.c, 0.18)}" stroke="rgba(0,0,0,.25)" stroke-width="1"/><circle cx="298.6" cy="${y - 1}" r="1" fill="rgba(0,0,0,.3)"/><circle cx="301.4" cy="${y + 1}" r="1" fill="rgba(0,0,0,.3)"/>`).join('')}
<path d="M226 86 C232 82 242 80 250 82 L300 142 L262 170 L212 104 Z" fill="${lighten(k.c, 0.03)}" stroke="rgba(0,0,0,.16)" stroke-width="1.2"/>
<path d="M374 86 C368 82 358 80 350 82 L300 142 L338 170 L388 104 Z" fill="${lighten(k.c, 0.03)}" stroke="rgba(0,0,0,.16)" stroke-width="1.2"/>
${stitch('M219 104 L263 160 M381 104 L337 160', k, 1)}`;
  } else if (opts.polo && view === 'back') {
    polo = `<path d="M222 86 C258 70 342 70 378 86 L382 104 C344 88 256 88 218 104 Z" fill="${lighten(k.c, 0.03)}" stroke="rgba(0,0,0,.16)" stroke-width="1.2"/>${stitch('M224 98 C260 84 340 84 376 98', k, 1)}`;
  }
  const cuffs = opts.polo
    ? `<path d="M532 192 L486 254 L472 244 L517 183 Z" fill="${darken(k.c, 0.06)}"/><path d="M532 192 L486 254 L472 244 L517 183 Z" fill="url(#${k.u}rib)" opacity=".6"/>
       <path d="M68 192 L114 254 L128 244 L83 183 Z" fill="${darken(k.c, 0.06)}"/><path d="M68 192 L114 254 L128 244 L83 183 Z" fill="url(#${k.u}rib)" opacity=".6"/>`
    : `${stitch('M520 183 L475 245', k)}${stitch('M80 183 L125 245', k)}`;
  const hiVis = opts.hiVis
    ? `<g clip-path="url(#${k.u}clip)"><rect x="120" y="470" width="360" height="26" fill="#cfd3d6"/><rect x="120" y="470" width="360" height="26" fill="url(#${k.u}refl)"/><rect x="120" y="540" width="360" height="26" fill="#cfd3d6"/><rect x="120" y="540" width="360" height="26" fill="url(#${k.u}refl)"/></g>`
    : '';
  const extraDefs = `<clipPath id="${k.u}clip"><path d="${body}"/></clipPath>${sideShade(k, 'side', 145, 455)}
<linearGradient id="${k.u}refl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>`;
  const base = `<g filter="url(#${k.u}sh)"><path d="${body}" fill="${k.c}"/></g>
<path d="${sleeves}" fill="#000" opacity=".025"/>
${texture(k, 'clip')}
<g clip-path="url(#${k.u}clip)">${hi('M300 150 L300 610', k, 120, 0.1)}${hi('M220 180 C214 300 218 450 228 600', k, 60, 0.06)}${hi('M490 168 L500 210', k, 26, 0.12)}${hi('M110 168 L100 210', k, 26, 0.12)}</g>
${seam('M442 116 C432 156 440 204 452 232 M158 116 C168 156 160 204 148 232', k)}
${stitch('M440 120 C431 158 438 204 448 230', k, 1)}${stitch('M160 120 C169 158 162 204 152 230', k, 1)}
${stitch('M150 626 L450 626', k)}
${cuffs}${neck}${polo}${hiVis}`;
  const shade = `<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}side)"/>
${fold('M452 240 C420 282 398 306 376 340', k, 20, 0.2)}${fold('M148 240 C180 282 202 306 224 340', k, 20, 0.2)}
${fold('M232 520 C238 570 234 610 238 642', k, 26, 0.08, true)}${fold('M380 500 C372 560 378 604 372 642', k, 26, 0.08, true)}
${fold('M446 116 C470 150 486 180 500 200', k, 14, 0.1, true)}${fold('M154 116 C130 150 114 180 100 200', k, 14, 0.1, true)}
${fold('M300 640 L300 600', k, 50, 0.06)}</g>`;
  return { base, shade, extraDefs };
}

function longTop(
  k: Ctx,
  view: View,
  opts: { ribs?: boolean; hood?: boolean; zip?: boolean; collar?: boolean; jacket?: boolean } = {},
): Layers {
  const hemY = opts.ribs ? 600 : 640;
  const neckDepth = view === 'front' ? (opts.hood ? 120 : opts.collar ? 104 : 130) : 104;
  const body = `M238 96 C252 ${neckDepth} 348 ${neckDepth} 362 96 L452 120 C494 140 516 220 532 330 L554 ${hemY - 40} L504 ${hemY - 30} L470 334 L466 254 L463 ${hemY} L137 ${hemY} L134 254 L130 334 L96 ${hemY - 30} L46 ${hemY - 40} L68 330 C84 220 106 140 148 120 Z`;
  const clip = `<clipPath id="${k.u}clip"><path d="${body}"/>${opts.ribs ? `<path d="M142 598 L458 598 L460 650 L140 650 Z"/>` : ''}</clipPath>`;
  const extraDefs = clip + sideShade(k, 'side', 130, 470, 0.26);
  const ribs = opts.ribs
    ? `<path d="M142 598 L458 598 L460 650 L140 650 Z" fill="${darken(k.c, 0.07)}"/><path d="M142 598 L458 598 L460 650 L140 650 Z" fill="url(#${k.u}rib)"/>
<path d="M554 560 L504 570 L509 620 L558 612 Z" fill="${darken(k.c, 0.07)}"/><path d="M554 560 L504 570 L509 620 L558 612 Z" fill="url(#${k.u}rib)"/>
<path d="M46 560 L96 570 L91 620 L42 612 Z" fill="${darken(k.c, 0.07)}"/><path d="M46 560 L96 570 L91 620 L42 612 Z" fill="url(#${k.u}rib)"/>`
    : `${stitch(`M150 ${hemY - 14} L450 ${hemY - 14}`, k)}${stitch(`M552 ${hemY - 54} L503 ${hemY - 44}`, k)}${stitch(`M48 ${hemY - 54} L97 ${hemY - 44}`, k)}`;
  let neck = '';
  if (opts.hood && view === 'front') {
    neck = `<path d="M232 116 C214 50 254 8 300 8 C346 8 386 50 368 116 C352 100 248 100 232 116 Z" fill="${darken(k.c, 0.03)}"/>
<path d="M250 118 C246 64 270 36 300 36 C330 36 354 64 350 118 C334 146 266 146 250 118 Z" fill="${darken(k.c, 0.38)}"/>
<path d="M232 116 C224 70 248 30 300 26 C352 30 376 70 368 116" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="10"/>
${stitch('M240 118 C232 70 256 34 300 30 C344 34 368 70 360 118', k, 1.1)}`;
    if (!opts.zip) {
      neck += `<path d="M286 140 C284 180 282 210 280 236" stroke="${lighten(k.c, k.light ? 0 : 0.12)}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M314 140 C316 180 318 210 320 230" stroke="${lighten(k.c, k.light ? 0 : 0.12)}" stroke-width="5" fill="none" stroke-linecap="round"/>
<rect x="276" y="232" width="8" height="18" rx="3" fill="#9aa0a6"/><rect x="316" y="226" width="8" height="18" rx="3" fill="#9aa0a6"/>
<circle cx="286" cy="138" r="5" fill="#b9bec4" stroke="rgba(0,0,0,.3)"/><circle cx="314" cy="138" r="5" fill="#b9bec4" stroke="rgba(0,0,0,.3)"/>
<path d="M190 436 L410 436 L440 568 L160 568 Z" fill="${darken(k.c, 0.03)}" stroke="rgba(0,0,0,.14)" stroke-width="1.2"/>
${stitch('M196 444 L404 444 M168 560 L432 560', k, 1)}${seam('M190 436 L160 568 M410 436 L440 568', k, 2)}`;
    }
  } else if (opts.hood && view === 'back') {
    neck = `<path d="M222 124 C204 40 254 4 300 4 C346 4 396 40 378 124 C350 146 250 146 222 124 Z" fill="${darken(k.c, 0.02)}"/>
${seam('M300 6 L300 140', k, 1.4)}${stitch('M294 10 L294 136 M306 10 L306 136', k, 1)}`;
  } else if (opts.collar && view === 'front') {
    neck = `<path d="M240 66 L360 66 L366 112 C338 128 262 128 234 112 Z" fill="${darken(k.c, 0.04)}"/>
<path d="M252 70 L348 70 C336 84 264 84 252 70 Z" fill="${darken(k.c, 0.35)}"/>${stitch('M240 104 C266 118 334 118 360 104', k, 1)}`;
  } else if (opts.collar && view === 'back') {
    neck = `<path d="M240 64 L360 64 L366 108 C338 118 262 118 234 108 Z" fill="${darken(k.c, 0.04)}"/>${stitch('M240 100 C266 110 334 110 360 100', k, 1)}`;
  } else if (view === 'front') {
    neck = `<path d="M248 96 C268 84 332 84 352 96 C338 118 262 118 248 96 Z" fill="${darken(k.c, 0.32)}"/>
<path d="M238 96 C252 130 348 130 362 96 L352 94 C338 120 262 120 248 94 Z" fill="${darken(k.c, 0.08)}"/><path d="M238 96 C252 130 348 130 362 96 L352 94 C338 120 262 120 248 94 Z" fill="url(#${k.u}rib)" opacity=".5"/>`;
  } else {
    neck = `<path d="M238 96 C252 106 348 106 362 96 L354 90 C336 100 264 100 246 90 Z" fill="${darken(k.c, 0.08)}"/>`;
  }
  const zip =
    (opts.zip || opts.jacket) && view === 'front'
      ? `<path d="M300 ${opts.jacket ? 66 : 112} L300 ${hemY + (opts.ribs ? 50 : 0)}" stroke="${darken(k.c, 0.28)}" stroke-width="7"/>
<path d="M300 ${opts.jacket ? 66 : 112} L300 ${hemY + (opts.ribs ? 50 : 0)}" stroke="#8d939a" stroke-width="2" stroke-dasharray="2 2"/>
<rect x="295" y="${opts.jacket ? 74 : 122}" width="10" height="22" rx="2" fill="#a9afb5" stroke="rgba(0,0,0,.3)"/>
${stitch(`M292 ${opts.jacket ? 70 : 116} L292 ${hemY - 4} M308 ${opts.jacket ? 70 : 116} L308 ${hemY - 4}`, k, 1)}`
      : '';
  const jacket =
    opts.jacket && view === 'front'
      ? `${seam('M196 430 L228 520', k, 3)}<path d="M196 430 L228 520" stroke="#7d838a" stroke-width="1.6" stroke-dasharray="2 2"/>
${seam('M404 430 L372 520', k, 3)}<path d="M404 430 L372 520" stroke="#7d838a" stroke-width="1.6" stroke-dasharray="2 2"/>
${seam('M150 300 C220 330 380 330 450 300', k, 1.2)}${stitch('M152 306 C220 336 380 336 448 306', k, 1)}`
      : opts.jacket && view === 'back'
        ? `${seam('M148 230 C220 250 380 250 452 230', k, 1.2)}${stitch('M150 236 C220 256 380 256 450 236', k, 1)}`
        : '';
  const base = `<g filter="url(#${k.u}sh)"><path d="${body}" fill="${k.c}"/></g>
${texture(k, 'clip', opts.jacket ? 0.18 : 0.32)}
<g clip-path="url(#${k.u}clip)">${hi('M300 150 L300 580', k, 120, 0.1)}${hi('M512 250 L540 520', k, 18, 0.14)}${hi('M88 250 L60 520', k, 18, 0.14)}</g>
${seam('M450 122 C440 170 456 220 466 254 M150 122 C160 170 144 220 134 254', k)}
${ribs}${neck}${zip}${jacket}`;
  const shade = `<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}side)"/>
${fold('M466 262 C440 300 414 330 390 360', k, 18, 0.18)}${fold('M134 262 C160 300 186 330 210 360', k, 18, 0.18)}
${fold('M506 300 C520 380 528 460 536 540', k, 12, 0.2)}${fold('M94 300 C80 380 72 460 64 540', k, 12, 0.2)}
${fold('M494 420 L520 440', k, 10, 0.18)}${fold('M106 420 L80 440', k, 10, 0.18)}
${fold('M240 500 C244 540 242 570 246 600', k, 26, 0.08, true)}${fold('M370 490 C364 540 368 570 364 600', k, 26, 0.08, true)}</g>`;
  return { base, shade, extraDefs };
}

function vest(k: Ctx, view: View, work: boolean): Layers {
  const body = `M240 66 L360 66 L366 112 C398 116 428 122 446 132 C438 190 446 240 470 272 L470 630 C470 638 464 644 456 644 L144 644 C136 644 130 638 130 630 L130 272 C154 240 162 190 154 132 C172 122 202 116 234 112 Z`;
  const extraDefs = `<clipPath id="${k.u}clip"><path d="${body}"/></clipPath>${sideShade(k, 'side', 130, 470, 0.24)}`;
  const quilt = !work
    ? [200, 270, 340, 410, 480, 550]
        .map((y) => `${seam(`M132 ${y} C220 ${y + 14} 380 ${y + 14} 468 ${y}`, k, 1.4)}${hi(`M150 ${y + 34} C220 ${y + 44} 380 ${y + 44} 450 ${y + 34}`, k, 14, 0.12)}`)
        .join('')
    : '';
  const workBits =
    work && view === 'front'
      ? `<rect x="166" y="420" width="104" height="110" rx="6" fill="${darken(k.c, 0.05)}" stroke="rgba(0,0,0,.18)"/>${stitch('M172 426 L264 426 L264 524 L172 524 Z', k, 1)}
<rect x="330" y="420" width="104" height="110" rx="6" fill="${darken(k.c, 0.05)}" stroke="rgba(0,0,0,.18)"/>${stitch('M336 426 L428 426 L428 524 L336 524 Z', k, 1)}
<path d="M166 420 L270 420 L270 446 L166 446 Z M330 420 L434 420 L434 446 L330 446 Z" fill="${darken(k.c, 0.1)}"/>
<rect x="196" y="270" width="64" height="76" rx="4" fill="${darken(k.c, 0.05)}" stroke="rgba(0,0,0,.18)"/>`
      : '';
  const collar =
    view === 'front'
      ? `<path d="M240 66 L360 66 L366 112 C338 128 262 128 234 112 Z" fill="${darken(k.c, 0.05)}"/><path d="M252 70 L348 70 C336 84 264 84 252 70 Z" fill="${darken(k.c, 0.35)}"/>
<path d="M300 66 L300 644" stroke="${darken(k.c, 0.3)}" stroke-width="6"/><path d="M300 66 L300 644" stroke="#8d939a" stroke-width="1.6" stroke-dasharray="2 2"/><rect x="295" y="76" width="10" height="22" rx="2" fill="#a9afb5"/>`
      : `<path d="M240 64 L360 64 L366 108 C338 118 262 118 234 108 Z" fill="${darken(k.c, 0.05)}"/>`;
  const base = `<g filter="url(#${k.u}sh)"><path d="${body}" fill="${k.c}"/></g>${texture(k, 'clip', 0.18)}
<g clip-path="url(#${k.u}clip)">${quilt}${hi('M300 150 L300 600', k, 110, 0.08)}</g>
${seam('M446 132 C438 190 446 240 470 272 M154 132 C162 190 154 240 130 272', k, 3)}${collar}${workBits}`;
  const shade = `<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}side)"/>${fold('M250 520 C254 570 250 610 254 640', k, 24, 0.08, true)}${fold('M360 520 C356 570 360 610 356 640', k, 24, 0.08, true)}</g>`;
  return { base, shade, extraDefs };
}

/* ───────────────────────────── Accessoires ───────────────────────────── */

function cap(k: Ctx, view: View, trucker: boolean): Layers {
  const mesh = trucker ? '#f3f2ee' : k.c;
  if (view === 'front') {
    const crown = 'M118 420 C118 232 206 158 300 158 C394 158 482 232 482 420 Z';
    const front = 'M210 186 C236 166 268 158 300 158 C332 158 364 166 390 186 C402 260 402 340 396 420 L204 420 C198 340 198 260 210 186 Z';
    const extraDefs = `<clipPath id="${k.u}clip"><path d="${front}"/></clipPath><clipPath id="${k.u}crown"><path d="${crown}"/></clipPath>
<radialGradient id="${k.u}dome" cx="0.45" cy="0.35" r="0.75"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient>`;
    const base = `<g filter="url(#${k.u}sh)"><path d="${crown}" fill="${mesh}"/></g>
${trucker ? `<g clip-path="url(#${k.u}crown)"><rect width="600" height="700" fill="url(#${k.u}mesh)"/></g>` : ''}
<path d="${front}" fill="${k.c}"/>${texture(k, 'crown', 0.25)}
<g clip-path="url(#${k.u}crown)"><rect width="600" height="700" fill="url(#${k.u}dome)"/></g>
${seam('M300 158 L300 420', k, 1.4)}${seam(front, k, 1.6)}${stitch('M292 164 L292 418 M308 164 L308 418', k, 1)}
<circle cx="300" cy="160" r="9" fill="${darken(k.c, 0.1)}" stroke="rgba(0,0,0,.25)"/>
<circle cx="248" cy="214" r="3.4" fill="${darken(k.c, 0.4)}"/><circle cx="352" cy="214" r="3.4" fill="${darken(k.c, 0.4)}"/>
<path d="M104 414 C176 444 424 444 496 414 C506 476 450 526 300 530 C150 526 94 476 104 414 Z" fill="${darken(k.c, 0.06)}"/>
<path d="M104 414 C176 444 424 444 496 414 C470 432 400 446 300 446 C200 446 130 432 104 414 Z" fill="${darken(k.c, 0.35)}"/>
${stitch('M120 438 C170 470 430 470 480 438', k, 1.1)}${stitch('M132 456 C180 494 420 494 468 456', k, 1.1)}${stitch('M146 472 C190 512 410 512 454 472', k, 1.1)}`;
    const shade = `<g clip-path="url(#${k.u}clip)">${fold('M214 200 C206 280 206 360 212 420', k, 20, 0.18)}${fold('M386 200 C394 280 394 360 388 420', k, 20, 0.18)}${fold('M240 410 L360 410', k, 20, 0.12)}</g>`;
    return { base, shade, extraDefs };
  }
  const crown = 'M118 430 C118 240 206 166 300 166 C394 166 482 240 482 430 Z';
  const extraDefs = `<clipPath id="${k.u}clip"><path d="${crown}"/></clipPath>
<radialGradient id="${k.u}dome" cx="0.5" cy="0.35" r="0.75"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient>`;
  const base = `<g filter="url(#${k.u}sh)"><path d="${crown}" fill="${trucker ? mesh : k.c}"/></g>
${trucker ? `<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}mesh)"/></g>` : ''}${texture(k, 'clip', 0.25)}
<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}dome)"/></g>
${seam('M300 166 L300 372 M200 196 C186 260 186 340 192 430 M400 196 C414 260 414 340 408 430', k, 1.4)}
<path d="M246 430 C246 370 354 370 354 430 Z" fill="#2a2a2a" opacity=".85"/>
<rect x="236" y="404" width="128" height="14" rx="5" fill="${darken(k.c, 0.15)}"/><rect x="330" y="400" width="18" height="22" rx="3" fill="#b5b9be"/>
<circle cx="300" cy="168" r="9" fill="${darken(k.c, 0.1)}"/>`;
  const shade = `<g clip-path="url(#${k.u}clip)">${fold('M150 300 C160 360 170 400 180 430', k, 20, 0.15)}${fold('M450 300 C440 360 430 400 420 430', k, 20, 0.15)}</g>`;
  return { base, shade, extraDefs };
}

function beanie(k: Ctx): Layers {
  const dome = 'M168 470 C156 280 220 166 300 166 C380 166 444 280 432 470 Z';
  const cuff = 'M156 440 C220 428 380 428 444 440 L450 566 C380 556 220 556 150 566 Z';
  const extraDefs = `<clipPath id="${k.u}clip"><path d="${cuff}"/></clipPath><clipPath id="${k.u}dome"><path d="${dome}"/></clipPath>
<radialGradient id="${k.u}rd" cx="0.45" cy="0.3" r="0.8"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>`;
  const base = `<g filter="url(#${k.u}sh)"><path d="${dome}" fill="${k.c}"/><path d="${cuff}" fill="${darken(k.c, 0.04)}"/></g>
<g clip-path="url(#${k.u}dome)"><rect width="600" height="700" fill="url(#${k.u}knit)"/><rect width="600" height="700" fill="url(#${k.u}rd)"/></g>
<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}rib)"/></g>
${texture(k, 'dome', 0.3)}${seam('M156 440 C220 428 380 428 444 440', k, 2)}`;
  const shade = `<g clip-path="url(#${k.u}clip)">${fold('M160 520 C230 540 370 540 440 520', k, 20, 0.12)}${fold('M170 450 L170 560', k, 30, 0.14)}${fold('M430 450 L430 560', k, 30, 0.14)}</g>`;
  return { base, shade, extraDefs };
}

function apron(k: Ctx, short: boolean): Layers {
  if (short) {
    const body = 'M118 210 L482 210 L488 632 C488 640 482 646 474 646 L126 646 C118 646 112 640 112 632 Z';
    const extraDefs = `<clipPath id="${k.u}clip"><path d="${body}"/></clipPath>${sideShade(k, 'side', 112, 488, 0.18)}`;
    const base = `<path d="M118 216 C70 222 40 250 30 300 M482 216 C530 222 560 250 570 300" stroke="${darken(k.c, 0.08)}" stroke-width="16" fill="none" stroke-linecap="round"/>
<g filter="url(#${k.u}sh)"><path d="${body}" fill="${k.c}"/></g>${texture(k, 'clip', 0.36)}
<rect x="118" y="210" width="364" height="30" fill="${darken(k.c, 0.06)}"/>${stitch('M122 236 L478 236 M122 214 L478 214', k, 1)}
${stitch('M124 214 L118 638 M476 214 L482 638 M122 632 L478 632', k, 1.1)}
<path d="M140 470 L300 470 L300 590 L140 590 Z" fill="${darken(k.c, 0.03)}" stroke="rgba(0,0,0,.14)"/>${stitch('M146 476 L294 476', k, 1)}`;
    const shade = `<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}side)"/>${fold('M220 260 C226 400 216 520 222 646', k, 20, 0.12)}${fold('M380 260 C374 400 384 520 378 646', k, 20, 0.12)}</g>`;
    return { base, shade, extraDefs };
  }
  const body = 'M222 118 L378 118 L382 246 C398 300 440 322 470 330 L476 632 C476 640 470 646 462 646 L138 646 C130 646 124 640 124 632 L130 330 C160 322 202 300 218 246 Z';
  const extraDefs = `<clipPath id="${k.u}clip"><path d="${body}"/></clipPath>${sideShade(k, 'side', 124, 476, 0.18)}`;
  const base = `<path d="M228 122 C214 30 386 30 372 122" stroke="${darken(k.c, 0.06)}" stroke-width="14" fill="none"/>
<path d="M132 334 C90 350 64 380 50 430 M468 334 C510 350 536 380 550 430" stroke="${darken(k.c, 0.06)}" stroke-width="14" fill="none" stroke-linecap="round"/>
<g filter="url(#${k.u}sh)"><path d="${body}" fill="${k.c}"/></g>${texture(k, 'clip', 0.36)}
${stitch('M228 124 L372 124 M226 124 L224 244 M374 124 L376 244 M132 636 L468 636', k, 1.1)}
<path d="M186 372 L414 372 L414 500 L186 500 Z" fill="${darken(k.c, 0.03)}" stroke="rgba(0,0,0,.14)"/>${stitch('M192 378 L408 378 M300 378 L300 498', k, 1)}`;
  const shade = `<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}side)"/>${fold('M210 520 C214 580 208 620 212 646', k, 18, 0.12)}${fold('M392 520 C388 580 394 620 390 646', k, 18, 0.12)}${fold('M200 300 C230 330 260 340 300 344', k, 14, 0.1)}</g>`;
  return { base, shade, extraDefs };
}

function tote(k: Ctx, gym: boolean): Layers {
  if (gym) {
    const body = 'M150 158 C200 150 400 150 450 158 L472 632 C472 640 466 646 458 646 L142 646 C134 646 128 640 128 632 Z';
    const extraDefs = `<clipPath id="${k.u}clip"><path d="${body}"/></clipPath>${sideShade(k, 'side', 128, 472, 0.2)}`;
    const base = `<g filter="url(#${k.u}sh)"><path d="${body}" fill="${k.c}"/></g>${texture(k, 'clip', 0.36)}
<path d="M150 158 C200 150 400 150 450 158 L452 196 C400 190 200 190 148 196 Z" fill="${darken(k.c, 0.07)}"/>${stitch('M150 192 C200 186 400 186 450 192', k, 1)}
<path d="M300 172 C240 120 170 110 150 172 L134 632" stroke="#e9e6df" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M300 172 C360 120 430 110 450 172 L466 632" stroke="#e9e6df" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M300 172 C240 120 170 110 150 172 L134 632 M300 172 C360 120 430 110 450 172 L466 632" stroke="rgba(0,0,0,.18)" stroke-width="1.2" fill="none" stroke-dasharray="1 4"/>
<rect x="124" y="618" width="20" height="26" rx="4" fill="${darken(k.c, 0.25)}"/><rect x="456" y="618" width="20" height="26" rx="4" fill="${darken(k.c, 0.25)}"/>`;
    const shade = `<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}side)"/>${fold('M300 200 L300 300', k, 40, 0.1)}${fold('M200 210 C220 260 230 300 236 340', k, 16, 0.14)}${fold('M400 210 C380 260 370 300 364 340', k, 16, 0.14)}</g>`;
    return { base, shade, extraDefs };
  }
  const body = 'M150 250 L450 250 L462 636 C462 642 458 646 452 646 L148 646 C142 646 138 642 138 636 Z';
  const extraDefs = `<clipPath id="${k.u}clip"><path d="${body}"/></clipPath>${sideShade(k, 'side', 138, 462, 0.16)}`;
  const strap = (o: number, dark: number) =>
    `<path d="M${214 + o} 256 C${214 + o} 70 ${386 - o} 70 ${386 - o} 256" stroke="${darken(k.c, dark)}" stroke-width="24" fill="none"/>`;
  const base = `${strap(16, 0.16)}<g filter="url(#${k.u}sh)"><path d="${body}" fill="${k.c}"/></g>${texture(k, 'clip', 0.42)}
${strap(0, 0.02)}${stitch('M206 256 C206 80 394 80 394 256 M222 256 C222 96 378 96 378 256', k, 1)}
<rect x="198" y="250" width="32" height="44" fill="${darken(k.c, 0.04)}"/><rect x="370" y="250" width="32" height="44" fill="${darken(k.c, 0.04)}"/>
${stitch('M202 260 L226 288 M226 260 L202 288 M374 260 L398 288 M398 260 L374 288', k, 1)}
${stitch('M152 270 L448 270', k, 1)}`;
  const shade = `<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}side)"/>${fold('M210 300 C220 420 214 540 220 646', k, 16, 0.12)}${fold('M392 300 C384 420 390 540 384 646', k, 16, 0.12)}${fold('M150 600 L450 600', k, 30, 0.08)}</g>`;
  return { base, shade, extraDefs };
}

function mug(k: Ctx, view: View, enamel: boolean): Layers {
  const flip = view === 'back';
  const bx = flip ? 170 : 150;
  const body = `M${bx} 190 L${bx + 280} 190 L${bx + 280} 560 C${bx + 280} 590 ${bx + 260} 602 ${bx + 230} 602 L${bx + 50} 602 C${bx + 20} 602 ${bx} 590 ${bx} 560 Z`;
  const hx = flip ? bx : bx + 280;
  const dir = flip ? -1 : 1;
  const handle = `M${hx} 252 C${hx + dir * 96} 246 ${hx + dir * 104} 470 ${hx} 476`;
  const extraDefs = `<clipPath id="${k.u}clip"><path d="${body}"/></clipPath>
<linearGradient id="${k.u}cyl" x1="${bx}" x2="${bx + 280}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".22" stop-color="#fff" stop-opacity=".0"/><stop offset=".3" stop-color="#fff" stop-opacity=".45"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>`;
  const base = `<ellipse cx="${bx + 140}" cy="612" rx="150" ry="16" fill="#000" opacity=".14" filter="url(#${k.u}b8)"/>
<path d="${handle}" stroke="${darken(k.c, 0.04)}" stroke-width="34" fill="none" stroke-linecap="round"/>
<path d="${handle}" stroke="#000" stroke-opacity=".12" stroke-width="34" fill="none" stroke-linecap="round" transform="translate(${dir * 3} 4)"/>
<path d="${body}" fill="${k.c}"/>
<ellipse cx="${bx + 140}" cy="190" rx="140" ry="24" fill="${enamel ? '#1f2a44' : darken(k.c, 0.04)}"/>
<ellipse cx="${bx + 140}" cy="192" rx="128" ry="19" fill="${enamel ? '#f4f2ec' : darken(k.c, 0.2)}"/>
<ellipse cx="${bx + 140}" cy="196" rx="120" ry="14" fill="#3b2a20" opacity=".85"/>
${enamel ? `<path d="${body}" fill="none" stroke="#1f2a44" stroke-width="5"/>` : ''}`;
  const shade = `<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}cyl)"/></g>`;
  return { base, shade, extraDefs };
}

function bottle(k: Ctx): Layers {
  const body = 'M240 196 L360 196 C400 228 412 260 412 300 L412 622 C412 642 398 654 378 654 L222 654 C202 654 188 642 188 622 L188 300 C188 260 200 228 240 196 Z';
  const extraDefs = `<clipPath id="${k.u}clip"><path d="${body}"/></clipPath>
<linearGradient id="${k.u}cyl" x1="188" x2="412" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".2" stop-color="#fff" stop-opacity=".05"/><stop offset=".3" stop-color="#fff" stop-opacity=".5"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
<linearGradient id="${k.u}steel" x1="236" x2="364" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7f858b"/><stop offset=".35" stop-color="#e6e8ea"/><stop offset=".6" stop-color="#a8adb2"/><stop offset="1" stop-color="#6d7278"/></linearGradient>`;
  const base = `<ellipse cx="300" cy="660" rx="120" ry="12" fill="#000" opacity=".16" filter="url(#${k.u}b8)"/>
<path d="M276 96 C276 60 324 60 324 96" stroke="url(#${k.u}steel)" stroke-width="10" fill="none"/>
<rect x="236" y="96" width="128" height="88" rx="10" fill="url(#${k.u}steel)"/>${[112, 128, 144, 160].map((y) => `<rect x="238" y="${y}" width="124" height="2" fill="#000" opacity=".12"/>`).join('')}
<rect x="240" y="182" width="120" height="16" fill="#5d6368"/>
<path d="${body}" fill="${k.c}"/>${texture(k, 'clip', 0.12)}`;
  const shade = `<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}cyl)"/></g>`;
  return { base, shade, extraDefs };
}

function keychain(k: Ctx): Layers {
  const tag = 'M246 236 L354 236 C374 236 390 252 390 272 L390 528 C390 548 374 564 354 564 L246 564 C226 564 210 548 210 528 L210 272 C210 252 226 236 246 236 Z';
  const extraDefs = `<clipPath id="${k.u}clip"><path d="${tag}"/></clipPath>
<linearGradient id="${k.u}steel" x1="0" x2="1"><stop offset="0" stop-color="#8b9096"/><stop offset=".45" stop-color="#eef0f2"/><stop offset="1" stop-color="#7a7f85"/></linearGradient>`;
  const base = `<circle cx="300" cy="110" r="54" fill="none" stroke="url(#${k.u}steel)" stroke-width="9"/>
<circle cx="300" cy="110" r="46" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2"/>
${[176, 196].map((y) => `<ellipse cx="300" cy="${y}" rx="9" ry="14" fill="none" stroke="url(#${k.u}steel)" stroke-width="5"/>`).join('')}
<g filter="url(#${k.u}sh)"><path d="${tag}" fill="${k.c}"/></g>
<circle cx="300" cy="258" r="11" fill="#f4f3ef" stroke="rgba(0,0,0,.25)" stroke-width="2"/>
<path d="${tag}" fill="none" stroke="${k.light ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.18)'}" stroke-width="3" transform="translate(300 400) scale(.94) translate(-300 -400)"/>`;
  const shade = `<g clip-path="url(#${k.u}clip)">${hi('M232 270 L232 530', k, 14, 0.25)}${fold('M380 260 L380 540', k, 14, 0.25)}</g>`;
  return { base, shade, extraDefs };
}

function pen(k: Ctx): Layers {
  const body = 'M120 330 L470 330 C478 330 484 336 484 344 L484 356 C484 364 478 370 470 370 L120 370 C112 370 106 364 106 356 L106 344 C106 336 112 330 120 330 Z';
  const extraDefs = `<clipPath id="${k.u}clip"><path d="${body}"/></clipPath>
<linearGradient id="${k.u}tube" x1="0" x2="0" y1="330" y2="370" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".25" stop-color="#fff" stop-opacity=".55"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
<linearGradient id="${k.u}steel" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#eef0f2"/><stop offset="1" stop-color="#7a7f85"/></linearGradient>`;
  const base = `<ellipse cx="300" cy="392" rx="210" ry="8" fill="#000" opacity=".16" filter="url(#${k.u}b8)"/>
<path d="${body}" fill="${k.c}"/><path d="M484 336 L540 348 C544 349 544 351 540 352 L484 364 Z" fill="url(#${k.u}steel)"/>
<rect x="420" y="326" width="18" height="48" rx="3" fill="url(#${k.u}steel)"/>
<path d="M130 326 L250 326 L250 318 C250 314 246 312 242 312 L130 312 Z" fill="url(#${k.u}steel)"/><rect x="96" y="334" width="14" height="32" rx="4" fill="url(#${k.u}steel)"/>`;
  const shade = `<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}tube)"/></g>`;
  return { base, shade, extraDefs };
}

function notebook(k: Ctx, view: View): Layers {
  const body = 'M158 108 L448 108 C454 108 458 112 458 118 L458 586 C458 592 454 596 448 596 L158 596 C152 596 148 592 148 586 L148 118 C148 112 152 108 158 108 Z';
  const extraDefs = `<clipPath id="${k.u}clip"><path d="${body}"/></clipPath>
<linearGradient id="${k.u}lt" x1="148" x2="458" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".06" stop-color="#000" stop-opacity=".02"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient>`;
  const elastic = view === 'front' ? 420 : 186;
  const base = `<path d="M162 114 L452 114 L452 600 L162 600 Z" fill="#f2efe8" transform="translate(6 6)" filter="url(#${k.u}sh)"/>
${[0, 3, 6].map((o) => `<path d="M${458 + o * 0.4} ${118 + o} L${460 + o * 0.6} ${590 + o}" stroke="#d8d3c8" stroke-width="1.4"/>`).join('')}
<path d="${body}" fill="${k.c}"/>${texture(k, 'clip', 0.3)}
<rect x="${elastic - 5}" y="104" width="10" height="496" fill="${darken(k.c, 0.45)}"/>
<rect x="${elastic - 5}" y="104" width="3" height="496" fill="#fff" opacity=".12"/>`;
  const shade = `<g clip-path="url(#${k.u}clip)"><rect width="600" height="700" fill="url(#${k.u}lt)"/></g>`;
  return { base, shade, extraDefs };
}

function paper(k: Ctx, kind: 'card' | 'flyer' | 'calendar', view: View): Layers {
  const r =
    kind === 'card'
      ? { x: 92, y: 216, w: 416, h: 268 }
      : kind === 'flyer'
        ? { x: 150, y: 118, w: 300, h: 424 }
        : { x: 138, y: 84, w: 324, h: 540 };
  const rect = `M${r.x + 4} ${r.y} L${r.x + r.w - 4} ${r.y} Q${r.x + r.w} ${r.y} ${r.x + r.w} ${r.y + 4} L${r.x + r.w} ${r.y + r.h - 4} Q${r.x + r.w} ${r.y + r.h} ${r.x + r.w - 4} ${r.y + r.h} L${r.x + 4} ${r.y + r.h} Q${r.x} ${r.y + r.h} ${r.x} ${r.y + r.h - 4} L${r.x} ${r.y + 4} Q${r.x} ${r.y} ${r.x + 4} ${r.y} Z`;
  const extraDefs = `<clipPath id="${k.u}clip"><path d="${rect}"/></clipPath>
<linearGradient id="${k.u}pp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient>`;
  let behind = '';
  if (kind === 'card')
    behind = `<g transform="rotate(-6 300 350) translate(-14 18)"><path d="${rect}" fill="${darken(k.c, 0.05)}" filter="url(#${k.u}sh)"/></g>`;
  if (kind === 'flyer')
    behind = `<g transform="rotate(4 300 350) translate(18 10)"><path d="${rect}" fill="${darken(k.c, 0.04)}" filter="url(#${k.u}sh)"/></g>`;
  let cal = '';
  if (kind === 'calendar') {
    const months = 'JANVIER 2027';
    const cells: string[] = [];
    for (let row = 0; row < 5; row++)
      for (let col = 0; col < 7; col++) {
        const n = row * 7 + col - 3;
        if (n < 1 || n > 31) continue;
        cells.push(
          `<text x="${172 + col * 40}" y="${408 + row * 32}" font-family="Manrope Variable, Manrope, sans-serif" font-size="13" fill="${col > 4 ? '#DE2682' : '#3a3a3a'}" text-anchor="middle">${n}</text>`,
        );
      }
    cal = `<rect x="160" y="112" width="280" height="216" fill="#ecebe6"/>
<text x="160" y="358" font-family="Manrope Variable, Manrope, sans-serif" font-size="18" font-weight="700" fill="#151515" letter-spacing="1">${months}</text>
${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => `<text x="${172 + i * 40}" y="384" font-family="Manrope Variable, sans-serif" font-size="11" fill="#8a8a8a" text-anchor="middle">${d}</text>`).join('')}
${cells.join('')}
${Array.from({ length: 15 }, (_, i) => `<ellipse cx="${176 + i * 18}" cy="84" rx="4" ry="9" fill="none" stroke="#4a4f55" stroke-width="2.4"/>`).join('')}
<path d="M300 40 L270 84 M300 40 L330 84" stroke="#4a4f55" stroke-width="2"/>`;
  }
  const base = `${behind}<g filter="url(#${k.u}sh)"><path d="${rect}" fill="${k.c}"/></g>${texture(k, 'clip', 0.18)}${cal}${
    view === 'back' && kind !== 'calendar' ? '' : ''
  }`;
  const shade = `<g clip-path="url(#${k.u}clip)"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="url(#${k.u}pp)"/></g>`;
  return { base, shade, extraDefs };
}

/* ───────────────────────────── API publique ───────────────────────────── */

function layersFor(type: MockupType, view: View, k: Ctx): Layers {
  switch (type) {
    case 'tshirt':
      return tshirt(k, view);
    case 'polo':
      return tshirt(k, view, { polo: true });
    case 'longsleeve':
      return longTop(k, view);
    case 'sweat':
      return longTop(k, view, { ribs: true });
    case 'hoodie':
      return longTop(k, view, { ribs: true, hood: true });
    case 'hoodie-zip':
      return longTop(k, view, { ribs: true, hood: true, zip: true });
    case 'jacket':
      return longTop(k, view, { collar: true, jacket: true });
    case 'vest':
      return vest(k, view, false);
    case 'vest-work':
      return vest(k, view, true);
    case 'cap':
      return cap(k, view, false);
    case 'trucker':
      return cap(k, view, true);
    case 'beanie':
      return beanie(k);
    case 'apron':
      return apron(k, false);
    case 'apron-short':
      return apron(k, true);
    case 'tote':
      return tote(k, false);
    case 'gymsac':
      return tote(k, true);
    case 'mug':
      return mug(k, view, false);
    case 'mug-enamel':
      return mug(k, view, true);
    case 'bottle':
      return bottle(k);
    case 'keychain':
      return keychain(k);
    case 'pen':
      return pen(k);
    case 'notebook':
      return notebook(k, view);
    case 'card':
      return paper(k, 'card', view);
    case 'flyer':
      return paper(k, 'flyer', view);
    case 'calendar':
      return paper(k, 'calendar', view);
  }
}

let uidCounter = 0;
export const newUid = () => `m${(uidCounter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export interface MockupOptions {
  type: MockupType;
  view?: View;
  color: string;
  layer?: 'full' | 'base' | 'shade';
  /** Marquage inséré entre la base et les plis (balisage SVG en coordonnées 600×700). */
  overlay?: string;
  uid?: string;
  viewBox?: string;
  hiVis?: boolean;
  width?: number;
  height?: number;
  title?: string;
}

export function mockupSVG(o: MockupOptions): string {
  const view = o.view ?? 'front';
  const k: Ctx = { u: o.uid ?? newUid(), c: o.color, light: luminance(o.color) > 0.55 };
  const L =
    o.type === 'tshirt' && o.hiVis ? tshirt(k, view, { hiVis: true }) : layersFor(o.type, view, k);
  const layer = o.layer ?? 'full';
  const vb = o.viewBox ?? `0 0 ${VIEWBOX.w} ${VIEWBOX.h}`;
  const size = `${o.width ? ` width="${o.width}"` : ''}${o.height ? ` height="${o.height}"` : ''}`;
  let inner = '';
  if (layer === 'base') inner = L.base;
  else if (layer === 'shade') inner = L.shade;
  else
    inner = `${L.base}${o.overlay ? `<g>${o.overlay}</g>` : ''}<g style="mix-blend-mode:multiply">${L.shade}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${vb}"${size} role="img"${
    o.title ? ` aria-label="${o.title.replace(/"/g, '')}"` : ''
  }>${defs(k, L.extraDefs)}${inner}</svg>`;
}

export function svgToDataUrl(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Place une image (logo) dans une zone, centrée et contenue. Renvoie du balisage SVG. */
export function logoOverlay(
  zone: PrintZone,
  href: string,
  ratio = 1,
  fill = 0.82,
  opts: { rotation?: number } = {},
) {
  let w = zone.w * fill;
  let h = w / ratio;
  if (h > zone.h * fill) {
    h = zone.h * fill;
    w = h * ratio;
  }
  const x = zone.x + (zone.w - w) / 2;
  const y = zone.y + (zone.h - h) / 2;
  const rot = opts.rotation ? ` transform="rotate(${opts.rotation} ${x + w / 2} ${y + h / 2})"` : '';
  return `<image href="${href}" xlink:href="${href}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="xMidYMid meet"${rot}/>`;
}

/** Cadrage « détail » centré sur une zone (pour les galeries produit). */
export function detailViewBox(zone: PrintZone, pad = 1.9) {
  const cx = zone.x + zone.w / 2;
  const cy = zone.y + zone.h / 2;
  const w = Math.max(zone.w, zone.h * (6 / 7)) * pad;
  const h = (w * 7) / 6;
  return `${(cx - w / 2).toFixed(0)} ${(cy - h / 2).toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`;
}
