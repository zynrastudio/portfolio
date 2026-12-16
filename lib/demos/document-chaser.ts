import { z } from 'zod';

/** Everything in this file is fictional: the firm, the clients, the documents and every number. */

export const DEMO_FIRM = 'Harbor & Pine Tax';
export const TAX_YEAR = 2026;
export const DEMO_DATE = '2 February 2027';

export const DOCUMENT_TYPES = [
  'W-2',
  '1099-NEC',
  '1099-INT',
  '1098 mortgage interest statement',
  'Monthly mortgage statement',
  'Property tax bill',
  'Expense receipt',
  'Estimated tax payment confirmation',
  'Rental income and expense summary',
  'Insurance declaration',
  'Other',
] as const;

export interface ChecklistItem {
  id: string;
  label: string;
  expectedType: (typeof DOCUMENT_TYPES)[number];
}

export interface DemoDocument {
  id: string;
  fileName: string;
  /** OCR confidence reported by the scanner, 0–1. */
  ocrConfidence: number;
  text: string;
  /** A stored reading, shown only when the live model is unavailable. */
  saved: DocumentReading;
}

export interface DemoClient {
  id: string;
  name: string;
  situation: string;
  email: string;
  checklist: ChecklistItem[];
  documents: DemoDocument[];
}

// Models sometimes return "Label: 1,234.00" instead of an object; accept both.
function keyValueFromString(v: unknown) {
  if (typeof v !== 'string') return v;
  const i = v.lastIndexOf(':');
  return i > 0 ? { label: v.slice(0, i).trim(), value: v.slice(i + 1).trim() } : { label: 'Amount', value: v.trim() };
}

export const documentReading = z.object({
  docId: z.string(),
  documentType: z.enum(DOCUMENT_TYPES),
  taxYear: z.number().int().nullable(),
  issuer: z.string().nullable(),
  matchesItemId: z.string().nullable(),
  keyValues: z.preprocess(
    (v) => (Array.isArray(v) ? v.slice(0, 6).map(keyValueFromString) : v),
    z.array(z.object({ label: z.string(), value: z.string() })),
  ),
  readable: z.boolean(),
  issues: z.preprocess((v) => (Array.isArray(v) ? v.slice(0, 4) : v), z.array(z.string())),
});
export type DocumentReading = z.infer<typeof documentReading>;

export const readingsResponse = z.object({ documents: z.array(documentReading) });
export const draftResponse = z.object({ subject: z.string().min(3).max(140), body: z.string().min(20).max(1500) });
export type Draft = z.infer<typeof draftResponse>;

export type ItemStatus = 'received' | 'needs_attention' | 'missing';
export interface ChecklistResult {
  itemId: string;
  label: string;
  status: ItemStatus;
  reason: string;
  docIds: string[];
}

export interface CheckedValue {
  label: string;
  value: string;
  /** True when the value appears in the document text, so it was read rather than invented. */
  foundInDocument: boolean;
}

export interface CheckedReading extends Omit<DocumentReading, 'keyValues'> {
  keyValues: CheckedValue[];
}

export interface ChaserRun {
  clientId: string;
  source: 'live' | 'saved';
  model: string | null;
  readings: CheckedReading[];
  checklist: ChecklistResult[];
  draft: Draft;
  log: { at: string; step: string }[];
}

