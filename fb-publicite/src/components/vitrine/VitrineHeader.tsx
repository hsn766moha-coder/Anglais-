'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { SERVICES } from '@/data/content';
import { SITE } from '@/config/site';
import { Mockup } from '@/components/ui/Mockup';

const NAV = [
  { href: '/atelier/', label: 'L’atelier' },
  { href: '/prestations/', label: 'Prestations', mega: true },
  { href: '/realisations/', label: 'Réalisations' },
  { href: '/professionnels/', label: 'Professionnels' },
  { href: '/catalogue/', label: 'Catalogue' },
  { href: '/contact/', label: 'Contact' },
];

export function VitrineHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    setMega(false);
    setMobile(false);
  }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = mobile ? 'hidden' : '';
  }, [mobile]);

  return (
    <header
      className={`no-print sticky top-[var(--demobar-h)] z-50 transition-[background-color,box-shadow] duration-300 ${
        scrolled || mega ? 'bg-paper/90 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl' : 'bg-paper'
      }`}
      onMouseLeave={() => setMega(false)}
    >
      <div className="container-fb flex h-[76px] items-center justify-between gap-6">
        <BrandLogo />
        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => {
              const active = pathname?.startsWith(n.href);
              return (
                <li key={n.href} onMouseEnter={() => setMega(!!n.mega)}>
                  <Link
                    href={n.href}
                    aria-expanded={n.mega ? mega : undefined}
                    onFocus={() => setMega(!!n.mega)}
                    className={`flex h-10 items-center gap-1 rounded-full px-3.5 text-[14.5px] font-medium transition-colors ${
                      active ? 'text-carbon' : 'text-carbon/65 hover:text-carbon'
                    }`}
                  >
                    {n.label}
                    {n.mega && <ChevronDown size={14} className={`transition-transform ${mega ? 'rotate-180' : ''}`} />}
                    {active && <span className="thread ml-1 h-[3px] w-3 rounded-full" aria-hidden />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <a href={SITE.phones[0].href} className="hidden h-10 items-center gap-2 rounded-full px-3 text-[14px] font-semibold xl:flex">
            <Phone size={15} /> {SITE.phones[0].display}
          </a>
          <Link href="/devis/" className="btn btn-dark btn-sm hidden sm:inline-flex">
            Demander un devis
          </Link>
          <button className="grid h-11 w-11 place-items-center rounded-full hover:bg-stone lg:hidden" aria-label="Ouvrir le menu" onClick={() => setMobile(true)}>
            <Menu size={22} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mega && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="absolute inset-x-0 top-full hidden border-t border-line bg-paper/97 shadow-[0_30px_60px_-30px_rgba(0,0,0,.25)] backdrop-blur-xl lg:block"
            onMouseEnter={() => setMega(true)}
          >
            <div className="container-fb grid grid-cols-[1fr_300px] gap-10 py-8">
              <ul className="grid grid-cols-2 gap-x-8 gap-y-1 xl:grid-cols-3">
                {SERVICES.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/prestations/${s.slug}/`} className="group block rounded-2xl p-4 hover:bg-white">
                      <span className="block text-[16px] font-semibold tracking-[-0.01em]">{s.title}</span>
                      <span className="mt-1 block text-[13.5px] leading-snug text-mute">{s.lead}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/techniques/" className="group relative overflow-hidden rounded-3xl bg-white p-5">
                <Mockup type="polo" color="#151515" className="mx-auto h-44 w-40 transition-transform duration-500 group-hover:scale-105" />
                <span className="mt-2 block text-[15px] font-semibold">Quelle technique choisir ?</span>
                <span className="block text-[13px] text-mute">Broderie, flocage, DTF ou sérigraphie : le comparatif.</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mobile && (
          <motion.div className="fixed inset-0 z-[75] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/40" onClick={() => setMobile(false)} />
            <motion.nav
              aria-label="Menu mobile"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-0 right-0 top-0 flex w-[88%] max-w-sm flex-col overflow-y-auto bg-paper p-6"
            >
              <div className="flex items-center justify-between">
                <BrandLogo size={36} />
                <button aria-label="Fermer le menu" className="grid h-11 w-11 place-items-center rounded-full bg-white" onClick={() => setMobile(false)}>
                  <X size={20} />
                </button>
              </div>
              <ul className="mt-8 space-y-1">
                {NAV.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="block rounded-xl py-3 text-2xl font-semibold tracking-[-0.03em]">
                      {n.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/techniques/" className="block rounded-xl py-3 text-2xl font-semibold tracking-[-0.03em]">
                    Techniques
                  </Link>
                </li>
              </ul>
              <div className="mt-auto space-y-3 pt-8">
                <Link href="/devis/" className="btn btn-dark w-full">
                  Demander un devis
                </Link>
                <a href={SITE.phones[0].href} className="btn btn-light w-full">
                  <Phone size={16} /> {SITE.phones[0].display}
                </a>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
