import { askJson, llmConfigured } from './llm';
import { decodeEntities, domainOf, fetchJson, fetchText } from './http';
import { regionOf } from './region';
import type { Candidate } from './types';

const AI_RE = /\b(ai|a\.i\.|llm|llms|gpt|agent|agents|agentic|machine learning|generative|genai|copilot)\b/i;
const HARDWARE_RE = /hard tech|hardware|semiconductor|robotics|biotech|drug|therapeutic|aerospace|space|energy|climate|manufacturing|chips?\b/i;

/* ---------- Y Combinator (public yc-oss mirror of the YC directory) ---------- */

interface YcCompany {
  name: string;
  slug: string;
  website?: string;
  one_liner?: string;
  long_description?: string;
  batch?: string;
  status?: string;
  team_size?: number;
  tags?: string[];
  industries?: string[];
  regions?: string[];
  all_locations?: string;
  url?: string;
}

const SEASONS = ['winter', 'spring', 'summer', 'fall'] as const;

function recentBatchSlugs(now = new Date()) {
  const slugs: string[] = [];
  let year = now.getUTCFullYear() + 1;
  let season = 0;
  for (let i = 0; i < 12; i++) {
    slugs.push(`${SEASONS[season]}-${year}`);
    season -= 1;
    if (season < 0) {
      season = 3;
      year -= 1;
    }
  }
  return slugs;
}

function ycCountry(c: YcCompany) {
  const loc = c.all_locations?.split(';')[0]?.split(',').map((s) => s.trim()).filter(Boolean);
  const last = loc?.[loc.length - 1];
  if (last && regionOf(last) !== 'Other') return last;
  if (loc?.length === 2 && /^[A-Z]{2}$/.test(loc[1])) return 'United States';
  const regions = c.regions ?? [];
  if (regions.includes('United States of America')) return 'United States';
  if (regions.includes('United Kingdom')) return 'United Kingdom';
  return regions.find((r) => regionOf(r) !== 'Other') ?? last;
}

export async function fromYc(batchesToScan = 2): Promise<Candidate[]> {
  const found: YcCompany[] = [];
  let scanned = 0;
  for (const slug of recentBatchSlugs()) {
    if (scanned >= batchesToScan) break;
    try {
      const companies = await fetchJson<YcCompany[]>(`https://yc-oss.github.io/api/batches/${slug}.json`);
      if (!companies.length) continue;
      found.push(...companies);
      scanned++;
    } catch {
      // Batch not published yet.
    }
  }
  return found
    .filter((c) => c.status === 'Active' && c.website)
    .filter((c) => (c.team_size ?? 0) <= 15)
    .filter((c) => {
      const text = [c.one_liner, c.long_description, ...(c.tags ?? []), ...(c.industries ?? [])].join(' ');
      return AI_RE.test(text) && !HARDWARE_RE.test([...(c.tags ?? []), ...(c.industries ?? [])].join(' '));
    })
    .map((c) => ({ c, country: ycCountry(c) }))
    .filter(({ country }) => regionOf(country) !== 'Other')
    .map(({ c, country }) => ({
      company: c.name,
      website: c.website,
      source: 'YC' as const,
      signal: `In YC ${c.batch}. ${c.one_liner ?? ''}`.trim(),
      sourceUrl: c.url ?? `https://www.ycombinator.com/companies/${c.slug}`,
      description: c.long_description || c.one_liner,
      country,
      teamSize: c.team_size,
    }));
}

/* ---------- Show HN (Hacker News Algolia API) ---------- */

interface HnHit {
  title: string;
  url?: string;
  points?: number;
  created_at_i: number;
  objectID: string;
}

const NOT_A_PRODUCT_SITE = [
  'github.com', 'gitlab.com', 'youtube.com', 'youtu.be', 'medium.com', 'substack.com', 'x.com', 'twitter.com',
  'reddit.com', 'huggingface.co', 'arxiv.org', 'apps.apple.com', 'play.google.com', 'chromewebstore.google.com',
  'notion.site', 'vercel.app', 'netlify.app', 'github.io',
];
const isProductSite = (url: string) => {
  const host = domainOf(url);
  return Boolean(host) && !NOT_A_PRODUCT_SITE.some((d) => host === d || host!.endsWith(`.${d}`));
};