export const clients: DemoClient[] = [
  {
    id: 'okafor',
    name: 'Maria Okafor',
    situation: 'Salaried, owns her home',
    email: 'maria.okafor@example.com',
    checklist: [
      { id: 'w2', label: 'Form W-2 from Bayline Logistics', expectedType: 'W-2' },
      { id: 'f1098', label: 'Form 1098 mortgage interest statement', expectedType: '1098 mortgage interest statement' },
      { id: 'f1099int', label: 'Form 1099-INT from Northshore Credit Union', expectedType: '1099-INT' },
    ],
    documents: [
      {
        id: 'okafor-1',
        fileName: 'W2_Bayline.pdf',
        ocrConfidence: 0.98,
        text: `Form W-2 Wage and Tax Statement 2026
a Employee's social security number: XXX-XX-XXXX (masked)
b Employer identification number: XX-XXX4417 (masked)
c Employer's name: Bayline Logistics LLC, 900 Pier Road, Portland, OR
e Employee's name: Maria Okafor
1 Wages, tips, other compensation: 68,420.00
2 Federal income tax withheld: 7,912.00
16 State wages: 68,420.00   17 State income tax: 4,105.20`,
        saved: {
          docId: 'okafor-1',
          documentType: 'W-2',
          taxYear: 2026,
          issuer: 'Bayline Logistics LLC',
          matchesItemId: 'w2',
          keyValues: [
            { label: 'Wages (box 1)', value: '68,420.00' },
            { label: 'Federal tax withheld (box 2)', value: '7,912.00' },
          ],
          readable: true,
          issues: [],
        },
      },
      {
        id: 'okafor-2',
        fileName: 'mortgage_dec.pdf',
        ocrConfidence: 0.95,
        text: `Cedar Home Lending - Monthly Mortgage Statement
Statement date: 12/05/2026   Loan number: XXXXXX2290 (masked)
Borrower: Maria Okafor
Payment due 01/01/2027: 1,842.16
  Principal 611.04   Interest 1,014.73   Escrow 216.39
Year-to-date interest paid: 12,301.88
This is not a tax document. Your Form 1098 will be mailed by January 31.`,
        saved: {
          docId: 'okafor-2',
          documentType: 'Monthly mortgage statement',
          taxYear: 2026,
          issuer: 'Cedar Home Lending',
          matchesItemId: 'f1098',
          keyValues: [{ label: 'Year-to-date interest', value: '12,301.88' }],
          readable: true,
          issues: ['This is a monthly statement, not Form 1098. The statement itself says the 1098 is mailed separately.'],
        },
      },
      {
        id: 'okafor-3',
        fileName: 'NSCU_1099INT.pdf',
        ocrConfidence: 0.97,
        text: `Form 1099-INT Interest Income 2026
PAYER: Northshore Credit Union, Portland, OR
RECIPIENT: Maria Okafor   Recipient TIN: XXX-XX-XXXX (masked)
1 Interest income: 212.37
4 Federal income tax withheld: 0.00`,
        saved: {
          docId: 'okafor-3',
          documentType: '1099-INT',
          taxYear: 2026,
          issuer: 'Northshore Credit Union',
          matchesItemId: 'f1099int',
          keyValues: [{ label: 'Interest income (box 1)', value: '212.37' }],
          readable: true,
          issues: [],
        },
      },
    ],
  },
  {
    id: 'reyes',
    name: 'Daniel Reyes',
    situation: 'Freelance designer, two main clients',
    email: 'dan@reyes-design.example',
    checklist: [
      { id: 'nec-larkin', label: 'Form 1099-NEC from Studio Larkin', expectedType: '1099-NEC' },
      { id: 'nec-fieldnote', label: 'Form 1099-NEC from Fieldnote Media', expectedType: '1099-NEC' },
      { id: 'receipts', label: 'Receipts for business purchases over $75', expectedType: 'Expense receipt' },
      { id: 'estimates', label: 'Confirmations for all 4 estimated tax payments', expectedType: 'Estimated tax payment confirmation' },
    ],
    documents: [
      {
        id: 'reyes-1',
        fileName: '1099NEC_StudioLarkin.pdf',
        ocrConfidence: 0.97,
        text: `Form 1099-NEC Nonemployee Compensation 2026
PAYER: Studio Larkin Inc., Austin, TX
RECIPIENT: Daniel Reyes   Recipient TIN: XXX-XX-XXXX (masked)
1 Nonemployee compensation: 18,400.00
4 Federal income tax withheld: 0.00`,
        saved: {
          docId: 'reyes-1',
          documentType: '1099-NEC',
          taxYear: 2026,
          issuer: 'Studio Larkin Inc.',
          matchesItemId: 'nec-larkin',
          keyValues: [{ label: 'Nonemployee compensation (box 1)', value: '18,400.00' }],
          readable: true,
          issues: [],
        },
      },
      {
        id: 'reyes-2',
        fileName: 'IMG_4471.jpg',
        ocrConfidence: 0.41,
        text: `B&H PH0T0 V1DE0 ... NEW Y0RK
0?/14/2026  REG 07
1 x M0NIT0R 27" ...... 1,2?9.00
TAX ...... ??.40
T0TAL ..... 1,3??.??
VISA ****  [image blurred, bottom of receipt cut off]`,
        saved: {
          docId: 'reyes-2',
          documentType: 'Expense receipt',
          taxYear: 2026,
          issuer: 'B&H Photo Video',
          matchesItemId: 'receipts',
          keyValues: [],
          readable: false,
          issues: ['Photo is blurred and cut off: the month and the total can’t be read.'],
        },
      },
      {
        id: 'reyes-3',
        fileName: 'irs_direct_pay.pdf',
        ocrConfidence: 0.96,
        text: `IRS Direct Pay - Payment confirmations
Tax form: 1040-ES   Tax period: 2026
Confirmation 1: 04/15/2026   Amount: 1,500.00   Status: Completed
Confirmation 2: 06/16/2026   Amount: 1,500.00   Status: Completed
(No further payments found for this tax period.)`,
        saved: {
          docId: 'reyes-3',
          documentType: 'Estimated tax payment confirmation',
          taxYear: 2026,
          issuer: 'IRS Direct Pay',
          matchesItemId: 'estimates',
          keyValues: [
            { label: 'Payment 15 Apr', value: '1,500.00' },
            { label: 'Payment 16 Jun', value: '1,500.00' },
          ],
          readable: true,
          issues: ['Only 2 of 4 quarterly payments (April and June). September and January are not shown.'],
        },
      },
    ],
  },
  {
    id: 'shah',
    name: 'Priya Shah',
    situation: 'Salaried, owns one rental property',
    email: 'priya.shah@example.com',
    checklist: [
      { id: 'f1098', label: 'Form 1098 for the rental mortgage', expectedType: '1098 mortgage interest statement' },
      { id: 'proptax', label: '2026 property tax bill for 14 Alder Row', expectedType: 'Property tax bill' },
      { id: 'ledger', label: 'Rental income and expense summary for 2026', expectedType: 'Rental income and expense summary' },
      { id: 'insurance', label: 'Landlord insurance declaration page', expectedType: 'Insurance declaration' },
    ],
    documents: [
      {
        id: 'shah-1',
        fileName: 'county_tax_bill.pdf',
        ocrConfidence: 0.94,
        text: `Multnomah County - Property Tax Statement
Tax year: July 1, 2025 - June 30, 2026 (2025-26)
Property: 14 Alder Row, Portland, OR   Account: XXXX8810 (masked)
Owner: Priya Shah
Total tax: 4,388.62   Paid in full 11/15/2025`,
        saved: {
          docId: 'shah-1',
          documentType: 'Property tax bill',
          taxYear: 2025,
          issuer: 'Multnomah County',
          matchesItemId: 'proptax',
          keyValues: [{ label: 'Total tax', value: '4,388.62' }],
          readable: true,
          issues: ['This is the 2025-26 bill, paid in November 2025. The 2026 tax year needs the bill paid in 2026.'],
        },
      },
      {
        id: 'shah-2',
        fileName: '1098_rental.pdf',
        ocrConfidence: 0.98,
        text: `Form 1098 Mortgage Interest Statement 2026
RECIPIENT/LENDER: Harbor Federal Savings
PAYER/BORROWER: Priya Shah
1 Mortgage interest received from payer: 9,880.14
8 Address of property securing mortgage: 14 Alder Row, Portland, OR`,
        saved: {
          docId: 'shah-2',
          documentType: '1098 mortgage interest statement',
          taxYear: 2026,
          issuer: 'Harbor Federal Savings',
          matchesItemId: 'f1098',
          keyValues: [{ label: 'Mortgage interest (box 1)', value: '9,880.14' }],
          readable: true,
          issues: [],
        },
      },
      {
        id: 'shah-3',
        fileName: 'rental_2026.xlsx',
        ocrConfidence: 1,
        text: `Rental summary - 14 Alder Row - 2026
Month | Rent received | Repairs | Other
Jan | 2,150 | 0 | 0
Feb | 2,150 | 340 | 0
Mar | 2,150 | 0 | 0
Apr | 2,150 | 0 | 85
May | 2,150 | 0 | 0
Jun | 2,150 | 1,120 | 0
Jul | 2,200 | 0 | 0
Aug | 2,200 | 0 | 0
Sep | 2,200 | 0 | 0
Oct | 2,200 | 260 | 0
Nov |  |  |
Dec |  |  |`,
        saved: {
          docId: 'shah-3',
          documentType: 'Rental income and expense summary',
          taxYear: 2026,
          issuer: null,
          matchesItemId: 'ledger',
          keyValues: [{ label: 'Rent, October', value: '2,200' }],
          readable: true,
          issues: ['November and December are blank.'],
        },
      },
    ],
  },
];

