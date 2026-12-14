'use client';

import { Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { DEMO_LOGOS, demoLogoDataUrl } from '@/data/content';
import { ACCEPT_ATTR, readLogoFile, UploadError } from '@/lib/upload';
import { useStore } from '@/lib/store';

/** Choix rapide d'un logo : import réel ou logos fictifs de démonstration. Le logo choisi devient le « logo actif » de la boutique. */
export function LogoPicker({ compact = false, dark = false }: { compact?: boolean; dark?: boolean }) {
  const active = useStore((s) => s.activeLogo);
  const setActive = useStore((s) => s.setActiveLogo);
  const notify = useStore((s) => s.notify);
  const input = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState('');
  const onFile = async (f?: File) => {
    if (!f) return;
    setErr('');
    try {
      const img = await readLogoFile(f);
      setActive({ src: img.src, ratio: img.natW / img.natH, name: f.name });
      notify('Logo importé et appliqué');
    } catch (e) {
      setErr(e instanceof UploadError ? e.message : 'Import impossible.');
    }
  };
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => input.current?.click()} className={`btn btn-sm ${dark ? 'bg-white text-carbon' : 'btn-dark'}`}>
          <Upload size={15} /> Importer mon logo
        </button>
        <input ref={input} type="file" accept={ACCEPT_ATTR} className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} aria-label="Importer un logo" />
        {!compact && <span className={`text-[13px] ${dark ? 'text-white/50' : 'text-mute'}`}>ou essayez :</span>}
        {DEMO_LOGOS.map((l) => {
          const src = demoLogoDataUrl(l);
          const on = active?.src === src;
          return (
            <button
              key={l.id}
              onClick={() => setActive({ src, ratio: l.ratio, name: l.name })}
              aria-pressed={on}
              title={`${l.name} (logo fictif)`}
              aria-label={`Logo de démonstration ${l.name}`}
              className={`grid h-10 w-10 place-items-center rounded-full bg-white p-1.5 ring-1 transition ${on ? 'ring-2 ring-magenta' : 'ring-black/10 hover:ring-black/30'}`}
            >
              <img src={src} alt="" className="max-h-full max-w-full" />
            </button>
          );
        })}
      </div>
      {err && (
        <p role="alert" className="mt-2 text-[13px] font-medium text-magenta">
          {err}
        </p>
      )}
    </div>
  );
}
