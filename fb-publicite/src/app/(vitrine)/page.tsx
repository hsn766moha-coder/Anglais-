import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, MapPin, Phone } from 'lucide-react';
import { Instagram } from '@/components/ui/Icons';
import { HeroVitrine } from '@/components/vitrine/HeroVitrine';
import { ServicesExplorer } from '@/components/vitrine/ServicesExplorer';
import { REALISATIONS } from '@/data/content';
import { SITE, MAP_EMBED } from '@/config/site';

export const metadata: Metadata = {
  title: { absolute: 'Flocage et broderie à Béziers — FB Publicité, textile personnalisé' },
  description:
    'FB Publicité, atelier de flocage, broderie, impression DTF et objets publicitaires à Béziers. Textiles personnalisés pour entreprises, associations et particuliers, de la pièce unique aux grandes séries.',
  alternates: { canonical: '/' },
};

const STEPS = [
  { t: 'Vous nous confiez votre logo', d: 'Par le formulaire de devis, par e-mail ou directement à l’atelier.' },
  { t: 'Nous validons ensemble le bon à tirer', d: 'Textile, technique, emplacement et dimensions : rien n’est lancé sans votre accord.' },
  { t: 'L’atelier réalise votre commande', d: 'Broderie, flocage ou transfert : chaque pièce est contrôlée avant emballage.' },
  { t: 'Retrait à Béziers ou livraison', d: 'Vous récupérez votre commande à l’atelier ou la recevez partout en France.' },
];

