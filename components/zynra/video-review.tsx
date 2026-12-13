'use client';

import { useState } from 'react';
import type { ProjectPalette } from '@/lib/projects-data';
import ProjectArt from './project-art';

interface VideoReviewProps {
  vimeoId: string;
  name: string;
  role: string;
  quote: string;
  palette: ProjectPalette;
}

/** Click-to-load Vimeo review: no third-party script until the visitor presses play. */
export default function VideoReview({ vimeoId, name, role, quote, palette }: VideoReviewProps) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="z-cut relative aspect-video w-full overflow-hidden bg-ink-1">
      {playing ? (
        <iframe
          src={`https://player.vimeo.com/video/${vimeoId}?autoplay=1&badge=0&autopause=0&dnt=1`}
          title={`Video review from ${name}, ${role}`}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 text-left"
          aria-label={`Play video review from ${name}`}
        >
          <ProjectArt palette={palette} seed={3} live />
          <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
          <span className="z-cut absolute left-5 top-5 grid h-12 w-12 place-items-center bg-volt text-volt-ink transition-transform duration-300 group-hover:scale-110 sm:left-1/2 sm:top-1/2 sm:h-20 sm:w-20 sm:-translate-x-1/2 sm:-translate-y-1/2">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
            </svg>
          </span>
          <span className="absolute inset-x-5 bottom-5 sm:inset-x-8 sm:bottom-8">
            <span className="block max-w-xl text-base font-medium leading-tight tracking-[-0.02em] text-white sm:text-3xl">“{quote}”</span>
            <span className="z-label mt-2 block !text-white/70 sm:mt-4">
              {name} · {role}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
