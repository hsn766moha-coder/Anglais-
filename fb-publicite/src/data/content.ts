import type { MockupType } from '@/lib/mockups';

export interface Service {
  slug: string;
  name: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  lead: string;
  body: string[];
  strengths: { t: string; d: string }[];
  idealFor: string[];
  supports: string[];
  steps: { t: string; d: string }[];
  photo?: string;
  mockup: { type: MockupType; color: string };
  accent: 'cyan' | 'magenta' | 'jaune';
}

const STEPS_TEXTILE = [
  { t: 'Votre demande', d: 'Vous nous envoyez votre logo, les quantités et les tailles. Nous vous conseillons sur le textile et la technique.' },
  { t: 'Le bon à tirer', d: 'Vous recevez un visuel de validation avec l’emplacement et les dimensions exactes du marquage.' },
  { t: 'La fabrication', d: 'Votre commande est réalisée dans notre atelier de Béziers, contrôlée pièce par pièce.' },
  { t: 'Retrait ou livraison', d: 'Retrait à l’atelier ou expédition partout en France.' },
];

export const SERVICES: Service[] = [
  {
    slug: 'broderie',
    name: 'Broderie',
    title: 'Broderie professionnelle',
    seoTitle: 'Broderie à Béziers — logos brodés sur polos, casquettes et vestes',
    seoDescription:
      'Broderie personnalisée à Béziers : logo brodé sur polo, casquette, sweat, veste ou tablier. Atelier FB Publicité, de la pièce unique aux grandes séries.',
    lead: 'Un fil en relief, des contours nets et une tenue qui traverse les années de lavage.',
    body: [
      'La broderie est la signature des tenues professionnelles. Votre logo est retranscrit point par point (mise en carte), puis brodé directement dans la fibre du vêtement.',
      'Elle convient particulièrement aux polos, casquettes, vestes, softshells, tabliers et bonnets, et donne immédiatement une image soignée à votre entreprise.',
    ],
    strengths: [
      { t: 'Durabilité', d: 'Le marquage ne craquelle pas et résiste aux lavages répétés.' },
      { t: 'Rendu premium', d: 'Le relief et la brillance du fil valorisent votre logo.' },
      { t: 'Polyvalence', d: 'Cœur, dos, manches, casquettes et pièces épaisses.' },
    ],
    idealFor: ['Tenues d’entreprise', 'Restauration et hôtellerie', 'Artisans', 'Clubs et associations', 'Prénoms brodés'],
    supports: ['Polos', 'Casquettes', 'Sweats et hoodies', 'Vestes et softshells', 'Tabliers', 'Bonnets', 'Linge'],
    steps: STEPS_TEXTILE,
    photo: '/img/broderie-temps-de-gaston.webp',
    mockup: { type: 'polo', color: '#1E2A44' },
    accent: 'magenta',
  },
  {
    slug: 'flocage',
    name: 'Flocage',
    title: 'Flocage textile',
    seoTitle: 'Flocage à Béziers — t-shirts, maillots et textiles personnalisés',
    seoDescription:
      'Flocage textile à Béziers : noms, numéros, textes et logos sur t-shirts, maillots, sweats et sacs. Atelier FB Publicité, livraison partout en France.',
    lead: 'Des aplats francs, un toucher mat et velouté, parfaits pour les noms, numéros et textes.',
    body: [
      'Le flocage consiste à découper une matière textile (flex ou flock) puis à la presser à chaud sur le vêtement. Le résultat est net, couvrant et très lisible.',
      'C’est la technique idéale pour les maillots de clubs, les noms au dos, les textes d’événements et les logos en une à deux couleurs.',
    ],
    strengths: [
      { t: 'Lisibilité', d: 'Des couleurs couvrantes, même sur textile foncé.' },
      { t: 'Personnalisation unitaire', d: 'Un nom ou un numéro différent sur chaque pièce.' },
      { t: 'Réactivité', d: 'Idéal pour les petites séries et les délais courts.' },
    ],
    idealFor: ['Clubs sportifs', 'Enterrements de vie', 'Événements', 'Équipes', 'Associations'],
    supports: ['T-shirts', 'Maillots', 'Sweats', 'Tote bags', 'Sacs'],
    steps: STEPS_TEXTILE,
    photo: '/img/tshirt-feria-2026.webp',
    mockup: { type: 'tshirt', color: '#C8202F' },
    accent: 'cyan',
  },
  {
    slug: 'impression-dtf',
    name: 'Impression DTF',
    title: 'Impression DTF',
    seoTitle: 'Impression DTF dans l’Hérault — visuels couleur sur textile',
    seoDescription:
      'Impression DTF à Béziers et dans l’Hérault : photos, dégradés et logos multicolores sur t-shirts, sweats et sacs, dès la première pièce.',
    lead: 'Des couleurs illimitées, des dégradés et des photos, dès la première pièce.',
    body: [
      'Le DTF (Direct To Film) imprime votre visuel sur un film, qui est ensuite transféré à chaud sur le textile. Il reproduit fidèlement les détails, les dégradés et les photographies.',
      'Souple et résistant, il convient à la plupart des matières : coton, polyester, mélanges. C’est la solution la plus flexible pour les petites et moyennes séries.',
    ],
    strengths: [
      { t: 'Couleurs illimitées', d: 'Photos, dégradés, visuels complexes.' },
      { t: 'Dès 1 pièce', d: 'Pas de frais de mise en route pour les petites quantités.' },
      { t: 'Toutes matières', d: 'Coton, polyester, mélanges, textiles foncés.' },
    ],
    idealFor: ['Événements', 'Marques textiles', 'Merchandising', 'Concours et tournois', 'Visuels photo'],
    supports: ['T-shirts', 'Sweats', 'Hoodies', 'Tote bags', 'Tabliers'],
    steps: STEPS_TEXTILE,
    photo: '/img/dtf-petanque-pelage.webp',
    mockup: { type: 'tshirt', color: '#FFFFFF' },
    accent: 'jaune',
  },
  {
    slug: 'serigraphie',
    name: 'Sérigraphie',
    title: 'Sérigraphie',
    seoTitle: 'Sérigraphie à Béziers — grandes séries de t-shirts et sweats',
    seoDescription:
      'Sérigraphie textile à Béziers pour les grandes séries : couleurs franches, excellent rendu et prix unitaire optimisé. Devis FB Publicité.',
    lead: 'La technique des grandes séries : des couleurs franches et un prix unitaire optimisé.',
    body: [
      'En sérigraphie, chaque couleur est déposée à travers un écran préparé pour votre visuel. La mise en route est plus importante, mais le coût par pièce devient très avantageux sur les volumes.',
      'Elle est recommandée pour les commandes importantes et les visuels comportant un nombre limité de couleurs. Chaque projet fait l’objet d’un devis.',
    ],
    strengths: [
      { t: 'Prix sur volume', d: 'Le coût unitaire baisse fortement avec les quantités.' },
      { t: 'Couleurs franches', d: 'Des encres opaques et éclatantes.' },
      { t: 'Tenue', d: 'Un marquage qui dure dans le temps.' },
    ],
    idealFor: ['Grandes séries', 'Festivals', 'Courses et événements sportifs', 'Merchandising'],
    supports: ['T-shirts', 'Sweats', 'Tote bags'],
    steps: STEPS_TEXTILE,
    photo: '/img/dtf-grand-prix-feria.webp',
    mockup: { type: 'tshirt', color: '#1B1B1B' },
    accent: 'cyan',
  },
  {
    slug: 'vetements-professionnels',
    name: 'Vêtements pro',
    title: 'Vêtements professionnels',
    seoTitle: 'Vêtements professionnels personnalisés — Béziers et Hérault',
    seoDescription:
      'Vêtements de travail personnalisés : polos brodés, softshells, gilets, tabliers et tenues pour artisans, restaurants et entreprises de l’Hérault.',
    lead: 'Des tenues qui identifient vos équipes et représentent votre entreprise, chaque jour.',
    body: [
      'Polos brodés, softshells, gilets, vestes de travail, tabliers : nous sélectionnons des textiles adaptés à votre métier, puis nous les personnalisons à vos couleurs.',
      'Nous gérons les tailles de chaque collaborateur et pouvons préparer des réassorts réguliers pour habiller les nouvelles recrues à l’identique.',
    ],
    strengths: [
      { t: 'Image de marque', d: 'Des équipes identifiables et professionnelles.' },
      { t: 'Textiles adaptés', d: 'Résistance, confort et entretien selon votre métier.' },
      { t: 'Réassort simplifié', d: 'Vos modèles et marquages sont conservés.' },
    ],
    idealFor: ['Artisans du bâtiment', 'Garages', 'Restaurants', 'Commerces', 'Services à domicile'],
    supports: ['Polos', 'Softshells', 'Gilets', 'Vestes de travail', 'Tabliers', 'Casquettes'],
    steps: STEPS_TEXTILE,
    photo: '/img/polo-brode-horse-power.webp',
    mockup: { type: 'vest-work', color: '#3D3F43' },
    accent: 'jaune',
  },
  {
    slug: 'objets-publicitaires',
    name: 'Objets publicitaires',
    title: 'Objets publicitaires',
    seoTitle: 'Objets publicitaires personnalisés à Béziers — goodies et cadeaux',
    seoDescription:
      'Objets publicitaires personnalisés : porte-clés, mugs, gourdes, stylos, tote bags, casquettes. FB Publicité, Béziers, livraison partout en France.',
    lead: 'Porte-clés, mugs, gourdes, stylos, tote bags : votre marque dans les mains de vos clients.',
    body: [
      'Les objets publicitaires prolongent votre communication au quotidien. Nous vous aidons à choisir les supports les plus utiles pour votre clientèle et votre budget.',
      'Salons, inaugurations, cadeaux de fin d’année, kits d’accueil : nous réalisons des petites comme des grandes quantités.',
    ],
    strengths: [
      { t: 'Visibilité durable', d: 'Des objets utiles, gardés et utilisés.' },
      { t: 'Large choix', d: 'Du goodie économique au cadeau premium.' },
      { t: 'Conseil', d: 'Le bon objet selon votre cible et votre budget.' },
    ],
    idealFor: ['Salons professionnels', 'Cadeaux clients', 'Inaugurations', 'Associations', 'Kits d’accueil'],
    supports: ['Porte-clés', 'Mugs', 'Gourdes', 'Stylos', 'Carnets', 'Tote bags'],
    steps: [
      { t: 'Votre besoin', d: 'Cible, budget, quantité et date de l’événement.' },
      { t: 'Sélection', d: 'Nous vous proposons les objets adaptés.' },
      { t: 'Bon à tirer', d: 'Vous validez le visuel avant production.' },
      { t: 'Livraison', d: 'Retrait à l’atelier ou expédition.' },
    ],
    photo: '/img/porte-cles-2d-serie.webp',
    mockup: { type: 'mug', color: '#FFFFFF' },
    accent: 'magenta',
  },
  {
    slug: 'calendriers-imprimes',
    name: 'Calendriers et imprimés',
    title: 'Calendriers et imprimés',
    seoTitle: 'Calendriers personnalisés et imprimés — FB Publicité Béziers',
    seoDescription:
      'Calendriers personnalisés, cartes de visite et flyers pour les entreprises, commerces et associations de Béziers et de l’Hérault.',
    lead: 'Calendriers de fin d’année, cartes de visite et flyers à l’image de votre activité.',
    body: [
      'Le calendrier personnalisé reste l’un des supports les plus visibles : il est affiché toute l’année chez vos clients. Nous le réalisons avec vos photos et votre logo.',
      'Cartes de visite, flyers et autres imprimés complètent votre communication. L’offre détaillée est à confirmer avec l’atelier.',
    ],
    strengths: [
      { t: '12 mois de visibilité', d: 'Votre marque affichée toute l’année.' },
      { t: 'Vos photos', d: 'Un support à votre image, pas un modèle générique.' },
      { t: 'Cohérence', d: 'Une identité identique sur le textile et le papier.' },
    ],
    idealFor: ['Commerces', 'Artisans', 'Associations', 'Pompiers et clubs', 'Vœux clients'],
    supports: ['Calendriers', 'Cartes de visite', 'Flyers'],
    steps: [
      { t: 'Vos visuels', d: 'Photos, logo et informations à faire figurer.' },
      { t: 'Mise en page', d: 'Nous composons et vous envoyons une épreuve.' },
      { t: 'Impression', d: 'Après validation, impression et façonnage.' },
      { t: 'Livraison', d: 'Retrait à l’atelier ou expédition.' },
    ],
    mockup: { type: 'calendar', color: '#FFFFFF' },
    accent: 'cyan',
  },
];

