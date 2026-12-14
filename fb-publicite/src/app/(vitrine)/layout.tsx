import { VitrineHeader } from '@/components/vitrine/VitrineHeader';
import { SiteFooter } from '@/components/vitrine/SiteFooter';
import { QuickContact } from '@/components/vitrine/QuickContact';

export default function VitrineLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <VitrineHeader />
      <main id="contenu">{children}</main>
      <SiteFooter />
      <QuickContact />
    </>
  );
}
