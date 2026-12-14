import type { Metadata } from 'next';
import { ShopHeader } from '@/components/shop/ShopHeader';
import { SiteFooter } from '@/components/vitrine/SiteFooter';

export const metadata: Metadata = {
  title: { default: 'Boutique — textiles et objets personnalisés en ligne', template: '%s | Boutique FB Publicité' },
  description: 'Personnalisez en ligne t-shirts, polos, sweats, casquettes, tabliers, mugs et objets publicitaires. Aperçu en direct, prix dégressifs, fabrication à Béziers.',
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white">
      <ShopHeader />
      <main id="contenu">{children}</main>
      <SiteFooter shop />
    </div>
  );
}
