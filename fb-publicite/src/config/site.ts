/**
 * Informations réelles de l'entreprise, relevées sur le site officiel
 * (flocagebroderiepublicite.fr), les annuaires publics et le compte Instagram @fbpublicite.
 * Les éléments marqués `aValider` sont à confirmer avec FB Publicité avant mise en ligne.
 */
export const SITE = {
  name: 'FB Publicité',
  longName: 'Flocage · Broderie · Publicité',
  shortName: 'FBP',
  tagline: 'Flocage, broderie et objets publicitaires à Béziers',
  officialUrl: 'https://flocagebroderiepublicite.fr/',
  instagram: 'https://www.instagram.com/fbpublicite/',
  instagramHandle: '@fbpublicite',
  address: {
    street: '1 impasse Sébastien de Riols de Fonclare',
    postalCode: '34500',
    city: 'Béziers',
    region: 'Hérault, Occitanie',
    country: 'FR',
    // Coordonnées approximatives (centre de Béziers Est) — à affiner
    geo: { lat: 43.3442, lng: 3.2389 },
  },
  phones: [
    { label: 'Standard', display: '04 80 94 88 70', href: 'tel:+33480948870' },
    { label: 'Ligne affichée sur Instagram', display: '04 80 94 88 71', href: 'tel:+33480948871' },
  ],
  email: 'contact@fbpub.fr',
  hours: [
    { days: 'Lundi – jeudi', time: '9 h – 13 h · 14 h – 17 h 30' },
    { days: 'Vendredi', time: '9 h – 12 h · 13 h – 15 h' },
    { days: 'Samedi – dimanche', time: 'Fermé' },
  ],
  hoursNote: 'Horaires relevés sur le site actuel, à confirmer.',
  /** WhatsApp n'est pas confirmé publiquement : laisser null tant que le numéro n'est pas validé. */
  whatsapp: null as null | string,
  services: [
    'Broderie professionnelle',
    'Flocage textile',
    'Impression DTF',
    'Sérigraphie',
    'Vêtements professionnels',
    'Textiles personnalisés',
    'Objets publicitaires',
    'Calendriers personnalisés',
  ],
  delivery: 'Livraison partout en France',
  demoUrl: 'https://fb-publicite-demo.netlify.app',
} as const;

export const MAP_EMBED =
  'https://www.openstreetmap.org/export/embed.html?bbox=3.2189%2C43.3342%2C3.2589%2C43.3542&layer=mapnik&marker=43.3442%2C3.2389';