export default function HomePage() {
  const gallery = REALISATIONS;
  return (
    <>
      <HeroVitrine />

      <ServicesExplorer />

      {/* Savoir-faire */}
      <section className="bg-carbon text-white" aria-labelledby="savoir-faire">
        <div className="container-fb grid gap-12 py-20 md:grid-cols-2 md:py-28">
          <div className="relative">
            <img
              src="/img/dtf-petanque-pelage.webp"
              alt="Pelage d’un transfert DTF sur un t-shirt à l’atelier"
              className="aspect-[4/5] w-full rounded-[28px] object-cover"
              loading="lazy"
            />
            <img
              src="/img/broderie-temps-de-gaston.webp"
              alt="Broderie rouge « Les temps de Gaston » sur t-shirt blanc"
              className="absolute -bottom-8 -right-4 hidden aspect-square w-48 rounded-[22px] object-cover shadow-2xl ring-8 ring-carbon md:block lg:w-60"
              loading="lazy"
            />
          </div>
          <div className="flex flex-col justify-center md:pl-6">
            <h2 id="savoir-faire" className="h2">
              Chaque pièce passe entre nos mains.
            </h2>
            <p className="lead mt-5 !text-white/65">
              À Béziers, l’atelier réalise lui-même vos marquages. C’est ce qui permet de vous conseiller juste, de tenir les délais et de
              contrôler chaque finition.
            </p>
            <ol className="mt-10 space-y-6">
              {STEPS.map((s, i) => (
                <li key={s.t} className="grid grid-cols-[44px_1fr] gap-4 border-t border-white/10 pt-5">
                  <span className="text-[15px] font-semibold text-white/40">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <p className="text-[17px] font-semibold">{s.t}</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-white/60">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Réalisations */}
      <section className="container-fb py-20 md:py-28" aria-labelledby="realisations">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 id="realisations" className="h2 max-w-xl">
              Des réalisations récentes, sorties de l’atelier.
            </h2>
            <p className="lead mt-4 max-w-xl">Féria de Béziers, garages, bars, clubs : nos dernières commandes publiées sur Instagram.</p>
          </div>
          <Link href="/realisations/" className="btn btn-light">
            Toutes les réalisations <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-12 md:grid-rows-[260px_260px] md:gap-4">
          {[
            { r: gallery[6], cls: 'md:col-span-4 md:row-span-2' },
            { r: gallery[0], cls: 'md:col-span-4' },
            { r: gallery[3], cls: 'md:col-span-4' },
            { r: gallery[7], cls: 'md:col-span-3' },
            { r: gallery[2], cls: 'md:col-span-5' },
          ].map(({ r, cls }) => (
            <Link key={r.id} href={`/realisations/#${r.id}`} className={`group relative overflow-hidden rounded-[22px] bg-stone ${cls} aspect-square md:aspect-auto`}>
              <img src={r.img} alt={r.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              <span className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-full bg-white/92 px-4 py-2 text-[13px] font-semibold backdrop-blur">
                <span className="truncate">{r.title}</span>
                <span className="ml-2 shrink-0 text-mute">{r.tags[0]}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Professionnels */}
      <section className="container-fb" aria-labelledby="pros">
        <div className="grid overflow-hidden rounded-[32px] bg-white md:grid-cols-2">
          <div className="p-8 md:p-14">
            <h2 id="pros" className="h2">
              Entreprises, artisans, associations : on habille vos équipes.
            </h2>
            <p className="lead mt-5">
              Polos brodés, tenues de travail, tabliers, maillots de club, goodies d’événement. Un interlocuteur unique, des modèles
              conservés pour vos réassorts.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {['Restaurants', 'Artisans du bâtiment', 'Garages', 'Clubs sportifs', 'Comités des fêtes', 'Écoles', 'Commerces'].map((t) => (
                <span key={t} className="chip pointer-events-none">
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/professionnels/" className="btn btn-dark">
                Espace professionnels
              </Link>
              <Link href="/devis/" className="btn btn-light">
                Demander un devis
              </Link>
            </div>
          </div>
          <div className="relative min-h-[360px] bg-stone">
            <img src="/img/polo-brode-horse-power.webp" alt="Polo noir brodé Horse Power Garage" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* Instagram */}
      <section className="container-fb py-20 md:py-28" aria-labelledby="insta">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="insta" className="h2">
            Sur Instagram
          </h2>
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-light">
            <Instagram size={17} /> Suivre {SITE.instagramHandle}
          </a>
        </div>
        <div className="hide-scrollbar mt-10 flex snap-x gap-3 overflow-x-auto pb-2">
          {gallery.map((r) => (
            <a
              key={r.id}
              href={SITE.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-[4/5] w-[62%] shrink-0 snap-start overflow-hidden rounded-[20px] bg-stone sm:w-[38%] lg:w-[23%]"
            >
              <img src={r.img} alt={r.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/0 p-4 text-white opacity-0 transition-opacity group-hover:opacity-100">
                <span className="text-[13px] leading-snug">{r.caption}</span>
                <span className="mt-1 text-[12px] text-white/60">{r.date}</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="container-fb" aria-labelledby="venir">
        <div className="grid gap-4 md:grid-cols-[1.1fr_1fr]">
          <div className="rounded-[32px] bg-white p-8 md:p-12">
            <h2 id="venir" className="h2">
              Passez à l’atelier.
            </h2>
            <ul className="mt-8 space-y-5 text-[16px]">
              <li className="flex gap-4">
                <MapPin className="mt-0.5 shrink-0" size={20} />
                <span>
                  {SITE.address.street}
                  <br />
                  {SITE.address.postalCode} {SITE.address.city}
                </span>
              </li>
              <li className="flex gap-4">
                <Phone className="mt-0.5 shrink-0" size={20} />
                <a href={SITE.phones[0].href} className="font-semibold hover:underline">
                  {SITE.phones[0].display}
                </a>
              </li>
            </ul>
            <dl className="mt-8 divide-y divide-line border-y border-line text-[15px]">
              {SITE.hours.map((h) => (
                <div key={h.days} className="flex justify-between gap-4 py-3">
                  <dt className="text-mute">{h.days}</dt>
                  <dd className="text-right font-medium">{h.time}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact/" className="btn btn-dark">
                Nous contacter
              </Link>
              <a
                href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(`${SITE.address.street} ${SITE.address.postalCode} ${SITE.address.city}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-light"
              >
                Itinéraire
              </a>
            </div>
          </div>
          <div className="min-h-[360px] overflow-hidden rounded-[32px] bg-stone">
            <iframe title="Plan d’accès à l’atelier FB Publicité, Béziers" src={MAP_EMBED} loading="lazy" className="h-full min-h-[360px] w-full border-0 grayscale-[.6]" />
          </div>
        </div>
      </section>
    </>
  );
}
