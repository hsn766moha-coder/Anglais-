'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, FileUp, Lightbulb, Trash2, Upload } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PRODUCTS, CATEGORIES, productBySlug, COLORS } from '@/data/products';
import { PACKS, SERVICES } from '@/data/content';
import { ACCEPT_ATTR, readLogoFile, UploadError, type LoadedImage } from '@/lib/upload';
import { Mockup } from '@/components/ui/Mockup';
import { logoOverlay, TYPE_DEFS } from '@/lib/mockups';

const PROJECTS = ['Textile personnalisé', 'Vêtements professionnels', 'Objets publicitaires', 'Calendriers et imprimés', 'Je ne sais pas encore'];
const PLACEMENTS = ['Cœur', 'Poitrine', 'Dos', 'Manche', 'Nuque', 'Autre'];
const TECHS = ['Broderie', 'Flocage', 'Impression DTF', 'Sérigraphie', 'Conseillez-moi'];

interface Form {
  profile: 'pro' | 'asso' | 'particulier';
  project: string;
  products: string[];
  qty: number;
  deadline: string;
  technique: string;
  placements: string[];
  colors: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
  consent: boolean;
}

const STEPS = ['Projet', 'Produits', 'Logo et marquage', 'Coordonnées'];

function suggestTechnique(f: Form, logo: LoadedImage | null) {
  const types = f.products.map((s) => productBySlug(s)?.type);
  if (types.some((t) => t === 'polo' || t === 'cap' || t === 'jacket' || t === 'beanie')) return { t: 'Broderie', why: 'Vous avez choisi des polos, casquettes ou vestes : la broderie y est la plus durable et la plus valorisante.' };
  if (f.qty >= 150) return { t: 'Sérigraphie', why: 'Au-delà de 150 pièces, la sérigraphie réduit nettement le prix unitaire.' };
  if (logo && !logo.isVector) return { t: 'Impression DTF', why: 'Votre visuel est une image : le DTF en restitue toutes les couleurs, dès la première pièce.' };
  return { t: 'Impression DTF', why: 'Pour une petite ou moyenne série, le DTF est le plus souple et le plus économique.' };
}

