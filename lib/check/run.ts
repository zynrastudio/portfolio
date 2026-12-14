import { checkSite } from '@/lib/prospects/gaps';
import { domainOf } from '@/lib/prospects/http';
import type { SiteCheck } from '@/lib/prospects/types';
import { cached, DAY } from './limits';
import { scoreChecks, type CheckResult } from './checks';

// `fresh` skips this instance's scan cache, for callers that keep their own cache.
export async function runCheck(url: URL, fresh = false): Promise<{ result: CheckResult; site: SiteCheck } | null> {
  const scan = async () => {
    const site = await checkSite(url.toString());
    delete site.html;
    return site;
  };
  const site = fresh ? await scan() : await cached(`site:${url.origin}${url.pathname}${url.search}`, DAY, scan, (s) => s.ok);
  if (!site.ok || !site.finalUrl) return null;
  const domain = domainOf(site.finalUrl) ?? url.hostname;
  return { result: scoreChecks(site.finalUrl, domain, site.gaps, site.loadMs), site };
}
