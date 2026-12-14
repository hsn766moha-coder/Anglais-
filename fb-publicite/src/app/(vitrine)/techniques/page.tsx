import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/ui/PageHero';
import { TechniqueQuiz } from '@/components/vitrine/TechniqueQuiz';

export const metadata: Metadata = {
  title: 'Broderie, flocage, DTF ou sérigraphie : quelle technique choisir ?',
  description: 'Comparatif des techniques de marquage textile : broderie, flocage, impression DTF et sérigraphie. Rendu, durabilité, quantités et supports.',
  alternates: { canonical: '/techniques/' },
};

const ROWS = [
  ['Rendu', 'Relief, fil brillant', 'Aplat mat ou velouté', 'Photo, dégradés', 'Encres franches'],
  ['Couleurs', 'Jusqu’à une dizaine de fils', '1 à 3 couleurs', 'Illimitées', 'Limitées, par écran'],
  ['Quantités idéales', 'Dès 1 pièce', 'Dès 1 pièce', 'Dès 1 pièce', 'Grandes séries'],
  ['Durabilité', 'Excellente', 'Très bonne', 'Très bonne', 'Excellente'],
  ['Supports favoris', 'Polos, casquettes, vestes', 'Maillots, t-shirts', 'T-shirts, sweats, sacs', 'T-shirts, sweats'],
  ['Pour', 'Image de marque durable', 'Noms, numéros, textes', 'Visuels riches', 'Volume et prix unitaire'],
];

export default function TechniquesPage() {
  return (
    <>
      <PageHero
        crumbs={[
          { name: 'Accueil', path: '/' },
          { name: 'Techniques', path: '/techniques/' },
        ]}
        title="Quelle technique pour votre projet ?"
        lead="Chaque technique a ses forces. Voici l’essentiel pour comparer, et un guide en trois questions pour vous orienter."
      />
      <section className="container-fb">
        <div className="overflow-x-auto rounded-[28px] bg-white">
          <table className="w-full min-w-[760px] text-left text-[15px]">
            <caption className="sr-only">Comparatif des techniques de marquage</caption>
            <thead>
              <tr className="border-b border-line">
                <th className="p-5" />
                {[
                  ['Broderie', '/prestations/broderie/', 'bg-magenta'],
                  ['Flocage', '/prestations/flocage/', 'bg-cyan'],
                  ['DTF', '/prestations/impression-dtf/', 'bg-jaune'],
                  ['Sérigraphie', '/prestations/serigraphie/', 'bg-carbon'],
                ].map(([t, h, c]) => (
                  <th key={t} className="p-5 align-bottom">
                    <span className={`mb-3 block h-1 w-8 rounded-full ${c}`} />
                    <Link href={h} className="text-[18px] font-semibold tracking-[-0.02em] hover:underline">
                      {t}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, ...vals]) => (
                <tr key={label} className="border-b border-line/70 last:border-0">
                  <th scope="row" className="p-5 text-[13.5px] font-semibold text-mute">
                    {label}
                  </th>
                  {vals.map((v, i) => (
                    <td key={i} className="p-5">
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <TechniqueQuiz />
    </>
  );
}
