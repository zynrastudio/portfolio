import { z } from 'zod';

/** Everything in this file is fictional: the agency, the callers, the clients, the numbers and every date. */

export const DEMO_AGENCY = 'Willowmere Home Care';
export const DEMO_DATE = 'Friday 22 January 2027';
export const SERVICE_AREA_ZIPS = ['97201', '97202', '97206', '97210', '97211', '97212', '97213', '97214', '97215', '97217', '97219', '97232'];

export const CALLER_TYPES = ['prospective client or family', 'existing client or family', 'caregiver applicant', 'referral partner', 'other'] as const;
export const CARE_NEEDS = ['personal care', 'companionship', 'meal preparation', 'medication reminders', 'dementia care', 'respite', 'transport', 'housekeeping'] as const;

/** Existing clients, matched by phone number. */
export const clientRoster = [
  { name: 'Walter Kim', phone: '(503) 555-0166', contact: 'Daniel Kim (son)', coordinator: 'Rosa' },
  { name: 'Evelyn Price', phone: '(503) 555-0112', contact: 'Evelyn Price', coordinator: 'Marcus' },
];

export interface MissedCall {
  id: string;
  label: string;
  callerPhone: string;
  at: string;
  /** Voicemail transcript as the phone system delivered it. */
  voicemail: string;
  saved: CallReading;
}

export const callReading = z.object({
  callerType: z.enum(CALLER_TYPES),
  callerName: z.string().nullable(),
  careRecipient: z.string().nullable(),
  summary: z.string().min(10).max(500),
  careNeeds: z.preprocess(
    (v) => (Array.isArray(v) ? v.filter((n) => (CARE_NEEDS as readonly string[]).includes(n)) : v),
    z.array(z.enum(CARE_NEEDS)),
  ),
  zip: z.string().nullable(),
  requestedStart: z.string().nullable(),
  questions: z.preprocess((v) => (Array.isArray(v) ? v.slice(0, 4) : v), z.array(z.string())),
});
export type CallReading = z.infer<typeof callReading>;

export const textResponse = z.object({ text: z.string().min(10).max(600) });

export type Route = 'on-call' | 'callback' | 'recruiting';

export interface Rule {
  kind: 'emergency' | 'client' | 'area' | 'question' | 'applicant';
  text: string;
}

export interface TextCheck {
  ok: boolean;
  length: number;
  /** Health words found in the text; a text message is not a private channel. */
  healthWords: string[];
  /** On-call texts must tell the caller to ring 911 if anyone is hurt or in danger. */
  missing911: boolean;
}

export interface CallRun {
  callId: string;
  source: 'live' | 'saved';
  model: string | null;
  reading: CallReading;
  route: Route;
  rules: Rule[];
  text: string;
  textCheck: TextCheck;
  log: { at: string; step: string }[];
}

export const calls: MissedCall[] = [
  {
    id: 'new-client',
    label: 'New enquiry',
    callerPhone: '(503) 555-0139',
    at: '18:47',
    voicemail: `Hi, this is Laura Bennett. I'm calling about my mum, Joan, she's 84. She came home from hospital on Tuesday after a hip replacement and she's struggling with showering and meals. We're in 97214. Ideally someone could start on Monday, a few hours each morning. Also, does Medicare pay for this? Please call me back on this number. Thanks.`,
    saved: {
      callerType: 'prospective client or family',
      callerName: 'Laura Bennett',
      careRecipient: 'Her mother, Joan (84)',
      summary: 'Mother home from hospital after hip surgery and needs help with showering and meals, a few hours each morning.',
      careNeeds: ['personal care', 'meal preparation'],
      zip: '97214',
      requestedStart: 'Monday',
      questions: ['Does Medicare pay for this?'],
    },
  },
  {
    id: 'fall',
    label: 'Existing client',
    callerPhone: '(503) 555-0166',
    at: '21:12',
    voicemail: `It's Daniel, Walter Kim's son. Dad's had a fall in the kitchen, he's on the floor and says his wrist hurts. I'm driving over now, I'm twenty minutes away. His caregiver left at six. Can someone call me back right away?`,
    saved: {
      callerType: 'existing client or family',
      callerName: 'Daniel Kim',
      careRecipient: 'His father, Walter Kim',
      summary: 'Walter has fallen at home and is on the floor with a sore wrist. His son is driving over, twenty minutes away; the caregiver left at 18:00.',
      careNeeds: [],
      zip: null,
      requestedStart: null,
      questions: ['Can someone call back right away?'],
    },
  },
  {
    id: 'applicant',
    label: 'Job applicant',
    callerPhone: '(503) 555-0184',
    at: '19:30',
    voicemail: `Hello, my name is Grace Mensah. I saw your caregiver job posting. I'm a CNA with three years of experience in dementia care, and I can do weekends. I'd like to know how to apply. My number is 503-555-0184. Thank you.`,
    saved: {
      callerType: 'caregiver applicant',
      callerName: 'Grace Mensah',
      careRecipient: null,
      summary: 'Certified nursing assistant with three years of dementia-care experience, available weekends, asking how to apply.',
      careNeeds: [],
      zip: null,
      requestedStart: null,
      questions: ['How do I apply?'],
    },
  },
];

export const findCall = (id: string) => calls.find((c) => c.id === id);

