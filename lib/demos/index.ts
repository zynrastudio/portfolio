export interface Demo {
  slug: string;
  title: string;
  industry: string;
  industrySlug: string;
  summary: string;
}

export const demos: Demo[] = [
  {
    slug: 'accounting-document-chaser',
    title: 'Accounting document chaser',
    industry: 'Accounting firms',
    industrySlug: 'accounting-firms',
    summary:
      'An AI assistant reads the tax documents three fictional clients uploaded, checks them against each client’s checklist, flags what’s missing, wrong or unreadable, and drafts a reminder email for staff to approve. Nothing is sent.',
  },
  {
    slug: 'law-firm-intake',
    title: 'Law firm intake with conflict pre-check',
    industry: 'Law firms',
    industrySlug: 'law-firms',
    summary:
      'An AI assistant turns three fictional enquiries into intake summaries, matches every named party against the firm’s client index, flags deadlines and requests for advice, and drafts a first reply a lawyer must clear and approve. Nothing is sent.',
  },
];

export const demoForIndustry = (industrySlug: string) => demos.find((d) => d.industrySlug === industrySlug);
