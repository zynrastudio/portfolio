import { askJson, llmConfigured } from './llm';
import { companyOrigin, decodeEntities, domainOf, fetchJson, fetchText, mapLimit } from './http';
import { regionOf } from './region';
import { isAutomationRole, opsRoles } from './roles';
import type { Candidate } from './types';

const AI_RE = /\b(ai|a\.i\.|llm|llms|gpt|agent|agents|agentic|machine learning|generative|genai|copilot)\b/i;
// Without bare "agent": insurance, real-estate and support agents are the operations work the Agents track looks for.
const AI_PRODUCT_RE = /\b(ai|a\.i\.|llm|llms|gpt|agentic|machine learning|generative|genai|copilot)\b/i;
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

async function recentYc(batchesToScan: number) {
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
    .map((c) => ({ c, country: ycCountry(c), isAi: AI_RE.test(ycText(c)), isHardware: HARDWARE_RE.test(ycTags(c)) }))
    .filter(({ country, isHardware }) => regionOf(country) !== 'Other' && !isHardware);
}

const ycTags = (c: YcCompany) => [...(c.tags ?? []), ...(c.industries ?? [])].join(' ');
const ycText = (c: YcCompany) => [c.one_liner, c.long_description, ycTags(c)].join(' ');

export async function fromYc(batchesToScan = 2): Promise<Candidate[]> {
  return (await recentYc(batchesToScan))
    .filter(({ c, isAi }) => isAi && (c.team_size ?? 0) <= 15)
    .map(({ c, country }) => ({
      company: c.name,
      website: c.website,
      source: 'YC' as const,
      track: 'Build/GEO' as const,
      signal: `In YC ${c.batch}. ${c.one_liner ?? ''}`.trim(),
      sourceUrl: c.url ?? `https://www.ycombinator.com/companies/${c.slug}`,
      description: c.long_description || c.one_liner,
      country,
      teamSize: c.team_size,
    }));
}

