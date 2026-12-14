import type { Channel, Region } from './types';

const US = ['united states', 'united states of america', 'usa', 'us', 'america'];
const UK = ['united kingdom', 'uk', 'england', 'scotland', 'wales', 'northern ireland', 'great britain', 'britain'];
const EUROPE = [
  'austria', 'belgium', 'bulgaria', 'croatia', 'cyprus', 'czechia', 'czech republic', 'denmark', 'estonia',
  'finland', 'france', 'germany', 'greece', 'hungary', 'ireland', 'italy', 'latvia', 'lithuania', 'luxembourg',
  'malta', 'netherlands', 'the netherlands', 'poland', 'portugal', 'romania', 'slovakia', 'slovenia', 'spain',
  'sweden', 'norway', 'iceland', 'liechtenstein', 'switzerland', 'europe',
];

// Countries where cold B2B email needs prior consent, so we reach out through LinkedIn or referrals instead.
const LINKEDIN_ONLY = ['germany'];

const norm = (country: string) => country.trim().toLowerCase().replace(/\.$/, '');

export function regionOf(country: string | undefined): Region {
  if (!country) return 'Other';
  const c = norm(country);
  if (US.includes(c)) return 'US';
  if (UK.includes(c)) return 'UK';
  if (EUROPE.includes(c)) return 'EU';
  return 'Other';
}

export function channelOf(country: string | undefined): Channel {
  return country && LINKEDIN_ONLY.includes(norm(country)) ? 'LinkedIn only' : 'Email';
}

// Under PECR, sole traders and ordinary partnerships count as individuals and need consent for cold email,
// so UK operations leads are kept only when the site shows they are a limited company, LLP or plc.
// Bare "Limited" is ignored ("Limited parking"), and a company-number label only counts when a Companies House
// number follows it; "Registered No." needs the full 8 characters so a GMC or HCPC registration doesn't pass.
const CH_PREFIX = '(?:SC|NI|OC|SO|NC|R0)';
const UK_INCORPORATED_RE = new RegExp(
  [
    '\\b(?:ltd|llp|plc)\\b',
    `\\bcompany (?:registration |reg\\.? )?(?:no|number)\\b\\.? ?:? ?(?:is )?(?:${CH_PREFIX}\\d{6}|\\d{7,8})\\b`,
    `\\bregistered (?:company )?(?:no|number)\\b\\.? ?:? ?(?:is )?(?:${CH_PREFIX}\\d{6}|\\d{8})\\b`,
    '\\b(?:registered|incorporated) in (?:england|scotland|wales|northern ireland)\\b',
  ].join('|'),
  'i',
);

const visibleText = (html: string) =>
  html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;|\u00a0/gi, ' ')
    .replace(/\s+/g, ' ');

export const looksUkIncorporated = (html: string) => UK_INCORPORATED_RE.test(visibleText(html));
