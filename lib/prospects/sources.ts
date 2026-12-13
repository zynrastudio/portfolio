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
  'https://www.uktech.news/feed',
  'https://news.google.com/rss/search?q=AI+startup+raises+(pre-seed+OR+seed)+when:3d&hl=en-US&gl=US&ceid=US:en',
  'https://news.google.com/rss/search?q=AI+startup+raises+(pre-seed+OR+seed)+when:3d&hl=en-GB&gl=GB&ceid=GB:en',
  'https://news.google.com/rss/search?q=AI+startup+(pre-seed+OR+seed)+funding+Europe+when:3d&hl=en-GB&gl=GB&ceid=GB:en',
  'https://news.google.com/rss/search?q=(Antler+OR+Seedcamp+OR+%22Entrepreneur+First%22+OR+Techstars+OR+%22a16z+speedrun%22+OR+%22Station+F%22)+AI+startup+(cohort+OR+accelerator+OR+joins+OR+selected)+when:7d&hl=en-GB&gl=GB&ceid=GB:en',
  'https://news.google.com/rss/search?q=AI+startups+accelerator+cohort+announced+when:7d&hl=en-US&gl=US&ceid=US:en',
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
  accelerator: string;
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
    .filter((i) => i.published >= cutoff && /rais|fund|seed|round|back|cohort|accelerator|joins|selected|demo day|batch/i.test(i.title))
    .filter((i) => {
      const key = i.title.toLowerCase().slice(0, 60);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 80);
  if (!items.length) return [];

  const { deals } = await askJson<{ deals: Extracted[] }>(
    'You extract startup funding deals and accelerator selections from news headlines. Reply with JSON only.',
    `For each headline that announces a single named startup raising money or joining an accelerator, return an entry. If a headline names several startups in one accelerator cohort, return one entry per named startup. Skip unnamed roundups, funds raising money, acquisitions and opinion pieces.
Return {"deals":[{"index":number,"company":string,"country":string,"round":string,"amount":string,"accelerator":string,"isAiProduct":boolean,"isEarlyStage":boolean}]}.
country: the company's HQ country in English, or "" if unknown. accelerator: the accelerator name if the news is about joining one, else "". isEarlyStage: pre-seed, seed, accelerator stage, or under $15M. isAiProduct: the company builds an AI-powered software product.

${items.map((i, n) => `${n}. ${i.title}`).join('\n')}`,
    3000,
  );

  // Headlines often omit the HQ; unknown countries are resolved from the website later in the run.
  const names = new Set<string>();
  const picked = (deals ?? []).filter((d) => {
    const key = d.company?.trim().toLowerCase();
    if (!key || names.has(key) || !d.isAiProduct || !d.isEarlyStage || !items[d.index]) return false;
    if (d.country && regionOf(d.country) === 'Other') return false;
    names.add(key);
    return true;
  });
  return Promise.all(
    picked.map(async (d) => ({
      company: d.company,
      website: await resolveWebsite(d.company),
      source: d.accelerator && !d.amount ? ('Accelerator' as const) : ('Funding news' as const),
      signal:
        d.accelerator && !d.amount
          ? `Joined ${d.accelerator}: ${items[d.index].title}`
          : `Raised ${[d.amount, d.round].filter(Boolean).join(' ')}: ${items[d.index].title}`,
      sourceUrl: items[d.index].link,
      country: d.country,
    })),
  );
}

/* ---------- Founding roles (Hacker News "Who is hiring?" thread) ---------- */

const FOUNDING_ROLE_RE = /\b(founding|first)\s+(full[- ]stack\s+|front[- ]?end\s+|product\s+|software\s+|design\s+)?(engineer|designer|developer|hire)s?\b/i;
// "Co-founder" only counts in the role line; in the body it usually describes the existing team.
const COFOUNDER_RE = /\bco-?founder\b/i;
const isFoundingRole = (s: string) => FOUNDING_ROLE_RE.test(s) || COFOUNDER_RE.test(s);
const JOB_BOARDS = [
  'ycombinator.com', 'workatastartup.com', 'lever.co', 'greenhouse.io', 'ashbyhq.com', 'wellfound.com', 'linkedin.com',
  'notion.so', 'docs.google.com', 'forms.gle', 'calendly.com', 'workable.com', 'rippling.com', 'breezy.hr',
];
const isJobBoard = (url: string) => {
  const host = domainOf(url);
  return !host || JOB_BOARDS.some((d) => host === d || host.endsWith(`.${d}`));
};

interface HnComment {
  comment_text?: string;
  parent_id: number;
  objectID: string;
}

