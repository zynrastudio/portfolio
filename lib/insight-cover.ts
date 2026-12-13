import type { Article } from './notion-articles';
import { siteConfig } from './seo-config';

export const mainTag = (article: Pick<Article, 'tags'>) => article.tags[0] || 'Insights';

function hash(input: string) {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) >>> 0;
  return h;
}

/** Each tag gets its own position for the highlighted part of the tick field. */
export function coverHotspot(tag: string) {
  const spots = [
    { x: 16, y: 4 },
    { x: 19, y: 9 },
    { x: 11, y: 3 },
    { x: 14, y: 11 },
    { x: 20, y: 2 },
  ];
  return spots[hash(tag.toLowerCase()) % spots.length];
}

/** Generated cover path, versioned by title and tag so updated covers bypass caches. */
export function generatedCoverPath(article: Pick<Article, 'slug' | 'title' | 'tags'>) {
  return `/insights/${article.slug}/cover?v=${hash(`${article.title}|${mainTag(article)}`).toString(36)}`;
}

export function coverUrl(article: Pick<Article, 'slug' | 'title' | 'tags' | 'cover'>) {
  return article.cover || `${siteConfig.url}${generatedCoverPath(article)}`;
}

export function coverSrc(article: Pick<Article, 'slug' | 'title' | 'tags' | 'cover'>) {
  return article.cover || generatedCoverPath(article);
}
