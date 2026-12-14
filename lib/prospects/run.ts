import { findContactEmail } from './contacts';
import { checkSite } from './gaps';
import { draftAgentOutreach, draftOutreach, emailFooter } from './draft';
import { companyOrigin, domainOf, mapLimit } from './http';
import { llmConfigured } from './llm';
import { alreadyKnown, saveProspect } from './notion';
import { channelOf, regionOf } from './region';
import { fromCms, fromCompaniesHouse, fromCqc, fromNppes, isUkCompany } from './registries';
import { checkOperations, describeOps, looksAiNative, pitchesAi } from './ops';
import { scoreAgentProspect, scoreProspect } from './score';
import { postDigest } from './telegram';
import {
  fromAgentHiring,
  fromBetaList,
  fromFormD,
  fromFundingNews,
  fromGrowthFunding,
  fromHiring,
  fromProductHunt,
  fromShowHn,
  fromYc,
  fromYcNonAi,
} from './sources';
import type { Candidate, Prospect, Track } from './types';

export interface RunOptions {
  track?: Track;
  dryRun?: boolean;
  limit?: number;
  minScore?: number;
  budgetMs?: number;
  log?: (msg: string) => void;
}

// YC goes last so a company's fresher launch, hiring or funding signal wins the de-duplication below.
const SOURCES: Record<Track, [string, () => Promise<Candidate[]>][]> = {
  'Build/GEO': [
    ['Funding news', fromFundingNews],
    ['Show HN', fromShowHn],
    ['Product Hunt', fromProductHunt],
    ['Hiring', fromHiring],
    ['BetaList', fromBetaList],
    ['YC', fromYc],
  ],
  Agents: [
    ['Hiring', fromAgentHiring],
    ['Growth funding', fromGrowthFunding],
    ['Form D', fromFormD],
    ['CMS', fromCms],
    ['NPPES', fromNppes],
    ['CQC', fromCqc],
    ['Companies House', fromCompaniesHouse],
    ['YC', fromYcNonAi],
  ],
};

const HEALTHCARE_SOURCES = new Set<Candidate['source']>(['CMS', 'NPPES', 'CQC']);

export async function collectCandidates(log: (msg: string) => void, track: Track = 'Build/GEO') {
  const names = SOURCES[track].map(([name]) => name);
  const results = await Promise.allSettled(SOURCES[track].map(([, load]) => load()));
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
      ...unique.filter((c) => c.source === 'Automation hiring' || c.source === 'Growth funding' || c.source === 'Form D'),
      ...shuffled('CQC'),
      ...shuffled('CMS'),
      ...shuffled('NPPES'),
      ...shuffled('Companies House'),
      ...shuffled('Ops hiring'),
      ...shuffled('YC non-AI'),
    ],
    notes,
  };
}

async function evaluate(c: Candidate, minScore: number): Promise<{ prospect?: Prospect; skip?: string }> {
  if (!c.website) return { skip: 'no website' };
  // Try the parent of a careers subdomain first, then the posted host if the parent has no site.
  const parent = companyOrigin(c.website);
  let site = await checkSite(parent);
  if ((!site.ok || !site.finalUrl) && parent !== c.website) site = await checkSite(c.website);
  if (!site.ok || !site.finalUrl) return { skip: 'site unreachable' };
  if (c.track === 'Agents') return evaluateAgent(c, site, minScore);
  const draft = await draftOutreach(c, site);
  if (!draft.sameCompany) return { skip: 'website mismatch' };
  if (!draft.isFit) return { skip: 'not a fit' };
  const country = c.country || draft.country;
  const region = regionOf(country);
  if (region === 'Other') return { skip: 'outside US/UK/EU' };
  const score = scoreProspect({ source: c.source, gaps: site.gaps, teamSize: c.teamSize, founder: draft.founder });
  if (score < minScore) return { skip: 'low score' };
  // UK cold email is only for incorporated companies; other UK leads stay in review without an address.
  const ukChecked = region !== 'UK' || (await isUkCompany(c, site.html ?? site.excerpt));
  const contact = ukChecked ? await contactFor(country, site, draft.founder) : undefined;
  return {
    prospect: {
      company: c.company,
      website: site.finalUrl,
      domain: domainOf(site.finalUrl),
      source: c.source,
      track: c.track,
      signal: c.signal,
      sourceUrl: c.sourceUrl,
      country,
      region,
      channel: channelOf(country),
      founder: draft.founder,
      gaps: site.gaps,
      score,
      audit: `${draft.fitReason}\n\n${draft.audit.map((a, i) => `${i + 1}. ${a}`).join('\n')}`,
      contactEmail: contact?.email,
      contactFoundOn: contact?.foundOn,
      subject: draft.subject,
      email: `${draft.email.trim()}\n${emailFooter(c)}`,
    },
  };
}

// Email-channel leads only; LinkedIn-only markets never get an address looked up.
async function contactFor(country: string, site: Awaited<ReturnType<typeof checkSite>>, founder: string | null) {
  if (channelOf(country) !== 'Email' || !site.html || !site.finalUrl) return undefined;
  return findContactEmail(site.html, site.finalUrl, founder).catch(() => undefined);
}

