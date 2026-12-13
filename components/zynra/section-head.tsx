import type { ReactNode } from 'react';
import ZRule from './z-rule';

interface SectionHeadProps {
  index: string;
  label: string;
  title: ReactNode;
  aside?: ReactNode;
  id?: string;
}

export default function SectionHead({ index, label, title, aside, id }: SectionHeadProps) {
  return (
    <div className="mb-12 lg:mb-16">
      <ZRule className="mb-10" />
      <div className="z-in grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
        <p className="z-label lg:col-span-3">
          {index} · {label}
        </p>
        <h2 id={id} className="z-h2 text-text-1 lg:col-span-6">
          {title}
        </h2>
        {aside && <div className="lg:col-span-3 lg:justify-self-end">{aside}</div>}
      </div>
    </div>
  );
}
