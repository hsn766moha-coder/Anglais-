import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Instagram } from '@/components/ui/Icons';
import { SITE } from '@/config/site';
import { SERVICES } from '@/data/content';
import { CATEGORIES } from '@/data/products';

export function SiteFooter({ shop = false }: { shop?: boolean }) {
  return (
    <footer className="no-print mt-24 bg-carbon text-white">
      <div className="thread h-[3px] w-full" />
      <div className="container-fb grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="flex items-center gap-3">
            <img src="/img/logo-fbp-512.png" alt="Logo FB Publicité" width={56} height={56} className="h-14 w-14 rounded-full" />
            <div>
              <p className="text-lg font-bold tracking-[-0.02em]">FB Publicité</p>
              <p className="text-[13px] text-white/55">Flocage · Broderie · Publicité</p>
            </div>
          </div>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/65">
            Atelier de personnalisation textile et d’objets publicitaires à Béziers. De la pièce unique aux grandes séries, livraison partout
            en France.
          </p>
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-[14px] font-semibold text-white/80 hover:text-white">
            <Instagram size={18} /> {SITE.instagramHandle}
          </a>
        </div>
        <div className="md:col-span-3">
          <p className="text-[13px] font-semibold text-white/45">{shop ? 'Boutique' : 'Prestations'}</p>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            {shop
              ? CATEGORIES.map((c) => (
                  <li key={c.id}>
                    <Link href={`/boutique/produits/?c=${c.id}`} className="text-white/75 hover:text-white">
                      {c.name}
                    </Link>
                  </li>
                ))
              : SERVICES.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/prestations/${s.slug}/`} className="text-white/75 hover:text-white">
                      {s.title}
                    </Link>
                  </li>
                ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <p className="text-[13px] font-semibold text-white/45">Atelier</p>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            {(shop
              ? [
                  ['/boutique/studio/', 'Design Studio'],
                  ['/boutique/packs/', 'Packs métiers'],
                  ['/boutique/pro/', 'Espace pro'],
                  ['/boutique/compte/', 'Mon compte'],
                  ['/realisations/', 'Réalisations'],
                ]
              : [
                  ['/atelier/', 'L’atelier'],
                  ['/techniques/', 'Techniques'],
                  ['/realisations/', 'Réalisations'],
                  ['/professionnels/', 'Professionnels'],
                  ['/catalogue/', 'Catalogue'],
                ]
            ).map(([h, l]) => (
              <li key={h}>
                <Link href={h} className="text-white/75 hover:text-white">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-3">
          <p className="text-[13px] font-semibold text-white/45">Contact</p>
          <ul className="mt-4 space-y-3 text-[15px] text-white/75">
            <li className="flex gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0" />
              <span>
                {SITE.address.street}
                <br />
                {SITE.address.postalCode} {SITE.address.city}
              </span>
            </li>
            <li>
              <a href={SITE.phones[0].href} className="flex gap-3 hover:text-white">
                <Phone size={18} className="shrink-0" /> {SITE.phones[0].display}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className="flex gap-3 hover:text-white">
                <Mail size={18} className="shrink-0" /> {SITE.email}
              </a>
            </li>
          </ul>
          <ul className="mt-5 space-y-1 text-[13px] text-white/50">
            {SITE.hours.map((h) => (
              <li key={h.days}>
                {h.days} : {h.time}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-fb flex flex-col gap-2 py-6 text-[12.5px] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} FB Publicité, Béziers. Maquette de démonstration non indexée.</p>
          <p>Paiements simulés · Tarifs de démonstration à valider</p>
        </div>
      </div>
    </footer>
  );
}
