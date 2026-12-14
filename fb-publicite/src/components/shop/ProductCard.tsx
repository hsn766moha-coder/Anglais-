'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useState } from 'react';
import { COLORS, type Product } from '@/data/products';
import { euro } from '@/config/pricing';
import { Mockup } from '@/components/ui/Mockup';
import { useHydrated, useStore } from '@/lib/store';
import { logoOverlay, TYPE_DEFS, zoneById } from '@/lib/mockups';

/** Carte produit façon « vitrine de sport » : grand visuel, coloris survolables, logo client appliqué si disponible. */
export function ProductCard({ p, withLogo = true, size = 'md' }: { p: Product; withLogo?: boolean; size?: 'md' | 'lg' }) {
  const [color, setColor] = useState(p.colors[0]);
  const hydrated = useHydrated();
  const fav = useStore((s) => s.favorites.includes(p.slug));
  const toggle = useStore((s) => s.toggleFavorite);
  const notify = useStore((s) => s.notify);
  const logo = useStore((s) => s.activeLogo);
  const zone = zoneById(p.type, TYPE_DEFS[p.type].defaultZone)!;
  const overlay = hydrated && withLogo && logo && zone.view === 'front' ? logoOverlay(zone, logo.src, logo.ratio) : undefined;
  return (
    <div className="group relative">
      <Link href={`/boutique/produits/${p.slug}/?couleur=${color}`} className="block">
        <span className={`relative block overflow-hidden rounded-[22px] bg-stone ${size === 'lg' ? 'p-8' : 'p-5'} transition-colors group-hover:bg-[#e8e5de]`}>
          <Mockup type={p.type} color={COLORS[color].hex} overlay={overlay} hiVis={p.hiVis} title={p.name} className="mx-auto aspect-[6/7] w-[88%] transition-transform duration-500 ease-out group-hover:scale-[1.035]" />
          {p.badge && <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-semibold">{p.badge}</span>}
        </span>
        <span className="mt-3 flex items-start justify-between gap-3">
          <span>
            <span className="block text-[15.5px] font-semibold tracking-[-0.01em]">{p.name}</span>
            <span className="block text-[13px] text-mute">
              {p.colors.length} coloris · {p.material.split(',')[0]}
            </span>
          </span>
          <span className="shrink-0 text-right text-[15px] font-semibold">
            <span className="block text-[11px] font-medium text-mute">dès</span>
            {euro(p.price)}
          </span>
        </span>
      </Link>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={`Coloris de ${p.name}`}>
        {p.colors.slice(0, 8).map((c) => (
          <button
            key={c}
            aria-label={COLORS[c].name}
            aria-pressed={color === c}
            onMouseEnter={() => setColor(c)}
            onFocus={() => setColor(c)}
            onClick={() => setColor(c)}
            className={`h-4 w-4 rounded-full ring-1 ring-black/15 ring-offset-1 transition ${color === c ? '!ring-2 !ring-carbon' : ''}`}
            style={{ background: COLORS[c].hex }}
          />
        ))}
        {p.colors.length > 8 && <span className="text-[11px] text-mute">+{p.colors.length - 8}</span>}
      </div>
      <button
        onClick={() => {
          toggle(p.slug);
          notify(fav ? 'Retiré des favoris' : 'Ajouté aux favoris');
        }}
        aria-pressed={hydrated && fav}
        aria-label={fav ? `Retirer ${p.name} des favoris` : `Ajouter ${p.name} aux favoris`}
        className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 opacity-100 transition hover:scale-110 md:opacity-0 md:group-hover:opacity-100 md:aria-pressed:opacity-100"
      >
        <Heart size={16} className={hydrated && fav ? 'fill-magenta text-magenta' : ''} />
      </button>
    </div>
  );
}
