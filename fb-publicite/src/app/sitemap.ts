import type { MetadataRoute } from 'next';
import { SITE } from '@/config/site';
import { SERVICES } from '@/data/content';
import { PRODUCTS } from '@/data/products';

export const dynamic = 'force-static';

/** Plan du site. La démo reste en noindex (robots.txt + en-têtes) : ce fichier sert de modèle pour la mise en ligne. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.demoUrl;
  const now = new Date();
  const vitrine = ['/', '/atelier/', '/prestations/', '/realisations/', '/professionnels/', '/catalogue/', '/techniques/', '/devis/', '/contact/'];
  const shop = ['/boutique/', '/boutique/produits/', '/boutique/studio/', '/boutique/packs/', '/boutique/pro/'];
  return [
    ...vitrine.map((p) => ({ url: `${base}${p}`, lastModified: now, priority: p === '/' ? 1 : 0.8 })),
    ...SERVICES.map((s) => ({ url: `${base}/prestations/${s.slug}/`, lastModified: now, priority: 0.9 })),
    ...shop.map((p) => ({ url: `${base}${p}`, lastModified: now, priority: 0.7 })),
    ...PRODUCTS.map((p) => ({ url: `${base}/boutique/produits/${p.slug}/`, lastModified: now, priority: 0.6 })),
  ];
}
