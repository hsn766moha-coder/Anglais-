'use client';
import Link from 'next/link';
import { FileText, Phone } from 'lucide-react';
import { SITE } from '@/config/site';

/** Barre de contact rapide, visible sur mobile. WhatsApp s'ajoute automatiquement si un numéro est confirmé dans la configuration. */
export function QuickContact() {
  return (
    <div className="no-print fixed inset-x-3 bottom-3 z-40 flex gap-2 rounded-full bg-carbon p-1.5 shadow-2xl md:hidden">
      <a href={SITE.phones[0].href} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-[14px] font-semibold text-white">
        <Phone size={16} /> Appeler
      </a>
      {SITE.whatsapp && (
        <a href={`https://wa.me/${SITE.whatsapp}`} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-[14px] font-semibold text-white">
          WhatsApp
        </a>
      )}
      <Link href="/devis/" className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-white text-[14px] font-semibold text-carbon">
        <FileText size={16} /> Devis
      </Link>
    </div>
  );
}
