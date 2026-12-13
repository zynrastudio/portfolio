import type { Gap } from '@/lib/prospects/types';

export interface CheckDef {
  gap: Gap;
  label: string;
  weight: number;
  pass: string;
  fail: string;
}

// Weights add up to 100. The bigger the weight, the more the gap costs a launch.
export const CHECKS: CheckDef[] = [
  {
    gap: 'Blocks AI crawlers',
    label: 'AI search access',
    weight: 20,
    pass: 'ChatGPT, Perplexity and Claude search bots can read your site.',
    fail: 'robots.txt blocks AI search bots, so ChatGPT and Perplexity can’t read or cite your site.',
  },
  {
    gap: 'Slow site',
    label: 'Speed',
    weight: 15,
    pass: 'Your homepage responded in under 3 seconds.',
    fail: 'Your homepage took over 3 seconds to respond. Visitors and crawlers drop off.',
  },
  {
    gap: 'No schema',
    label: 'Structured data',
    weight: 15,
    pass: 'Your homepage has schema.org structured data.',
    fail: 'No schema.org structured data, so search engines have to infer who you are and what your product does.',
  },
  {
    gap: 'No meta description',
    label: 'Meta description',
    weight: 10,
    pass: 'Your homepage has a meta description.',
    fail: 'No meta description, so Google and AI tools write their own summary of your product.',
  },
  {
    gap: 'No social preview',
    label: 'Social preview',
    weight: 10,
    pass: 'Links to your site show a preview image on X, LinkedIn and Slack.',
    fail: 'No preview image, so links shared on X, LinkedIn and Slack show up as plain text.',
  },
  {
    gap: 'No llms.txt',
    label: 'llms.txt',
    weight: 10,
    pass: 'You publish an llms.txt file for AI assistants.',
    fail: 'No llms.txt, the plain-text summary AI assistants can read to describe your product.',
  },
  {
    gap: 'No sitemap',
    label: 'Sitemap',
    weight: 10,
    pass: 'You have a sitemap, so crawlers can find every page.',
    fail: 'No sitemap, so search engines and AI crawlers may miss pages.',
  },
  {
    gap: 'Waitlist only',
    label: 'Product depth',
    weight: 10,
    pass: 'Your site explains the product beyond a waitlist.',
    fail: 'The site is mostly a waitlist, with little for visitors or AI tools to understand or cite.',
  },
];

export interface CheckResult {
  url: string;
  domain: string;
  score: number;
  loadMs?: number;
  checks: { label: string; passed: boolean; detail: string; weight: number }[];
}

export function scoreChecks(url: string, domain: string, gaps: Gap[], loadMs?: number): CheckResult {
  const checks = CHECKS.map((c) => {
    const passed = !gaps.includes(c.gap);
    return { label: c.label, passed, detail: passed ? c.pass : c.fail, weight: c.weight };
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
