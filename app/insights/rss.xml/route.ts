import { getArticles } from '@/lib/notion-articles';
import { siteConfig } from '@/lib/seo-config';

export const revalidate = 900;

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);

export async function GET() {
  const articles = await getArticles();
  const items = articles
    .map(
      (a) => `    <item>
      <title>${esc(a.title)}</title>
      <link>${esc(`${siteConfig.url}/insights/${a.slug}`)}</link>
      <guid isPermaLink="false">${esc(`${siteConfig.url}/notes/${a.slug}`)}</guid>
      <pubDate>${new Date(a.date).toUTCString()}</pubDate>
      <description>${esc(a.summary)}</description>
    </item>`,
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(siteConfig.name)} Insights</title>
    <link>${siteConfig.url}/insights</link>
    <description>${esc(siteConfig.description)}</description>
${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
