import { checkSite } from './gaps';
import { draftOutreach, emailFooter } from './draft';
import { domainOf, mapLimit } from './http';
import { llmConfigured } from './llm';
import { alreadyKnown, saveProspect } from './notion';
import { channelOf, regionOf } from './region';
import { scoreProspect } from './score';
import { postDigest } from './telegram';
import { fromBetaList, fromFundingNews, fromHiring, fromProductHunt, fromShowHn, fromYc } from './sources';
import type { Candidate, Prospect } from './types';

export interface RunOptions {
  dryRun?: boolean;
  limit?: number;
  minScore?: number;
  budgetMs?: number;
  log?: (msg: string) => void;
}

export async function collectCandidates(log: (msg: string) => void) {
  // YC goes last so a company's fresher launch, hiring or funding signal wins the de-duplication below.
  const names = ['Funding news', 'Show HN', 'Product Hunt', 'Hiring', 'BetaList', 'YC'];
  const results = await Promise.allSettled([
    fromFundingNews(),
    fromShowHn(),
    fromProductHunt(),
    fromHiring(),
    fromBetaList(),
    fromYc(),
  ]);
  const notes: string[] = [];
  const all: Candidate[] = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') {
      log(`${names[i]}: ${r.value.length} candidates`);
      all.push(...r.value);
    } else {
      notes.push(`${names[i]} failed: ${String(r.reason).slice(0, 120)}`);
    }
  });
  // Keep the first (freshest) candidate per company, but fill in facts a later source knows, like YC's country and team size.
  const byKey = new Map<string, Candidate>();
  for (const c of all) {
    const key = domainOf(c.website) ?? c.company.toLowerCase();
    const kept = byKey.get(key);
    if (!kept) byKey.set(key, { ...c });
    else {
      kept.country ||= c.country;
      kept.teamSize ??= c.teamSize;
      kept.description ||= c.description;
    }
  }
  const unique = [...byKey.values()];
  // Strongest timing signals first; shuffle the slower-moving lists so each run reviews different companies.
  const shuffled = (source: Candidate['source']) =>
    unique.filter((c) => c.source === source).sort(() => Math.random() - 0.5);
  return {
    candidates: [
      ...unique.filter((c) => c.source === 'Funding news' || c.source === 'Accelerator'),
      ...unique.filter((c) => c.source === 'Show HN' || c.source === 'Product Hunt'),
      ...shuffled('Hiring'),
      ...unique.filter((c) => c.source === 'BetaList'),
      ...shuffled('YC'),
    ],
    notes,
  };
}

async function evaluate(c: Candidate, minScore: number): Promise<{ prospect?: Prospect; skip?: string }> {
  if (!c.website) return { skip: 'no website' };
  const site = await checkSite(c.website);
  if (!site.ok || !site.finalUrl) return { skip: 'site unreachable' };
  const draft = await draftOutreach(c, site);
  if (!draft.sameCompany) return { skip: 'website mismatch' };
  if (!draft.isFit) return { skip: 'not a fit' };
  const country = c.country || draft.country;
  const region = regionOf(country);
  if (region === 'Other') return { skip: 'outside US/UK/EU' };
  const score = scoreProspect({ source: c.source, gaps: site.gaps, teamSize: c.teamSize, founder: draft.founder });
  if (score < minScore) return { skip: 'low score' };
  return {
    prospect: {
      company: c.company,
      website: site.finalUrl,
      domain: domainOf(site.finalUrl),
      source: c.source,
      signal: c.signal,
      sourceUrl: c.sourceUrl,
      country,
      region,
      channel: channelOf(country),
      founder: draft.founder,
      gaps: site.gaps,
      score,
      audit: `${draft.fitReason}\n\n${draft.audit.map((a, i) => `${i + 1}. ${a}`).join('\n')}`,
      subject: draft.subject,
      email: `${draft.email.trim()}\n${emailFooter(c)}`,
    },
  };
}

export async function runProspecting(opts: RunOptions = {}) {
  const log = opts.log ?? (() => {});
  const limit = opts.limit ?? Number(process.env.PROSPECT_DAILY_LIMIT || 10);
  const minScore = opts.minScore ?? Number(process.env.PROSPECT_MIN_SCORE || 45);
  // Leaves room under the route's 300s limit for one last batch (site checks + 60s LLM timeout) and the digest.
  const deadline = Date.now() + (opts.budgetMs ?? 170000);
  if (!llmConfigured()) throw new Error('DEEPSEEK_API_KEY is not set');

  const { candidates, notes } = await collectCandidates(log);
  const saved: { prospect: Prospect; url?: string }[] = [];
  const skipped: Record<string, number> = {};
  const skip = (reason: string) => (skipped[reason] = (skipped[reason] ?? 0) + 1);

  // Saves run one at a time so the daily cap and the duplicate checks see every earlier save.
  const savedDomains = new Set<string>();
  let saveQueue: Promise<unknown> = Promise.resolve();
  const saveOnce = (prospect: Prospect) => {
    const task = saveQueue.then(async () => {
      if (saved.length >= limit) return skip('over daily limit');
      const key = prospect.domain ?? prospect.company.toLowerCase();
      if (savedDomains.has(key)) return skip('duplicate');
      if (!opts.dryRun && (await alreadyKnown(prospect.domain, prospect.company))) return skip('already in Notion');
      const url = opts.dryRun ? undefined : await saveProspect(prospect);
      savedDomains.add(key);
      saved.push({ prospect, url });
      log(`+ ${prospect.company} (${prospect.score}) ${prospect.region} ${prospect.channel}`);
    });
    saveQueue = task.catch(() => {});
    return task;
  };

  let i = 0;
  while (i < candidates.length && saved.length < limit && Date.now() < deadline) {
    const batch = candidates.slice(i, i + 4);
    i += batch.length;
    await mapLimit(batch, 4, async (c) => {
      try {
        if (!opts.dryRun && (await alreadyKnown(domainOf(c.website), c.company))) return skip('already in Notion');
        const { prospect, skip: reason } = await evaluate(c, minScore);
        if (!prospect) return skip(reason ?? 'unknown');
        await saveOnce(prospect);
      } catch (err) {
        skip('error');
        log(`! ${c.company}: ${String(err).slice(0, 160)}`);
      }
    });
  }

  let notified = false;
  if (!opts.dryRun) {
    try {
      notified = await postDigest(saved, notes);
    } catch (err) {
      notes.push(String(err));
    }
  }
  return {
    candidates: candidates.length,
    reviewed: i,
    saved: saved.map(({ prospect, url }) => ({ company: prospect.company, score: prospect.score, url })),
    skipped,
    notified,
    notes,
    prospects: opts.dryRun ? saved.map((s) => s.prospect) : undefined,
  };
}
