import { askJson } from './llm';
import { describeOps } from './ops';
import type { AgentDraft, Candidate, Draft, OpsCheck, SiteCheck } from './types';

const SYSTEM = `You research early-stage AI startups for Zynra Studio, a small product studio that designs and builds AI products for pre-seed and seed founders: product design, MVP builds, AI agents, launch sites, and visibility in search and AI answers (SEO, AEO, GEO).
You write like a thoughtful founder, not a salesperson: plain, specific, short, no hype, no buzzwords, no flattery, no exclamation marks. Never invent facts, metrics or names. Reply with JSON only.`;

export async function draftOutreach(c: Candidate, site: SiteCheck): Promise<Draft> {
  const user = `Signal: ${c.signal}
Source: ${c.source} (${c.sourceUrl})
Company name from source: ${c.company}
Known country: ${c.country || 'unknown'}
Source description: ${c.description?.slice(0, 800) || 'none'}
Website: ${site.finalUrl}
Load time: ${site.loadMs} ms
Automated gaps found: ${site.gaps.join(', ') || 'none'}
Website text:
"""
${site.excerpt}
"""

Return JSON:
{
 "sameCompany": boolean, // the website clearly belongs to the company in the signal
 "isFit": boolean, // an early-stage startup building an AI software product that a design/build studio could help; false for big companies, agencies, consultancies, open-source libraries, research, hardware, crypto tokens
 "fitReason": string, // one sentence
 "country": string, // HQ country in English if known from the inputs, else ""
 "founder": string | null, // founder full name only if stated in the inputs
 "audit": [string, string, string], // 3 specific, useful observations about their product, website or AI-search visibility, each under 30 words, each with a concrete suggestion. Use the gaps and the website text.
 "subject": string, // 2-5 words, lowercase, no clickbait
 "email": string // first cold email body, max 110 words, plain text, no links. Open with "Hi {first name}," if founder is known, else "Hi {company} team,". Reference the signal in one line, share the single most useful audit point, then offer to send the full 3-point audit. End with a soft question. No sign-off.
}`;
  return askJson<Draft>(SYSTEM, user);
}

const AGENT_SYSTEM = `You research companies for Zynra Studio, a small studio that builds AI agents and automations: support triage, lead qualification, inbox and operations work, and document processing, always with a human reviewing anything that matters. Builds take 2 to 3 weeks.
You write like a thoughtful founder, not a salesperson: plain, specific, short, no hype, no buzzwords, no flattery, no exclamation marks. Never invent facts, metrics, savings or names. Reply with JSON only.`;

export async function draftAgentOutreach(c: Candidate, site: SiteCheck, ops: OpsCheck): Promise<AgentDraft> {
  const user = `Today: ${new Date().toISOString().slice(0, 10)}
Signal: ${c.signal}
Source: ${c.source} (${c.sourceUrl})
Company name from source: ${c.company}
Known country: ${c.country || 'unknown'}
Known team size: ${c.teamSize ?? 'unknown'}
Source description: ${c.description?.slice(0, 800) || 'none'}
Website: ${site.finalUrl}
Evidence found automatically:
${describeOps(ops).map((l) => `- ${l}`).join('\n')}
Website text:
"""
${site.excerpt}
"""

Return JSON:
{
 "sameCompany": boolean, // the website clearly belongs to the company in the signal
 "isFit": boolean, // a company of roughly 3-500 people with repetitive support, sales, operations or document work that an AI agent or automation could take on, including owner-run service businesses such as clinics, home care agencies, dental or therapy practices, law firms and accounting firms, or a software company that could add a focused agent to its product. false for: companies whose product is already AI-native (AI is the core of what they sell) or is an agent, chatbot or automation tool; software agencies, AI or automation consultancies; biotech, pharma, medical-device or hardware R&D companies; consumer apps, games and collectibles with no business customers; investment funds and property-holding vehicles; big enterprises and hospital systems; government; open-source projects; research; crypto tokens
 "fitReason": string, // one sentence naming the work an agent could take on
 "opsHeavy": boolean, // operations-heavy business: logistics, recruiting or staffing, legal, accounting, insurance, real estate, clinics, home care and other healthcare providers or administration, e-commerce, agencies, marketplaces, financial operations
 "country": string, // HQ country in English if known from the inputs, else ""
 "founder": string | null, // founder, owner, CEO, director or authorised official full name only if stated in the inputs
 "opportunities": [string, string, string], // 3 specific agent or automation ideas grounded in the evidence and website text, best first, each under 30 words, each naming the task, the tools or data it would use, and where a person reviews the output. For healthcare providers, keep to front-office and admin work (intake, scheduling, referrals, insurance verification, reminders, billing follow-up), never clinical decisions. For law and accounting firms, think client intake, document collection, deadline reminders and status updates
 "subject": string, // 2-5 words, lowercase, no clickbait
 "email": string // first cold email body, max 110 words, plain text, no links. Open with "Hi {first name}," if founder is known, else "Hi {company} team,". Reference the signal in one line using only what the signal says, describe the single best opportunity in two sentences, with a person approving the output, then offer to send two more automation ideas for their team. End with exactly one soft question, as the last sentence, and ask nothing else anywhere in the email; any BAA sentence goes before it. No sign-off. No claims about hours or money saved. Don't point out what the company lacks, such as having no AI yet. For US healthcare providers you may say Zynra works under a business associate agreement (BAA) when patient data is involved; for UK providers don't mention BAAs; make no other compliance claims. When the signal is a registry entry (a new Medicare certification, NPI, CQC registration or Companies House record), mention it lightly with the month and year (for example "in December 2025"), never just the month, and don't imply you track them. Only call it new or recent if the date is within 3 months of today; for older dates, describe the business as it is now (for example "a Medicare-certified agency since December 2025").
}`;
  return askJson<AgentDraft>(AGENT_SYSTEM, user);
}

const SOURCE_LABEL = {
  YC: "Y Combinator's public company directory",
  'Show HN': 'your Show HN post on Hacker News',
  'Funding news': 'news coverage of your funding round',
  Accelerator: 'news coverage of your accelerator place',
  Hiring: 'your job post on Hacker News',
  'Product Hunt': 'your Product Hunt launch',
  BetaList: 'your BetaList listing',
  'Automation hiring': 'your job post on Hacker News',
  'Ops hiring': 'your job post on Hacker News',
  'Growth funding': 'news coverage of your funding round',
  'YC non-AI': "Y Combinator's public company directory",
  'Form D': 'your Form D filing with the SEC',
  CMS: "Medicare's public provider data",
  NPPES: 'the public NPI registry',
  CQC: "the Care Quality Commission's public register",
  'Companies House': 'the Companies House register',
} as const;

export function emailFooter(c: Candidate) {
  const address = process.env.PROSPECT_POSTAL_ADDRESS;
  return [
    '',
    'Bright Akolade',
    'Zynra Studio',
    ...(address ? [address] : []),
    '',
    `I found ${c.company} through ${SOURCE_LABEL[c.source]}. If you'd rather not hear from me, reply "no" and I won't email again.`,
  ].join('\n');
}