export async function fromShowHn(days = 3, minPoints = 3): Promise<Candidate[]> {
  const since = Math.floor(Date.now() / 1000) - days * 86400;
  const url = `https://hn.algolia.com/api/v1/search_by_date?tags=show_hn&numericFilters=created_at_i>${since},points>=${minPoints}&hitsPerPage=200`;
  const { hits } = await fetchJson<{ hits: HnHit[] }>(url);
  return hits
    .filter((h) => h.url && isProductSite(h.url) && AI_RE.test(h.title))
    .map((h) => {
      const title = h.title.replace(/^Show HN:\s*/i, '');
      const name = title.split(/\s[–—-]\s|:\s|,\s/)[0].trim().slice(0, 60);
      return {
        company: name || domainOf(h.url) || title,
        website: h.url,
        source: 'Show HN' as const,
        signal: `Launched on Show HN (${h.points ?? 0} points): ${title}`,
        sourceUrl: `https://news.ycombinator.com/item?id=${h.objectID}`,
      };
    });
}

/* ---------- Funding news (RSS) ---------- */

const FEEDS = [
  'https://techcrunch.com/category/venture/feed/',
  'https://tech.eu/feed/',
  'https://sifted.eu/feed',
  'https://news.google.com/rss/search?q=AI+startup+raises+(pre-seed+OR+seed)+when:3d&hl=en-US&gl=US&ceid=US:en',
  'https://news.google.com/rss/search?q=AI+startup+raises+(pre-seed+OR+seed)+when:3d&hl=en-GB&gl=GB&ceid=GB:en',
  'https://news.google.com/rss/search?q=AI+startup+(pre-seed+OR+seed)+funding+Europe+when:3d&hl=en-GB&gl=GB&ceid=GB:en',
];

interface FeedItem {
  title: string;
  link: string;
  published: number;
}

function parseRss(xml: string): FeedItem[] {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const tag = (name: string) => decodeEntities(item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? '');
    return { title: tag('title'), link: tag('link'), published: Date.parse(tag('pubDate')) || Date.now() };
  });
}

interface Extracted {
  index: number;
  company: string;
  country: string;
  round: string;
  amount: string;
  isAiProduct: boolean;
  isEarlyStage: boolean;
}

async function resolveWebsite(company: string) {
  try {
    const hits = await fetchJson<{ name: string; domain: string }[]>(
      `https://autocomplete.clearbit.com/v1/companies/suggest?query=${encodeURIComponent(company)}`,
      8000,
    );
    const target = company.toLowerCase().replace(/[^a-z0-9]/g, '');
    const hit = hits.find((h) => h.name.toLowerCase().replace(/[^a-z0-9]/g, '') === target);
    return hit ? `https://${hit.domain}` : undefined;
  } catch {
    return undefined;
  }
}

export async function fromFundingNews(days = 3): Promise<Candidate[]> {
  if (!llmConfigured()) return [];
  const cutoff = Date.now() - days * 86400 * 1000;
  const results = await Promise.allSettled(FEEDS.map((f) => fetchText(f, 15000)));
  const seen = new Set<string>();
  const items = results
    .flatMap((r) => (r.status === 'fulfilled' && r.value.res.ok ? parseRss(r.value.text) : []))
    .filter((i) => i.published >= cutoff && /rais|fund|seed|round|back/i.test(i.title))
    .filter((i) => {
      const key = i.title.toLowerCase().slice(0, 60);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 80);
  if (!items.length) return [];

  const { deals } = await askJson<{ deals: Extracted[] }>(
    'You extract startup funding deals from news headlines. Reply with JSON only.',
    `For each headline that announces a single startup raising money, return an entry. Skip roundups, funds raising money, acquisitions and opinion pieces.
Return {"deals":[{"index":number,"company":string,"country":string,"round":string,"amount":string,"isAiProduct":boolean,"isEarlyStage":boolean}]}.
country: the company's HQ country in English, or "" if unknown. isEarlyStage: pre-seed, seed, or under $15M. isAiProduct: the company builds an AI-powered software product.

${items.map((i, n) => `${n}. ${i.title}`).join('\n')}`,
    3000,
  );

  const picked = (deals ?? []).filter(
    (d) => d.isAiProduct && d.isEarlyStage && items[d.index] && regionOf(d.country) !== 'Other',
  );
  return Promise.all(
    picked.map(async (d) => ({
      company: d.company,
      website: await resolveWebsite(d.company),
      source: 'Funding news' as const,
      signal: `Raised ${[d.amount, d.round].filter(Boolean).join(' ')}: ${items[d.index].title}`,
      sourceUrl: items[d.index].link,
      country: d.country,
    })),
  );
}
