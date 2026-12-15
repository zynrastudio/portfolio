import { isIP } from 'node:net';
import { unstable_cache } from 'next/cache';
import { normalizeUrl, type CheckResult } from './checks';
import { allow, CAPS, DAY } from './limits';
import { runCheck } from './run';

export type SharedResult = CheckResult & { checkedAt: string };

export const BADGE_MIN_SCORE = 90;

// Share pages and badges only check a bare homepage, so one cached result per domain.
export function shareDomain(input: string): string | null {
  const url = normalizeUrl(input);
  if (!url || url.pathname !== '/' || url.search || isIP(url.hostname)) return null;
  return url.hostname.toLowerCase().replace(/^www\./, '');
}

export const shareUrl = (origin: string, domain: string) => `${origin}/check/${domain}`;

export const shareTag = (domain: string) => `check-share:${domain}`;

// Shared across instances via the Next.js data cache; thrown errors aren't cached, so an unreachable site is retried next time.
const load = (domain: string) =>
  unstable_cache(
    async (): Promise<SharedResult> => {
      if (!allow('share:all', CAPS.sharesPerDay(), DAY)) throw new Error('Share check cap reached');
      const checked = (await runCheck(new URL(`https://${domain}/`), true)) ?? (await runCheck(new URL(`https://www.${domain}/`), true));
      if (!checked) throw new Error(`Couldn't load ${domain}`);
      return { ...checked.result, checkedAt: new Date().toISOString() };
    },
    ['check-share-v1', domain],
    { revalidate: DAY / 1000, tags: [shareTag(domain)] },
  )();

export async function getSharedResult(domain: string): Promise<SharedResult | null> {
  try {
    return await load(domain);
  } catch (err) {
    console.error('Shared check error:', err);
    return null;
  }
}

export const verdict = (score: number) =>
  score >= 85 ? 'Launch-ready basics are in place.' : score >= 60 ? 'Close. A few fixes will make a real difference.' : 'Some important gaps to fix before you launch.';
