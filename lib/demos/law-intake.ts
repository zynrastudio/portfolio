import { z } from 'zod';

/** Everything in this file is fictional: the firm, the people, the companies, the matters and every date. */

export const DEMO_FIRM = 'Calder & Wren';
export const DEMO_DATE_ISO = '2027-02-02';
export const DEMO_DATE = '2 February 2027';

export const PRACTICE_AREAS = ['Personal injury', 'Family', 'Employment', 'Residential property', 'Estate planning', 'Other'] as const;
export const PARTY_ROLES = ['enquirer', 'opposing', 'other'] as const;

export type IndexRelation = 'current client' | 'former client' | 'opposing party';

/** The firm's existing client and matter index, used for the conflict pre-check. */
export interface IndexEntry {
  name: string;
  relation: IndexRelation;
  matter: string;
}

export const conflictIndex: IndexEntry[] = [
  { name: 'Kevin T. Marsh', relation: 'current client', matter: 'M-2291 · Estate planning, opened 2026' },
  { name: 'Northgate Logistics LLC', relation: 'current client', matter: 'M-2302 · Commercial lease, opened 2026' },
  { name: 'Daniela Ortega', relation: 'former client', matter: 'M-1874 · Home purchase, closed 2023' },
  { name: 'Harrow Valley Homes Inc.', relation: 'opposing party', matter: 'M-2188 · Construction defect, open' },
  { name: 'Leon Brandt', relation: 'former client', matter: 'M-1702 · Divorce, closed 2022' },
  { name: 'Ama Boateng', relation: 'current client', matter: 'M-2310 · Personal injury, opened 2026' },
  { name: 'Ridgeway Health Partners', relation: 'opposing party', matter: 'M-2255 · Employment, open' },
  { name: 'Theo Lindqvist', relation: 'former client', matter: 'M-1931 · Residential lease dispute, closed 2024' },
];

export interface Enquiry {
  id: string;
  channel: 'Web form' | 'Voicemail transcript' | 'Email';
  from: string;
  received: string;
  replyTo: string;
  text: string;
  /** A stored reading, shown only when the live model is unavailable. */
  saved: IntakeReading;
}

export const intakeReading = z.object({
  practiceArea: z.enum(PRACTICE_AREAS),
  summary: z.string().min(10).max(600),
  parties: z.preprocess(
    (v) => (Array.isArray(v) ? v.slice(0, 8) : v),
    z.array(z.object({ name: z.string(), role: z.enum(PARTY_ROLES), note: z.string().nullable().optional() })),
  ),
  incidentDate: z.string().nullable(),
  statedDeadline: z.object({ date: z.string(), what: z.string() }).nullable(),
  adviceQuestions: z.preprocess((v) => (Array.isArray(v) ? v.slice(0, 4) : v), z.array(z.string())),
});
export type IntakeReading = z.infer<typeof intakeReading>;

export const draftResponse = z.object({ subject: z.string().min(3).max(140), body: z.string().min(20).max(1500) });
export type Draft = z.infer<typeof draftResponse>;

export interface CheckedParty {
  name: string;
  role: (typeof PARTY_ROLES)[number];
  note?: string | null;
  /** True when the name appears in the enquiry, so it was read rather than invented. */
  foundInEnquiry: boolean;
}

export interface ConflictMatch {
  party: string;
  partyRole: (typeof PARTY_ROLES)[number];
  entry: IndexEntry;
  match: 'exact' | 'similar';
  /** Why this needs a lawyer, in plain words. */
  why: string;
}

export interface Flag {
  kind: 'deadline' | 'time' | 'advice' | 'unverified';
  text: string;
}

export interface IntakeRun {
  enquiryId: string;
  source: 'live' | 'saved';
  model: string | null;
  reading: Omit<IntakeReading, 'parties'> & { parties: CheckedParty[] };
  conflicts: ConflictMatch[];
  flags: Flag[];
  draft: Draft;
  log: { at: string; step: string }[];
}

