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
const UK_INCORPORATED_RE = /\b(?:ltd|llp|plc)\b|company (?:registration )?(?:no|number)|registered in (?:england|scotland|wales|northern ireland)/i;
// "Limited" only counts as a company-name suffix: "Acme Services Limited" or "ACME SERVICES LIMITED",
// not "Places are limited", "Special Limited Offer" or "Limited Edition".
const LIMITED_NAME_RE =
  /\b(?!(?:Special|Very|Strictly|Extremely|Only|Are|Is|Be|Time)\b)[A-Z][\w&'-]* (?:Limited|LIMITED)\b(?! (?:Offer|Time|Edition|Stock|Spaces?|Places?|Availability|Access|Warranty|Run|Release|Deal|Supply|Seats?)\b)/i;
const NAME_SUFFIX_RE = /\b[A-Z][\w&'-]* (?:Limited|LIMITED)\b/;
const pageText = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;|\u00a0/gi, ' ').replace(/\s+/g, ' ');

export const looksUkIncorporated = (html: string) => {
  const text = pageText(html);
  if (UK_INCORPORATED_RE.test(text)) return true;
  return [...text.matchAll(new RegExp(NAME_SUFFIX_RE.source, 'g'))].some((m) => LIMITED_NAME_RE.test(text.slice(m.index, m.index + m[0].length + 20)));
};