// Software companies with no AI in their pitch: candidates for adding one focused agent to the product.
export async function fromYcNonAi(batchesToScan = 8): Promise<Candidate[]> {
  return (await recentYc(batchesToScan))
    .filter(({ c }) => !AI_PRODUCT_RE.test(ycText(c)) && (c.team_size ?? 0) >= 3 && (c.team_size ?? 0) <= 200)
    .map(({ c, country }) => ({
      company: c.name,
      website: c.website,
      source: 'YC non-AI' as const,
      track: 'Agents' as const,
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
      track: 'Build/GEO' as const,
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
  isSeedToSeriesB: boolean;
  isHardwareOrBio: boolean;
}

export async function resolveWebsite(company: string) {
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

async function fundingDeals(feeds: string[], days: number, maxItems = 80) {
  const cutoff = Date.now() - days * 86400 * 1000;
  const results = await Promise.allSettled(feeds.map((f) => fetchText(f, 15000)));
  const seen = new Set<string>();
  const items = results
    .flatMap((r) => (r.status === 'fulfilled' && r.value.res.ok ? parseRss(r.value.text) : []))
    .filter((i) => i.published >= cutoff && /rais|fund|seed|round|back|cohort|accelerator|joins|selected|demo day|batch|series/i.test(i.title))
    .filter((i) => {
      const key = i.title.toLowerCase().slice(0, 60);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, maxItems);
  if (!items.length) return { items, deals: [] as Extracted[] };

  const { deals } = await askJson<{ deals: Extracted[] }>(
    'You extract startup funding deals and accelerator selections from news headlines. Reply with JSON only.',
    `For each headline that announces a single named startup raising money or joining an accelerator, return an entry. If a headline names several startups in one accelerator cohort, return one entry per named startup. Skip unnamed roundups, funds raising money, acquisitions and opinion pieces.
Return {"deals":[{"index":number,"company":string,"country":string,"round":string,"amount":string,"accelerator":string,"isAiProduct":boolean,"isEarlyStage":boolean,"isSeedToSeriesB":boolean,"isHardwareOrBio":boolean}]}.
country: the company's HQ country in English, or "" if unknown. accelerator: the accelerator name if the news is about joining one, else "". isEarlyStage: pre-seed, seed, accelerator stage, or under $15M. isSeedToSeriesB: a seed, Series A or Series B round, or under $60M. isAiProduct: the company's core product is AI-powered software. isHardwareOrBio: hardware, robotics, biotech, pharma, energy, space or deep tech.

${items.map((i, n) => `${n}. ${i.title}`).join('\n')}`,
    6000,
  );
  return { items, deals: deals ?? [] };
}

function pickDeals(items: FeedItem[], deals: Extracted[], keep: (d: Extracted) => boolean) {
  // Headlines often omit the HQ; unknown countries are resolved from the website later in the run.
  const names = new Set<string>();
  return deals.filter((d) => {
    const key = d.company?.trim().toLowerCase();
    if (!key || names.has(key) || !keep(d) || !items[d.index]) return false;
    if (d.country && regionOf(d.country) === 'Other') return false;
    names.add(key);
    return true;
  });
}

const raised = (d: Extracted, title: string) => `Raised ${[d.amount, d.round].filter(Boolean).join(' ')}: ${title}`;

export async function fromFundingNews(days = 3): Promise<Candidate[]> {
  if (!llmConfigured()) return [];
  const { items, deals } = await fundingDeals(FEEDS, days);
  return Promise.all(
    pickDeals(items, deals, (d) => d.isAiProduct && d.isEarlyStage).map(async (d) => ({
      company: d.company,
      website: await resolveWebsite(d.company),
      source: d.accelerator && !d.amount ? ('Accelerator' as const) : ('Funding news' as const),
      track: 'Build/GEO' as const,
      signal: d.accelerator && !d.amount ? `Joined ${d.accelerator}: ${items[d.index].title}` : raised(d, items[d.index].title),
      sourceUrl: items[d.index].link,
      country: d.country,
    })),
  );
}

const news = (q: string, gl: 'US' | 'GB') =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-${gl}&gl=${gl}&ceid=${gl}:en`;
const OPS_SECTORS =
  '(logistics OR freight OR insurance OR insurtech OR legal OR legaltech OR recruiting OR staffing OR "real estate" OR proptech OR accounting OR ecommerce OR healthcare OR fintech OR marketplace)';
// Sector searches first: general venture feeds are now mostly AI rounds, which belong to the other track.
const GROWTH_FEEDS = [
  news(`${OPS_SECTORS} startup raises (seed OR "series a" OR "series b") when:3d`, 'US'),
  news(`${OPS_SECTORS} startup raises (seed OR "series a" OR "series b") when:3d`, 'GB'),
  news('startup raises ("series a" OR "series b") when:3d', 'US'),
  news('startup raises ("series a" OR "series b") Europe when:3d', 'GB'),
  'https://techcrunch.com/category/venture/feed/',
  'https://tech.eu/feed/',
  'https://sifted.eu/feed',
  'https://www.uktech.news/feed',
];

// Funded companies whose core product isn't AI: they now have budget to scale operations, and agents are one way to do it.
export async function fromGrowthFunding(days = 3): Promise<Candidate[]> {
  if (!llmConfigured()) return [];
  const { items, deals } = await fundingDeals(GROWTH_FEEDS, days, 150);
  return Promise.all(
    pickDeals(items, deals, (d) => !d.isAiProduct && !d.isHardwareOrBio && d.isSeedToSeriesB && Boolean(d.amount)).map(
      async (d) => ({
        company: d.company,
        website: await resolveWebsite(d.company),
        source: 'Growth funding' as const,
        track: 'Agents' as const,
        signal: raised(d, items[d.index].title),
        sourceUrl: items[d.index].link,
        country: d.country,
      }),
    ),
  );
}

/* ---------- SEC Form D (EDGAR full-text search: free, no key; SEC asks for a contact user agent and at most 10 requests a second) ---------- */

const SEC_HEADERS = { 'user-agent': 'Zynra Studio hi@zynra.studio' };
// Form D industry groups whose companies run on front-office and admin work. Funds, banking, real estate, biotech and pharma are left out.
const FORM_D_INDUSTRIES = [
  'Hospitals and Physicians', 'Other Health Care', 'Health Insurance', 'Insurance', 'Business Services', 'Retailing',
  'Restaurants', 'Construction', 'Lodging and Conventions', 'Tourism and Travel Services',
];
const FUND_NAME_RE = /\b(fund|funds|capital|ventures|investors|spv|feeder|reit|realty|properties)\b/i;
export const US_STATES = new Set(
  'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' '),
);

interface EdgarHit {
  _id: string;
  _source: { ciks: string[]; form: string; file_date: string; display_names: string[] };
}

const isoDay = (d: Date) => d.toISOString().slice(0, 10);
const xmlTag = (xml: string, name: string) => decodeEntities(xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1] ?? '');
const usd = (n: number) => (n >= 1e6 ? `$${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : `$${Math.round(n / 1e3)}k`);

export const titleCase = (s: string) => (s === s.toUpperCase() ? s.toLowerCase().replace(/\b[a-z]/g, (ch) => ch.toUpperCase()) : s);

export function displayName(entity: string) {
  return titleCase(entity
    .replace(/\/[A-Z]{2}$/, '')
    .replace(/,?\s+(inc|incorporated|corp|corporation|co|company|llc|l\.l\.c|ltd|pllc|pc|p\.c|lp|l\.p|llp)\.?$/i, '')
    .trim());
}

export async function siteMatchesFiling(website: string, terms: string[], phone: string) {
  const wanted = terms.filter((t) => t.length > 2).map((t) => new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'));
  const digits = phone.replace(/\D/g, '').slice(-10);
  for (const path of ['', '/about', '/contact']) {
    try {
      const { res, text } = await fetchText(new URL(path || '/', website).toString(), 10000);
      if (!res.ok) continue;
      if (wanted.some((re) => re.test(text)) || (digits.length === 10 && text.replace(/\D/g, '').includes(digits))) return true;
    } catch {
      // A home page that doesn't resolve or answer means a dead or guessed domain; skip its other pages.
      if (!path) return false;
    }
  }
  return false;
}

// New private raises by US operating companies in admin-heavy industries; the filing names the company, city and officers, not a website.
export async function fromFormD(days = 7): Promise<Candidate[]> {
  const end = new Date();
  const start = new Date(end.getTime() - days * 86400 * 1000);
  const searches = await mapLimit(FORM_D_INDUSTRIES, 3, async (industry) => {
    const q = encodeURIComponent(`"${industry}"`);
    const url = `https://efts.sec.gov/LATEST/search-index?q=${q}&forms=D&dateRange=custom&startdt=${isoDay(start)}&enddt=${isoDay(end)}`;
    try {
      return (await fetchJson<{ hits: { hits: EdgarHit[] } }>(url, 15000, SEC_HEADERS)).hits.hits;
    } catch {
      return [];
    }
  });
  const filings = new Map<string, EdgarHit>();
  for (const hit of searches.flat()) {
    if (hit._source.form !== 'D' || !hit._source.ciks?.length) continue;
    filings.set(hit._id.split(':')[0], hit);
  }

  const candidates = await mapLimit([...filings.entries()], 4, async ([adsh, hit]): Promise<Candidate | null> => {
    const cik = Number(hit._source.ciks[0]);
    const folder = `https://www.sec.gov/Archives/edgar/data/${cik}/${adsh.replace(/-/g, '')}`;
    let xml: string;
    try {
      const { res, text } = await fetchText(`${folder}/primary_doc.xml`, 10000, SEC_HEADERS);
      if (!res.ok) return null;
      xml = text;
    } catch {
      return null;
    }
    const industry = xmlTag(xml, 'industryGroupType');
    const entity = xmlTag(xml, 'entityName');
    const state = xmlTag(xml.match(/<issuerAddress>[\s\S]*?<\/issuerAddress>/)?.[0] ?? '', 'stateOrCountry');
    if (!FORM_D_INDUSTRIES.includes(industry) || /<investmentFundInfo>/.test(xml)) return null;
    if (xmlTag(xml, 'isAmendment') === 'true' || !US_STATES.has(state) || !entity || FUND_NAME_RE.test(entity)) return null;
    const sold = Number(xmlTag(xml, 'totalAmountSold')) || 0;
    const offered = Number(xmlTag(xml, 'totalOfferingAmount')) || 0;
    if (Math.max(sold, offered) < 250000) return null;

    // "Legal Name LLC d/b/a Trading Name": the trading name is the one a website goes by.
    const names = entity.split(/\s+(?:d\/?b\/?a|a\/k\/a)\.?:?\s+/i).map(displayName).filter(Boolean).reverse();
    let company = names[0];
    let website: string | undefined;
    for (const name of names) {
      website = await resolveWebsite(name);
      if (website) {
        company = name;
        break;
      }
    }
    if (!website) return null;
    const people = [...xml.matchAll(/<relatedPersonInfo>([\s\S]*?)<\/relatedPersonInfo>/g)].map(([, p]) => p);
    const officers = people
      .filter((p) => /<relationship>Executive Officer<\/relationship>/.test(p))
      .map((p) => `${xmlTag(p, 'firstName')} ${xmlTag(p, 'lastName')}`.trim())
      .slice(0, 3);
    const city = titleCase(xmlTag(xml, 'city'));
    // Name lookups often land on a bigger namesake, so the site must mention the filing's city or one of its people.
    if (!(await siteMatchesFiling(website, [city, ...people.map((p) => xmlTag(p, 'lastName'))], xmlTag(xml, 'issuerPhoneNumber')))) return null;
    // The sold total can include converted notes or other non-cash securities, so report it as sold, not raised.
    const amount = sold ? `reported ${usd(sold)} sold${offered > sold ? ` of a ${usd(offered)} offering` : ''}` : `opened a ${usd(offered)} offering`;
    return {
      company,
      website,
      source: 'Form D',
      track: 'Agents',
      signal: `Filed a Form D with the SEC on ${hit._source.file_date}: ${amount} (${industry})`,
      sourceUrl: `${folder}/${adsh}-index.htm`,
      description: [
        `${industry} company based in ${city ? `${city}, ` : ''}${state}.`,
        officers.length ? `Executive officers named in the filing: ${officers.join(', ')}.` : '',
        `Revenue range: ${xmlTag(xml, 'revenueRange') || 'not stated'}.`,
        /<overFiveYears>true<\/overFiveYears>/.test(xml) ? 'Incorporated more than five years ago.' : '',
      ].filter(Boolean).join(' '),
      country: 'United States',
    };
  });
  return candidates.filter((c): c is Candidate => c !== null);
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

const HN_API = 'https://hn.algolia.com/api/v1';

async function hiringThread() {
  const { hits: threads } = await fetchJson<{ hits: { title: string; objectID: string; created_at_i: number }[] }>(
    `${HN_API}/search_by_date?tags=story,author_whoishiring&query=${encodeURIComponent('Who is hiring')}&hitsPerPage=5`,
  );
  const thread = threads.find((t) => /who is hiring/i.test(t.title));
  if (!thread || Date.now() / 1000 - thread.created_at_i > 40 * 86400) return null;
  return { id: thread.objectID, month: thread.title.match(/\(([^)]+)\)/)?.[1] ?? '' };
}

// Top-level job posts in the thread that mention any of the queries, parsed into company, website and text.
async function hiringPosts(threadId: string, queries: string[]) {
  const pages = await Promise.all(
    queries.map((q) =>
      fetchJson<{ hits: HnComment[] }>(
        `${HN_API}/search?tags=comment,story_${threadId}&query=${encodeURIComponent(q)}&hitsPerPage=300`,
      ),
    ),
  );
  const hits = [...new Map(pages.flatMap((p) => p.hits).map((h) => [h.objectID, h])).values()];
  return hits
    .filter((h) => String(h.parent_id) === threadId && h.comment_text)
    .flatMap((h) => {
      const html = h.comment_text!;
      const text = decodeEntities(html.replace(/<p>/g, '\n').replace(/<[^>]+>/g, ' ')).replace(/[ \t]+/g, ' ');
      const header = text.split('\n')[0];
      const links = [...html.matchAll(/href="([^"]+)"/g)].map(([, u]) => decodeEntities(u));
      const inHeader = header.match(/\b((?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,})(?:\/\S*)?/i)?.[1];
      const website = [...links, ...(inHeader ? [inHeader.startsWith('http') ? inHeader : `https://${inHeader}`] : [])].find(
        (u) => isProductSite(u) && !isJobBoard(u),
      );
      const company = header.split('|')[0].replace(/\(.*?\)/g, '').trim().slice(0, 60);
      if (!website || !company || /^\*|no longer|closed|filled/i.test(company)) return [];
      return [{ id: h.objectID, company, website: companyOrigin(website), header, text }];
    });
}

export async function fromHiring(): Promise<Candidate[]> {
  const thread = await hiringThread();
  if (!thread) return [];
  const posts = await hiringPosts(thread.id, ['founding', 'first engineer', 'first designer', 'cofounder', 'co-founder']);
  return posts
    .filter((p) => (FOUNDING_ROLE_RE.test(p.text) || COFOUNDER_RE.test(p.header)) && AI_RE.test(p.text))
    .map((p) => {
      const role = p.header.split('|').find(isFoundingRole)?.trim() ?? 'a founding role';
      return {
        company: p.company,
        website: p.website,
        source: 'Hiring' as const,
        track: 'Build/GEO' as const,
        signal: `Hiring ${role.slice(0, 80)} (HN Who is hiring, ${thread.month})`,
        sourceUrl: `https://news.ycombinator.com/item?id=${p.id}`,
        description: p.text.slice(0, 800),
      };
    });
}

// Companies hiring for automation, or for support, ops and sales roles whose repetitive work an agent could share.
export async function fromAgentHiring(): Promise<Candidate[]> {
  const thread = await hiringThread();
  if (!thread) return [];
  const posts = await hiringPosts(thread.id, [
    'automation', 'zapier', 'n8n', 'revops', 'revenue operations', 'operations', 'customer support', 'customer success',
    'support specialist', 'data entry', 'SDR', 'sales development', 'implementation', 'onboarding', 'recruiter',
    'receptionist', 'paralegal', 'dispatcher', 'office manager',
  ]);
  return posts.flatMap((p) => {
    // Role names sit in the header or in short list lines near the top; long paragraphs describe the company instead.
    const roleLines = [p.header, ...p.text.split('\n').slice(1, 25).filter((l) => l.trim().length < 120)];
    const automationRole = roleLines.flatMap((l) => l.split('|')).find(isAutomationRole)?.trim();
    const ops = opsRoles(roleLines.join('\n'));
    if (!automationRole && !ops.length) return [];
    const automation = Boolean(automationRole);
    const signal = automationRole ? `Hiring ${automationRole.slice(0, 80)}` : `Hiring ${ops.slice(0, 3).join(', ')}`;
    return [
      {
        company: p.company,
        website: p.website,
        source: automation ? ('Automation hiring' as const) : ('Ops hiring' as const),
        track: 'Agents' as const,
        signal: `${signal} (HN Who is hiring, ${thread.month})`,
        sourceUrl: `https://news.ycombinator.com/item?id=${p.id}`,
        description: p.text.slice(0, 800),
        opsRoleCount: ops.length,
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
      track: 'Build/GEO' as const,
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
      track: 'Build/GEO' as const,
      signal: `Launched on Product Hunt (${p.votesCount} upvotes): ${p.tagline}`,
      sourceUrl: p.url,
      description: p.description || p.tagline,
    }));
}
