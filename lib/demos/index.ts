export interface Demo {
  slug: string;
  title: string;
  industry: string;
  industrySlug: string;
  summary: string;
  /** Who signs off before anything would be sent. */
  approver: string;
  youllSee: string[];
  ctaTitle: string;
  videoTitle: string;
  /** Numeric Vimeo video ID. */
  vimeoId: string;
}

export const demos: Demo[] = [
  {
    slug: 'accounting-document-chaser',
    title: 'Accounting document chaser',
    industry: 'Accounting firms',
    industrySlug: 'accounting-firms',
    summary:
      'An AI assistant reads the tax documents three fictional clients uploaded, checks them against each client’s checklist, flags what’s missing, wrong or unreadable, and drafts a reminder email for staff to approve. Nothing is sent.',
    approver: 'Staff approve',
    youllSee: ['Uploads checked against each client’s tax checklist', 'Wrong-year, wrong-type and unreadable files flagged', 'A reminder email drafted for staff to approve'],
    ctaTitle: 'Want this on your own client checklists?',
    videoTitle: 'Tax season document chasing, without the spreadsheet',
    vimeoId: '1256980156',
  },
  {
    slug: 'law-firm-intake',
    title: 'Law firm intake with conflict pre-check',
    industry: 'Law firms',
    industrySlug: 'law-firms',
    summary:
      'An AI assistant turns three fictional enquiries into intake summaries, matches every named party against the firm’s client index, flags deadlines and requests for advice, and drafts a first reply a lawyer must clear and approve. Nothing is sent.',
    approver: 'A lawyer approves',
    youllSee: ['Overnight enquiries turned into intake summaries', 'Every named party checked against the client index', 'A first reply locked until a lawyer clears any conflict'],
    ctaTitle: 'Want this on your own enquiries?',
    videoTitle: 'Overnight enquiries, checked before anyone replies',
    vimeoId: '1256982738',
  },
  {
    slug: 'home-care-missed-calls',
    title: 'Home care missed-call assistant',
    industry: 'Home care and hospice',
    industrySlug: 'home-care',
    summary:
      'An AI assistant sorts three after-hours voicemails for a fictional home care agency, routes a fall to the on-call coordinator, sends a job applicant to recruiting, checks the service area, and drafts a text-back with no health details for a coordinator to approve. Nothing is sent.',
    approver: 'A coordinator approves',
    youllSee: ['After-hours voicemails sorted by who is calling', 'A fall routed to on-call, an applicant to recruiting', 'A text-back with no health details, for a coordinator to approve'],
    ctaTitle: 'Want this on your own after-hours line?',
    videoTitle: 'After-hours missed calls, sorted before morning',
    vimeoId: '1256983962',
  },
];

export const demoForIndustry = (industrySlug: string) => demos.find((d) => d.industrySlug === industrySlug);