async function evaluateAgent(
  c: Candidate,
  site: Awaited<ReturnType<typeof checkSite>>,
  minScore: number,
): Promise<{ prospect?: Prospect; skip?: string }> {
  const finalUrl = site.finalUrl!;
  // Only YC one-liners and funding headlines describe the product; job posts describe the role.
  const pitch = c.source === 'YC non-AI' || c.source === 'Growth funding' ? c.description : undefined;
  if (looksAiNative(site.excerpt) || pitchesAi(pitch)) return { skip: 'already AI-native' };
  const ops = await checkOperations(site.html ?? '', site.excerpt, finalUrl);
  const draft = await draftAgentOutreach(c, site, ops);
  if (!draft.sameCompany) return { skip: 'website mismatch' };
  if (!draft.isFit) return { skip: 'not a fit' };
  const country = c.country || draft.country;
  const region = regionOf(country);
  if (region === 'Other') return { skip: 'outside US/UK/EU' };
  if (region === 'UK' && !(await isUkCompany(c, site.html ?? site.excerpt))) return { skip: 'UK sole trader or partnership' };
  const score = scoreAgentProspect({
    source: c.source,
    ops,
    opsRoleCount: c.opsRoleCount,
    opsHeavy: draft.opsHeavy,
    teamSize: c.teamSize,
    founder: draft.founder,
    signalAgeDays: c.signalDate ? Math.floor((Date.now() - new Date(c.signalDate).getTime()) / 86400000) : undefined,
  });
  if (score < minScore) return { skip: 'low score' };
  const opportunities = (draft.opportunities ?? []).filter(Boolean).slice(0, 3);
  const contact = await contactFor(country, site, draft.founder);
  return {
    prospect: {
      company: c.company,
      website: finalUrl,
      domain: domainOf(finalUrl),
      source: c.source,
      track: c.track,
      signal: c.signal,
      sourceUrl: c.sourceUrl,
      country,
      region,
      channel: channelOf(country),
      founder: draft.founder,
      gaps: [],
      // A published address means the lead can be approved and sent straight away.
      score: Math.min(100, score + (contact?.email ? 5 : 0)),
      audit: `${draft.fitReason}\n\nEvidence:\n${describeOps(ops).map((l) => `- ${l}`).join('\n')}`,
      opportunities,
      contactEmail: contact?.email,
      contactFoundOn: contact?.foundOn,
      subject: draft.subject,
      email: `${draft.email.trim()}\n${emailFooter(c)}`,
    },
  };
}

export async function runProspecting(opts: RunOptions = {}) {
  const log = opts.log ?? (() => {});
  const track = opts.track ?? 'Build/GEO';
  const env = track === 'Agents' ? 'PROSPECT_AGENTS_' : 'PROSPECT_';
  const limit = opts.limit ?? Number(process.env[`${env}DAILY_LIMIT`] || 10);
  const minScore = opts.minScore ?? Number(process.env[`${env}MIN_SCORE`] || 45);
  // Registry sources can return many healthcare leads at once; a sub-cap leaves room for the other Agents sources.
  const healthcareLimit = Number(process.env.PROSPECT_HEALTHCARE_DAILY_LIMIT || 4);
  // Leaves room under the route's 300s limit for one last batch (site checks + 60s LLM timeout) and the digest.
  const deadline = Date.now() + (opts.budgetMs ?? 170000);
  if (!llmConfigured()) throw new Error('DEEPSEEK_API_KEY is not set');

  const { candidates, notes } = await collectCandidates(log, track);
  const saved: { prospect: Prospect; url?: string }[] = [];
  const skipped: Record<string, number> = {};
  const skip = (reason: string) => (skipped[reason] = (skipped[reason] ?? 0) + 1);

  // Saves run one at a time so the daily cap and the duplicate checks see every earlier save.
  const savedDomains = new Set<string>();
  let saveQueue: Promise<unknown> = Promise.resolve();
  const healthcareFull = (source: Candidate['source']) =>
    HEALTHCARE_SOURCES.has(source) && saved.filter((s) => HEALTHCARE_SOURCES.has(s.prospect.source)).length >= healthcareLimit;
  const saveOnce = (prospect: Prospect) => {
    const task = saveQueue.then(async () => {
      if (saved.length >= limit) return skip('over daily limit');
      if (healthcareFull(prospect.source)) return skip('over healthcare limit');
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
        // Skips the site checks and LLM call for healthcare leads once their cap is full, saving the time budget for other sources.
        if (healthcareFull(c.source)) return skip('over healthcare limit');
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
      notified = await postDigest(saved, notes, track);
    } catch (err) {
      notes.push(String(err));
    }
  }
  return {
    track,
    candidates: candidates.length,
    reviewed: i,
    saved: saved.map(({ prospect, url }) => ({ company: prospect.company, score: prospect.score, url })),
    skipped,
    notified,
    notes,
    prospects: opts.dryRun ? saved.map((s) => s.prospect) : undefined,
  };
}
