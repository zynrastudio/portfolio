'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Project } from '@/lib/projects-data';
import ProjectArt from './project-art';

const spans = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7', 'lg:col-span-12'];

export default function WorkGrid({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);
  const lastOpened = useRef<number | null>(null);

  const close = useCallback(() => {
    setOpen(null);
    const i = lastOpened.current;
    if (i !== null) cardRefs.current[i]?.focus({ preventScroll: true });
  }, []);

  const show = (i: number) => {
    if (open === null) lastOpened.current = i;
    setOpen(i);
  };

  const onCardClick = (e: MouseEvent<HTMLAnchorElement>, i: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    show(i);
  };

  useEffect(() => {
    if (open === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    panelRef.current?.scrollTo({ top: 0 });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !panelRef.current.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  const p = open !== null ? projects[open] : null;
  const next = open !== null ? (open + 1) % projects.length : 0;

  return (
    <>
      <div className="grid grid-cols-1 gap-x-6 gap-y-12 lg:grid-cols-12">
        {projects.map((project, i) => (
          <Link
            key={project.slug}
            href={`/projects/${project.slug}`}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            onClick={(e) => onCardClick(e, i)}
            aria-haspopup="dialog"
            style={{ '--i': i % 2 } as CSSProperties}
            className={`z-in group block self-start outline-none ${spans[i % spans.length]}`}
          >
            <div className="z-cut relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:h-[520px]">
              {project.cover ?? project.image ? (
                <>
                  <Image
                    src={(project.cover ?? project.image) as string}
                    alt={`${project.title} product screenshot`}
                    fill
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    className="object-cover object-top transition-transform duration-700 ease-[var(--z-ease)] group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/40" aria-hidden="true" />
                </>
              ) : (
                <ProjectArt palette={project.palette} seed={i} className="transition-transform duration-700 ease-[var(--z-ease)] group-hover:scale-[1.04]" />
              )}
              <div className="absolute inset-x-0 top-0 flex justify-between p-5">
                <span className="z-label !text-white/70">0{i + 1}</span>
                <span className="z-label !text-white/70">
                  {project.category} · {project.year}
                </span>
              </div>
              <h3 className="absolute bottom-6 left-6 right-24 text-[clamp(36px,4.4vw,64px)] font-medium leading-[0.95] tracking-[-0.04em] text-white">
                {project.title}
              </h3>
              <span className="z-cut-sm absolute bottom-6 right-6 grid h-12 w-12 translate-y-2 place-items-center bg-volt text-volt-ink opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                ↗
              </span>
            </div>
            <div className="mt-4 flex items-start justify-between gap-6 border-t border-line pt-4">
              <p className="line-clamp-2 max-w-md text-sm leading-relaxed text-text-2">{project.description}</p>
              <span className="z-label shrink-0 transition-colors group-hover:text-volt-text">Open</span>
            </div>
          </Link>
        ))}
      </div>

      <div
        className={`fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${p ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={close}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-panel-title"
        tabIndex={-1}
        className={`fixed inset-y-0 right-0 z-[61] w-full max-w-[880px] overflow-y-auto bg-ink-0 outline-none transition-transform duration-500 ease-[var(--z-ease)] lg:border-l lg:border-line ${p ? 'translate-x-0' : 'pointer-events-none translate-x-full'}`}
        {...(!p && { inert: true })}
      >
        {p && open !== null && (
          <article key={open}>
            <div className="relative h-[220px] sm:h-[280px]">
              <ProjectArt palette={p.palette} seed={open} live />
              <button
                type="button"
                onClick={close}
                className="z-cut-sm absolute left-4 top-4 grid h-11 w-11 place-items-center bg-ink-0 text-text-1 hover:bg-volt hover:text-volt-ink"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="z-stagger px-6 py-10 sm:px-10">
              <p className="z-label">
                0{open + 1} · {p.category} · {p.year}
              </p>
              <h2 id="project-panel-title" className="z-display mt-4 text-[clamp(40px,6vw,72px)] text-text-1">
                {p.title}
              </h2>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-2">{p.description}</p>

              <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-line pt-6 sm:grid-cols-4">
                {[
                  ['Role', p.role],
                  ['Stack', p.stack],
                  ['Year', p.year],
                  ['Status', p.status],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="z-label">{k}</dt>
                    <dd className="mt-2 text-sm text-text-1">{v}</dd>
                  </div>
                ))}
              </dl>

              {p.image && (
                <div className="mt-10 overflow-hidden border border-line bg-ink-1">
                  <Image src={p.image} alt={`${p.title} product screenshot`} width={1600} height={1000} className="h-auto w-full" sizes="(min-width: 880px) 800px, 100vw" />
                </div>
              )}

              <div className="mt-10 grid gap-8 sm:grid-cols-3">
                {[
                  ['Challenge', p.challenges],
                  ['Build', p.solutions],
                  ['Result', p.results],
                ].map(([k, list]) => (
                  <div key={k as string}>
                    <h3 className="z-label !text-text-1">{k as string}</h3>
                    <ul className="mt-3 space-y-3 text-sm leading-relaxed text-text-2">
                      {(list as string[]).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="mt-12 flex flex-wrap gap-3 border-t border-line pt-8">
                <Link href={`/projects/${p.slug}`} className="z-btn z-btn-primary z-cut-sm">
                  Case study <span aria-hidden="true">/</span>
                </Link>
                {p.demoUrl && p.demoUrl !== '#' && (
                  <a href={p.demoUrl} target="_blank" rel="noopener noreferrer" className="z-btn z-btn-ghost">
                    Visit site ↗
                  </a>
                )}
                <button type="button" onClick={() => show(next)} className="z-btn ml-auto text-text-2 hover:text-text-1">
                  Next: {projects[next].title} →
                </button>
              </div>
            </div>
          </article>
        )}
      </div>
    </>
  );
}
