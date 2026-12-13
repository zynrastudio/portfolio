import type { CSSProperties, ReactNode } from 'react';
import Slash from './slash';
import ZRule from './z-rule';

export default function PageHero({
  label,
  title,
  intro,
  children,
}: {
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="z-wrap pt-36">
      <p className="z-label z-rise-in">{label}</p>
      <h1 className="z-display z-wipe-in mt-6 max-w-5xl text-[clamp(44px,6vw,88px)] text-text-1">
        {title}
        <Slash />
      </h1>
      {intro && <p className="z-rise-in mt-8 max-w-xl text-lg leading-relaxed text-text-2" style={{ '--i': 1 } as CSSProperties}>{intro}</p>}
      {children && (
        <div className="z-rise-in mt-10 flex flex-wrap gap-3" style={{ '--i': 2 } as CSSProperties}>
          {children}
        </div>
      )}
      <ZRule className="mt-16" />
    </section>
  );
}
