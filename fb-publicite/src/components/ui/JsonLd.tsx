import { SITE } from '@/config/site';

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function localBusinessLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${SITE.officialUrl}#entreprise`,
    name: 'FB Publicité — Flocage Broderie Publicité',
    url: SITE.officialUrl,
    image: `${SITE.demoUrl}/img/logo-fbp-512.png`,
    logo: `${SITE.demoUrl}/img/logo-fbp-512.png`,
    telephone: '+33480948870',
    email: SITE.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.address.street,
      postalCode: SITE.address.postalCode,
      addressLocality: SITE.address.city,
      addressRegion: 'Occitanie',
      addressCountry: 'FR',
    },
    geo: { '@type': 'GeoCoordinates', latitude: SITE.address.geo.lat, longitude: SITE.address.geo.lng },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '09:00', closes: '17:30' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Friday', opens: '09:00', closes: '15:00' },
    ],
    areaServed: ['Béziers', 'Hérault', 'Occitanie', 'France'],
    sameAs: [SITE.instagram],
    makesOffer: SITE.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s } })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE.demoUrl}${it.path}` })),
  };
}