export const serviceBySlug = (s: string) => SERVICES.find((x) => x.slug === s);

/* ───────── Réalisations réelles (publications Instagram @fbpublicite) ───────── */

export type RealisationTag = 'Broderie' | 'Flocage' | 'DTF' | 'Objets publicitaires';

export interface Realisation {
  id: string;
  title: string;
  client?: string;
  caption: string;
  date: string;
  tags: RealisationTag[];
  img: string;
  alt: string;
}

export const REALISATIONS: Realisation[] = [
  {
    id: 'porte-cles-horse-power',
    title: 'Porte-clés en 2D',
    client: 'Horse Power Garage',
    caption: 'Porte-clés en 2D, souple et esthétique… validé !',
    date: 'Décembre 2026',
    tags: ['Objets publicitaires'],
    img: '/img/porte-cles-2d-main.webp',
    alt: 'Porte-clés PVC 2D Horse Power Garage tenus à la main',
  },
  {
    id: 'porte-cles-horse-power-serie',
    title: 'Série de porte-clés PVC',
    client: 'Horse Power Garage',
    caption: 'La série complète, relief jaune sur fond noir.',
    date: 'Décembre 2026',
    tags: ['Objets publicitaires'],
    img: '/img/porte-cles-2d-serie.webp',
    alt: 'Quatre porte-clés Horse Power Garage posés dans une main',
  },
  {
    id: 'cocktails-oversized',
    title: 'T-shirt oversized Cocktails',
    client: 'Le Nœud Rose',
    caption: 'Flocage sur t-shirt oversized pour @lenoeudrose.',
    date: 'Octobre 2026',
    tags: ['Flocage'],
    img: '/img/tshirt-oversized-cocktails.webp',
    alt: 'T-shirt oversized anthracite avec visuel Cocktails au dos',
  },
  {
    id: 'feria-2026',
    title: 'T-shirt Féria 2026',
    caption: 'C’est demain ! Les t-shirts de la Féria sont prêts.',
    date: 'Août 2026',
    tags: ['Flocage'],
    img: '/img/tshirt-feria-2026.webp',
    alt: 'T-shirt rouge Féria 2026 sur cintre',
  },
  {
    id: 'grand-prix-feria-petanque',
    title: 'Grand Prix de la Féria, pétanque',
    caption: 'Transfert couleur pour le concours de pétanque de la Féria.',
    date: 'Août 2026',
    tags: ['DTF'],
    img: '/img/dtf-grand-prix-feria.webp',
    alt: 'T-shirt blanc avec visuel Grand Prix de la Feria concours de pétanque',
  },
  {
    id: 'pelage-dtf',
    title: 'Le pelage du transfert',
    caption: 'Avant les congés d’été, l’atelier finalise les dernières commandes.',
    date: 'Août 2026',
    tags: ['DTF'],
    img: '/img/dtf-petanque-pelage.webp',
    alt: 'Main retirant le film d’un transfert DTF sur un t-shirt blanc',
  },
  {
    id: 'temps-de-gaston',
    title: 'Les temps de Gaston',
    caption: 'Avant-goût d’une de nos réalisations avant la Féria de Béziers.',
    date: 'Août 2026',
    tags: ['Broderie'],
    img: '/img/broderie-temps-de-gaston.webp',
    alt: 'T-shirt blanc brodé en rouge « Les temps de Gaston »',
  },
  {
    id: 'polo-horse-power',
    title: 'Polo brodé',
    client: 'Horse Power Garage',
    caption: 'Polo noir, logo brodé jaune et blanc au cœur.',
    date: 'Été 2026',
    tags: ['Broderie'],
    img: '/img/polo-brode-horse-power.webp',
    alt: 'Homme en polo noir brodé Horse Power Garage, bras croisés',
  },
];