export const enquiries: Enquiry[] = [
  {
    id: 'pi',
    channel: 'Web form',
    from: 'Renee Calloway',
    received: 'Mon 1 Feb 2027, 23:12',
    replyTo: 'renee.calloway@example.com',
    text: `Name: Renee Calloway
Phone: (503) 555-0148
How can we help?
I was rear-ended at a red light on SE Division St in June 2025. The other driver was Kevin Marsh. His insurer, Bluegate Insurance, offered me $4,000 but I still have neck pain and I've missed about 3 weeks of work over the last year. A witness, Jenna Holt, gave me her number at the scene. Is $4,000 a fair offer? Should I accept it?`,
    saved: {
      practiceArea: 'Personal injury',
      summary:
        'Rear-end collision in June 2025 on SE Division St. Ongoing neck pain and about 3 weeks of missed work. The other driver’s insurer has offered $4,000.',
      parties: [
        { name: 'Renee Calloway', role: 'enquirer', note: null },
        { name: 'Kevin Marsh', role: 'opposing', note: 'Other driver' },
        { name: 'Bluegate Insurance', role: 'opposing', note: 'Other driver’s insurer' },
        { name: 'Jenna Holt', role: 'other', note: 'Witness' },
      ],
      incidentDate: '2025-06',
      statedDeadline: null,
      adviceQuestions: ['Is the $4,000 offer fair, and should she accept it?'],
    },
  },
  {
    id: 'family',
    channel: 'Voicemail transcript',
    from: 'Marco Ruiz',
    received: 'Tue 2 Feb 2027, 07:41',
    replyTo: 'marco.ruiz@example.com',
    text: `[Voicemail, 0:58, auto-transcribed]
Hi, my name is Marco Ruiz, that's R-U-I-Z. Um, my wife Daniela Ruiz-Ortega and I separated in December and I want to start a divorce. We've got two kids, eight and five. She's talking about moving to Arizona with them in the spring. Can I stop her taking the kids out of state? Please call me back on 503-555-0193, or email is marco.ruiz@example.com. Thanks.`,
    saved: {
      practiceArea: 'Family',
      summary:
        'Separated in December 2026 and wants to start a divorce. Two children, aged 8 and 5. His wife may move to Arizona with the children in the spring.',
      parties: [
        { name: 'Marco Ruiz', role: 'enquirer', note: null },
        { name: 'Daniela Ruiz-Ortega', role: 'opposing', note: 'Spouse' },
      ],
      incidentDate: '2026-12',
      statedDeadline: null,
      adviceQuestions: ['Can he stop his wife moving the children out of state?'],
    },
  },
  {
    id: 'employment',
    channel: 'Email',
    from: 'Sam Patel',
    received: 'Tue 2 Feb 2027, 09:05',
    replyTo: 'sam.patel@example.com',
    text: `Subject: Fired after reporting safety issue

Hello,

I was a warehouse supervisor at Northgate Robotics Inc. for four years. On 12 January I reported a broken forklift guard to my manager, Alan Pierce, and to HR. On 22 January I was let go for "performance", even though my last review in November was "exceeds expectations".

I filed an online inquiry with the EEOC and they told me my intake interview is on 19 February 2027. I'd like a lawyer before then. I have my reviews and the emails.

Sam Patel
503-555-0127`,
    saved: {
      practiceArea: 'Employment',
      summary:
        'Warehouse supervisor dismissed on 22 January 2027, ten days after reporting a broken forklift guard. Recent review was “exceeds expectations”. Has reviews and emails.',
      parties: [
        { name: 'Sam Patel', role: 'enquirer', note: null },
        { name: 'Northgate Robotics Inc.', role: 'opposing', note: 'Former employer' },
        { name: 'Alan Pierce', role: 'opposing', note: 'Manager' },
      ],
      incidentDate: '2027-01-22',
      statedDeadline: { date: '2027-02-19', what: 'EEOC intake interview' },
      adviceQuestions: [],
    },
  },
];

export const findEnquiry = (id: string) => enquiries.find((e) => e.id === id);

const SUFFIXES = new Set(['inc', 'llc', 'ltd', 'co', 'corp', 'company', 'corporation', 'plc', 'lp', 'llp']);
const words = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((t) => t && !SUFFIXES.has(t));

/** Exact when the cleaned names are equal; similar when every word of the shorter name, ignoring initials, is in the longer one. */
export function compareNames(a: string, b: string): 'exact' | 'similar' | null {
  if (!words(a).length || !words(b).length) return null;
  if (words(a).join(' ') === words(b).join(' ')) return 'exact';
  const ta = words(a).filter((t) => t.length > 1);
  const tb = words(b).filter((t) => t.length > 1);
  const [short, long] = ta.length <= tb.length ? [ta, new Set(tb)] : [tb, new Set(ta)];
  return short.length >= 2 && short.every((t) => long.has(t)) ? 'similar' : null;
}

const RISK: Record<(typeof PARTY_ROLES)[number], Partial<Record<IndexRelation, string>>> = {
  opposing: {
    'current client': 'The enquirer would be acting against a current client of the firm.',
    'former client': 'The enquirer would be acting against a former client of the firm.',
  },
  enquirer: { 'opposing party': 'The enquirer is on the other side of an open matter.' },
  other: {
    'current client': 'Named in the enquiry and a current client.',
    'former client': 'Named in the enquiry and a former client.',
  },
};

/** The pre-check is plain name matching. It only lists possible conflicts; a lawyer decides. */
export function conflictPreCheck(parties: CheckedParty[]): ConflictMatch[] {
  return parties.flatMap((p) =>
    conflictIndex.flatMap((entry) => {
      const match = compareNames(p.name, entry.name);
      const why = RISK[p.role][entry.relation];
      return match && why ? [{ party: p.name, partyRole: p.role, entry, match, why }] : [];
    }),
  );
}

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function checkParties(reading: IntakeReading, enquiry: Enquiry): CheckedParty[] {
  const text = normalize(enquiry.text);
  return reading.parties.map((p) => ({ ...p, foundInEnquiry: normalize(p.name).length > 2 && text.includes(normalize(p.name)) }));
}

