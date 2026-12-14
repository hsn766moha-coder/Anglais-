'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const Studio = dynamic(() => import('./Studio'), {
  ssr: false,
  loading: () => (
    <div className="container-fb pb-12 pt-4" aria-busy="true">
      <div className="h-12 border-b border-line" />
      <div className="mt-5 grid gap-6 lg:grid-cols-[280px_1fr_320px]">
        <div className="hidden h-96 rounded-[20px] bg-paper lg:block" />
        <div className="grid aspect-[6/7] max-h-[72vh] place-items-center rounded-[28px] bg-stone text-[14px] text-mute">Chargement du studio…</div>
        <div className="hidden h-96 rounded-[20px] bg-paper lg:block" />
      </div>
    </div>
  ),
});

export function StudioLoader() {
  return (
    <Suspense>
      <Studio />
    </Suspense>
  );
}