export function QuoteForm() {
  const params = useSearchParams();
  const [step, setStep] = useState(0);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [logo, setLogo] = useState<LoadedImage | null>(null);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [f, setF] = useState<Form>({
    profile: 'pro',
    project: '',
    products: [],
    qty: 25,
    deadline: '',
    technique: '',
    placements: ['Cœur'],
    colors: '',
    name: '',
    company: '',
    email: '',
    phone: '',
    message: '',
    consent: false,
  });
  const up = (p: Partial<Form>) => setF((x) => ({ ...x, ...p }));

  useEffect(() => {
    const produit = params.get('produit');
    const prestation = params.get('prestation');
    const pack = params.get('pack');
    const profil = params.get('profil');
    const patch: Partial<Form> = {};
    if (produit && productBySlug(produit)) {
      patch.products = [produit];
      patch.project = 'Textile personnalisé';
    }
    if (prestation) {
      const s = SERVICES.find((x) => x.slug === prestation);
      if (s) {
        patch.technique = { broderie: 'Broderie', flocage: 'Flocage', 'impression-dtf': 'Impression DTF', serigraphie: 'Sérigraphie' }[s.slug] ?? '';
        patch.project = s.slug === 'objets-publicitaires' ? 'Objets publicitaires' : s.slug === 'calendriers-imprimes' ? 'Calendriers et imprimés' : s.slug === 'vetements-professionnels' ? 'Vêtements professionnels' : 'Textile personnalisé';
      }
    }
    if (pack) {
      const pk = PACKS.find((p) => p.id === pack);
      if (pk) {
        patch.products = pk.items.map((i) => i.slug);
        patch.qty = pk.items.reduce((s, i) => s + i.qty, 0);
        patch.message = `Je suis intéressé(e) par le ${pk.name}.`;
        patch.project = 'Vêtements professionnels';
      }
    }
    if (profil === 'pro') patch.profile = 'pro';
    if (Object.keys(patch).length) setF((x) => ({ ...x, ...patch }));
  }, [params]);

  const suggestion = useMemo(() => suggestTechnique(f, logo), [f, logo]);
  const previewProduct = productBySlug(f.products[0] ?? 't-shirt-classique')!;

  const onFile = async (file?: File | null) => {
    if (!file) return;
    setError('');
    try {
      setLogo(await readLogoFile(file));
    } catch (e) {
      setError(e instanceof UploadError ? e.message : 'Ce fichier n’a pas pu être importé.');
    }
  };

  const canNext = [f.project !== '', f.products.length > 0 && f.qty > 0, true, f.name && /.+@.+\..+/.test(f.email) && f.consent][step];

  if (sent)
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-[32px] bg-white p-8 text-center md:p-16">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-carbon text-white">
          <Check size={28} />
        </span>
        <h2 className="h2 mt-6">Demande envoyée.</h2>
        <p className="lead mx-auto mt-4 max-w-lg">
          Merci {f.name.split(' ')[0]}. L’atelier étudie votre projet et vous répond par e-mail à {f.email}. Ceci est une démonstration : aucun
          message n’a réellement été transmis.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn btn-light">
            Retour à l’accueil
          </Link>
          <Link href="/boutique/studio/" className="btn btn-dark">
            Essayer le Design Studio
          </Link>
        </div>
      </motion.div>
    );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <form
        className="rounded-[32px] bg-white p-6 md:p-10"
        onSubmit={(e) => {
          e.preventDefault();
          if (step < 3) {
            if (canNext) setStep(step + 1);
            return;
          }
          if (canNext) setSent(true);
        }}
        noValidate
      >
        <ol className="mb-10 grid grid-cols-4 gap-2" aria-label="Étapes">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => i < step && setStep(i)}
                disabled={i > step}
                aria-current={i === step ? 'step' : undefined}
                className="w-full text-left"
              >
                <span className={`block h-1 rounded-full ${i <= step ? 'bg-carbon' : 'bg-line'}`} />
                <span className={`mt-2 hidden text-[13px] font-semibold sm:block ${i === step ? '' : 'text-mute'}`}>{s}</span>
              </button>
            </li>
          ))}
        </ol>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.22 }}>
            {step === 0 && (
              <fieldset>
                <legend className="h3">Parlez-nous de votre projet</legend>
                <p className="label mt-7">Vous êtes</p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ['pro', 'Une entreprise'],
                      ['asso', 'Une association ou un club'],
                      ['particulier', 'Un particulier'],
                    ] as const
                  ).map(([v, l]) => (
                    <button type="button" key={v} className="chip" aria-pressed={f.profile === v} onClick={() => up({ profile: v })}>
                      {l}
                    </button>
                  ))}
                </div>
                <p className="label mt-7">Type de projet</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {PROJECTS.map((p) => (
                    <button
                      type="button"
                      key={p}
                      onClick={() => up({ project: p })}
                      aria-pressed={f.project === p}
                      className={`rounded-2xl border px-5 py-4 text-left text-[15px] font-semibold transition ${f.project === p ? 'border-carbon bg-carbon text-white' : 'border-line hover:border-[#b9b6af]'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {step === 1 && (
              <fieldset>
                <legend className="h3">Quels produits, en quelle quantité ?</legend>
                <p className="mt-2 text-[14px] text-mute">Sélectionnez un ou plusieurs supports.</p>
                <div className="mt-6 space-y-5">
                  {CATEGORIES.map((c) => (
                    <div key={c.id}>
                      <p className="text-[13px] font-semibold text-mute">{c.name}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {PRODUCTS.filter((p) => p.category === c.id).map((p) => (
                          <button
                            type="button"
                            key={p.slug}
                            className="chip !h-9 !text-[13px]"
                            aria-pressed={f.products.includes(p.slug)}
                            onClick={() => up({ products: f.products.includes(p.slug) ? f.products.filter((x) => x !== p.slug) : [...f.products, p.slug] })}
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="qty" className="label">
                      Quantité totale estimée : <span className="text-magenta">{f.qty} pièces</span>
                    </label>
                    <input id="qty" type="range" min={1} max={500} value={f.qty} onChange={(e) => up({ qty: +e.target.value })} className="w-full accent-carbon" />
                  </div>
                  <div>
                    <label htmlFor="deadline" className="label">
                      Date souhaitée
                    </label>
                    <input id="deadline" type="date" className="field" value={f.deadline} onChange={(e) => up({ deadline: e.target.value })} />
                  </div>
                </div>
              </fieldset>
            )}

            {step === 2 && (
              <fieldset>
                <legend className="h3">Votre logo et le marquage</legend>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDrag(true);
                  }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDrag(false);
                    onFile(e.dataTransfer.files[0]);
                  }}
                  className={`mt-6 rounded-[24px] border-2 border-dashed p-6 text-center transition ${drag ? 'border-carbon bg-stone' : 'border-line'}`}
                >
                  {logo ? (
                    <div className="flex items-center gap-4 text-left">
                      <span className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-[repeating-conic-gradient(#eee_0_25%,#fff_0_50%)] bg-[length:14px_14px] p-2">
                        <img src={logo.src} alt="Aperçu du logo importé" className="max-h-full max-w-full object-contain" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{logo.name}</span>
                        <span className="text-[13px] text-mute">
                          {logo.isVector ? 'Fichier vectoriel, idéal pour l’impression' : `${logo.natW} × ${logo.natH} px`}
                        </span>
                      </span>
                      <button type="button" onClick={() => setLogo(null)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-stone" aria-label="Retirer le logo">
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <FileUp className="mx-auto text-mute" />
                      <p className="mt-3 font-semibold">Glissez votre logo ici</p>
                      <p className="text-[13px] text-mute">PNG, JPG, WEBP ou SVG, 15 Mo maximum</p>
                      <button type="button" onClick={() => fileRef.current?.click()} className="btn btn-light btn-sm mt-4">
                        <Upload size={15} /> Choisir un fichier
                      </button>
                    </>
                  )}
                  <input ref={fileRef} type="file" accept={ACCEPT_ATTR} className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} aria-label="Importer un logo" />
                </div>
                {error && (
                  <p role="alert" className="mt-3 text-[14px] font-medium text-magenta">
                    {error}
                  </p>
                )}
                <p className="label mt-7">Emplacements</p>
                <div className="flex flex-wrap gap-2">
                  {PLACEMENTS.map((p) => (
                    <button
                      type="button"
                      key={p}
                      className="chip"
                      aria-pressed={f.placements.includes(p)}
                      onClick={() => up({ placements: f.placements.includes(p) ? f.placements.filter((x) => x !== p) : [...f.placements, p] })}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <p className="label mt-7">Technique</p>
                <div className="flex flex-wrap gap-2">
                  {TECHS.map((t) => (
                    <button type="button" key={t} className="chip" aria-pressed={f.technique === t} onClick={() => up({ technique: t })}>
                      {t}
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex gap-3 rounded-2xl bg-[#fbf7e0] p-4 text-[14px]">
                  <Lightbulb size={18} className="mt-0.5 shrink-0 text-[#a08600]" />
                  <p>
                    <strong>Suggestion : {suggestion.t}.</strong> {suggestion.why}{' '}
                    {f.technique !== suggestion.t && (
                      <button type="button" onClick={() => up({ technique: suggestion.t })} className="font-semibold underline underline-offset-4">
                        Choisir
                      </button>
                    )}
                  </p>
                </div>
              </fieldset>
            )}

            {step === 3 && (
              <fieldset>
                <legend className="h3">Vos coordonnées</legend>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="q-name">
                      Nom et prénom *
                    </label>
                    <input id="q-name" className="field" autoComplete="name" value={f.name} onChange={(e) => up({ name: e.target.value })} required />
                  </div>
                  <div>
                    <label className="label" htmlFor="q-company">
                      {f.profile === 'asso' ? 'Association ou club' : 'Entreprise'}
                    </label>
                    <input id="q-company" className="field" autoComplete="organization" value={f.company} onChange={(e) => up({ company: e.target.value })} />
                  </div>
                  <div>
                    <label className="label" htmlFor="q-email">
                      E-mail *
                    </label>
                    <input
                      id="q-email"
                      type="email"
                      className="field"
                      autoComplete="email"
                      value={f.email}
                      onChange={(e) => up({ email: e.target.value })}
                      aria-invalid={f.email !== '' && !/.+@.+\..+/.test(f.email)}
                      required
                    />
                    {f.email !== '' && !/.+@.+\..+/.test(f.email) && <p className="mt-1.5 text-[13px] text-magenta">Saisissez une adresse e-mail complète, par exemple nom@domaine.fr.</p>}
                  </div>
                  <div>
                    <label className="label" htmlFor="q-phone">
                      Téléphone
                    </label>
                    <input id="q-phone" type="tel" className="field" autoComplete="tel" value={f.phone} onChange={(e) => up({ phone: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="q-msg">
                      Précisions (tailles, couleurs, délais…)
                    </label>
                    <textarea id="q-msg" rows={4} className="field" value={f.message} onChange={(e) => up({ message: e.target.value })} />
                  </div>
                </div>
                <label className="mt-5 flex items-start gap-3 text-[14px] text-mute">
                  <input type="checkbox" checked={f.consent} onChange={(e) => up({ consent: e.target.checked })} className="mt-1 h-4 w-4 accent-carbon" />
                  J’accepte que FB Publicité utilise ces informations pour répondre à ma demande.
                </label>
              </fieldset>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex items-center justify-between border-t border-line pt-6">
          <button type="button" onClick={() => setStep(Math.max(0, step - 1))} className={`btn btn-ghost ${step === 0 ? 'invisible' : ''}`}>
            Retour
          </button>
          <button type="submit" className="btn btn-dark" disabled={!canNext}>
            {step < 3 ? 'Continuer' : 'Envoyer ma demande'}
          </button>
        </div>
      </form>

      <aside className="h-fit rounded-[32px] bg-stone p-6 lg:sticky lg:top-40" aria-label="Récapitulatif">
        <p className="text-[13px] font-semibold text-mute">Aperçu de votre demande</p>
        <Mockup
          type={previewProduct.type}
          color={COLORS[params.get('couleur') ?? previewProduct.colors[0]]?.hex ?? '#FFFFFF'}
          hiVis={previewProduct.hiVis}
          overlay={logo ? logoOverlay(TYPE_DEFS[previewProduct.type].zones[0], logo.src, logo.natW / logo.natH) : undefined}
          className="mx-auto mt-3 aspect-[6/7] w-[80%]"
        />
        <dl className="mt-4 space-y-2 text-[14px]">
          {[
            ['Projet', f.project || '—'],
            ['Produits', f.products.length ? f.products.map((s) => productBySlug(s)!.name).join(', ') : '—'],
            ['Quantité', `${f.qty} pièces`],
            ['Technique', f.technique || '—'],
            ['Emplacements', f.placements.join(', ') || '—'],
            ['Logo', logo ? 'Joint' : 'Non joint'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="text-mute">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </div>
  );
}
