import type { Metadata } from 'next';
import { StudioLoader } from '@/components/studio/StudioLoader';

export const metadata: Metadata = {
  title: 'FBP Design Studio : personnalisez vos textiles et objets',
  description: 'Importez votre logo, placez-le, choisissez la technique (broderie, DTF, flocage) et la couleur du textile : aperçu en direct et prix calculé automatiquement.',
  alternates: { canonical: '/boutique/studio/' },
};

export default function StudioPage() {
  return <StudioLoader />;
}
