import Link from 'next/link';

export function BrandLogo({ href = '/', size = 40, inverted = false, label = true }: { href?: string; size?: number; inverted?: boolean; label?: boolean }) {
  return (
    <Link href={href} className="group flex items-center gap-3" aria-label="FB Publicité, accueil">
      <img src="/img/logo-fbp-512.png" alt="" width={size} height={size} className="rounded-full transition-transform duration-500 group-hover:rotate-[-8deg]" style={{ width: size, height: size }} />
      {label && (
        <span className={`leading-none ${inverted ? 'text-white' : 'text-carbon'}`}>
          <span className="block text-[15px] font-bold tracking-[-0.02em]">FB Publicité</span>
          <span className={`mt-1 block text-[11px] font-medium ${inverted ? 'text-white/55' : 'text-mute'}`}>Flocage · Broderie · Publicité</span>
        </span>
      )}
    </Link>
  );
}
