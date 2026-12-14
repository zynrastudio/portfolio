export type Source =
  | 'YC'
  | 'Show HN'
  | 'Funding news'
  | 'Accelerator'
  | 'Hiring'
  | 'Product Hunt'
  | 'BetaList'
  | 'Automation hiring'
  | 'Ops hiring'
  | 'Growth funding'
  | 'YC non-AI'
  | 'Form D'
  | 'CMS'
  | 'NPPES'
  | 'CQC'
  | 'Companies House';
export type Track = 'Build/GEO' | 'Agents';
export type Region = 'US' | 'UK' | 'EU' | 'Other';
export type Channel = 'Email' | 'LinkedIn only';

export type Gap =
  | 'Slow site'
  | 'No meta description'
  | 'No social preview'
  | 'No schema'
  | 'No llms.txt'
  | 'Blocks AI crawlers'
  | 'Waitlist only'
  | 'No sitemap';

export interface Candidate {
  company: string;
  website?: string;
  source: Source;
  track: Track;
  signal: string;
  sourceUrl: string;
  description?: string;
  country?: string;
  teamSize?: number;
  opsRoleCount?: number;
  companyNumber?: string;
  /** ISO date of a registry event (certification, registration), used to favour recent signals. */
  signalDate?: string;
}

export interface SiteCheck {
  ok: boolean;
  finalUrl?: string;
  loadMs?: number;
  gaps: Gap[];
  excerpt: string;
  html?: string;
}

export interface Jobs {
  board?: string;
  automation: string[];
  ops: string[];
}

export interface OpsCheck {
  supportTools: string[];
  helpCentre: boolean;
  manualFlows: string[];
  pdfForms: number;
  aiAssistant: boolean;
  jobs: Jobs;
}

export interface AgentDraft {
  sameCompany: boolean;
  isFit: boolean;
  fitReason: string;
  opsHeavy: boolean;
  country: string;
  founder: string | null;
  opportunities: string[];
  subject: string;
  email: string;
}

export interface Draft {
  sameCompany: boolean;
  isFit: boolean;
  fitReason: string;
  country: string;
  founder: string | null;
  audit: string[];
  subject: string;
  email: string;
}

export interface Prospect {
  company: string;
  website?: string;
  domain?: string;
  source: Source;
  track: Track;
  signal: string;
  sourceUrl: string;
  country: string;
  region: Region;
  channel: Channel;
  founder: string | null;
  gaps: Gap[];
  score: number;
  audit: string;
  opportunities?: string[];
  contactEmail?: string;
  contactFoundOn?: string;
  subject: string;
  email: string;
}
