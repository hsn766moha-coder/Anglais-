import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/manrope';
import './globals.css';
import { DemoBar } from '@/components/ui/DemoBar';
import { Toast } from '@/components/ui/Toast';
import { Providers } from '@/components/ui/Providers';
import { SITE } from '@/config/site';
import { JsonLd, localBusinessLd } from '@/components/ui/JsonLd';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.demoUrl),
  title: {
    default: 'FB Publicité — Flocage, broderie et objets publicitaires à Béziers',
    template: '%s | FB Publicité Béziers',
  },
  description:
    'Atelier de flocage, broderie, impression DTF et objets publicitaires à Béziers (Hérault). Textiles personnalisés de la pièce unique aux grandes séries, livraison partout en France.',
  // Maquette de démonstration : jamais indexée pour ne pas concurrencer le site officiel.
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: 'FB Publicité',
    images: ['/img/logo-fbp-512.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#151515',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-14 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
          Aller au contenu
        </a>
        <JsonLd data={localBusinessLd()} />
        <Providers>
          <DemoBar />
          <div style={{ paddingTop: 'var(--demobar-h)' }}>{children}</div>
          <Toast />
        </Providers>
      </body>
    </html>
  );
}
