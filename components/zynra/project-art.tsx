import type { CSSProperties } from 'react';
import type { ProjectPalette } from '@/lib/projects-data';

interface ProjectArtProps {
  palette: ProjectPalette;
  seed?: number;
  className?: string;
  live?: boolean;
}

/** Abstract project thumbnail: grainy gradient field split by a Z-angle band. */
export default function ProjectArt({ palette, seed = 0, className = '', live = false }: ProjectArtProps) {
  const x = 18 + ((seed * 37) % 50);
  const band = 38 + ((seed * 23) % 30);
  const style = {
    '--pa-base': palette.base,
    '--pa-a': palette.a,
    '--pa-b': palette.b,
    background: `
      radial-gradient(120% 90% at ${x}% 0%, var(--pa-a) 0%, transparent 62%),
      radial-gradient(90% 80% at 100% 100%, color-mix(in srgb, var(--pa-b) 70%, transparent) 0%, transparent 60%),
      var(--pa-base)`,
  } as CSSProperties;

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} style={style} aria-hidden="true">
      <div
        className={`z-band absolute left-[-50%] h-[6%] w-[200%] ${live ? 'z-band-live' : ''}`}
        style={{
          top: `${band}%`,
          rotate: 'calc(-1 * var(--z-angle))',
          background: 'color-mix(in srgb, var(--pa-b) 26%, transparent)',
        }}
      />
      <div className="z-grain z-grain-live absolute inset-0 opacity-70 mix-blend-overlay" />
      <div className="z-grain absolute inset-0 opacity-25 mix-blend-soft-light [background-size:120px_120px]" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          background:
            'repeating-linear-gradient(calc(180deg - var(--z-angle)), #fff 0 1px, transparent 1px 22px)',
        }}
      />
    </div>
  );
}
