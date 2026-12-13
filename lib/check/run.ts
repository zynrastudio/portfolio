import { checkSite } from '@/lib/prospects/gaps';
import { domainOf } from '@/lib/prospects/http';
import type { SiteCheck } from '@/lib/prospects/types';
import { cached, DAY } from './limits';
import { scoreChecks, type CheckResult } from './checks';

export async function runCheck(url: URL): Promise<{ result: CheckResult; site: SiteCheck } | null> {
  const key = `${url.hostname.replace(/^www\./, '')}${url.pathname.replace(/\/$/, '')}`.toLowerCase();
  const site = await cached(`site:${key}`, DAY, () => checkSite(url.toString()));
  if (!site.ok || !site.finalUrl) return null;
  const domain = domainOf(site.finalUrl) ?? url.hostname;
  return { result: scoreChecks(site.finalUrl, domain, site.gaps, site.loadMs), site };
}
