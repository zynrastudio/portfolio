import { askJson } from './llm';
import type { Candidate, Draft, SiteCheck } from './types';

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

const SOURCE_LABEL = {
  YC: "Y Combinator's public company directory",
  'Show HN': 'your Show HN post on Hacker News',
  'Funding news': 'news coverage of your funding round',
  Accelerator: 'news coverage of your accelerator place',
  Hiring: 'your job post on Hacker News',
  'Product Hunt': 'your Product Hunt launch',
  BetaList: 'your BetaList listing',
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
