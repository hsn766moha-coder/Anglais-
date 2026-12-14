'use client';
import { useId, useMemo } from 'react';
import { mockupSVG, type MockupOptions } from '@/lib/mockups';

/** Maquette produit vectorielle, recolorable, avec marquage optionnel. */
export function Mockup({ className = '', ...o }: Omit<MockupOptions, 'uid'> & { className?: string }) {
  const rid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const html = useMemo(
    () => mockupSVG({ ...o, uid: `u${rid}` }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [o.type, o.view, o.color, o.overlay, o.viewBox, o.hiVis, o.layer, o.title, rid],
  );
  return <div className={`mockup ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
