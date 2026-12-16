'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { Article } from '@/lib/notion-articles';
import { coverSrc, coverStyle, mainTag } from '@/lib/insight-cover';
import { formatDate } from '@/lib/utils';

export const PAGE_SIZE = 6;

export type InsightItem = Pick<Article, 'id' | 'slug' | 'title' | 'summary' | 'date' | 'tags' | 'cover'>;

function href(tag: string | null, page = 1) {
  const params = new URLSearchParams();
  if (tag) params.set('tag', tag);
  if (page > 1) params.set('page', String(page));
  const qs = params.toString();
  return qs ? `/insights?${qs}` : '/insights';
}

export function InsightsListView({ articles, tag, page }: { articles: InsightItem[]; tag: string | null; page: number }) {
  const counts = new Map<string, number>();
  for (const a of articles) counts.set(mainTag(a), (counts.get(mainTag(a)) ?? 0) + 1);
  const tags = [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)! || a.localeCompare(b));
  const active = tag ? tags.find((t) => t.toLowerCase() === tag.toLowerCase()) ?? tag : null;

  const filtered = active ? articles.filter((a) => mainTag(a).toLowerCase() === active.toLowerCase()) : articles;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);
  const shown = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <>
      {tags.length > 1 && (
        <nav aria-label="Filter insights by topic" className="flex flex-wrap gap-2 pb-4 pt-2">
          {[null, ...tags].map((t) => {
            const selected = (t ?? '').toLowerCase() === (active ?? '').toLowerCase();
            const accent = t ? coverStyle(t).accent : '#f2f2ef';
            return (
              <Link
                key={t ?? 'all'}
                href={href(t)}
                scroll={false}
                aria-current={selected ? 'page' : undefined}
                className="z-label z-cut-sm inline-flex items-center gap-2 border border-line px-3 py-2 transition-colors hover:!text-text-1"
                style={selected ? { background: accent, borderColor: accent, color: '#0b0b0c' } : undefined}
              >
                {t && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: selected ? '#0b0b0c' : accent }} />}
                {t ?? 'All'}
                <span className="opacity-60">{t ? counts.get(t) : articles.length}</span>
              </Link>
            );
          })}
        </nav>
      )}
      {shown.length === 0 ? (
        <p className="py-24 text-text-2">
          No insights tagged {active} yet.{' '}
          <Link href="/insights" className="text-text-1 underline hover:text-volt-text">
            See all insights
          </Link>
        </p>
      ) : (
        <ul>
          {shown.map((a) => (
            <li key={a.id} className="border-b border-line">
              <Link href={`/insights/${a.slug}`} className="group grid gap-5 py-8 lg:grid-cols-12 lg:items-center lg:gap-8">
                <Image
                  src={coverSrc(a)}
                  alt={a.title}
                  width={1200}
                  height={630}
                  unoptimized
                  loading="lazy"
                  className="z-cut h-auto w-full border border-line transition-opacity group-hover:opacity-90 lg:col-span-4"
                />
                <div className="lg:col-span-7">
                  <time dateTime={a.date} className="z-label">
                    {formatDate(a.date)}
                  </time>
                  <h2 className="mt-3 text-2xl font-medium tracking-[-0.02em] text-text-1 transition-colors group-hover:text-volt-text">{a.title}</h2>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-2">{a.summary}</p>
                </div>
                <span className="z-label hidden justify-self-end group-hover:text-volt-text lg:col-span-1 lg:block">Read</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {totalPages > 1 && (
        <nav aria-label="Insights pages" className="flex items-center justify-between gap-4 pt-10">
          {current > 1 ? (
            <Link href={href(active, current - 1)} className="z-btn z-btn-ghost z-cut-sm">
              ← Newer
            </Link>
          ) : (
            <span />
          )}
          <span className="z-label">
            Page {current} of {totalPages}
          </span>
          {current < totalPages ? (
            <Link href={href(active, current + 1)} className="z-btn z-btn-ghost z-cut-sm">
              Older →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}

export default function InsightsList({ articles }: { articles: InsightItem[] }) {
  const params = useSearchParams();
  return <InsightsListView articles={articles} tag={params.get('tag')} page={Number(params.get('page')) || 1} />;
}