export async function fromHiring(): Promise<Candidate[]> {
  const api = 'https://hn.algolia.com/api/v1';
  const { hits: threads } = await fetchJson<{ hits: { title: string; objectID: string; created_at_i: number }[] }>(
    `${api}/search_by_date?tags=story,author_whoishiring&query=${encodeURIComponent('Who is hiring')}&hitsPerPage=5`,
  );
  const thread = threads.find((t) => /who is hiring/i.test(t.title));
  if (!thread || Date.now() / 1000 - thread.created_at_i > 40 * 86400) return [];
  const month = thread.title.match(/\(([^)]+)\)/)?.[1] ?? '';

  const queries = ['founding', 'first engineer', 'first designer', 'cofounder', 'co-founder'];
  const pages = await Promise.all(
    queries.map((q) =>
      fetchJson<{ hits: HnComment[] }>(
        `${api}/search?tags=comment,story_${thread.objectID}&query=${encodeURIComponent(q)}&hitsPerPage=300`,
      ),
    ),
  );
  const hits = [...new Map(pages.flatMap((p) => p.hits).map((h) => [h.objectID, h])).values()];
  return hits
    .filter((h) => String(h.parent_id) === thread.objectID && h.comment_text)
    .flatMap((h) => {
      const html = h.comment_text!;
      const text = decodeEntities(html.replace(/<p>/g, '\n').replace(/<[^>]+>/g, ' ')).replace(/[ \t]+/g, ' ');
      const header = text.split('\n')[0];
      if (!(FOUNDING_ROLE_RE.test(text) || COFOUNDER_RE.test(header)) || !AI_RE.test(text)) return [];
      const links = [...html.matchAll(/href="([^"]+)"/g)].map(([, u]) => decodeEntities(u));
      const inHeader = header.match(/\b((?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,})(?:\/\S*)?/i)?.[1];
      const website = [...links, ...(inHeader ? [inHeader.startsWith('http') ? inHeader : `https://${inHeader}`] : [])].find(
        (u) => isProductSite(u) && !isJobBoard(u),
      );
      const company = header.split('|')[0].replace(/\(.*?\)/g, '').trim().slice(0, 60);
      if (!website || !company) return [];
      const origin = new URL(website).origin;
      const role = header.split('|').find(isFoundingRole)?.trim() ?? 'a founding role';
      return [
        {
          company,
          website: origin,
          source: 'Hiring' as const,
          signal: `Hiring ${role.slice(0, 80)} (HN Who is hiring, ${month})`,
          sourceUrl: `https://news.ycombinator.com/item?id=${h.objectID}`,
          description: text.slice(0, 800),
        },
      ];
    });
}

/* ---------- BetaList (public Atom feed of new and pre-launch startups) ---------- */

export async function fromBetaList(days = 3): Promise<Candidate[]> {
  const { res, text } = await fetchText('https://betalist.com/startups/feed_original', 15000);
  if (!res.ok) throw new Error(`BetaList feed returned ${res.status}`);
  const cutoff = Date.now() - days * 86400 * 1000;
  const entries = [...text.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => {
    const tag = (name: string) => decodeEntities(e.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? '');
    return {
      id: tag('id'),
      title: tag('title'),
      summary: decodeEntities(tag('content')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      published: Date.parse(tag('published')) || 0,
    };
  });
  const recent = entries.filter((e) => e.published >= cutoff && e.id && AI_RE.test(`${e.title} ${e.summary}`));
  const resolved = await Promise.all(
    recent.map(async (e) => {
      try {
        const visit = await fetchText(`${e.id}/visit`, 10000);
        const url = new URL(visit.url);
        url.search = '';
        return { e, website: domainOf(url.toString()) === 'betalist.com' ? undefined : url.toString() };
      } catch {
        return { e, website: undefined };
      }
    }),
  );
  return resolved
    .filter(({ website }) => website)
    .map(({ e, website }) => {
      const [name, tagline] = e.title.split(/\s[–—-]\s/);
      return {
        company: name.trim().slice(0, 60),
        website,
        source: 'BetaList' as const,
        signal: `Listed on BetaList: ${tagline?.trim() ?? e.title}`,
        sourceUrl: e.id,
        description: e.summary.slice(0, 800),
      };
    });
}

/* ---------- Product Hunt (official API; needs PRODUCT_HUNT_TOKEN and Product Hunt's OK for business use) ---------- */

interface PhPost {
  name: string;
  tagline: string;
  description?: string;
  url: string;
  website: string;
  votesCount: number;
  createdAt: string;
}

export async function fromProductHunt(days = 3): Promise<Candidate[]> {
  const token = process.env.PRODUCT_HUNT_TOKEN;
  if (!token) return [];
  const postedAfter = new Date(Date.now() - days * 86400 * 1000).toISOString();
  const res = await fetch('https://api.producthunt.com/v2/api/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      query: `query($after: DateTime!) { posts(first: 50, order: NEWEST, topic: "artificial-intelligence", postedAfter: $after) {
        edges { node { name tagline description url website votesCount createdAt } } } }`,
      variables: { after: postedAfter },
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Product Hunt returned ${res.status}`);
  const data = (await res.json()) as { data?: { posts: { edges: { node: PhPost }[] } }; errors?: { message: string }[] };
  if (data.errors?.length) throw new Error(`Product Hunt: ${data.errors[0].message}`);
  const posts = (data.data?.posts.edges ?? []).map((e) => e.node).filter((p) => p.website && p.votesCount >= 5);
  const resolved = await Promise.all(
    posts.map(async (p) => {
      try {
        const final = new URL((await fetchText(p.website, 10000)).url);
        final.search = '';
        return { p, website: isProductSite(final.toString()) ? final.toString() : undefined };
      } catch {
        return { p, website: undefined };
      }
    }),
  );
  return resolved
    .filter(({ website }) => website && domainOf(website) !== 'producthunt.com')
    .map(({ p, website }) => ({
      company: p.name,
      website,
      source: 'Product Hunt' as const,
      signal: `Launched on Product Hunt (${p.votesCount} upvotes): ${p.tagline}`,
      sourceUrl: p.url,
      description: p.description || p.tagline,
    }));
}
