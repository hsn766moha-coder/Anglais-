'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { CATEGORIES } from '@/data/products';
import { useHydrated, useStore } from '@/lib/store';
import { Mockup } from '@/components/ui/Mockup';
import { SearchOverlay } from './SearchOverlay';
import { CartDrawer } from './CartDrawer';

export function ShopHeader() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const cartCount = useStore((s) => s.cart.reduce((a, c) => a + c.qty, 0));
  const favCount = useStore((s) => s.favorites.length);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const [mega, setMega] = useState(false);
  const [search, setSearch] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    setMega(false);
    setMobile(false);
    setSearch(false);
  }, [pathname]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  const NAV = [
    { href: '/boutique/produits/', label: 'Boutique', mega: true },
    { href: '/boutique/studio/', label: 'Design Studio' },
    { href: '/boutique/packs/', label: 'Packs métiers' },
    { href: '/boutique/pro/', label: 'Espace pro' },
  ];

  return (
    <>
      <header
        className={`no-print sticky top-[var(--demobar-h)] z-50 transition-[background-color,box-shadow] duration-300 ${
          scrolled || mega ? 'bg-white/90 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl' : 'bg-white'
        }`}
        onMouseLeave={() => setMega(false)}
      >
        <div className="container-fb flex h-[72px] items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <BrandLogo href="/boutique/" />
            <nav aria-label="Navigation boutique" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {NAV.map((n) => (
                  <li key={n.href} onMouseEnter={() => setMega(!!n.mega)}>
                    <Link
                      href={n.href}
                      onFocus={() => setMega(!!n.mega)}
                      className={`flex h-10 items-center rounded-full px-3.5 text-[14.5px] font-semibold transition-colors ${
                        pathname?.startsWith(n.href) ? 'text-carbon' : 'text-carbon/60 hover:text-carbon'
                      }`}
                    >
                      {n.label}
                      {n.href.includes('studio') && <span className="ml-2 rounded-full bg-magenta px-1.5 py-0.5 text-[10px] font-bold text-white">2D</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setSearch(true)}
              className="hidden h-10 w-64 items-center gap-2.5 rounded-full bg-paper px-4 text-[14px] text-mute transition-colors hover:bg-stone md:flex"
              aria-label="Rechercher un produit"
            >
              <Search size={16} /> Rechercher un produit
              <kbd className="ml-auto rounded bg-white px-1.5 text-[11px] font-semibold">⌘K</kbd>
            </button>
            <button onClick={() => setSearch(true)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-paper md:hidden" aria-label="Rechercher">
              <Search size={20} />
            </button>
            <Link href="/boutique/favoris/" className="relative hidden h-11 w-11 place-items-center rounded-full hover:bg-paper sm:grid" aria-label={`Favoris (${hydrated ? favCount : 0})`}>
              <Heart size={20} />
              {hydrated && favCount > 0 && <span className="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-magenta px-1 text-[10.5px] font-bold text-white">{favCount}</span>}
            </Link>
            <Link href="/boutique/compte/" className="hidden h-11 w-11 place-items-center rounded-full hover:bg-paper sm:grid" aria-label="Mon compte">
              <User size={20} />
            </Link>
            <button onClick={() => setCartOpen(true)} className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-paper" aria-label={`Panier (${hydrated ? cartCount : 0} articles)`}>
              <ShoppingBag size={20} />
              {hydrated && cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-carbon px-1 text-[10.5px] font-bold text-white"
                >
                  {cartCount}
                </motion.span>
              )}
            </button>
            <button onClick={() => setMobile(true)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-paper lg:hidden" aria-label="Ouvrir le menu">
              <Menu size={21} />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mega && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-x-0 top-full hidden border-t border-line bg-white shadow-[0_30px_60px_-30px_rgba(0,0,0,.25)] lg:block"
              onMouseEnter={() => setMega(true)}
            >
              <div className="container-fb grid grid-cols-9 gap-2 py-6">
                {CATEGORIES.map((c) => (
                  <Link key={c.id} href={`/boutique/produits/?c=${c.id}`} className="group rounded-2xl p-2 text-center hover:bg-paper">
                    <span className="block rounded-xl bg-paper p-2 group-hover:bg-white">
                      <Mockup type={c.cover} color={c.coverColor} className="mx-auto aspect-[6/7] w-full transition-transform duration-500 group-hover:scale-105" />
                    </span>
                    <span className="mt-2 block text-[13px] font-semibold leading-tight">{c.short}</span>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {mobile && (
          <motion.div className="fixed inset-0 z-[75] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/40" onClick={() => setMobile(false)} />
            <motion.nav
              aria-label="Menu mobile"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-0 right-0 top-0 flex w-[88%] max-w-sm flex-col overflow-y-auto bg-white p-6"
            >
              <div className="flex justify-between">
                <BrandLogo href="/boutique/" size={36} />
                <button onClick={() => setMobile(false)} aria-label="Fermer" className="grid h-11 w-11 place-items-center rounded-full bg-paper">
                  <X size={20} />
                </button>
              </div>
              <ul className="mt-8 space-y-1">
                {[...NAV, { href: '/boutique/favoris/', label: 'Favoris' }, { href: '/boutique/compte/', label: 'Mon compte' }].map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="block py-2.5 text-2xl font-semibold tracking-[-0.03em]">
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-8 text-[13px] font-semibold text-mute">Catégories</p>
              <ul className="mt-2 grid grid-cols-2 gap-2">
                {CATEGORIES.map((c) => (
                  <li key={c.id}>
                    <Link href={`/boutique/produits/?c=${c.id}`} className="block rounded-xl bg-paper px-3 py-2.5 text-[14px] font-medium">
                      {c.short}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchOverlay open={search} onClose={() => setSearch(false)} />
      <CartDrawer />
    </>
  );
}
