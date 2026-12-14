/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  GRILLE TARIFAIRE CENTRALISÉE — TARIFS DE DÉMONSTRATION
 *  À valider par FB Publicité avant toute mise en production.
 *
 *  Tous les prix sont exprimés en euros TTC.
 *  Modifier uniquement ce fichier pour ajuster l'ensemble du site :
 *  fiches produits, Design Studio, panier, packs et espace pro.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const PRICING_DISCLAIMER =
  'Tarifs de démonstration, à valider par FB Publicité.';

export const VAT_RATE = 0.2;

/** Prix « à partir de » par famille de produit (TTC, 1 marquage cœur DTF inclus pour le textile). */
export const BASE_PRICES = {
  'tshirt-classique': 14.9,
  'tshirt-premium': 19.9,
  polo: 24.9,
  sweat: 29.9,
  hoodie: 34.9,
  softshell: 49.9,
  'gilet-pro': 24.9,
  casquette: 14.9,
  bonnet: 12.9,
  tablier: 19.9,
  'tote-bag': 8.9,
  mug: 11.9,
  gourde: 16.9,
  'porte-cles': 5.9,
  'cartes-visite-100': 19.9,
  'cartes-premium-100': 29.9,
  'flyers-100': 24.9,
} as const;

/** Remises quantitatives, calculées sur le nombre total d'articles du panier. */
export const QUANTITY_TIERS: { min: number; discount: number; label: string }[] = [
  { min: 1, discount: 0, label: '1 à 9' },
  { min: 10, discount: 0.1, label: 'Dès 10' },
  { min: 25, discount: 0.15, label: 'Dès 25' },
  { min: 50, discount: 0.2, label: 'Dès 50' },
  { min: 100, discount: 0.25, label: 'Dès 100' },
];

/** Au-delà de ce seuil, la commande bascule en devis personnalisé. */
export const QUOTE_THRESHOLD = 250;

export type TechniqueId =
  | 'broderie'
  | 'dtf'
  | 'flocage'
  | 'sublimation'
  | 'gravure'
  | 'impression'
  | 'pvc';

export type ZoneSize = 'S' | 'L';

export const TECHNIQUES: Record<
  TechniqueId,
  { label: string; short: string; description: string; supplement: Record<ZoneSize, number> }
> = {
  dtf: {
    label: 'Impression DTF',
    short: 'DTF',
    description: 'Couleurs illimitées, dégradés et photos. Idéal pour les petites séries.',
    supplement: { S: 3, L: 6.5 },
  },
  flocage: {
    label: 'Flocage',
    short: 'Flocage',
    description: 'Vinyle découpé, aspect mat et velouté. Parfait pour textes, noms et numéros.',
    supplement: { S: 3.5, L: 7.5 },
  },
  broderie: {
    label: 'Broderie',
    short: 'Broderie',
    description: 'Fil brodé en relief, rendu haut de gamme et très durable.',
    supplement: { S: 6, L: 14 },
  },
  sublimation: {
    label: 'Sublimation',
    short: 'Sublimation',
    description: 'Impression intégrée au revêtement, couleurs éclatantes, lavable.',
    supplement: { S: 0, L: 2.5 },
  },
  gravure: {
    label: 'Gravure laser',
    short: 'Gravure',
    description: 'Marquage permanent et élégant, ton sur ton.',
    supplement: { S: 0, L: 2 },
  },
  impression: {
    label: 'Impression quadri',
    short: 'Quadri',
    description: 'Impression numérique haute définition recto ou recto verso.',
    supplement: { S: 0, L: 6 },
  },
  pvc: {
    label: 'PVC souple 2D',
    short: 'PVC 2D',
    description: 'Relief souple multicolore, forme découpée sur mesure.',
    supplement: { S: 0, L: 1 },
  },
};

/** Montant déduit une fois par article : le premier petit marquage DTF est compris dans le prix de base. */
export const INCLUDED_MARKING_CREDIT = 3;

/** Frais de mise en carte (digitalisation) d'un logo brodé, facturés une fois par logo. */
export const EMBROIDERY_SETUP_FEE = 25;
/** Mise en carte offerte à partir de cette quantité. */
export const EMBROIDERY_SETUP_FREE_FROM = 50;

export const SHIPPING = {
  pickup: { label: 'Retrait à l’atelier de Béziers', price: 0, delay: 'Prêt sous 5 à 7 jours ouvrés' },
  colissimo: { label: 'Livraison à domicile (Colissimo)', price: 6.9, delay: '48 h après production' },
  pro: { label: 'Livraison express professionnelle', price: 14.9, delay: '24 h après production' },
  freeFrom: 150,
} as const;

/** Remise supplémentaire appliquée aux packs métiers. */
export const PACK_DISCOUNT = 0.05;

/** Avantage tarifaire des comptes professionnels validés (cumulable avec les paliers). */
export const PRO_ACCOUNT_DISCOUNT = 0.05;

export function tierFor(qty: number) {
  let current = QUANTITY_TIERS[0];
  for (const t of QUANTITY_TIERS) if (qty >= t.min) current = t;
  const next = QUANTITY_TIERS.find((t) => t.min > qty) ?? null;
  return { current, next, needsQuote: qty >= QUOTE_THRESHOLD };
}

export const euro = (n: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);
