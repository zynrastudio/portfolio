import type { Demo } from '@/lib/demos';

export function DemoVideo({ demo }: { demo: Demo }) {
  return (
    <figure>
      <div className="aspect-video w-full overflow-hidden border border-line bg-ink-0">
        <iframe
          className="h-full w-full"
          src={`https://player.vimeo.com/video/${demo.vimeoId}?badge=0&autopause=0&player_id=0&app_id=58479`}
          title={demo.videoTitle}
          loading="lazy"
          allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      <figcaption className="mt-3 font-mono text-xs leading-relaxed text-text-2">
        {demo.videoTitle}. Fictional data, nothing is sent.
      </figcaption>
    </figure>
  );
}