/* ───────── Logos fictifs pour tester le studio ───────── */

export interface DemoLogo {
  id: string;
  name: string;
  sector: string;
  svg: string;
  ratio: number;
}

const s = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 4}" height="${h * 4}">${body}</svg>`;

export const DEMO_LOGOS: DemoLogo[] = [
  {
    id: 'maison-orbe',
    name: 'Maison Orbe',
    sector: 'Boulangerie',
    ratio: 1,
    svg: s(
      120,
      120,
      `<circle cx="60" cy="60" r="56" fill="#F3E3C3"/><circle cx="60" cy="60" r="56" fill="none" stroke="#8A4B1F" stroke-width="3"/><circle cx="60" cy="60" r="48" fill="none" stroke="#8A4B1F" stroke-width="1" stroke-dasharray="2 3"/>
<path d="M60 26 C52 34 52 44 60 50 C68 44 68 34 60 26 Z M60 50 L60 66" fill="#8A4B1F" stroke="#8A4B1F" stroke-width="2"/>
<path d="M60 40 C50 42 46 48 47 54 C54 54 58 50 60 44 M60 40 C70 42 74 48 73 54 C66 54 62 50 60 44" fill="#B87333"/>
<text x="60" y="84" font-family="Georgia, serif" font-size="15" font-weight="700" fill="#5A2E12" text-anchor="middle">Maison Orbe</text>
<text x="60" y="98" font-family="Arial, sans-serif" font-size="6.5" letter-spacing="2" fill="#8A4B1F" text-anchor="middle">BOULANGERIE</text>`,
    ),
  },
  {
    id: 'olivette-fc',
    name: 'Olivette FC',
    sector: 'Club sportif',
    ratio: 100 / 120,
    svg: s(
      100,
      120,
      `<path d="M50 4 L94 18 L90 72 C86 96 66 110 50 116 C34 110 14 96 10 72 L6 18 Z" fill="#0E3B2E" stroke="#E9C46A" stroke-width="4"/>
<path d="M50 14 L84 25 L81 70 C78 89 63 100 50 105 C37 100 22 89 19 70 L16 25 Z" fill="none" stroke="#E9C46A" stroke-width="1.2"/>
<path d="M30 58 C40 44 60 44 70 58" stroke="#E9C46A" stroke-width="3" fill="none"/><ellipse cx="38" cy="50" rx="6" ry="3" fill="#9BBF6A" transform="rotate(-30 38 50)"/><ellipse cx="50" cy="44" rx="6" ry="3" fill="#9BBF6A"/><ellipse cx="62" cy="50" rx="6" ry="3" fill="#9BBF6A" transform="rotate(30 62 50)"/>
<text x="50" y="82" font-family="Arial Black, Arial, sans-serif" font-size="15" font-weight="900" fill="#fff" text-anchor="middle">OFC</text>
<text x="50" y="35" font-family="Arial, sans-serif" font-size="7" font-weight="700" letter-spacing="1" fill="#E9C46A" text-anchor="middle">OLIVETTE</text>`,
    ),
  },
  {
    id: 'brasserie-nord',
    name: 'Brasserie Nord',
    sector: 'Restaurant',
    ratio: 160 / 70,
    svg: s(
      160,
      70,
      `<rect x="2" y="2" width="156" height="66" rx="6" fill="#151515"/><rect x="7" y="7" width="146" height="56" rx="3" fill="none" stroke="#D9B44A" stroke-width="1.2"/>
<path d="M22 22 L30 48 L38 22" fill="none" stroke="#D9B44A" stroke-width="3"/><circle cx="30" cy="18" r="3" fill="#D9B44A"/>
<text x="98" y="36" font-family="Georgia, serif" font-size="20" font-style="italic" fill="#F4F1E8" text-anchor="middle">Brasserie</text>
<text x="98" y="54" font-family="Arial, sans-serif" font-size="10" letter-spacing="6" fill="#D9B44A" text-anchor="middle">NORD</text>`,
    ),
  },
  {
    id: 'studio-kairo',
    name: 'Studio Kairo',
    sector: 'Agence',
    ratio: 1,
    svg: s(
      100,
      100,
      `<rect x="10" y="10" width="80" height="80" rx="22" fill="#00A8DF"/><path d="M36 28 L36 72 M36 52 L62 28 M44 46 L66 72" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="72" cy="30" r="7" fill="#F4D525"/>`,
    ),
  },
  {
    id: 'garrigues',
    name: 'Domaine des Garrigues',
    sector: 'Domaine viticole',
    ratio: 140 / 110,
    svg: s(
      140,
      110,
      `<g fill="#6B1F2D">${[
        [70, 22],
        [62, 32],
        [78, 32],
        [54, 42],
        [70, 42],
        [86, 42],
        [62, 52],
        [78, 52],
        [70, 62],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5"/>`)
        .join('')}</g><path d="M70 14 C74 6 84 4 90 8 C84 10 78 12 72 16" fill="#3E6B3A"/>
<text x="70" y="88" font-family="Georgia, serif" font-size="13" fill="#2A2A2A" text-anchor="middle">Domaine des Garrigues</text>
<text x="70" y="101" font-family="Arial, sans-serif" font-size="6.5" letter-spacing="3" fill="#6B1F2D" text-anchor="middle">HÉRAULT</text>`,
    ),
  },
];

export const demoLogoDataUrl = (l: DemoLogo) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(l.svg)}`;

/* ───────── Packs métiers ───────── */

export interface Pack {
  id: string;
  name: string;
  audience: string;
  pitch: string;
  items: { slug: string; qty: number; color?: string }[];
}

export const PACKS: Pack[] = [
  {
    id: 'artisan',
    name: 'Pack Artisan',
    audience: 'Bâtiment, garages, entretien',
    pitch: 'Une équipe identifiable sur le terrain, du chantier à la camionnette.',
    items: [
      { slug: 'polo-workwear', qty: 6, color: 'anthracite' },
      { slug: 'softshell', qty: 3, color: 'noir' },
      { slug: 'casquette-6-panneaux', qty: 6, color: 'noir' },
      { slug: 'cartes-de-visite', qty: 1, color: 'blanc' },
    ],
  },
  {
    id: 'restaurant',
    name: 'Pack Restaurant',
    audience: 'Restaurants, bars, boulangeries',
    pitch: 'Cuisine, salle et comptoir habillés à l’identique.',
    items: [
      { slug: 'tablier-cuisine', qty: 4, color: 'noir' },
      { slug: 'tablier-bistrot', qty: 4, color: 'noir' },
      { slug: 't-shirt-premium-bio', qty: 8, color: 'noir' },
      { slug: 'casquette-6-panneaux', qty: 4, color: 'noir' },
    ],
  },
  {
    id: 'entreprise',
    name: 'Pack Entreprise',
    audience: 'PME, commerces, accueil',
    pitch: 'Tenues, cadeaux clients et supports de bureau aux couleurs de la marque.',
    items: [
      { slug: 'polo-classique', qty: 10, color: 'marine' },
      { slug: 'softshell', qty: 5, color: 'marine' },
      { slug: 'mug-ceramique', qty: 20, color: 'blanc' },
      { slug: 'cartes-de-visite-premium', qty: 2, color: 'noir' },
    ],
  },
  {
    id: 'association',
    name: 'Pack Association',
    audience: 'Clubs, associations, comités des fêtes',
    pitch: 'Bénévoles, joueurs et supporters réunis sous les mêmes couleurs.',
    items: [
      { slug: 't-shirt-classique', qty: 25, color: 'royal' },
      { slug: 'hoodie-classique', qty: 10, color: 'marine' },
      { slug: 'gourde-inox', qty: 10, color: 'inox' },
      { slug: 'porte-cles-pvc-2d', qty: 50, color: 'noir' },
    ],
  },
];
