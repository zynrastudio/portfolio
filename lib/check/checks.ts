import type { Gap } from '@/lib/prospects/types';

export interface CheckDef {
  gap: Gap;
  label: string;
  weight: number;
  pass: string;
  fail: string;
  fix: string;
  guide: string;
}

const CHECKLIST = '/insights/ai-product-launch-readiness-checklist';

// Weights add up to 100. The bigger the weight, the more the gap costs a launch.
export const CHECKS: CheckDef[] = [
  {
    gap: 'Blocks AI crawlers',
    label: 'AI search access',
    weight: 20,
    pass: 'ChatGPT, Perplexity and Claude search bots can read your site.',
    fail: 'robots.txt blocks AI search bots, so ChatGPT and Perplexity can’t read or cite your site.',
    fix: 'Remove the robots.txt rule that disallows OAI-SearchBot, PerplexityBot or Claude-SearchBot, or the catch-all block that covers them.',
    guide: '/insights/allow-ai-search-crawlers-robots-txt',
  },
  {
    gap: 'Slow site',
    label: 'Speed',
    weight: 15,
    pass: 'Your homepage responded in under 3 seconds.',
    fail: 'Your homepage took over 3 seconds to respond. Visitors and crawlers drop off.',
    fix: 'Serve the homepage statically or from a CDN, compress hero images and defer scripts that block rendering.',
    guide: '/insights/ai-product-site-speed',
  },
  {
    gap: 'No schema',
    label: 'Structured data',
    weight: 15,
    pass: 'Your homepage has schema.org structured data.',
    fail: 'No schema.org structured data, so search engines have to infer who you are and what your product does.',
    fix: 'Add Organization and SoftwareApplication JSON-LD to your homepage.',
    guide: '/insights/structured-data-for-ai-product-sites',
  },
  {
    gap: 'No meta description',
    label: 'Meta description',
    weight: 10,
    pass: 'Your homepage has a meta description.',
    fail: 'No meta description, so Google and AI tools write their own summary of your product.',
    fix: 'Write a 140 to 160 character meta description that says what the product does and who it is for.',
    guide: '/insights/meta-description-ai-products',
  },
  {
    gap: 'No social preview',
    label: 'Social preview',
    weight: 10,
    pass: 'Links to your site show a preview image on X, LinkedIn and Slack.',
    fail: 'No preview image, so links shared on X, LinkedIn and Slack show up as plain text.',
    fix: 'Add a 1200×630 og:image and a twitter:card tag to your homepage.',
    guide: `${CHECKLIST}#5-set-a-social-preview-image-10-points`,
  },
  {
    gap: 'No llms.txt',
    label: 'llms.txt',
    weight: 10,
    pass: 'You publish an llms.txt file for AI assistants.',
    fail: 'No llms.txt, the plain-text summary AI assistants can read to describe your product.',
    fix: 'Publish /llms.txt with a short summary of the product and links to your key pages.',
    guide: `${CHECKLIST}#6-publish-an-llms-txt-10-points`,
  },
  {
    gap: 'No sitemap',
    label: 'Sitemap',
    weight: 10,
    pass: 'You have a sitemap, so crawlers can find every page.',
    fail: 'No sitemap, so search engines and AI crawlers may miss pages.',
    fix: 'Publish /sitemap.xml and point to it from robots.txt.',
    guide: `${CHECKLIST}#7-ship-a-sitemap-10-points`,
  },
  {
    gap: 'Waitlist only',
    label: 'Product depth',
    weight: 10,
    pass: 'Your site explains the product beyond a waitlist.',
    fail: 'The site is mostly a waitlist, with little for visitors or AI tools to understand or cite.',
    fix: 'Say what the product does, who it is for and how it works on the homepage, and link to features and pricing pages.',
    guide: `${CHECKLIST}#8-explain-the-product-not-just-the-waitlist-10-points`,
  },
];

export interface CheckResult {
  url: string;
  domain: string;
  score: number;
  loadMs?: number;
  checks: CheckOutcome[];
}

export interface CheckOutcome {
  label: string;
  passed: boolean;
  detail: string;
  weight: number;
  fix?: string;
  guide?: string;
}

export function scoreChecks(url: string, domain: string, gaps: Gap[], loadMs?: number): CheckResult {
  const checks = CHECKS.map((c) => {
    const passed = !gaps.includes(c.gap);
    return passed
      ? { label: c.label, passed, detail: c.pass, weight: c.weight }
      : { label: c.label, passed, detail: c.fail, weight: c.weight, fix: c.fix, guide: c.guide };
  });
  const score = checks.reduce((sum, c) => sum + (c.passed ? c.weight : 0), 0);
  return { url, domain, score, loadMs, checks };
}

export function normalizeUrl(input: string): URL | null {
  const raw = input.trim();
  if (!raw || raw.length > 300) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (url.username || url.password) return null;
    if (!url.hostname.includes('.') || url.hostname.endsWith('.local') || url.hostname.endsWith('.internal')) return null;
    if (url.port && url.port !== '80' && url.port !== '443') return null;
    return url;
  } catch {
    return null;
  }
}

export function scoreBand(score: number) {
  return score >= 85 ? '85-100' : score >= 70 ? '70-84' : score >= 50 ? '50-69' : '0-49';
}
