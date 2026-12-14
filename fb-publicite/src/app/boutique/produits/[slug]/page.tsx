import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PRODUCTS, productBySlug, categoryById } from '@/data/products';
import { ProductDetail } from '@/components/shop/ProductDetail';
import { JsonLd, breadcrumbLd } from '@/components/ui/JsonLd';
import { SITE } from '@/config/site';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) return {};
  return {
    title: `${p.name} personnalisé`,
    description: `${p.name} à personnaliser avec votre logo (${p.techniques.join(', ')}). ${p.description}`.slice(0, 158),
    alternates: { canonical: `/boutique/produits/${p.slug}/` },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) notFound();
  const cat = categoryById(p.category);
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: p.name,
          description: p.description,
          category: cat?.name,
          brand: { '@type': 'Brand', name: SITE.name },
          material: p.material,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'EUR',
            price: p.price.toFixed(2),
            availability: 'https://schema.org/InStock',
            seller: { '@type': 'Organization', name: SITE.name },
          },
        }}
      />
      <JsonLd
        data={breadcrumbLd([
          { name: 'Boutique', path: '/boutique/' },
          { name: cat?.name ?? 'Produits', path: `/boutique/produits/?c=${p.category}` },
          { name: p.name, path: `/boutique/produits/${p.slug}/` },
        ])}
      />
      <Suspense>
        <ProductDetail slug={p.slug} />
      </Suspense>
    </>
  );
}