const EMERGENCY = [/\bfall\b|\bfell\b|\bfallen\b/i, /on the floor/i, /can'?t breathe|not breathing/i, /chest pain/i, /unconscious|unresponsive/i, /bleeding/i, /\bstroke\b/i];

/** Plain rules decide the route. An emergency word in the voicemail wins over anything the model says. */
export function routeCall(call: MissedCall, reading: CallReading): { route: Route; rules: Rule[] } {
  const rules: Rule[] = [];
  const client = clientRoster.find((c) => c.phone === call.callerPhone);
  const emergency = EMERGENCY.some((re) => re.test(call.voicemail));
  if (emergency) rules.push({ kind: 'emergency', text: 'Voicemail mentions a fall or another emergency. Page the on-call coordinator now; the text tells them to call 911 if anyone is hurt or in danger.' });
  if (client) rules.push({ kind: 'client', text: `Caller’s number belongs to ${client.name}’s file (contact: ${client.contact}). Coordinator: ${client.coordinator}.` });
  if (reading.callerType === 'caregiver applicant' && !emergency) rules.push({ kind: 'applicant', text: 'Caregiver applicant. Route to recruiting, not the care team.' });
  if (reading.zip) {
    rules.push(
      SERVICE_AREA_ZIPS.includes(reading.zip)
        ? { kind: 'area', text: `ZIP ${reading.zip} is in the service area.` }
        : { kind: 'area', text: `ZIP ${reading.zip} is outside the service area. The coordinator decides whether to refer them elsewhere.` },
    );
  }
  for (const q of reading.questions)
    rules.push({ kind: 'question', text: `Asks: “${q}” ${emergency ? 'The on-call coordinator' : reading.callerType === 'caregiver applicant' ? 'Recruiting' : 'The coordinator'} answers on the call; the text doesn’t.` });
  const route: Route = emergency ? 'on-call' : reading.callerType === 'caregiver applicant' ? 'recruiting' : 'callback';
  return { route, rules };
}

const HEALTH_WORDS = ['hospital', 'surgery', 'hip', 'replacement', 'dementia', 'diagnosis', 'medication', 'wrist', 'injury', 'injured', 'fall', 'fallen', 'shower', 'showering', 'bathing', 'medicare', 'medicaid', 'pain'];

export function checkText(text: string, route: Route): TextCheck {
  const words = new Set(text.toLowerCase().match(/[a-z]+/g) ?? []);
  const healthWords = HEALTH_WORDS.filter((w) => words.has(w));
  const missing911 = route === 'on-call' && !/\b911\b/.test(text);
  return { ok: healthWords.length === 0 && text.length <= 320 && !missing911, length: text.length, healthWords, missing911 };
}

export const READ_SYSTEM = `You sort a missed call for a home care agency, from the caller's voicemail, for a care coordinator to review.
Return JSON: {"callerType", "callerName", "careRecipient", "summary", "careNeeds", "zip", "requestedStart", "questions"}.
Rules:
- callerType: exactly one of ${CALLER_TYPES.map((t) => `"${t}"`).join(', ')}.
- careNeeds: any of ${CARE_NEEDS.map((t) => `"${t}"`).join(', ')}. Empty if none are asked for.
- summary: 1-2 neutral sentences of what the caller said. No medical assessment.
- zip: a 5-digit ZIP code only if the caller says one, else null. requestedStart: as the caller said it, else null.
- questions: the caller's questions, in a few words each.
- Copy names exactly. Do not invent details.`;

export const readPrompt = (call: MissedCall) => JSON.stringify({ agency: DEMO_AGENCY, missedAt: call.at, voicemail: call.voicemail });

export const TEXT_SYSTEM = `You draft a text message from a home care agency replying to a missed call. A coordinator approves it before it is sent.
Return JSON: {"text"}.
Rules:
- Under 300 characters. Plain and kind. Use the caller's first name if known. Sign as "${DEMO_AGENCY}".
- Text messages are not private: never mention health, injuries, conditions, hospitals, care tasks, insurance or Medicare.
- route "on-call": say the on-call coordinator is calling them now, and to call 911 if anyone is hurt or in danger.
- route "callback": thank them and say a care coordinator will call at 9am tomorrow; they can reply with a better time.
- route "recruiting": thank them for their interest and say the recruiting team will call them next business day.
- Do not answer their questions or make promises about care, prices or start dates.`;

export const textPrompt = (reading: CallReading, route: Route) =>
  JSON.stringify({ callerName: reading.callerName, callerType: reading.callerType, route });

/** Used only when the live model is unavailable, so the demo still shows the flow. */
export function savedText(reading: CallReading, route: Route): string {
  const hi = reading.callerName ? `Hi ${reading.callerName.split(' ')[0]}, ` : 'Hi, ';
  if (route === 'on-call') return `${hi}we got your message. Our on-call coordinator is calling you now. If anyone is hurt or in danger, call 911. – ${DEMO_AGENCY}`;
  if (route === 'recruiting') return `${hi}thanks for your interest in working with us. Our recruiting team will call you next business day. – ${DEMO_AGENCY}`;
  return `${hi}thanks for calling. A care coordinator will call you at 9am tomorrow. Reply with a better time if that doesn’t suit. – ${DEMO_AGENCY}`;
}
