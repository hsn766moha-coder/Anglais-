'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { MapPin, Truck, Layers } from 'lucide-react';

const ease = [0.22, 1, 0.36, 1] as const;

export function HeroVitrine() {
  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-title">
      <div className="container-fb grid items-end gap-10 pb-16 pt-10 md:pt-16 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:pb-24">
        <div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="mb-8 flex items-center gap-3 text-[14px] font-medium text-mute">
            <span className="cmy" aria-hidden>
              <i />
              <i />
              <i />
            </span>
            Atelier de personnalisation à Béziers
          </motion.div>
          <h1 id="hero-title" className="display display-hero">
            {['Votre identité.', 'Notre savoir-faire.'].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.08em]">
                <motion.span
                  className="block"
                  initial={{ y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45, ease }}
            className="lead mt-8 max-w-xl"
          >
            De la broderie à l’impression textile, notre atelier de Béziers donne vie à vos projets, de la pièce unique aux grandes séries.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55, ease }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <Link href="/devis/" className="btn btn-dark">
              Demander un devis
            </Link>
            <Link href="/realisations/" className="btn btn-light">
              Voir nos réalisations
            </Link>
          </motion.div>
          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.75 }}
            className="mt-12 grid max-w-xl grid-cols-1 gap-4 border-t border-line pt-6 text-[14px] sm:grid-cols-3"
          >
            <li className="flex items-center gap-2.5">
              <MapPin size={17} className="text-cyan" /> Atelier à Béziers
            </li>
            <li className="flex items-center gap-2.5">
              <Layers size={17} className="text-magenta" /> Pièce unique ou grande série
            </li>
            <li className="flex items-center gap-2.5">
              <Truck size={17} className="text-[#c9a800]" /> Livraison en France
            </li>
          </motion.ul>
        </div>

        <div className="relative grid grid-cols-[1.25fr_1fr] gap-3 md:gap-4">
          <motion.figure
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.2, ease }}
            className="relative row-span-2 overflow-hidden rounded-[28px] bg-stone"
          >
            <img src="/img/broderie-temps-de-gaston.webp" alt="T-shirt blanc brodé en rouge « Les temps de Gaston »" className="h-full min-h-[380px] w-full object-cover md:min-h-[520px]" fetchPriority="high" />
            <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/92 px-3.5 py-1.5 text-[12.5px] font-semibold backdrop-blur">Broderie · Les temps de Gaston</figcaption>
          </motion.figure>
          <motion.figure
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4, ease }}
            className="relative overflow-hidden rounded-[24px] bg-stone"
          >
            <img src="/img/porte-cles-2d-serie.webp" alt="Porte-clés PVC 2D Horse Power Garage" className="aspect-[4/5] h-full w-full object-cover" />
            <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/92 px-3 py-1 text-[12px] font-semibold backdrop-blur">Porte-clés 2D</figcaption>
          </motion.figure>
          <motion.figure
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5, ease }}
            className="relative overflow-hidden rounded-[24px] bg-stone"
          >
            <img src="/img/tshirt-feria-2026.webp" alt="T-shirt rouge Féria 2026" className="aspect-[4/5] h-full w-full object-cover" />
            <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/92 px-3 py-1 text-[12px] font-semibold backdrop-blur">Féria 2026</figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
}