export const findClient = (id: string) => clients.find((c) => c.id === id);

const normalize = (s: string) => s.replace(/[$,\s]/g, '');
const printedAmounts = (text: string) => new Set((text.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map(normalize));

/** A value counts as read from the document only if it is printed there as a whole amount. */
export function checkValues(reading: DocumentReading, doc: DemoDocument): CheckedReading {
  const printed = printedAmounts(doc.text);
  return {
    ...reading,
    keyValues: reading.keyValues.map((v) => ({ ...v, foundInDocument: printed.has(normalize(v.value)) })),
  };
}

/** The checklist is decided by rules, not by the model: the model only reads each document. */
export function buildChecklist(client: DemoClient, readings: CheckedReading[]): ChecklistResult[] {
  return client.checklist.map((item) => {
    const docs = readings.filter((r) => r.matchesItemId === item.id);
    if (docs.length === 0) return { itemId: item.id, label: item.label, status: 'missing', reason: 'Nothing received yet.', docIds: [] };
    const problems = docs.flatMap((r) => [
      ...(r.documentType !== item.expectedType ? [`Received “${r.documentType}”; the checklist needs “${item.expectedType}”.`] : []),
      ...(!r.readable ? ['Not readable.'] : []),
      ...(r.taxYear !== null && r.taxYear !== TAX_YEAR ? [`Tax year ${r.taxYear}, expected ${TAX_YEAR}.`] : []),
      ...r.issues,
    ]);
    return {
      itemId: item.id,
      label: item.label,
      status: problems.length ? 'needs_attention' : 'received',
      reason: problems.length ? [...new Set(problems)].join(' ') : 'Received and readable.',
      docIds: docs.map((r) => r.docId),
    };
  });
}

export const READ_SYSTEM = `You read documents that a tax client uploaded to their accounting firm's portal and report what each one is.
Return JSON: {"documents": [{"docId", "documentType", "taxYear", "issuer", "matchesItemId", "keyValues", "readable", "issues"}]}, one entry per document, in the order given.
Rules:
- documentType must be exactly one of: ${DOCUMENT_TYPES.map((t) => `"${t}"`).join(', ')}.
- taxYear: the tax year the document covers as a number, or null if it can't be read. A property tax bill covering 2025-26 that was paid in 2025 is taxYear 2025.
- matchesItemId: the id of the checklist item this document was sent for, or null if none fits. Match the item the client was most likely trying to send, even if the document is the wrong kind.
- keyValues: at most 4 money amounts as objects like {"label": "Wages (box 1)", "value": "68,420.00"}, with the value copied exactly as printed. Never guess a digit; if any digit is unclear, leave that value out.
- readable: false if key details (date, amount, payer) can't be read.
- issues: short plain-English problems a staff member should know, such as the wrong document, the wrong year, missing pages or months, or unreadable text. Empty if none.
- Do not give tax advice. Do not invent details that are not in the text.`;

export function readPrompt(client: DemoClient) {
  return JSON.stringify({
    taxYear: TAX_YEAR,
    checklist: client.checklist,
    documents: client.documents.map((d) => ({ docId: d.id, fileName: d.fileName, ocrConfidence: d.ocrConfidence, text: d.text })),
  });
}

export const DRAFT_SYSTEM = `You draft a short reminder email from an accounting firm to one of its tax clients. A staff member reviews and sends it.
Return JSON: {"subject", "body"}.
Rules:
- Friendly, plain English, under 140 words. Address the client by first name. Sign off as "The ${DEMO_FIRM} team".
- Thank them for what arrived, then list each item that is missing or needs re-sending, with the reason in a few words.
- Ask them to upload to the client portal. Never ask for a social security number or bank details by email.
- No tax advice, no deadlines or penalties unless given, no invented details.`;

export function draftPrompt(client: DemoClient, checklist: ChecklistResult[]) {
  return JSON.stringify({ clientName: client.name, firm: DEMO_FIRM, taxYear: TAX_YEAR, checklist: checklist.map(({ label, status, reason }) => ({ label, status, reason })) });
}

/** Used only when the live model is unavailable, so the demo still shows the flow. */
export function savedDraft(client: DemoClient, checklist: ChecklistResult[]): Draft {
  const first = client.name.split(' ')[0];
  const open = checklist.filter((c) => c.status !== 'received');
  const done = checklist.filter((c) => c.status === 'received');
  const lines = open.map((c) => `- ${c.label}: ${c.status === 'missing' ? 'not received yet' : c.reason}`);
  return {
    subject: `A few documents still needed for your ${TAX_YEAR} return`,
    body: `Hi ${first},\n\nThanks for sending ${done.length ? done.map((d) => d.label).join(', ') : 'your documents'}. To finish your ${TAX_YEAR} return we still need:\n\n${lines.join('\n')}\n\nPlease upload them to your client portal when you can. If anything is unclear, just reply to this email.\n\nThe ${DEMO_FIRM} team`,
  };
}
