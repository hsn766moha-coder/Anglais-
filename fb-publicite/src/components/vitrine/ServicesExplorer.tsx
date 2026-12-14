'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { SERVICES } from '@/data/content';
import { Mockup } from '@/components/ui/Mockup';

const ACCENT = { cyan: 'var(--color-cyan)', magenta: 'var(--color-magenta)', jaune: 'var(--color-jaune)' };

/** Liste éditoriale des prestations : survoler une ligne affiche son visuel. */
export function ServicesExplorer() {
  const [active, setActive] = useState(0);
  const s = SERVICES[active];
  return (
    <section className="bg-white py-20 md:py-28" aria-labelledby="prestations">
      <div className="container-fb">
        <div className="max-w-2xl">
          <h2 id="prestations" className="h2">
            Sept savoir-faire, un seul atelier.
          </h2>
          <p className="lead mt-4">Textile, objets et imprimés : tout ce qui porte votre marque se prépare au même endroit.</p>
        </div>
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_420px]">
          <ul className="border-t border-line">
            {SERVICES.map((sv, i) => (
              <li key={sv.slug} className="border-b border-line">
                <Link
                  href={`/prestations/${sv.slug}/`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group grid grid-cols-[1fr_auto] items-center gap-4 py-6 md:py-7"
                >
                  <span>
                    <span className="flex items-center gap-3">
                      <span
                        className="h-2.5 w-2.5 rounded-full transition-transform duration-300 group-hover:scale-125"
                        style={{ background: active === i ? ACCENT[sv.accent] : 'var(--color-line)' }}
                        aria-hidden
                      />
                      <span className="text-[clamp(1.45rem,2.6vw,2.2rem)] font-semibold tracking-[-0.035em]">{sv.title}</span>
                    </span>
                    <span className="mt-1.5 block max-w-xl pl-[22px] text-[15px] leading-relaxed text-mute">{sv.lead}</span>
                  </span>
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-line transition-colors group-hover:bg-carbon group-hover:text-white">
                    <ArrowUpRight size={18} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="sticky top-40 hidden h-[520px] overflow-hidden rounded-[28px] bg-stone lg:block">
            <AnimatePresence mode="wait">
              <motion.div
                key={s.slug}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                {s.photo ? (
                  <img src={s.photo} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Mockup type={s.mockup.type} color={s.mockup.color} className="mx-auto h-full w-[85%] py-10" />
                )}
                <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/92 p-4 backdrop-blur">
                  <p className="text-[13px] text-mute">Idéal pour</p>
                  <p className="mt-0.5 text-[14.5px] font-semibold">{s.idealFor.slice(0, 3).join(', ')}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
