import { fetchText } from './http';
import type { Gap, SiteCheck } from './types';

// Search and answer bots only. Blocking training bots (GPTBot, ClaudeBot) is a deliberate choice, not a gap.
const AI_BOTS = ['oai-searchbot', 'chatgpt-user', 'perplexitybot', 'perplexity-user', 'claude-searchbot', 'claude-user'];

function blocksAiCrawlers(robots: string) {
  // Map each user-agent to whether its group disallows the whole site.
  const groups = new Map<string, boolean>();
  let agents: string[] = [];
  let lastWasAgent = false;
  for (const raw of robots.split('\n')) {
    const line = raw.split('#')[0].trim();
    const [key, ...rest] = line.split(':');
    const value = rest.join(':').trim().toLowerCase();
    if (!key) continue;
    const k = key.trim().toLowerCase();
    if (k === 'user-agent') {
      agents = lastWasAgent ? [...agents, value] : [value];
      lastWasAgent = true;
      for (const a of agents) if (!groups.has(a)) groups.set(a, false);
      continue;
    }
    lastWasAgent = false;
    if (k === 'disallow' && value === '/') for (const a of agents) groups.set(a, true);
  }
  return AI_BOTS.some((bot) => (groups.has(bot) ? groups.get(bot) : groups.get('*')) === true);
}

export function visibleText(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function okText(url: string) {
  try {
    const { res, text } = await fetchText(url, 8000);
    return res.ok ? text : null;
  } catch {
    return null;
  }
}

export async function checkSite(website: string): Promise<SiteCheck> {
  const start = Date.now();
  let html: string;
  let finalUrl: string;
  let truncated: boolean;
  try {
    const { res, url, text, truncated: cut } = await fetchText(website, 15000, { accept: 'text/html' });
    if (!res.ok || !/<html|<head|<body/i.test(text)) return { ok: false, gaps: [], excerpt: '' };
    html = text;
    finalUrl = url;
    truncated = cut;
  } catch {
    return { ok: false, gaps: [], excerpt: '' };
  }
  const loadMs = Date.now() - start;
  const origin = new URL(finalUrl).origin;
  const [llms, robots, sitemap] = await Promise.all([
    okText(`${origin}/llms.txt`),
    okText(`${origin}/robots.txt`),
    okText(`${origin}/sitemap.xml`),
  ]);

  const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? html.slice(0, 50000);
  const text = visibleText(html);
  const internalLinks = new Set(
    [...html.matchAll(/href=["'](\/[^"'#?]+)/g)].map((m) => m[1]).filter((p) => p !== '/'),
  ).size;

  const gaps: Gap[] = [];
  if (loadMs > 3000) gaps.push('Slow site');
  if (!/<meta[^>]+name=["']description["'][^>]+content=["'][^"']{20,}/i.test(head)) gaps.push('No meta description');
  if (!/<meta[^>]+property=["']og:image["']/i.test(head)) gaps.push('No social preview');
  if (!truncated && !/application\/ld\+json/i.test(html)) gaps.push('No schema');
  if (!llms || /<html/i.test(llms)) gaps.push('No llms.txt');
  if (robots && blocksAiCrawlers(robots)) gaps.push('Blocks AI crawlers');
  if (!(sitemap && /<(urlset|sitemapindex)/i.test(sitemap)) && !/^\s*sitemap:/im.test(robots ?? '')) gaps.push('No sitemap');
  if (/wait\s?-?list|early access|request access|coming soon|join the beta/i.test(text) && internalLinks < 6) {
    gaps.push('Waitlist only');
  }

  const title = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? '';
  return { ok: true, finalUrl, loadMs, gaps, excerpt: `${title}\n${text}`.slice(0, 3000), html };
}