const DAY_MS = 24 * 60 * 60 * 1000;
const parseDate = (s: string | null) => {
  if (!s || !/^\d{4}-\d{2}(-\d{2})?$/.test(s)) return null;
  const t = Date.parse(s.length === 7 ? `${s}-01` : s);
  return Number.isNaN(t) ? null : t;
};

/** Rules, not the model, decide what gets flagged for a lawyer. */
export function buildFlags(reading: IntakeRun['reading']): Flag[] {
  const today = Date.parse(DEMO_DATE_ISO);
  const flags: Flag[] = [];
  const deadline = parseDate(reading.statedDeadline?.date ?? null);
  if (reading.statedDeadline && deadline !== null) {
    const days = Math.round((deadline - today) / DAY_MS);
    if (days <= 21) flags.push({ kind: 'deadline', text: `Stated date in ${days} days: ${reading.statedDeadline.what} (${reading.statedDeadline.date}). Reply today.` });
  }
  const incident = parseDate(reading.incidentDate);
  if (incident !== null) {
    const months = Math.floor((today - incident) / (30.44 * DAY_MS));
    if (months >= 12) flags.push({ kind: 'time', text: `Incident about ${months} months ago. A lawyer should check time limits early.` });
  }
  for (const q of reading.adviceQuestions) flags.push({ kind: 'advice', text: `Asks for advice: “${q}” The reply must not answer it; a lawyer does.` });
  for (const p of reading.parties.filter((p) => !p.foundInEnquiry)) flags.push({ kind: 'unverified', text: `“${p.name}” isn’t in the enquiry text. Check before relying on it.` });
  return flags;
}

export const READ_SYSTEM = `You prepare an intake summary of a new enquiry to a small law firm, for a lawyer to review.
Return JSON: {"practiceArea", "summary", "parties", "incidentDate", "statedDeadline", "adviceQuestions"}.
Rules:
- practiceArea: exactly one of ${PRACTICE_AREAS.map((a) => `"${a}"`).join(', ')}.
- summary: 1-3 neutral sentences of facts only. No assessment of merits.
- parties: every person or organisation named, as objects like {"name": "Kevin Marsh", "role": "opposing", "note": "Other driver"}. role is "enquirer" for the person contacting the firm, "opposing" for anyone they may have a claim or dispute against (including spouses, employers, insurers and their staff), otherwise "other". Copy names exactly as written.
- incidentDate: when the main event happened, as "YYYY-MM-DD" or "YYYY-MM", or null.
- statedDeadline: a date the enquirer says matters, as {"date": "YYYY-MM-DD", "what": "..."}, or null.
- adviceQuestions: each question that asks for legal advice, in a few words. Empty if none.
- Do not give legal advice. Do not invent details that are not in the text.`;

export const readPrompt = (enquiry: Enquiry) => JSON.stringify({ today: DEMO_DATE_ISO, channel: enquiry.channel, enquiry: enquiry.text });

export const DRAFT_SYSTEM = `You draft a first reply from a small law firm to someone who has just made an enquiry. A lawyer reviews it before it is sent.
Return JSON: {"subject", "body"}.
Rules:
- Warm, plain English, under 120 words. Address them by first name. Sign off as "${DEMO_FIRM}".
- Thank them, confirm what they asked about in one neutral sentence, and offer a free 20-minute call with a lawyer (they can reply with times that suit).
- If they asked for advice, say a lawyer will talk it through on the call. Never answer it, assess their case, or predict an outcome.
- If a deadline is given, say the firm has noted the date.
- Do not say the firm will act for them, and never mention conflicts, other clients or internal checks.
- No invented details.`;

export const draftPrompt = (enquiry: Enquiry, reading: IntakeRun['reading']) =>
  JSON.stringify({
    name: enquiry.from,
    firm: DEMO_FIRM,
    practiceArea: reading.practiceArea,
    summary: reading.summary,
    statedDeadline: reading.statedDeadline,
    askedForAdvice: reading.adviceQuestions.length > 0,
  });

/** Used only when the live model is unavailable, so the demo still shows the flow. */
export function savedDraft(enquiry: Enquiry, reading: IntakeRun['reading']): Draft {
  const first = enquiry.from.split(' ')[0];
  return {
    subject: `Your enquiry to ${DEMO_FIRM}`,
    body: `Hi ${first},\n\nThank you for contacting ${DEMO_FIRM} about your ${reading.practiceArea.toLowerCase()} matter.${
      reading.statedDeadline ? ` We have noted the date you mentioned (${reading.statedDeadline.date}).` : ''
    }\n\nThe next step is a free 20-minute call with one of our lawyers${
      reading.adviceQuestions.length ? ', who can talk through your questions' : ''
    }. Please reply with a few times that suit you this week.\n\n${DEMO_FIRM}`,
  };
}
