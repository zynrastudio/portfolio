import Link from 'next/link';
import type { ReactNode } from 'react';
import Slash from './slash';
import ZField from './z-field';

export default function CtaBand({
  label = 'Start',
  title = 'Have a product to ship',
  secondary = { href: '/services/launch-readiness-audit', label: 'Launch-readiness audit' },
}: {
  label?: string;
  title?: ReactNode;
  secondary?: { href: string; label: string } | null;
}) {
  return (
    <section className="relative overflow-hidden border-t border-line py-28 lg:py-40">
      <ZField radius={320} />
      <div className="z-wrap relative">
        <p className="z-label">{label}</p>
        <h2 className="z-display z-in-wipe mt-6 max-w-5xl text-[clamp(44px,6vw,96px)] text-text-1">
          {title}
          <Slash />
        </h2>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/contact" className="z-btn z-btn-primary z-cut-sm">
            Book a call <span aria-hidden="true">/</span>
          </Link>
          {secondary && (
            <Link href={secondary.href} className="z-btn z-btn-ghost">
              {secondary.label}
            </Link>
          )}
        </div>
        <p className="mt-6 text-sm text-text-2">
          Not ready to talk?{' '}
          <Link href="/check" className="text-text-1 underline hover:text-volt-text">Get an instant launch-readiness score</Link>.
        </p>
      </div>
    </section>
  );
}
