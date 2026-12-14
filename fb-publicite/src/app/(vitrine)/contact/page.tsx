import type { Metadata } from 'next';
import { Mail, MapPin, Phone} from 'lucide-react';
import { Instagram } from '@/components/ui/Icons';
import { PageHero } from '@/components/ui/PageHero';
import { ContactForm } from '@/components/vitrine/ContactForm';
import { DemoNote } from '@/components/ui/DemoNote';
import { SITE, MAP_EMBED } from '@/config/site';

export const metadata: Metadata = {
  title: 'Contact — atelier FB Publicité à Béziers',
  description: `Contactez FB Publicité : ${SITE.address.street}, ${SITE.address.postalCode} ${SITE.address.city}. Téléphone ${SITE.phones[0].display}, e-mail ${SITE.email}.`,
  alternates: { canonical: '/contact/' },
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        crumbs={[
          { name: 'Accueil', path: '/' },
          { name: 'Contact', path: '/contact/' },
        ]}
        title="Contact"
        lead="Une question, un projet, un délai serré ? Appelez-nous, écrivez-nous ou passez à l’atelier."
      />
      <section className="container-fb grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <div className="rounded-[28px] bg-white p-7 md:p-9">
            <ul className="space-y-6 text-[16px]">
              <li className="flex gap-4">
                <MapPin className="mt-0.5 shrink-0" size={20} />
                <address className="not-italic">
                  <strong className="block">Atelier FB Publicité</strong>
                  {SITE.address.street}
                  <br />
                  {SITE.address.postalCode} {SITE.address.city}
                </address>
              </li>
              {SITE.phones.map((p) => (
                <li key={p.href} className="flex gap-4">
                  <Phone className="mt-0.5 shrink-0" size={20} />
                  <span>
                    <a href={p.href} className="font-semibold hover:underline">
                      {p.display}
                    </a>
                    <span className="block text-[13px] text-mute">{p.label}</span>
                  </span>
                </li>
              ))}
              <li className="flex gap-4">
                <Mail className="mt-0.5 shrink-0" size={20} />
                <a href={`mailto:${SITE.email}`} className="font-semibold hover:underline">
                  {SITE.email}
                </a>
              </li>
              <li className="flex gap-4">
                <Instagram className="mt-0.5 shrink-0" size={20} />
                <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">
                  {SITE.instagramHandle}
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
            <p className="mt-4 text-[13px] text-mute">
              <DemoNote /> {SITE.hoursNote} WhatsApp : à activer si un numéro est confirmé.
            </p>
          </div>
          <div className="h-[320px] overflow-hidden rounded-[28px] bg-stone">
            <iframe title="Plan d’accès à l’atelier" src={MAP_EMBED} loading="lazy" className="h-full w-full border-0 grayscale-[.6]" />
          </div>
        </div>
        <ContactForm />
      </section>
    </>
  );
}
