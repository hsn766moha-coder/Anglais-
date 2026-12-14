'use client';
import { useState } from 'react';
import { Check } from 'lucide-react';

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState('');
  const bad = email !== '' && !/.+@.+\..+/.test(email);
  if (sent)
    return (
      <div className="grid place-items-center rounded-[28px] bg-white p-10 text-center">
        <div>
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-carbon text-white">
            <Check />
          </span>
          <p className="h3 mt-5">Message envoyé.</p>
          <p className="mt-2 text-mute">Démonstration : aucun message n’a réellement été transmis.</p>
        </div>
      </div>
    );
  return (
    <form
      className="rounded-[28px] bg-white p-7 md:p-9"
      onSubmit={(e) => {
        e.preventDefault();
        if (!bad && email) setSent(true);
      }}
    >
      <h2 className="h3">Écrire à l’atelier</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="c-name">Nom</label>
          <input id="c-name" className="field" autoComplete="name" required />
        </div>
        <div>
          <label className="label" htmlFor="c-company">Entreprise ou association</label>
          <input id="c-company" className="field" autoComplete="organization" />
        </div>
        <div>
          <label className="label" htmlFor="c-email">E-mail</label>
          <input id="c-email" type="email" className="field" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={bad} required />
          {bad && <p className="mt-1.5 text-[13px] text-magenta">Saisissez une adresse e-mail complète.</p>}
        </div>
        <div>
          <label className="label" htmlFor="c-phone">Téléphone</label>
          <input id="c-phone" type="tel" className="field" autoComplete="tel" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="c-subject">Sujet</label>
          <select id="c-subject" className="field">
            <option>Demande d’information</option>
            <option>Suivi de commande</option>
            <option>Partenariat</option>
            <option>Autre</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="c-msg">Message</label>
          <textarea id="c-msg" rows={6} className="field" required />
        </div>
      </div>
      <button className="btn btn-dark mt-6">Envoyer le message</button>
    </form>
  );
}
