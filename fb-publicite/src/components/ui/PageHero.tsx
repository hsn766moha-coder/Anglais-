import Link from 'next/link';
import { JsonLd, breadcrumbLd } from './JsonLd';

export function PageHero({
  title,
  lead,
  crumbs,
  children,
  dark = false,
}: {
  title: React.ReactNode;
  lead?: React.ReactNode;
  crumbs: { name: string; path: string }[];
  children?: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <section className={dark ? 'bg-carbon text-white' : ''}>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <div className="container-fb pb-12 pt-10 md:pb-16 md:pt-14">
        <nav aria-label="Fil d’Ariane" className={`text-[13px] ${dark ? 'text-white/50' : 'text-mute'}`}>
          <ol className="flex flex-wrap items-center gap-1.5">
            {crumbs.map((c, i) => (
              <li key={c.path} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden>/</span>}
                {i < crumbs.length - 1 ? (
                  <Link href={c.path} className="hover:underline">
                    {c.name}
                  </Link>
                ) : (
                  <span aria-current="page">{c.name}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="h1 mt-6 max-w-4xl">{title}</h1>
        {lead && <p className={`lead mt-5 max-w-2xl ${dark ? '!text-white/70' : ''}`}>{lead}</p>}
        {children}
      </div>
    </section>
  );
}
