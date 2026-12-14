'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';

const Q = [
  { id: 'qty', q: 'Combien de pièces ?', a: [['1-20', 'Moins de 20'], ['20-100', 'De 20 à 100'], ['100+', 'Plus de 100']] },
  { id: 'visual', q: 'À quoi ressemble votre visuel ?', a: [['logo', 'Un logo simple'], ['text', 'Du texte, des noms, des numéros'], ['photo', 'Une photo ou beaucoup de couleurs']] },
  { id: 'support', q: 'Sur quel support ?', a: [['polo', 'Polo, casquette, veste'], ['tee', 'T-shirt, sweat, sac'], ['sport', 'Maillot de sport']] },
] as const;

type Answers = Partial<Record<(typeof Q)[number]['id'], string>>;

function recommend(a: Answers) {
  if (a.visual === 'photo') return a.qty === '100+' ? ['sérigraphie', 'serigraphie', 'Sur ce volume, la sérigraphie optimise le prix si le nombre de couleurs reste raisonnable. Sinon, le DTF garde tous les détails.'] : ['impression DTF', 'impression-dtf', 'Le DTF reproduit photos et dégradés fidèlement, sans frais de mise en route.'];
  if (a.visual === 'text' || a.support === 'sport') return ['flocage', 'flocage', 'Le flocage donne des textes nets et permet un nom ou un numéro différent sur chaque pièce.'];
  if (a.support === 'polo') return ['broderie', 'broderie', 'Sur un polo, une casquette ou une veste, la broderie offre le rendu le plus professionnel et le plus durable.'];
  if (a.qty === '100+') return ['sérigraphie', 'serigraphie', 'Pour un logo simple en grande quantité, la sérigraphie offre le meilleur prix unitaire.'];
  return ['impression DTF', 'impression-dtf', 'Souple et économique en petite série, le DTF s’adapte à presque tous les textiles.'];
}

export function TechniqueQuiz() {
  const [a, setA] = useState<Answers>({});
  const step = Q.findIndex((q) => !a[q.id]);
  const done = step === -1;
  const rec = done ? recommend(a) : null;
  return (
    <section className="container-fb py-20 md:py-28" aria-labelledby="quiz">
      <div className="grid overflow-hidden rounded-[32px] bg-carbon text-white md:grid-cols-[1fr_1.2fr]">
        <div className="p-8 md:p-12">
          <h2 id="quiz" className="h2">
            Trouvez votre technique en trois questions.
          </h2>
          <ol className="mt-8 flex gap-2" aria-label="Progression">
            {Q.map((q, i) => (
              <li key={q.id} className={`h-1 flex-1 rounded-full ${i < (done ? 3 : step) ? 'thread' : 'bg-white/15'}`} />
            ))}
          </ol>
        </div>
        <div className="min-h-[320px] bg-white/[0.04] p-8 md:p-12" aria-live="polite">
          <AnimatePresence mode="wait">
            {!done ? (
              <motion.div key={Q[step].id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
                <p className="text-[14px] text-white/50">Question {step + 1} sur 3</p>
                <p className="mt-2 text-[24px] font-semibold tracking-[-0.02em]">{Q[step].q}</p>
                <div className="mt-6 grid gap-2">
                  {Q[step].a.map(([v, l]) => (
                    <button key={v} onClick={() => setA({ ...a, [Q[step].id]: v })} className="rounded-2xl bg-white/[0.07] px-5 py-4 text-left text-[16px] font-medium transition-colors hover:bg-white hover:text-carbon">
                      {l}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div key="res" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <p className="text-[14px] text-white/50">Notre recommandation</p>
                <p className="mt-2 text-[34px] font-semibold capitalize tracking-[-0.03em]">{rec![0]}</p>
                <p className="mt-3 max-w-md text-[16px] leading-relaxed text-white/70">{rec![2]}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={`/devis/?prestation=${rec![1]}`} className="btn bg-white text-carbon hover:bg-paper">
                    Demander un devis
                  </Link>
                  <Link href={`/prestations/${rec![1]}/`} className="btn border border-white/25 hover:bg-white/10">
                    En savoir plus
                  </Link>
                  <button onClick={() => setA({})} className="btn text-white/70 hover:text-white">
                    <RotateCcw size={16} /> Recommencer
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
