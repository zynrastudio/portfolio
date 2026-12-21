import Image from 'next/image';
import type { CSSProperties } from 'react';

const team = [
  {
    name: 'Bright Akolade',
    role: 'Founder & Lead Engineer',
    avatar: '/image/team/bright.webp',
    links: [
      { label: 'GitHub', href: 'https://github.com/brightakolade' },
      { label: 'LinkedIn', href: 'https://linkedin.com/in/brightakolade' },
    ],
  },
  {
    name: 'Habibulahi Raji',
    role: 'Co-Founder & Creative Director',
    avatar: '/image/team/habibulahi-raji.svg',
    links: [{ label: 'LinkedIn', href: 'https://linkedin.com/in/michaelbrum' }],
  },
  {
    name: 'Ayatuallah Raji',
    role: 'Lead Designer',
    avatar: '/image/team/ayatuallah-raji.svg',
    links: [
      { label: 'GitHub', href: 'https://github.com/bremchevy' },
      { label: 'LinkedIn', href: 'https://linkedin.com/in/bremchevy' },
    ],
  },
];

export default function TeamGrid() {
  return (
    <ul className="grid gap-px bg-line sm:grid-cols-3">
      {team.map((m, i) => (
        <li key={m.name} style={{ '--i': i } as CSSProperties} className="z-in group bg-ink-0 p-4 lg:p-6">
          <div className="z-cut relative aspect-[4/5] overflow-hidden bg-ink-1">
            <Image
              src={m.avatar}
              alt={`Portrait of ${m.name}`}
              fill
              unoptimized
              sizes="(min-width: 640px) 33vw, 100vw"
              className="object-cover object-top grayscale transition duration-500 [transition-timing-function:var(--z-ease)] group-hover:scale-[1.03] group-hover:grayscale-0"
            />
            <div className="z-grain pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay" aria-hidden="true" />
          </div>
          <h3 className="mt-6 text-xl font-medium tracking-[-0.02em] text-text-1">{m.name}</h3>
          <p className="mt-1 text-sm text-text-2">{m.role}</p>
          <p className="z-label mt-4 flex gap-4">
            {m.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="hover:!text-volt-text">
                {l.label} ↗
              </a>
            ))}
          </p>
        </li>
      ))}
    </ul>
  );
}
