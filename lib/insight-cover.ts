import type { Article } from './notion-articles';
import { siteConfig } from './seo-config';

export const mainTag = (article: Pick<Article, 'tags'>) => article.tags[0] || 'Insights';

function hash(input: string) {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) >>> 0;
  return h;
}

export type CoverPattern = 'ticks' | 'dots' | 'crosses' | 'dashes';
export type CoverStyle = { accent: string; rgb: string; pattern: CoverPattern; spot: { x: number; y: number } };

const styles: CoverStyle[] = [
  { accent: '#d4ff3f', rgb: '212,255,63', pattern: 'ticks', spot: { x: 16, y: 4 } },
  { accent: '#6fe3ff', rgb: '111,227,255', pattern: 'dots', spot: { x: 18, y: 9 } },
  { accent: '#ffb547', rgb: '255,181,71', pattern: 'crosses', spot: { x: 12, y: 4 } },
  { accent: '#b9a3ff', rgb: '185,163,255', pattern: 'dashes', spot: { x: 15, y: 10 } },
  { accent: '#ff8a6b', rgb: '255,138,107', pattern: 'ticks', spot: { x: 20, y: 3 } },
  { accent: '#7dffb0', rgb: '125,255,176', pattern: 'dots', spot: { x: 13, y: 8 } },
];

const tagStyles: Record<string, number> = { geo: 0, ai: 1, studio: 2 };

/** Same tag, same accent and pattern; unknown tags fall back to a stable pick. */
export function coverStyle(tag: string): CoverStyle {
  const key = tag.toLowerCase();
  return styles[Object.hasOwn(tagStyles, key) ? tagStyles[key] : hash(key) % styles.length];
}

/** Generated cover path, versioned by title and tag so updated covers bypass caches. */
export function generatedCoverPath(article: Pick<Article, 'slug' | 'title' | 'tags'>) {
  return `/insights/${article.slug}/cover?v=${hash(`${article.title}|${mainTag(article)}|2`).toString(36)}`;
}

export function coverUrl(article: Pick<Article, 'slug' | 'title' | 'tags' | 'cover'>) {
  return article.cover || `${siteConfig.url}${generatedCoverPath(article)}`;
}

export function coverSrc(article: Pick<Article, 'slug' | 'title' | 'tags' | 'cover'>) {
  return article.cover || generatedCoverPath(article);
}
