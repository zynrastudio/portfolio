import type { ReactNode } from 'react';
import Slash from './slash';
import ZRule from './z-rule';

export default function PageHero({ label, title, intro }: { label: string; title: ReactNode; intro?: ReactNode }) {
  return (
    <section className="z-wrap pt-36">
      <p className="z-label">{label}</p>
      <h1 className="z-display mt-6 max-w-5xl text-[clamp(44px,6vw,88px)] text-text-1">
        {title}
        <Slash />
      </h1>
      {intro && <p className="mt-8 max-w-xl text-lg leading-relaxed text-text-2">{intro}</p>}
      <ZRule className="mt-16" />
    </section>
  );
}
